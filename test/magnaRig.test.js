import assert from 'node:assert/strict';
import test from 'node:test';
import {Vector3} from 'three';
import {configuration} from '../src/armory/catalog.js';
import {UNIT} from '../src/model/materials.js';
import {spacing} from '../src/machines/electrostaff.js';
import {extent} from '../src/references/measure.js';
import {detachedWeapon,profileFor,riggedSubject} from '../src/rig/index.js';
import {origin} from '../src/rig/skin.js';
import {inspectPose} from './rigChecks.mjs';

const fits=['bare','hood','cloak'].flatMap(mantle=>
  ['active','staff'].map(weapon=>({...configuration('magna'),mantle,weapon})));

test('both electrostaff exports reproduce the whole shaft in right grip space',()=>{
  for(const weapon of ['active','staff']) {
    const config={...configuration('magna'),weapon};
    const attached=riggedSubject(config),loose=detachedWeapon(config);
    const basis=attached.rig.bone('grip_r').matrixWorld.clone().invert();
    const held=extent(attached.weapon,o=>o.name==='Staff grip',basis);
    const isolated=extent(loose.weapon);
    assert.equal(attached.exportScale,loose.exportScale);
    for(const key of ['min','max'])assert.ok(held[key].distanceTo(isolated[key])<1e-6);
    assert.ok(Math.abs((held.max.x+held.min.x)/2-spacing*UNIT)<1e-6);
    assert.ok(Math.abs((held.max.x-held.min.x)*loose.exportScale-2.033)<.002);
    assert.equal(loose.model.getObjectsByProperty('name','Finger').length,0);
    assert.equal(loose.model.getObjectsByProperty('name','Arc discharge').length,weapon==='active'?2:0);
  }
});

test('the staff stays on both grips and the elbows turn on their pins',()=>{
  for(const config of fits)for(const [pose] of profileFor(config).poses) {
    const {rig,weapon}=riggedSubject(config);
    assert.equal(rig.rules.get(weapon),'grip_r');
    const elbows=['_r','_l'].map(side=>rig.bone('elbow'+side).quaternion.clone());
    rig.testPose(pose);
    const offset=rig.bone('grip_r').matrixWorld.clone().invert().multiply(rig.bone('grip_l').matrixWorld);
    const ideal=offset.clone().makeTranslation(spacing*2*UNIT,0,0);
    assert.ok(offset.elements.every((v,i)=>Math.abs(v-ideal.elements[i])<1e-7),pose+' grip drift');
    for(const [i,side] of ['_r','_l'].entries()) {
      const elbow=rig.bone('elbow'+side);
      const axis=new Vector3(1,0,0).transformDirection(elbow.matrixWorld);
      const delta=elbows[i].invert().multiply(elbow.quaternion);
      assert.ok(Math.hypot(delta.y,delta.z)<1e-7);
      for(const [link,length] of [['shoulder',181],['wrist',174]]) {
        const dir=origin(rig.bone(link+side)).sub(origin(elbow));
        assert.ok(Math.abs(dir.length()-length)<1e-6&&Math.abs(dir.dot(axis))<1e-6);
      }
    }
  }
});

test('only the spindle, cables and cape blend and the support foot stays planted',()=>{
  for(const config of fits) {
    const subject=riggedSubject(config),{rig}=subject;
    const cape=config.mantle==='cloak';
    assert.equal(rig.bones.length,cape?45:41);
    for(const [key] of profileFor(config).poses) {
      const {blends,bounds,at}=inspectPose(subject,key);
      assert.equal(blends.size,cape?9:5);
      for(const pair of blends) {
        const [a,b]=pair.split(' ');
        assert.equal(rig.bone(b).parent.name,a);
        assert.match(b,/^(waist_0[1-4]|chest|cape_0[1-4])$/);
      }
      for(const bone of rig.bones.slice(1))assert.ok(bounds(bone.name).count>0,bone.name);
      for(const end of ['toe','ankle']) {
        assert.ok(Math.abs(bounds(end+'_r').minY)<1e-6);
        const y=bounds(end+'_l').minY;
        assert.ok(key==='step'?y>.09:Math.abs(y)<1e-6,key+' '+end+' '+y);
      }
      if(key==='aim')assert.ok(at('grip_r').y>rig.bone('grip_r').getWorldPosition(new Vector3()).y+.12);
      if(cape&&key==='guard')assert.ok(at('cape_04').z<at('cape_01').z-.46);
    }
  }
});
