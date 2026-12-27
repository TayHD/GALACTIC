import test from 'node:test';
import assert from 'node:assert/strict';
import {Box3,Raycaster,Vector3} from 'three';
import {UNIT} from '../src/model/materials.js';
import {riggedSubject} from '../src/rig/index.js';
import {poseBatch} from '../src/rig/pose.js';
import {physicalScale} from '../src/model/vehicleScale.js';
import {configuration} from '../src/armory/catalog.js';
import {createMachine} from '../src/machines/index.js';
import {compareProportions,extent} from '../src/references/measure.js';

test('LAAT/i hardpoints and silhouettes against the measured 17.40 m airframe',()=>{
  const ship=createMachine({...configuration('laat'),doors:'open'});
  const frame=ship.model.getObjectByName('LAAT/i');
  const inv=frame.matrixWorld.clone().invert();
  // Centimeter coordinates from the orthographic survey. Allow for the
  // faceted reference spheres, the bore lip and the rounded tip lamp.
  for(const [name,x,y,z] of [
    ['Wing turret',713.5,211.3,-165.8],['Side turret',313.6,103.1,323.6],
    ['Launcher muzzle',138.1,546.1,300.3],['Chin cannon',68.2,67.1,632]
  ]) {
    const stations=frame.getObjectsByProperty('name',name);
    assert.equal(stations.length,2,name);
    stations.forEach((part,i)=>{
      const p=part.getWorldPosition(new Vector3()).applyMatrix4(inv);
      assert.ok(p.distanceTo(new Vector3(i?x:-x,y,z))<2,name+' '+i+' '+p.toArray());
    });
  }
  const hull=extent(frame,()=>false,frame);
  assert.ok(Math.abs(hull.max.y-598.6)<3);
  assert.ok(hull.min.y>=0&&hull.min.y<2);
  assert.ok(Math.abs(hull.max.z-828.6)<3&&Math.abs(hull.min.z+791.2)<4);
  for(const [key,y,z] of [['Pilot well',358.5,671.1],['Gunner well',426.2,475.7]]) {
    const glass=frame.getObjectByName(key).getObjectByName('Smoke glass');
    const bounds=extent(glass,()=>false,frame);
    assert.ok(Math.abs(bounds.max.y-y)<9,key+' crown');
    assert.ok(Math.abs(bounds.max.z-z)<8,key+' reach');
  }
  const {rows}=compareProportions(ship);
  assert.equal(rows.length,8);
  for(const row of rows)assert.ok(row.within,row.label+' '+row.value);
  // Test the canopy projection separately from its pivot and the fixed
  // center spacings. Shortening the deck must change the readout.
  frame.getObjectByName('Pilot well').position.z-=65;
  const moved=compareProportions(ship);
  assert.equal(moved.rows.find(r=>r.label==='Glass past chin').within,false);
});

function passengerClearance(model,doors) {
  const frame=model.getObjectByName('LAAT/i');
  const inv=frame.matrixWorld.clone().invert();
  const p=new Vector3();
  // Body and helmet envelopes for two files 72 cm off the centerline.
  // The open check also spans the sill and the moving panel stack.
  frame.traverse(o=>{
    if(!o.isMesh)return;
    const world=inv.clone().multiply(o.matrixWorld);
    const v=o.geometry.attributes.position;
    for(let i=0;i<v.count;i++) {
      p.fromBufferAttribute(v,i).applyMatrix4(world);
      if(p.y<66||p.y>249)continue;
      const x=Math.abs(p.x);
      const inside=x<(p.y<232?105:98)&&p.z>-278&&p.z<175;
      const exit=doors==='open'&&x<245&&p.y>82&&p.z>-85&&p.z<200;
      if(inside||exit)assert.fail(o.parent.name+' obstructs bay '+p.toArray());
    }
  });
}

test('LAAT/i passenger space and stores respond independently to the five equipment controls',()=>{
  function check(changes) {
    const {model}=createMachine({...configuration('laat'),...changes});
    const count=name=>model.getObjectsByProperty('name',name).length;
    const {crew,load,doors,ramp,pods}=changes;
    passengerClearance(model,doors);
    assert.equal(count('Flight crew'),crew==='pair'?2:0);
    assert.equal(count('Wing rocket'),load==='loaded'?8:0);
    assert.equal(count('Release rail'),8);
    assert.equal(count('Wing turret'),2);
    assert.equal(count('Side turret'),pods==='four'?2:0);
    assert.equal(count('Beam elevation'),pods==='four'?4:2);
    assert.equal(count('Slung DC-15S'),0);
    assert.equal(count('Forward leaf'),2);
    assert.equal(count('Aft leaf'),2);
    const z=model.getObjectByName('Forward leaf').position.z;
    assert.ok(Math.abs(z-({shut:0,half:-178,open:-356})[doors])<.01);
    assert.equal(model.getObjectByName('Loading ramp').rotation.x<-1.5,ramp==='lower');
  }
  check({doors:'shut',ramp:'up',pods:'four',crew:'pair',load:'empty'});
  check({doors:'half',ramp:'lower',pods:'wing',crew:'empty',load:'loaded'});
  check({doors:'open',ramp:'up',pods:'four',crew:'pair',load:'loaded'});
});

