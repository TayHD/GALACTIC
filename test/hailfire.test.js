import assert from 'node:assert/strict';
import test from 'node:test';
import {Vector3} from 'three';
import {configuration} from '../src/armory/catalog.js';
import {references} from '../src/armory/sources.js';
import {createMachine} from '../src/machines/index.js';
import {compareProportions,extent} from '../src/references/measure.js';
import {UNIT} from '../src/model/materials.js';

test('IG-227 length, launcher occupancy and stowage at both elevations',()=>{
  for(const posture of ['level','salvo'])for(const [payload,cannon,n] of [
    ['full','level',16],['partial','down',8],['empty','retract',0]
  ]) {
    const config={...configuration('hailfire'),posture,payload,cannon};
    const unit=createMachine(config),{model,exportScale}=unit;
    const {keys,parts,body}=references('hailfire',config);
    assert.equal(body.length,4);
    assert.deepEqual(parts.map(p=>p.keys.length),n===16?[4,3]:n?[3,1,3]:[3]);
    const {rows}=compareProportions(unit);
    assert.equal(rows.length,n?13:11);
    for(const r of rows)assert.ok(keys.includes(r.study)&&r.within,r.label+' '+r.value);
    const box=extent(model);
    assert.ok(Math.abs((box.max.z-box.min.z)*exportScale-8.5)<.0001);
    const racks=model.getObjectsByProperty('name','Concussion missile battery');
    assert.equal(racks.length,2);
    for(const rack of racks) {
      const tubes=rack.getObjectsByProperty('name','Launch tube');
      assert.equal(tubes.length,16);
      const rounds=rack.getObjectsByProperty('name','Concussion missile');
      assert.equal(rounds.length,n);
      assert.equal(new Set(rounds.map(r=>r.userData.cell)).size,n);
      for(const round of rounds)assert.ok(tubes.includes(round.parent));
    }
    const gun=model.getObjectByName('Retractable blaster');
    const muzzle=extent(gun.getObjectByName('Blaster muzzle'),undefined,gun.matrixWorld.clone().invert());
    assert.ok(Math.abs(muzzle.max.z-(cannon==='retract'?32:154))<.001);
  }
});

test('IG-227 canted wheels retain ground and roller contact throughout a tread pitch',()=>{
  const {model,exportScale}=createMachine(configuration('hailfire'));
  const wheels=model.getObjectsByProperty('name','Hoop drive');
  assert.equal(wheels.length,2);
  for(const wheel of wheels) {
    const rim=wheel.getObjectByName('Floating rim');
    const {rail}=rim.userData;
    const rollers=wheel.getObjectsByProperty('name','Guide roller');
    assert.equal(rollers.length,2);
    for(const roller of rollers) {
      const gap=rail-roller.position.length()-roller.userData.radius;
      assert.ok(gap>0&&gap*UNIT*exportScale<.0005);
    }
    const pads=rim.getObjectsByProperty('name','Traction block');
    for(let j=0;j<=6;j++) {
      rim.rotation.x=2*Math.PI*j/(6*pads.length);
      rim.updateMatrixWorld(true);
      const y=extent(rim).min.y*exportScale;
      assert.ok(y>=-1e-7&&y<.00015,'floor gap '+y);
    }
    const axis=new Vector3(1,0,0).transformDirection(wheel.matrixWorld);
    assert.ok(axis.y<-.23&&axis.y>-.26);
  }
});
