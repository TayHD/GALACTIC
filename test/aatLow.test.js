import assert from 'node:assert/strict';
import test from 'node:test';
import {configuration} from '../src/armory/catalog.js';
import {createMachine} from '../src/machines/index.js';
import {response} from '../src/model/matter.js';
import {createTrooper} from '../src/model/index.js';
import {batchModel} from '../src/model/batch.js';
import {compareProportions,extent} from '../src/references/measure.js';
import {riggedSubject,profileFor} from '../src/rig/index.js';
import {facingAway} from './facing.mjs';
import {inspectPose} from './rigChecks.mjs';
import {sweepGap} from './sweepGap.mjs';

const low=(more={})=>({...configuration('aat'),hull:'low',...more});

test('the low hull keeps every joint of the tank rig',()=>{
  const old=riggedSubject(configuration('aat')).rig.bones.map(b=>b.name);
  const crewed=riggedSubject(configuration('aatCommand')).rig.bones.map(b=>b.name);
  for(const [spec,names] of [[low(),old],[low({hatch:'open'}),crewed]]) {
    const subject=riggedSubject(spec);
    assert.deepEqual(subject.rig.bones.map(b=>b.name),names);
    for(const [key] of profileFor(spec).poses) {
      const pose=inspectPose(subject,key);
      for(const bone of subject.rig.bones.slice(1)) {
        assert.ok(pose.bounds(bone.name).count>0,bone.name);
        assert.ok(pose.bounds(bone.name).minY>0,bone.name);
      }
    }
  }
});

test('the low hull stays in its footprint and keeps the muzzle station',()=>{
  const tall=createMachine(configuration('aat')),s=createMachine(low()),k=s.exportScale;
  for(const m of [tall.model,s.model])m.updateMatrixWorld(true);
  const b=extent(s.model),end=m=>extent(m.model.getObjectByName('Main cannon')).max.z*k;
  assert.ok(Math.max(-b.min.x,b.max.x)*k<=3.76);
  assert.ok(Math.max(-b.min.z,b.max.z)*k<=4.671);
  assert.ok(b.min.y*k>.43);
  assert.ok(Math.abs(end(s)-end(tall))<.01);
  // The saucer turns in clear air above the hull and its tail.
  const at=n=>extent(s.model.getObjectByName(n));
  assert.ok(at('Rotating gun platform').min.y>at('Aft plate').max.y);
  assert.ok(at('Main cannon').min.y>at('Sloped casemate').max.y);
  for(const [name,n] of [['Launch chamber',6],['Light blaster',6],['Hull blaster',2],['Aerial',2]])
    assert.equal(s.model.getObjectsByProperty('name',name).length,n,name);
});

test('the low hull agrees with the ratios of its own approved view',()=>{
  const {rows}=compareProportions(createMachine(low()));
  assert.equal(rows.length,11);
  for(const r of rows)assert.ok(r.within&&r.study==='approvedView',r.label+' '+r.value);
  // The tall hull keeps its older studies.
  assert.ok(compareProportions(createMachine(configuration('aat'))).rows.every(r=>r.study==='aatPair'));
});

test('the low hull shows no face from behind',()=>{
  for(const more of [{},{detail:'light'}])
    assert.deepEqual([...facingAway(createTrooper(low(more)).model).keys()],[]);
});

test('the low hull stays in the near budget and drops its fittings far away',()=>{
  const count=spec=>batchModel(createMachine(spec).model).children.reduce((n,o)=>n+o.geometry.index.count/3,0);
  const near=count(low()),far=count(low({detail:'light'}));
  assert.ok(near<=60000,near);
  assert.ok(far<near*.9,far);
});

test('the hull wears one yellow paint, with dark openings and bare steel guns',()=>{
  const seen={};
  createMachine(low()).model.traverse(o=>{if(o.isMesh)seen[o.material.name]=o.material;});
  const light=n=>{const {r,g,b}=response(seen[n]).color;return r*.2126+g*.7152+b*.0722;};
  const {r,g,b}=response(seen['Hull paint']).color;
  assert.ok(r>g*1.4&&g>b*2);
  for(const n of ['Second hull course','Pale cap','Marking paint'])assert.ok(!seen[n],n);
  for(const n of ['Dark opening','Tarred underside'])assert.ok(light(n)<.012,n);
  assert.equal(response(seen['Gun steel']).type,'steel');
});

test('the turret turns the full circle clear of the hull, and the gun dips clear beside the roof',()=>{
  const gap=sweepGap(createMachine(low())),rad=d=>d*Math.PI/180;
  for(let d=-180;d<180;d+=4) {
    assert.ok(gap('turret',rad(d))>.04,'turret '+d);
    assert.ok(gap('gun',rad(d))>.15,'level gun '+d);
    // Over the bow the roof is in the way of the last few degrees.
    assert.ok(gap('gun',rad(d),Math.abs(d)<13?.23:.31)>.015,'lowered gun '+d);
  }
});
