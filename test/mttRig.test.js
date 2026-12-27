import test from 'node:test';
import assert from 'node:assert/strict';
import {configuration} from '../src/armory/catalog.js';
import {UNIT} from '../src/model/materials.js';
import {riggedSubject} from '../src/rig/index.js';
import {inspectPose} from './rigChecks.mjs';

test('MTT slides retract the loaded rack behind the doors while the hull stays fixed',()=>{
  const unit=riggedSubject(configuration('mttDeploy'));
  assert.equal(unit.rig.bones.length,125);
  const bind=inspectPose(unit,'bind');
  for(const key of ['doors','stow']) {
    const next=inspectPose(unit,key);
    assert.equal(next.blends.size,0);
    for(const part of ['hull','guns_l','guns_r','hatch','ramp'])assert.ok(bind.at(part).equals(next.at(part)));
    for(let i=1;i<=3;i++){
      const slide='slide_'+i;
      const stroke=bind.at(slide).z-next.at(slide).z;
      assert.ok(Math.abs(stroke-264*i*UNIT)<1e-8);
    }
    assert.ok(next.at('rack').z<next.at('hatch').z);
    for(const name of ['cargo_l_1_01','cargo_r_4_14']) {
      const a=bind.at(name),b=next.at(name);
      assert.ok(Math.abs(a.z-b.z-792*UNIT)<1e-8);
      assert.equal(a.y,b.y);
      assert.ok(next.bounds(name).count>0);
    }
  }
});

test('MTT articulated lift levels the cassette and releases only the front pair',()=>{
  for(const [load,n,column] of [['full',125,'14'],['half',69,'07']]) {
    const unit=riggedSubject({...configuration('mtt'),load});
    assert.equal(unit.rig.bones.length,n);
    const start=inspectPose(unit,'bind'),drop=inspectPose(unit,'lower'),exit=inspectPose(unit,'release');
    for(const [a,b] of [['hoist','elbow'],['elbow','coupler'],['coupler','rack']]){
      const distance=pose=>pose.at(a).distanceTo(pose.at(b));
      assert.ok(Math.abs(distance(start)-distance(drop))<1e-8);
    }
    assert.ok(Math.abs(drop.at('rack').y-drop.at('coupler').y)<1e-8);
    assert.ok(Math.abs(start.at('rack').y-drop.at('rack').y-29*UNIT)<1e-8);
    assert.ok(drop.bounds('rack').minY>drop.bounds('ramp').maxY);
    const released=[];
    for(const {name} of unit.rig.bones) {
      if(!name.startsWith('cargo_'))continue;
      if(exit.at(name).distanceTo(drop.at(name))<1e-8)continue;
      assert.ok(Math.abs(exit.bounds(name).minY)<1e-6);
      assert.ok(Math.abs(exit.at(name).x)>Math.abs(drop.at(name).x));
      released.push(name);
    }
    assert.deepEqual(released.sort(),['cargo_l_1_'+column,'cargo_r_1_'+column]);
  }
});

test('MTT secured and empty configurations keep the same bare mechanism',()=>{
  const closed=riggedSubject(configuration('mtt'));
  const open=riggedSubject({...configuration('mtt'),load:'empty'});
  assert.equal(closed.rig.bones.length,13);
  const a=inspectPose(closed,'extend'),b=inspectPose(open,'bind');
  for(const {name} of open.rig.bones)assert.ok(a.at(name).distanceTo(b.at(name))<1e-8);
  const aim=inspectPose(closed,'aim');
  for(const side of ['l','r'])assert.ok(aim.bounds('guns_'+side).maxY>b.bounds('guns_'+side).maxY);
});
