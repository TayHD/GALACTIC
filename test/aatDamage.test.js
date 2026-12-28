import test from 'node:test';
import assert from 'node:assert/strict';
import {Vector3} from 'three';
import {configuration} from '../src/armory/catalog.js';
import {createMachine} from '../src/machines/index.js';
import {createTrooper} from '../src/model/index.js';
import {batchModel} from '../src/model/batch.js';
import {physicalScale} from '../src/model/vehicleScale.js';
import {riggedSubject} from '../src/rig/index.js';
import {facingAway} from './facing.mjs';
import {sweepGap} from './sweepGap.mjs';

const spec=(condition,more={})=>({...configuration('aat'),hull:'low',condition,...more});
function measure(config) {
  const s=riggedSubject(config),b=batchModel(s.model,true,s.rig);
  if(s.model.userData.dimensions)physicalScale(b,s.model.userData.dimensions,s.rig);
  b.updateMatrixWorld(true);
  const lo=[9,9,9],hi=[-9,-9,-9],p=new Vector3();let tris=0;
  b.traverse(o=>{
    if(!o.isMesh)return;
    const a=o.geometry.attributes.position;tris+=o.geometry.index.count/3;
    for(let i=0;i<a.count;i++)p.fromBufferAttribute(a,i).applyMatrix4(o.matrixWorld).toArray().forEach((v,k)=>{lo[k]=Math.min(lo[k],v);hi[k]=Math.max(hi[k],v);assert.ok(Number.isFinite(v));});
  });
  return {s,lo,hi,tris,scale:createMachine(config).exportScale};
}

test('damage keeps the rig, the size and the hover of the low tank',()=>{
  const a=measure(spec('ready')),b=measure(spec('damaged')),names=x=>x.s.rig.bones.map(q=>[q.name,q.parent?.name,...q.getWorldPosition(new Vector3()).toArray().map(v=>v.toFixed(5))]);
  assert.deepEqual(names(b),names(a));
  // Torn metal may stand out a hand's width. Nothing hangs lower.
  assert.ok(Math.abs(b.lo[1]-a.lo[1])*a.scale<.02);
  for(const k of [0,2])assert.ok((a.lo[k]-b.lo[k])*a.scale<.2&&(b.hi[k]-a.hi[k])*a.scale<.2);
  // The turret still turns the full circle.
  const gap=sweepGap(createMachine(spec('damaged')));
  for(let d=-180;d<180;d+=12)assert.ok(gap('turret',d*Math.PI/180)>.03,'turret '+d);
});

test('the wreck lies on the ground with the same joints',()=>{
  const a=measure(spec('ready')),b=measure(spec('wreck'));
  assert.deepEqual(b.s.rig.bones.map(q=>q.name),a.s.rig.bones.map(q=>q.name));
  const m=v=>v*a.scale;
  assert.ok(m(b.lo[1])>-.16&&m(b.lo[1])<0,'floor '+m(b.lo[1]));
  // The turret has come down with the hull.
  const y=(x,n)=>m(x.s.rig.bone(n).getWorldPosition(new Vector3()).y);
  assert.ok(y(a,'turret')-y(b,'turret')>.5,y(b,'turret'));
  const far=measure(spec('wreck',{detail:'light'}));
  for(const [i,q] of b.s.rig.bones.entries())assert.ok(q.getWorldPosition(new Vector3()).distanceTo(far.s.rig.bones[i].getWorldPosition(new Vector3()))<1e-6,q.name);
  assert.ok(y(b,'repeater_r')<.6,'pod '+y(b,'repeater_r'));
});

test('hits cut the hull open and leave its other conditions alone',()=>{
  const count=(c,name)=>createMachine(c).model.getObjectsByProperty('name',name).length;
  assert.equal(count(spec('ready'),'Torn opening'),0);
  assert.equal(count(spec('damaged'),'Torn opening'),3);
  assert.equal(count(spec('wreck'),'Torn opening'),5);
  for(const c of ['damaged','wreck'])assert.ok(count(spec(c,{detail:'light'}),'Bare frames')===0);
});

test('no torn part shows its face from behind',()=>{
  for(const condition of ['damaged','wreck'])
    assert.deepEqual([...facingAway(createTrooper(spec(condition)).model).keys()],[],condition);
});
