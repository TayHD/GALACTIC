import test from 'node:test';
import assert from 'node:assert/strict';
import {configuration} from '../src/armory/catalog.js';
import {UNIT} from '../src/model/materials.js';
import {profileFor,riggedSubject} from '../src/rig/index.js';
import {inspectPose} from './rigChecks.mjs';

test('carrier guards swing out before the two shelves rise together',()=>{
  const unit=riggedSubject(configuration('carrier'));
  assert.equal(unit.rig.bones.length,43);
  const bind=inspectPose(unit,'bind'),open=inspectPose(unit,'open'),lift=inspectPose(unit,'lift');
  for(const name of ['guard_l','guard_r']) {
    const flat=open.bounds(name),start=bind.bounds(name);
    assert.ok(Math.abs(start.maxY-flat.maxY-140*UNIT)<.1*UNIT);
    const travel=name==='guard_l'?flat.maxX-start.maxX:start.minX-flat.minX;
    assert.ok(travel>195*UNIT);
    assert.deepEqual(lift.bounds(name),open.bounds(name));
  }
  for(const {name} of unit.rig.bones) {
    const moving=name==='rack'||name.startsWith('cargo_');
    if(name!=='root')assert.ok(lift.bounds(name).count>0);
    assert.ok(open.at(name).equals(bind.at(name)));
    const expected=bind.at(name).clone();
    if(moving)expected.y+=68*UNIT;
    assert.ok(lift.at(name).distanceTo(expected)<1e-8,name);
  }
  assert.ok(lift.bounds('cargo_l_1_01').minY>lift.bounds('guard_l').minY);
  assert.equal(lift.blends.size,0);
});

test('light and pilots turn independently of the deck and remaining cargo',()=>{
  const unit=riggedSubject({...configuration('carrier'),crew:'solo',load:'half'});
  assert.equal(unit.rig.bones.length,25);
  assert.ok(!unit.rig.lookup.has('pilot_l'));
  assert.ok(!unit.rig.lookup.has('cargo_r_1_05'));
  const bind=inspectPose(unit,'bind'),scan=inspectPose(unit,'scan'),aim=inspectPose(unit,'aim');
  for(const {name} of unit.rig.bones) {
    if(name!=='head_r')assert.deepEqual(scan.bounds(name),bind.bounds(name));
    if(!name.startsWith('lamp_'))assert.deepEqual(aim.bounds(name),bind.bounds(name));
  }
  assert.notDeepEqual(aim.bounds('lamp_pitch'),bind.bounds('lamp_pitch'));
  assert.ok(scan.bounds('head_r').minX<bind.bounds('head_r').minX-4*UNIT);
  assert.ok(aim.at('lamp_pitch').distanceTo(bind.at('lamp_pitch'))<1e-8);
});

test('unfitted carrier mechanisms have no joints or pose selectors',()=>{
  const config={...configuration('carrier'),crew:'empty',load:'clear'};
  const unit=riggedSubject(config);
  assert.equal(unit.rig.bones.length,4);
  assert.deepEqual(profileFor(config).poses.map(([id])=>id),['bind','aim','bank']);
  assert.ok(inspectPose(unit,'bank').bounds('hull').minY>0);
});
