import assert from 'node:assert/strict';
import test from 'node:test';
import {Box3,Group,Matrix4,Quaternion,Triangle,Vector3} from 'three';
import {configuration} from '../src/armory/catalog.js';
import {createTrooper} from '../src/model/index.js';
import {batchModel} from '../src/model/batch.js';
import {UNIT} from '../src/model/materials.js';
import {canDetach,detachedItem,detachedPack,detachedWeapon,looseItems,packJoint,riggedSubject,weaponHolds} from '../src/rig/index.js';
import {landmark} from '../src/rig/mannequin.js';
import {facingAway} from './facing.mjs';

const kits=['kitHeavy','kitArmor','kitMedic','kitEngineer','kitOfficer','kitRifle'];
const bounds=o=>{o.updateWorldMatrix(true,true);return new Box3().setFromObject(o,true);};
const near=(a,b,limit,label)=>assert.ok(a.distanceTo(b)<limit,label+' '+a.distanceTo(b));

test('a detached load fits the chest joint of the plain trooper',()=>{
  for(const id of kits) {
    const config=configuration(id),{model,joint,exportScale}=detachedPack(config);
    assert.equal(joint,packJoint);
    assert.equal(exportScale,1);
    const {model:body,rig,head}=riggedSubject({...config,weapon:'rps6'});
    const worn=body.getObjectByName('Backpack • '+config.pack);
    const at=rig.bone(packJoint).getWorldPosition(new Vector3());
    near(at,landmark(packJoint).multiplyScalar(UNIT),1e-5,'joint');
    const a=bounds(model).translate(at),b=bounds(worn);
    near(a.min,b.min,1e-4,id+' low corner');
    near(a.max,b.max,1e-4,id+' high corner');
    // Clear of the helmet, and seated on the vented backplate.
    const helmet=bounds(head),v=new Vector3();
    worn.traverse(o=>{
      if(!o.isMesh)return;
      const p=o.geometry.attributes.position;
      for(let i=0;i<p.count;i++)
        assert.ok(!helmet.containsPoint(v.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld)),id+' touches the helmet');
    });
    assert.ok(b.max.z>-.21&&b.min.z>-.53,id+' stands off the back');
  }
  assert.throws(()=>detachedPack(configuration('p1')));
});

// A game may draw body and load as one skinned mesh away from the camera.
test('a load bound into the body mesh follows the chest alone',()=>{
  for(const id of kits) {
    const subject=riggedSubject(configuration(id)),{model,rig}=subject;
    const load=model.getObjectByName('Backpack • '+configuration(id).pack);
    const own=new Set();
    load.traverse(o=>own.add(o));
    model.traverse(o=>{if(o.isMesh&&!own.has(o))o.visible=false;});
    const chest=rig.bones.findIndex(b=>b.name===packJoint);
    let count=0;
    for(const {geometry} of batchModel(model,true,rig).children) {
      const {skinIndex,skinWeight}=geometry.attributes;
      for(let i=0;i<skinIndex.count;i++)for(let k=0;k<4;k++)
        if(skinWeight.getComponent(i,k)>0){count++;assert.equal(skinIndex.getComponent(i,k),chest,id);}
    }
    assert.ok(count>5000,id+' '+count);
  }
});

test('the loads differ in outline from above',()=>{
  const [drums,rockets,roll,tools,signal,cells]=kits.map(id=>bounds(detachedPack(configuration(id)).model));
  // Magazines pass both shoulders. The stretcher reaches further and higher.
  assert.ok(drums.max.x>.3&&Math.abs(drums.max.x+drums.min.x)<.01);
  assert.ok(roll.max.x>drums.max.x+.05&&Math.abs(roll.max.x+roll.min.x)<.01);
  // Rockets rise on the right, the lamp arm stands over the left shoulder.
  assert.ok(rockets.min.x<-.24&&rockets.max.x<.2);
  assert.ok(tools.max.x>.35&&tools.min.x>-.26&&tools.max.y>.33);
  // The ring stands beside the helmet. The rifleman's load stays narrow.
  assert.ok(signal.max.x>.33&&signal.min.x>-.26&&signal.max.y>.4&&signal.max.y<.52);
  assert.ok(cells.max.x<.16&&cells.min.x>-.16);
  const tube=bounds(createTrooper(configuration('kitArmor')).model.getObjectByName('Slung launcher'));
  assert.ok(tube.max.x-tube.min.x>.75&&tube.max.z-tube.min.z>.55,'the launcher shows from every side');
  assert.ok(tube.max.y>1.75&&tube.min.y>.65,'the launcher clears the ground');
});

test('a slung launcher folds against the back for a cabin',()=>{
  const {slung}=detachedPack(configuration('kitArmor'));
  const prop=detachedWeapon({...configuration('kitArmor'),weapon:'rps6'}).model;
  const span=({position,quaternion})=>{
    const holder=new Group();
    holder.add(prop);
    holder.position.fromArray(position);
    holder.quaternion.fromArray(quaternion);
    return bounds(holder);
  };
  assert.ok(span(slung).min.z<-.6);
  assert.ok(span(slung.cabin).min.z>-.5);
  assert.ok(span(slung.cabin).min.y>-1.1);
});

test('hand tools and charges stand alone at a usable size',()=>{
  for(const key of looseItems) {
    const {model}=detachedItem(key),size=bounds(model).getSize(new Vector3());
    assert.ok(Math.max(...size)>.075&&Math.max(...size)<({beacon:.8,toolCase:.56,wand:.55}[key]??.45),key);
    assert.equal(facingAway(model).size,0,key);
  }
  // Placed equipment rests on the ground.
  for(const key of ['detpack','ammoPack','beacon'])
    assert.ok(Math.abs(bounds(detachedItem(key).model).min.y)<.012,key+' '+bounds(detachedItem(key).model).min.y);
  assert.throws(()=>detachedItem('spoon'));
});

