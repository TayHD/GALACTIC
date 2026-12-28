import assert from 'node:assert/strict';
import test from 'node:test';
import {Box3,Matrix4,Quaternion,Vector3} from 'three';
import {configuration} from '../src/armory/catalog.js';
import {createTrooper} from '../src/model/index.js';
import {UNIT} from '../src/model/materials.js';
import {canDetach,detachedPack,detachedWeapon,packJoint,riggedSubject} from '../src/rig/index.js';
import {landmark} from '../src/rig/mannequin.js';
import {facingAway} from './facing.mjs';

const kits=['kitHeavy','kitArmor'];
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
    assert.ok(b.max.z>-.21&&b.min.z>-.5,id+' stands off the back');
  }
  assert.throws(()=>detachedPack(configuration('p1')));
});

test('the loads differ in outline from above',()=>{
  const [drums,rockets]=kits.map(id=>bounds(detachedPack(configuration(id)).model));
  // Magazines pass the shoulders on both sides. Rockets rise on the left.
  assert.ok(drums.max.x>.3&&drums.min.x<-.3);
  assert.ok(Math.abs(drums.max.x+drums.min.x)<.01);
  assert.ok(rockets.max.x>.24&&rockets.min.x>-.2);
  const model=createTrooper(configuration('kitArmor')).model;
  const tube=bounds(model.getObjectByName('Slung launcher'));
  assert.ok(tube.max.x-tube.min.x>.95,'the launcher spans the back');
  assert.ok(tube.max.y>1.75&&tube.min.y>.75,'the launcher clears the ground');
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
