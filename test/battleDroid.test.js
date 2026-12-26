import test from 'node:test';
import assert from 'node:assert/strict';
import {configuration,variants} from '../src/armory/catalog.js';
import {references,studies} from '../src/armory/sources.js';
import {compareProportions,extent} from '../src/references/measure.js';
import {createMachine} from '../src/machines/index.js';

const presets=variants.filter(v=>v.spec.machine==='b1');

test('B1 proportions exclude whips, head units and weapons',()=>{
  for(const {id} of presets) {
    const subject=createMachine(configuration(id));
    const {rows}=compareProportions(subject);
    const receiver=subject.config.pack==='receiver';
    assert.equal(rows.filter(r=>r.label.startsWith('Receiver')).length,receiver?2:0,id);
    assert.ok(rows.length>=6,id);
    for(const row of rows) {
      assert.ok(references(id).keys.includes(row.study),id+' '+row.study);
      assert.ok(row.within,id+' '+row.label+' '+row.value);
    }
    for(const side of ['Left','Right']) {
      const pedal=subject.model.getObjectByName(side+' leg').getObjectByName('Pedal');
      assert.ok(Math.abs(extent(pedal).min.y)<.0005,id+' '+side+' ground contact');
    }
  }
});

test('each fitted part gets only its own distinct sources, including custom builds',()=>{
  for(const {id} of presets) {
    const {keys,parts}=references(id);
    assert.equal(new Set(keys.map(k=>studies[k].url)).size,keys.length);
    for(const part of parts) {
      assert.ok(part.label,id+' '+part.slot);
      for(const key of part.keys)assert.ok(keys.includes(key),id+' '+key);
    }
  }
  const launcher=references('b1launcher');
  assert.ok(launcher.parts.find(p=>p.slot==='weapon').keys.includes('e60Tube'));
  assert.ok(!launcher.keys.includes('e5Plate'));
  const custom=references('b1',{...configuration('b1'),weapon:'e5s',pack:'none'});
  assert.ok(custom.keys.includes('e5sScope'));
  assert.ok(!custom.keys.includes('e5Plate'));
  assert.deepEqual(custom.parts.map(p=>p.slot),['weapon']);
  assert.ok(references('b1observer').keys.includes('e5Plate'),'stowed rifle');
});

test('the stowed rifle cradle reaches both the rifle and each selected back',()=>{
  for(const pack of ['command','receiver','jet','none']) {
    const {model}=createMachine({...configuration('b1observer'),pack});
    const bracket=extent(model.getObjectByName('Locking cradle'));
    const back=model.getObjectByName(pack==='none'?'Chest casting':'Dorsal receiver');
    assert.ok(bracket.intersectsBox(extent(back)),pack);
    assert.ok(bracket.intersectsBox(extent(model.getObjectByName('E-5 blaster rifle'))),pack);
  }
});