function bounds(batch,index) {
  const box=new Box3(),p=new Vector3();
  for(const mesh of batch.children) {
    const {position,skinIndex,skinWeight}=mesh.geometry.attributes;
    for(let i=0;i<position.count;i++) {
      if(skinIndex.getX(i)!==index)continue;
      assert.equal(skinWeight.getX(i),1);
      box.expandByPoint(p.fromBufferAttribute(position,i));
    }
  }
  assert.ok(!box.isEmpty(),'No vertices at '+index);
  return box;
}

test('boarding pose moves the actual leaf and ramp geometry. Export restores the rest transforms',()=>{
  const subject=riggedSubject({...configuration('laat'),doors:'shut'});
  const {rig,model}=subject;
  assert.equal(rig.bones.length,31);
  const lookup=key=>rig.lookup.get(key).index;
  const neutral=poseBatch(subject);
  const rest=rig.bones.map(j=>j.matrixWorld.clone());
  const posed=poseBatch(subject,'service');
  const display=model.userData.dimensions.display*UNIT;
  for(const [label,dx,dz] of [['door_forward_l',25,-356],['door_forward_r',-25,-356],['door_aft_l',0,-61]]) {
    const a=bounds(neutral,lookup(label)),b=bounds(posed,lookup(label));
    const delta=b.min.clone().sub(a.min).divideScalar(display);
    assert.ok(delta.distanceTo(new Vector3(dx,0,dz))<.001,label);
    assert.ok(b.max.sub(a.max).divideScalar(display).distanceTo(delta)<.001,label);
  }
  // The new 352 cm panel adds 75 cm of reach beyond the closed tail.
  const down=bounds(posed,lookup('ramp')),up=bounds(neutral,lookup('ramp'));
  assert.ok(Math.abs(down.min.y/display)<.4,'landing edge within 4 mm of the studio floor');
  assert.ok(Math.abs((up.min.z-down.min.z)/display-75)<1,'deployed reach');
  const top=(b,name)=>bounds(b,lookup(name)).max.y;
  for(const key of ['canopy_forward','canopy_aft'])assert.ok(top(posed,key)>top(neutral,key)+.07);
  rig.bones.forEach((bone,i)=>assert.ok(bone.matrixWorld.equals(rest[i]),bone.name));
  const restore=physicalScale(neutral,model.userData.dimensions,rig);
  const wide=new Box3().setFromObject(neutral).getSize(new Vector3()).x;
  assert.ok(Math.abs(wide-17.4)<.011,'wingspan with navigation lights '+wide);
  assert.ok(rig.bone('ramp').getWorldPosition(new Vector3()).distanceTo(new Vector3(0,.55,-3.32))<1e-6);
  assert.ok(rig.bone('root').position.length()<1e-7);
  for(const bone of rig.bones)assert.deepEqual(bone.scale.toArray(),[1,1,1]);
  restore();
  rig.bones.forEach((bone,i)=>assert.ok(bone.matrixWorld.equals(rest[i]),bone.name));
});

test('flight can close a deployed, uncrewed gunship without missing optional joints',()=>{
  const subject=riggedSubject({...configuration('laat'),load:'empty',crew:'empty',pods:'wing',ramp:'lower',doors:'open'});
  const {rig}=subject;
  assert.equal(rig.bones.length,19);
  const batch=poseBatch(subject,'flight');
  assert.equal(batch.userData.joints.length,19);
  const index=key=>rig.lookup.get(key).index;
  assert.ok(bounds(batch,index('ramp')).max.y>.59);
  for(const key of ['chin_l_pitch','chin_r_pitch','wing_l_pitch','wing_r_pitch','tail_pitch']) {
    assert.ok(bounds(batch,index(key)).getSize(new Vector3()).length()>.12);
  }
});

test('LAAT/i skin, doors, roof and launcher crowns face outward',()=>{
  // The studio lights both sides of a face. A baked export does not. Fire
  // at the airframe from outside and compare the shading normal it meets.
  const {model}=createMachine({...configuration('laat'),doors:'shut',pods:'wing'});
  const frame=model.getObjectByName('LAAT/i');
  const shoot=(from,to)=>{
    const a=frame.localToWorld(new Vector3(...from)),b=frame.localToWorld(new Vector3(...to));
    const ray=new Raycaster(a,b.sub(a).normalize());
    const hit=ray.intersectObject(frame).find(h=>!h.object.material.transparent);
    assert.ok(hit,'Miss from '+from);
    const {normal}=hit.object.geometry.attributes;
    const n=new Vector3().fromBufferAttribute(normal,hit.face.a).transformDirection(hit.object.matrixWorld);
    assert.ok(n.dot(ray.ray.direction)<0,hit.object.parent.name+' / '+hit.object.material.name+' faces inward from '+from);
  };
  for(const s of [-1,1]) {
    for(const y of [90,150,210])for(const z of [-215,-190,-125,50,65,180,460,540])shoot([s*600,y,z],[0,y,z]);
    for(const z of [-80,20,140,480])shoot([s*600,420,z],[0,330,z]);
    for(const z of [40,120])shoot([s*140,900,z],[s*140,546,z]);
    shoot([s*500,-300,-200],[s*500,300,-200]);
  }
  for(const z of [-60,60,160])shoot([30,900,z],[30,300,z]);
  for(const x of [-60,60])shoot([x,170,1100],[x,170,600]);
});
