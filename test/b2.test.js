import test from 'node:test';
import assert from 'node:assert/strict';
import {configuration,variants} from '../src/armory/catalog.js';
import {references} from '../src/armory/sources.js';
import {createMachine} from '../src/machines/index.js';
import {compareProportions,extent} from '../src/references/measure.js';
import {origin} from '../src/rig/skin.js';

const units=variants.filter(v=>v.spec.machine==='b2');

test('B2 landmarks exclude flight equipment and the forearm modules',()=>{
  for(const {id} of units) {
    const subject=createMachine(configuration(id));
    const {keys}=references(id),{rows}=compareProportions(subject);
    assert.ok(rows.length>=6,id);
    for(const row of rows) {
      assert.ok(keys.includes(row.study),id+' '+row.study);
      assert.ok(row.within,id+' '+row.label+' '+row.value);
    }
    for(const side of ['Left','Right']) {
      const leg=subject.model.getObjectByName(side+' leg');
      const foot=leg.getObjectByName('Foot');
      assert.ok(Math.abs(extent(foot).min.y)<1e-6,id+' sole contact');
      assert.ok(extent(foot.getObjectByName('Toe cap')).min.y>0,id+' toe cap');
    }
    const before=rows.slice(0,6).map(r=>r.value);
    const pack=subject.model.getObjectByName('Twin dorsal boosters')||subject.model.getObjectByName('Repulsor unit');
    if(pack)pack.position.y+=800;
    subject.weapon.position.y+=700;
    assert.deepEqual(compareProportions(subject).rows.slice(0,6).map(r=>r.value),before);
  }
});

test('B2 arm positions preserve link lengths and pivot pairs',()=>{
  for(const posture of ['aim','rest','salvo']) {
    const {model}=createMachine({...configuration('b2'),posture});
    for(const side of ['Left','Right']) {
      const arm=model.getObjectByName(side+' arm');
      const at=name=>origin(arm.getObjectByName(name));
      const elbow=at('Elbow bearing');
      assert.ok(Math.abs(at('Shoulder bearing').distanceTo(elbow)-235)<1e-6);
      assert.ok(at('Weapon mount').distanceTo(elbow)<1e-6);
      assert.ok(at('Upper arm').distanceTo(elbow)<1e-6);
    }
  }
});

test('B2 flight packs have independent evidence',()=>{
  const jet=references('b2rp').parts.find(p=>p.slot==='pack');
  const pods=references('b2Boost').parts.find(p=>p.slot==='pack');
  assert.ok(!jet.keys.includes('b2Pods'));
  assert.ok(pods.keys.includes('b2Pods'));
  for(const id of ['b2acm','b2ha'])assert.ok(!references(id).keys.includes('b2Twin'));
});
