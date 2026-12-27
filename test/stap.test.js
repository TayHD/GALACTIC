import assert from 'node:assert/strict';
import test from 'node:test';
import {Vector3} from 'three';
import {configuration} from '../src/armory/catalog.js';
import {references} from '../src/armory/sources.js';
import {createMachine} from '../src/machines/index.js';
import {chassisScale} from '../src/model/exportScale.js';
import {UNIT} from '../src/model/materials.js';
import {compareProportions,extent} from '../src/references/measure.js';

test('STAP preserves its level scale and control geometry with or without a rider',()=>{
  let mounts;
  for(const crew of ['pilot','empty','pack'])for(const bearing of ['level','up']) {
    const config={...configuration('stap'),crew,bearing};
    const unit=createMachine(config),{model,exportScale}=unit;
    const {body,parts,keys}=references('stap',config);
    assert.equal(body.length,4);
    assert.deepEqual(parts.map(p=>p.keys.length),crew==='pilot'?[2]:crew==='pack'?[2,3]:[]);
    const {rows}=compareProportions(unit);
    assert.equal(rows.length,crew==='empty'?11:13);
    for(const r of rows)assert.ok(keys.includes(r.study)&&r.within,r.label+' '+r.value);
    const hull=extent(model,o=>o.name==='STAP pilot');
    const height=(hull.max.y-hull.min.y)*exportScale;
    assert.ok(bearing==='level'?Math.abs(height-2.09)<.0001:height>2.09);
    assert.ok(hull.min.y>0);
    const positions=['Accelerator','Handlebar'].flatMap(n=>
      model.getObjectsByProperty('name',n).map(o=>o.matrixWorld.toArray()));
    assert.equal(positions.length,4);
    mounts??=positions;
    assert.deepEqual(positions,mounts);
    const person=model.getObjectByName('STAP pilot');
    assert.equal(!!person,crew!=='empty');
    if(!person)continue;
    assert.equal(!!person.getObjectByName('Dorsal receiver'),crew==='pack');
    assert.ok(Math.abs(person.scale.x*exportScale-chassisScale('b1'))<1e-8);
  }
});

test('both soles land on the angled pads and both hands wrap the handle axes',()=>{
  const {model,exportScale}=createMachine(configuration('stap'));
  const pairs=n=>model.getObjectsByProperty('name',n);
  for(const [i,pad] of pairs('Accelerator').entries()) {
    const foot=pairs('Pedal')[i],hand=pairs('Hand')[i],grip=pairs('Handlebar')[i];
    const sole=extent(foot,undefined,pad.matrixWorld.clone().invert());
    const gap=sole.min.y*UNIT*exportScale;
    assert.ok(gap>=0&&gap<.0005);
    assert.ok(sole.min.x>=-31&&sole.max.x<=31&&sole.min.z>=-79&&sole.max.z<=79);
    const center=new Vector3(0,-17,43).applyMatrix4(hand.matrixWorld);
    assert.ok(center.distanceTo(grip.getWorldPosition(new Vector3()))<1e-8);
    const axis=o=>new Vector3(1,0,0).transformDirection(o.matrixWorld);
    assert.ok(axis(hand).dot(axis(grip))>.99999);
  }
});