test('the officer folds his antenna and empties his holsters',()=>{
  const config=configuration('kitOfficer');
  const up=bounds(detachedPack(config).model),down=bounds(detachedPack({...config,antenna:'folded'}).model);
  // Folded, everything ends below the helmet, 1.41 + .3 m from the ground.
  assert.ok(up.max.y>.4&&down.max.y<.2);
  assert.ok(down.max.x<.26&&down.min.z>-.47);
  const body=sidearms=>riggedSubject({...config,pack:'none',sidearms}).model;
  const count=o=>{let n=0;o.traverse(x=>{if(x.name==='DC-17 sidearm')n++;});return n;};
  assert.equal(count(body()),2);
  assert.equal(count(body('drawn')),0);
  for(const model of [detachedPack({...config,antenna:'folded'}).model,body(),body('drawn')])assert.equal(facingAway(model).size,0);
});

test('support points lie on the weapon they belong to',()=>{
  const a=new Vector3(),b=new Vector3(),c=new Vector3(),near=new Vector3(),face=new Triangle();
  for(const [weapon,hold] of Object.entries(weaponHolds)) {
    const prop=detachedWeapon({...configuration('p1'),weapon});
    assert.equal(prop.hold,hold);
    const reach=at=>{
      const p=new Vector3(...at);
      let best=Infinity;
      prop.model.traverse(o=>{
        if(!o.isMesh)return;
        const {position}=o.geometry.attributes,index=o.geometry.index;
        const at=i=>index?index.getX(i):i,count=index?index.count:position.count;
        for(let i=0;i<count;i+=3) {
          a.fromBufferAttribute(position,at(i)).applyMatrix4(o.matrixWorld);
          b.fromBufferAttribute(position,at(i+1)).applyMatrix4(o.matrixWorld);
          c.fromBufferAttribute(position,at(i+2)).applyMatrix4(o.matrixWorld);
          face.set(a,b,c).closestPointToPoint(p,near);
          best=Math.min(best,near.distanceTo(p));
        }
      });
      return best;
    };
    const {kind,at,radius}=hold.support;
    assert.ok(Math.abs(reach(at)-(kind==='bar'?radius:0))<.004,weapon+' support '+reach(at));
    if(hold.rest)assert.ok(reach(hold.rest)<.006,weapon+' rest '+reach(hold.rest));
    assert.ok(Math.abs(bounds(prop.model).max.x-hold.muzzle[0])<.012,weapon+' muzzle '+bounds(prop.model).max.x);
  }
});

test('the Z-6 comes apart at the barrel cluster',()=>{
  const config={...configuration('kitHeavy')};
  const [whole,body,spin]=[undefined,'body','spin'].map(part=>detachedWeapon(config,part).model);
  const at=new Vector3(...weaponHolds.rotary.spin.at),turning=bounds(spin);
  near(new Vector3(turning.max.x,0,0).add(new Vector3(at.x,0,0)),new Vector3(bounds(whole).max.x,0,0),1e-3,'reach');
  // Six barrels about a true axis, so any turn of 60 degrees looks the same.
  assert.ok(Math.abs(turning.max.y+turning.min.y)<1e-3&&Math.abs(turning.max.z+turning.min.z)<1e-3);
  const rotor=whole.getObjectByName('Rotary cluster').getWorldPosition(new Vector3());
  near(rotor,at,1e-3,'axis');
  const faces=o=>{let n=0;o.traverse(x=>{if(x.isMesh)n+=(x.geometry.index??x.geometry.attributes.position).count;});return n;};
  assert.equal(faces(body)+faces(spin),faces(whole));
  assert.throws(()=>detachedWeapon(configuration('p1'),'spin'));
});

test('the empty cradle takes the detached launcher',()=>{
  const config=configuration('kitArmor');
  const {slung}=detachedPack(config);
  const prop=detachedWeapon({...config,weapon:'rps6'}).model;
  const posed=createTrooper(config).model;
  const carried=posed.getObjectByName('Slung launcher'),pack=carried.parent;
  // Undo the display stance: the pack frame alone sets the relation.
  const frame=new Matrix4().makeTranslation(pack.position.clone().sub(landmark(packJoint)).multiplyScalar(UNIT))
    .multiply(new Matrix4().makeRotationFromEuler(pack.rotation)).multiply(new Matrix4().makeScale(UNIT,UNIT,UNIT));
  const sample=(root,name,m)=>{
    const o=root.getObjectByName(name);
    root.updateWorldMatrix(true,true);
    return o.getWorldPosition(new Vector3()).applyMatrix4(m);
  };
  const place=new Matrix4().compose(new Vector3(...slung.position),new Quaternion(...slung.quaternion),new Vector3(1,1,1));
  pack.updateWorldMatrix(true,true);
  const local=frame.multiply(pack.matrixWorld.clone().invert());
  for(const name of ['Vented tail','Launcher sight','Pistol grip'])
    near(sample(prop,name,place),sample(carried,name,local),1e-4,name);
});

test('the kit weapons and loads face outward',()=>{
  for(const id of kits) {
    const config=configuration(id);
    assert.ok(canDetach(config));
    assert.equal(facingAway(detachedPack(config).model).size,0,id);
  }
});
