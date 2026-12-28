import assert from 'node:assert/strict';
import test from 'node:test';
import {DoubleSide,Raycaster,Vector3} from 'three';
import {configuration} from '../src/armory/catalog.js';
import {createMachine} from '../src/machines/index.js';
import {createTrooper} from '../src/model/index.js';
import {extent} from '../src/references/measure.js';
import {riggedSubject} from '../src/rig/index.js';
import {breach} from '../src/vehicles/mttDamage.js';
import {facingAway} from './facing.mjs';

const spec=(condition,more={})=>({...configuration('mtt'),hull:'wide',condition,...more});
const bones=s=>s.rig.bones.map(b=>[b.name,b.parent?.name]);
const count=(c,name)=>createMachine(c).model.getObjectsByProperty('name',name).length;

test('damage keeps the rig, the doors and the hover of the wide MTT',()=>{
  const [a,b]=['ready','damaged'].map(c=>riggedSubject(spec(c)));
  assert.deepEqual(bones(b),bones(a));
  b.rig.bones.forEach((q,i)=>assert.ok(q.getWorldPosition(new Vector3()).distanceTo(a.rig.bones[i].getWorldPosition(new Vector3()))<1e-9,q.name));
  const [x,y]=['ready','damaged'].map(c=>{const s=createMachine(spec(c)),e=extent(s.model);return [e.min,e.max].flatMap(v=>v.toArray().map(n=>n*s.exportScale));});
  // Torn metal may stand out half a metre. Nothing hangs lower.
  assert.ok(Math.abs(x[1]-y[1])<.02);
  x.forEach((n,i)=>assert.ok(Math.abs(n-y[i])<.5,i+' '+n+' '+y[i]));
});

test('the wreck lies on the ground with every joint and its cargo spilled',()=>{
  for(const load of ['closed','full'])assert.deepEqual(bones(riggedSubject(spec('wreck',{load}))),bones(riggedSubject(spec('ready',{load}))));
  const s=createMachine(spec('wreck')),k=s.exportScale,m=s.model;m.updateMatrixWorld(true);
  const low=extent(m).min.y*k;assert.ok(low<0&&low>-1.3,'floor '+low);
  for(const name of ['Spilled B1','Broken rack','Upper hatch'])for(const o of m.getObjectsByProperty('name',name)) {
    const y=extent(o).min.y*k;assert.ok(y<0&&y>-.3,name+' '+y);
  }
  assert.equal(count(spec('wreck'),'Spilled B1'),18);
  assert.equal(count(spec('ready'),'Torn opening'),0);
  assert.equal(count(spec('damaged'),'Torn opening'),3);
  assert.equal(count(spec('wreck'),'Torn opening'),5);
});

test('a person can walk into the breach and stand behind the hull',()=>{
  for(const detail of ['studio','light']) {
    const {model,exportScale:k}=createMachine(spec('wreck',{detail}));model.updateMatrixWorld(true);
    model.traverse(o=>{if(o.isMesh)o.material.side=DoubleSide;});
    const hull=model.getObjectByName('MTT'),K=1700/35.94,ray=new Raycaster(),z=breach.at[2];
    const free=(from,to)=>{
      const a=hull.localToWorld(new Vector3(...from).multiplyScalar(K)),b=hull.localToWorld(new Vector3(...to).multiplyScalar(K));
      ray.set(a,b.clone().sub(a).normalize());ray.far=a.distanceTo(b);
      return !ray.intersectObject(model,true).length;
    };
    // The hull has sunk 0.82 m, so the ground is near that height here.
    for(const y of [1.5,2.0,2.7])for(const side of [-.3,0,.3])
      assert.ok(free([9,y,z+side],[4.6,y,z+side]),detail+' way in '+y+' '+side);
    for(const y of [1.5,2.0,2.7])for(let i=0;i<12;i++) {
      const a=i/12*Math.PI*2;assert.ok(free([5,y,z],[5+.4*Math.cos(a),y,z+.4*Math.sin(a)]),detail+' room '+y);
    }
    assert.ok(k>0);
  }
});

test('no torn part of the MTT shows its face from behind',()=>{
  for(const condition of ['damaged','wreck'])for(const detail of ['studio','light'])
    assert.deepEqual([...facingAway(createTrooper(spec(condition,{detail})).model).keys()],[],condition+' '+detail);
});
