import assert from 'node:assert/strict';
import test from 'node:test';
import {Vector3} from 'three';
import {configuration} from '../src/armory/catalog.js';
import {references} from '../src/armory/sources.js';
import {createMachine} from '../src/machines/index.js';
import {compareProportions,extent} from '../src/references/measure.js';
import {origin} from '../src/rig/skin.js';
import {canDetach,detachedWeapon} from '../src/rig/index.js';

test('both command chassis keep their pin spacing, link lengths and published heights',()=>{
  for(const id of ['tactical','superTac']) {
    const sup=id==='superTac';
    const gear=sup?['none','pistol','staff']:['none','pistol'];
    const baseline=[];
    for(const posture of ['rest','point'])for(const weapon of gear) {
      const config={...configuration(id),posture,weapon};
      const subject=createMachine(config),{model,head,exportScale}=subject;
      const {rows}=compareProportions(subject);
      const {body,keys}=references(sup&&weapon==='pistol'?'superTacArmed':id,config);
      assert.ok(body.length>=3);
      const height=extent(head).max.y*exportScale;
      assert.ok(Math.abs(height-(sup?1.94:1.93))<.0001,height+' m');
      const chassis=rows.filter(r=>!r.unit);
      assert.equal(chassis.length,13);
      for(const row of rows)assert.ok(keys.includes(row.study)&&row.within,id+' '+row.label+' '+row.value);
      if(!baseline.length)baseline.push(...chassis.map(r=>r.value));
      for(const [i,r] of chassis.entries())assert.ok(Math.abs(r.value-baseline[i])<1e-7);
      for(const side of ['Left','Right']) {
        const arm=model.getObjectByName(side+' arm'),leg=model.getObjectByName(side+' locomotor');
        const elbow=arm.getObjectByName('Forearm');
        const hinge=elbow.getObjectByName('Hinge');
        const axis=new Vector3(1,0,0).transformDirection(hinge.matrixWorld);
        for(const [name,length] of [['Shoulder bearing',sup?158:166],['Wrist bearing',sup?216:207]]) {
          const v=origin(arm.getObjectByName(name)).sub(origin(hinge));
          assert.ok(Math.abs(v.length()-length)<1e-6&&Math.abs(axis.dot(v))<1e-6,side+' '+name);
        }
        const shoe=leg.getObjectByName('Pedal');
        for(const part of [shoe,shoe.getObjectByName('Toe')])assert.ok(Math.abs(extent(part).min.y)<1e-6);
      }
    }
  }
});

test('command equipment matches the mounted grip and keeps its physical size',()=>{
  let pistol;
  for(const [id,weapon] of [['tactical','pistol'],['superTac','pistol'],['superTac','staff']]) {
    const spec={...configuration(id),weapon};
    assert.ok(canDetach(spec));
    const carrier=createMachine(spec),loose=detachedWeapon(spec);
    const held=extent(carrier.weapon,undefined,carrier.weapon.matrixWorld.clone().invert());
    const body=extent(loose.weapon,undefined,loose.model.matrixWorld.clone().invert());
    for(const edge of ['min','max'])assert.ok(held[edge].distanceTo(body[edge])<1e-5);
    assert.equal(carrier.exportScale,loose.exportScale);
    assert.ok(!loose.model.getObjectByName('Manipulator'));
    const size=extent(loose.weapon).getSize(new Vector3()).multiplyScalar(loose.exportScale);
    if(weapon==='pistol') {
      if(pistol)assert.ok(pistol.distanceTo(size)<1e-6);
      pistol=size;
      assert.ok(size.x>.43&&size.x<.44);
      assert.equal(references(id,spec).parts[0].keys.length,1);
    } else {
      const other=detachedWeapon(configuration('magnaBare'));
      const length=extent(other.weapon).getSize(new Vector3()).x*other.exportScale;
      assert.ok(Math.abs(size.x-length)<1e-6);
    }
  }
  assert.ok(!canDetach(configuration('tactical')));
  assert.ok(!canDetach(configuration('superTac')));
});
