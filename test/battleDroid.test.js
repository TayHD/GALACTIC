import test from 'node:test';
import assert from 'node:assert/strict';
import {configuration,variants} from '../src/armory/catalog.js';
import {references,studies} from '../src/armory/sources.js';
import {compareProportions,extent} from '../src/references/measure.js';
import {createMachine} from '../src/machines/index.js';
import {canDetach,detachedWeapon} from '../src/rig/index.js';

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

test('CIS weapons keep their local profile through aiming and a change of carrier',()=>{
  for(const id of ['b1','b1heavy','b1sniper','b1launcher','bx','bxsniper','bxshield']) {
    const subject=createMachine(configuration(id));
    const profile=()=>compareProportions(subject).rows.filter(r=>r.unit==='% of weapon length');
    const rows=profile();
    assert.ok(rows.length>=2);
    subject.weapon.rotation.set(.5,1.2,-.21);
    subject.weapon.position.set(91,856,28);
    const changed=profile();
    for(const [i,row] of rows.entries()) {
      assert.ok(row.within,id+' '+row.label);
      assert.ok(Math.abs(row.value-changed[i].value)<.00001,id+' '+row.label);
      assert.ok(references(id).keys.includes(row.study),id+' '+row.study);
    }
  }
});

test('a separate blaster has no fingers, meets the right grip and points down +X',()=>{
  for(const id of ['b1','b1heavy','b1sniper','b1launcher','bx','bxsniper','bxshield']) {
    const config=configuration(id);
    assert.ok(canDetach(config));
    const {model,weapon}=detachedWeapon(config);
    const grip=createMachine(config).weapon.getObjectByName('Manipulator');
    assert.ok(weapon.localToWorld(grip.position.clone()).length()<1e-7,id);
    for(const absent of ['Finger','Support claw','Manipulator'])assert.ok(!model.getObjectByName(absent));
    const shape=extent(weapon);
    const muzzle=extent(weapon.getObjectByName('Muzzle'));
    assert.ok(Math.abs(muzzle.max.x-shape.max.x)<1e-6&&muzzle.min.x>0,id);
    assert.ok(shape.max.x-shape.min.x>.6&&shape.max.x-shape.min.x<1.08);
  }
  for(const id of ['b1observer','bxblade','ddkSniper','b2'])assert.ok(!canDetach(configuration(id)));
});

test('observer oculars clear the photoreceptors and both lens pairs remain symmetric',()=>{
  const subject=createMachine(configuration('b1observer'));
  const {head,weapon}=subject;
  const named=(root,name)=>{
    const list=[];
    root.traverse(o=>{if(o.name===name)list.push(o);});
    return list;
  };
  const eyes=named(head,'Split photoreceptor');
  const cups=named(weapon,'Eye cup');
  const lenses=named(weapon,'Objective');
  for(const pair of [eyes,cups,lenses]) {
    assert.equal(pair.length,2);
    assert.ok(Math.abs(extent(pair[0]).min.x+extent(pair[1]).max.x)<1e-6);
  }
  for(const i of [0,1]) {
    const gap=extent(cups[i]).min.z-extent(eyes[i]).max.z;
    assert.ok(gap>0&&gap<.018,'eye relief '+gap);
  }
  const optics=compareProportions(subject).rows.filter(r=>r.study==='b1Survey');
  assert.equal(optics.length,3);
  assert.ok(optics.every(row=>row.within));
});
