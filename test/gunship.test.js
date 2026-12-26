import test from 'node:test';
import assert from 'node:assert/strict';
import {Box3,Vector3} from 'three';
import {UNIT} from '../src/model/materials.js';
import {riggedSubject} from '../src/rig/index.js';
import {poseBatch} from '../src/rig/pose.js';
import {physicalScale} from '../src/model/vehicleScale.js';
import {configuration} from '../src/armory/catalog.js';
import {createMachine} from '../src/machines/index.js';
import {compareProportions} from '../src/references/measure.js';
import {project} from '../src/references/gunship.js';

test('LAAT/i landmarks in the supplied open-cage front three-quarter view',()=>{
  // Image points from the supplied 596 by 335 render, read at the centers
  // of the bearings and muzzles. The front left lamp and opposite rear lamp
  // are the nearest geometry landmarks to the two apparent outer corners.
  const ship=createMachine({...configuration('laat'),doors:'open'});
  const frame=ship.model.getObjectByName('LAAT/i');
  const inv=frame.matrixWorld.clone().invert();
  const points=[
    ['Navigation lamp',0,49,175],['Navigation lamp',3,560,196],
    ['Wing turret',0,108,154],['Wing turret',1,504,166],
    ['Side turret',0,120,216],['Side turret',1,341,228],
    ['Launcher muzzle',0,176,58],['Launcher muzzle',1,276,56],
    ['Chin cannon',0,139,253],['Chin cannon',1,198,261]
  ];
  let squared=0;
  for(const [name,i,x,y] of points) {
    const p=frame.getObjectsByProperty('name',name)[i].getWorldPosition(new Vector3()).applyMatrix4(inv);
    const [u,v]=project(p,'open');
    const error=Math.hypot(x-u,y-v);
    assert.ok(error<8,name+' '+i+' off by '+error.toFixed(1)+' pixels');
    squared+=error**2;
  }
  assert.ok(Math.sqrt(squared/points.length)<5);
  const {rows}=compareProportions(ship);
  assert.equal(rows.length,8);
  for(const row of rows)assert.ok(row.within,row.label);
  // Keep both spans and camera points live. This should catch a hull
  // regression even when the independent wing and gun pivots still agree.
  frame.getObjectByName('Pilot well').position.z-=65;
  const moved=compareProportions(ship);
  assert.equal(moved.rows.find(r=>r.label==='Glass past muzzle').within,false);
});

test('LAAT/i passenger space and stores respond independently to the five equipment controls',()=>{
  function check(changes) {
    const {model}=createMachine({...configuration('laat'),...changes});
    const count=name=>model.getObjectsByProperty('name',name).length;
    const {crew,load,doors,ramp,pods}=changes;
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
  // The swept tail already extends most of the way back when closed.
  // With the new sill, opening adds about 79 cm of horizontal reach.
  const down=bounds(posed,lookup('ramp')),up=bounds(neutral,lookup('ramp'));
  assert.ok(Math.abs(down.min.y/display)<.4,'landing edge within 4 mm of the studio floor');
  assert.ok(Math.abs((up.min.z-down.min.z)/display-79)<1,'deployed reach');
  const top=(b,name)=>bounds(b,lookup(name)).max.y;
  for(const key of ['canopy_forward','canopy_aft'])assert.ok(top(posed,key)>top(neutral,key)+.07);
  rig.bones.forEach((bone,i)=>assert.ok(bone.matrixWorld.equals(rest[i]),bone.name));
  const restore=physicalScale(neutral,model.userData.dimensions,rig);
  const wide=new Box3().setFromObject(neutral).getSize(new Vector3()).x;
  assert.ok(Math.abs(wide-17.55)<.011,'wingspan with navigation lights '+wide);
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
