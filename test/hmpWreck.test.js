import test from 'node:test';
import assert from 'node:assert/strict';
import {Vector3} from 'three';
import {configuration} from '../src/armory/catalog.js';
import {createMachine} from '../src/machines/index.js';
import {createTrooper} from '../src/model/index.js';
import {riggedSubject} from '../src/rig/index.js';
import {facingAway} from './facing.mjs';

const spec=(more={})=>({...configuration('hmp'),hull:'smooth',condition:'wreck',...more});

test('the HMP wreck lies on the ground and keeps every joint',()=>{
  const intact=riggedSubject(spec({condition:'ready'})).rig.bones.map(b=>b.name),near=riggedSubject(spec()),far=riggedSubject(spec({detail:'light'}));
  assert.deepEqual(near.rig.bones.map(b=>b.name),intact);
  for(const [i,b] of near.rig.bones.entries())
    assert.ok(b.getWorldPosition(new Vector3()).distanceTo(far.rig.bones[i].getWorldPosition(new Vector3()))<1e-6,b.name);
  // Heights over the ground, in metres, sampled from the deck of the dish.
  const {model,exportScale}=createMachine(spec()),p=new Vector3();
  model.updateMatrixWorld(true);
  const range=name=>{
    let lo=99,hi=-99;
    model.getObjectByName(name).traverse(o=>{
      if(!o.isMesh)return;
      const a=o.geometry.attributes.position;
      for(let i=0;i<a.count;i++){const y=p.fromBufferAttribute(a,i).applyMatrix4(o.matrixWorld).y*exportScale;lo=Math.min(lo,y);hi=Math.max(hi,y);}
    });
    return [lo,hi];
  };
  const [low,high]=range('Repulsor hull');
  assert.ok(low>-.5&&low<.1,'rim '+low);
  assert.ok(high>1.6&&high<2.6,'deck '+high);
  // The nose is dug in, but the gun balls still show.
  assert.ok(range('Forward pod')[0]<-.4);
  for(const n of ['Left turret','Right turret'])assert.ok(range(n)[1]>.1,n);
});

test('the wreck has three openings and no inside-out part',()=>{
  const count=c=>createMachine(c).model.getObjectsByProperty('name','Torn opening').length;
  assert.equal(count(spec({condition:'ready'})),0);
  assert.equal(count(spec()),3);
  for(const detail of ['studio','light'])assert.deepEqual([...facingAway(createTrooper(spec({detail})).model).keys()],[],detail);
});
