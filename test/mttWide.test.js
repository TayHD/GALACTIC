import assert from 'node:assert/strict';
import test from 'node:test';
import {Vector3} from 'three';
import {configuration} from '../src/armory/catalog.js';
import {createMachine} from '../src/machines/index.js';
import {batchModel} from '../src/model/batch.js';
import {chassisScale} from '../src/model/exportScale.js';
import {createTrooper} from '../src/model/index.js';
import {compareProportions,extent} from '../src/references/measure.js';
import {riggedSubject,profileFor} from '../src/rig/index.js';
import {facingAway} from './facing.mjs';
import {inspectPose} from './rigChecks.mjs';

const wide=(more={})=>({...configuration('mtt'),hull:'wide',...more}),k=chassisScale('mtt');

test('the wide MTT keeps every joint of the doors, rack and guns in place',()=>{
  for(const load of ['closed','empty','half','full']) {
    const [old,now]=['narrow','wide'].map(hull=>riggedSubject(wide({load,hull})));
    assert.deepEqual(now.rig.bones.map(b=>b.name),old.rig.bones.map(b=>b.name));
    now.rig.bones.forEach((b,i)=>{
      const [p,q]=[b,old.rig.bones[i]].map(o=>o.getWorldPosition(new Vector3()));
      assert.ok(p.distanceTo(q)<1e-9,b.name);
    });
    if(load==='closed'||load==='full')for(const [key] of profileFor(wide({load})).poses) {
      const pose=inspectPose(now,key);
      for(const b of now.rig.bones.slice(1))assert.ok(pose.bounds(b.name).count>0,b.name);
    }
  }
});

test('the wide MTT spreads its wings at the same length and stands clear of the ground',()=>{
  const [a,b]=['narrow','wide'].map(hull=>extent(createMachine(wide({hull})).model));
  assert.ok(Math.abs((b.max.z-b.min.z)-(a.max.z-a.min.z))*k<.12);
  const width=(b.max.x-b.min.x)*k,height=(b.max.y-b.min.y)*k;
  assert.ok(width>14.5&&width<15.5,width);
  assert.ok(height>12.6&&height<13.6,height);
  assert.ok(b.min.y>0);
});

test('the loaded rack slides through the wide nose without touching it',()=>{
  const {model}=createMachine(wide({load:'full'}));
  const rack=extent(model.getObjectByName('Deployment rack')),nose=model.getObjectsByProperty('name','Cheek housing').map(o=>extent(o));
  for(const n of nose)assert.ok(!rack.intersectsBox(n));
});

test('the wide MTT shows no face from behind and stays in its budget',()=>{
  for(const detail of ['studio','light']) {
    assert.deepEqual([...facingAway(createTrooper(wide({detail})).model).keys()],[]);
    const n=batchModel(createMachine(wide({detail})).model).children.reduce((t,o)=>t+o.geometry.index.count/3,0);
    assert.ok(n<=110000,detail+' '+n);
  }
});

test('the reference panel opens for the wide MTT, which has no measures yet',()=>{
  assert.deepEqual(compareProportions(createMachine(wide())).rows,[]);
});
