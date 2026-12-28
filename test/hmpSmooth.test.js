import assert from 'node:assert/strict';
import test from 'node:test';
import {Vector3} from 'three';
import {configuration} from '../src/armory/catalog.js';
import {createMachine} from '../src/machines/index.js';
import {batchModel} from '../src/model/batch.js';
import {createTrooper} from '../src/model/index.js';
import {compareProportions,extent} from '../src/references/measure.js';
import {riggedSubject,profileFor} from '../src/rig/index.js';
import {origin} from '../src/rig/skin.js';
import {facingAway} from './facing.mjs';
import {inspectPose} from './rigChecks.mjs';

const smooth=(more={})=>({...configuration('hmp'),hull:'smooth',...more});

test('the smooth HMP keeps every joint in place, loaded, empty and with racks',()=>{
  for(const more of [{},{payload:'empty',wings:'level',aim:'down'},{bay:'b1'}]) {
    const [old,now]=['ribbed','smooth'].map(hull=>riggedSubject({...configuration('hmp'),...more,hull}));
    assert.deepEqual(now.rig.bones.map(b=>b.name),old.rig.bones.map(b=>b.name));
    now.rig.bones.forEach((b,i)=>{
      const [p,q]=[b,old.rig.bones[i]].map(o=>o.getWorldPosition(new Vector3()));
      assert.ok(p.distanceTo(q)*now.exportScale<.02,b.name);
    });
    for(const [key] of profileFor(smooth(more)).poses)
      for(const b of now.rig.bones.slice(1))if(!/cheek_yaw/.test(b.name))assert.ok(inspectPose(now,key).bounds(b.name).count>0,b.name);
  }
});

test('the smooth HMP keeps its size and measured proportions',()=>{
  const [a,b]=['ribbed','smooth'].map(hull=>createMachine(smooth({hull}))),k=b.exportScale;
  const [x,y]=[a,b].map(s=>extent(s.model));
  for(const end of ['min','max'])for(const e of ['x','y','z'])assert.ok(Math.abs(x[end][e]-y[end][e])*k<.03,end+' '+e+' '+(x[end][e]-y[end][e])*k);
  for(const r of compareProportions(b).rows)assert.ok(r.within,r.label+' '+r.value);
  // The stores clear the folding shields, as on the earlier hull.
  for(const side of ['Left','Right']) {
    const [rack,arm]=[' hardpoint',' outrigger'].map(n=>b.model.getObjectByName(side+n));
    assert.ok(!extent(rack).intersectsBox(extent(arm.getObjectByName('Outboard shield'))));
    assert.ok(origin(arm.getObjectByName('Wing pivot')).y<origin(arm).y);
  }
});

test('the smooth HMP shows no face from behind and stays in its budget',()=>{
  for(const detail of ['studio','light']) {
    assert.deepEqual([...facingAway(createTrooper(smooth({detail})).model).keys()],[]);
    const n=batchModel(createMachine(smooth({detail})).model).children.reduce((t,o)=>t+o.geometry.index.count/3,0);
    assert.ok(n<=(detail==='light'?72000:86000),detail+' '+n);
  }
});
