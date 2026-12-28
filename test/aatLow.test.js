import assert from 'node:assert/strict';
import test from 'node:test';
import {configuration} from '../src/armory/catalog.js';
import {createMachine} from '../src/machines/index.js';
import {response} from '../src/model/matter.js';
import {createTrooper} from '../src/model/index.js';
import {batchModel} from '../src/model/batch.js';
import {extent} from '../src/references/measure.js';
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

test('the low hull shows no face from behind',()=>{
  for(const more of [{},{detail:'light'}])
    assert.deepEqual([...facingAway(createTrooper(low(more)).model).keys()],[]);
});

test('the low hull leaves room for detail and stays in the near budget',()=>{
  const count=spec=>batchModel(createMachine(spec).model).children.reduce((n,o)=>n+o.geometry.index.count/3,0);
  assert.ok(count(low({detail:'light'}))<=25000);
  assert.ok(count(low())<=60000);
});

test('the paint keeps the hull cool, darker than sand and the openings black',()=>{
  const seen={};
  createMachine(low()).model.traverse(o=>{if(o.isMesh)seen[o.material.name]=o.material;});
  const light=n=>{const {r,g,b}=response(seen[n]).color;return r*.2126+g*.7152+b*.0722;};
  // Sunlit sand in the viewer has a linear luminance near .36.
  for(const n of ['Hull paint','Upper hull paint','Second hull course']) {
    assert.ok(light(n)<.12,n);
    // Warm light weakens the blue. Keep a wide margin so the hull stays cool.
    const {r,b}=response(seen[n]).color;
    assert.ok(b*.64>r*1.1,n);
  }
  for(const n of ['Dark opening','Tarred underside'])assert.ok(light(n)<.012,n);
  assert.ok(light('Marking paint')>light('Hull paint')*3);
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
