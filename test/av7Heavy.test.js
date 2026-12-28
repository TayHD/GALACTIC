import test from 'node:test';
import assert from 'node:assert/strict';
import {Vector3} from 'three';
import {configuration} from '../src/armory/catalog.js';
import {references,studies} from '../src/armory/sources.js';
import {createMachine} from '../src/machines/index.js';
import {UNIT} from '../src/model/materials.js';
import {compareProportions} from '../src/references/measure.js';
import {riggedSubject} from '../src/rig/index.js';
import {poseBatch} from '../src/rig/pose.js';
import {walkerMeters} from '../src/vehicles/atteFrame.js';
import {gun} from '../src/vehicles/av7Frame.js';

const rigged=(o={})=>riggedSubject({...configuration('av7Heavy'),...o});
const meters=v=>v*walkerMeters/UNIT;
const joint=(b,n)=>b.userData.joints.find(j=>j.name===n).position;

test('the AV-7 matches four separate studies and the measured broadside',()=>{
  assert.equal(new Set(references('av7Heavy').body.map(k=>studies[k].url)).size,4);
  const {rows}=compareProportions(createMachine({...configuration('av7Heavy'),bearing:'level'}));
  assert.equal(rows.length,5);
  for(const row of rows)assert.ok(row.within,row.label+' '+row.value);
});

test('the gun aims, recoils along its bore and stands on eight spades',()=>{
  const level={bearing:'level',crew:'empty'},rest=poseBatch(rigged(level));
  const m=joint(rest,'muzzle');
  assert.ok(Math.abs(meters(m.z)-gun.muzzle)<.01&&Math.abs(meters(m.y)-gun.bore)<.01);
  const high=poseBatch(rigged(level),'high'),low=poseBatch(rigged(level),'low');
  assert.ok(joint(high,'muzzle').y>m.y&&joint(low,'muzzle').y<m.y);
  assert.ok(joint(poseBatch(rigged(level),'slew'),'muzzle').x>0,'positive yaw turns to the left, +X');
  // Recoil keeps the tube on its bore at any elevation.
  for(const bearing of ['level','raised','high']) {
    const a=poseBatch(rigged({bearing,crew:'empty'})),b=poseBatch(rigged({bearing,crew:'empty'}),'fire');
    const back=joint(b,'muzzle').clone().sub(joint(a,'muzzle')),bore=joint(a,'muzzle').clone().sub(joint(a,'recoil')).normalize();
    assert.ok(Math.abs(meters(back.length())-gun.recoil)<.01,bearing);
    assert.ok(back.normalize().dot(bore)<-.999,bearing);
  }
  const p=new Vector3(),low4=[9,9,9,9];
  for(const {geometry:{attributes:{position}}} of rest.children)for(let i=0;i<position.count;i++) {
    p.fromBufferAttribute(position,i);
    if(Math.abs(meters(p.x))>3){const k=(p.x>0?1:0)+(p.z>0?2:0);low4[k]=Math.min(low4[k],meters(p.y));}
  }
  for(const y of low4)assert.ok(Math.abs(y)<.02,'foot '+y);
});
