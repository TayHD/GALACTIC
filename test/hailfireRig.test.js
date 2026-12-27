import assert from 'node:assert/strict';
import test from 'node:test';
import {Vector3} from 'three';
import {configuration} from '../src/armory/catalog.js';
import {UNIT} from '../src/model/materials.js';
import {profileFor,riggedSubject} from '../src/rig/index.js';
import {poseBatch} from '../src/rig/pose.js';
import {inspectPose} from './rigChecks.mjs';

test('IG-227 both canted wheels drive their rollers without moving the guides',()=>{
  const unit=riggedSubject(configuration('hailfire'));
  const {rig,model,exportScale}=unit;
  assert.equal(rig.bones.length,45);
  const bind=inspectPose(unit,'bind');
  for(const {name} of rig.bones)assert.equal(bind.bounds(name).count>0,name!=='root',name);
  const rim=model.getObjectByName('Floating rim').userData;
  const roller=model.getObjectByName('Guide roller').userData;
  for(const [pose,travel] of [['forward',1.6],['reverse',-.8]]) {
    const rolled=inspectPose(unit,pose);
    assert.equal(rolled.blends.size,0);
    for(const side of ['l','r']) {
      const gap=rolled.bounds('hoop_'+side).minY*exportScale;
      assert.ok(gap>=-1e-7&&gap<.00015);
    }
    assert.deepEqual(rolled.bounds('core'),bind.bounds('core'));
    for(const {name} of rig.bones)assert.ok(rolled.at(name).distanceTo(bind.at(name))<1e-7);
    const angle=travel/(exportScale*UNIT*rim.tread);
    const state=rig.bones.map(b=>b.quaternion.clone());
    rig.testPose(pose);
    for(const [i,b] of rig.bones.entries()) {
      const delta=state[i].clone().invert().multiply(b.quaternion);
      const expected=b.name.startsWith('hoop_')?angle:b.name.startsWith('roller_')?angle*rim.rail/roller.radius:0;
      assert.ok(Math.abs(2*Math.atan2(delta.x,delta.w)-expected)<1e-7,b.name);
      b.quaternion.copy(state[i]);
    }
    rig.bones[0].updateMatrixWorld(true);
  }
});

test('loaded IG-227 cells release independently along each inclined tube',()=>{
  for(const [payload,count] of [['full',45],['partial',29],['empty',13]]) {
    const config={...configuration('hailfire'),posture:'salvo',payload};
    const unit=riggedSubject(config),{rig}=unit;
    assert.equal(rig.bones.length,count);
    assert.equal(profileFor(config).poses.some(([p])=>p==='release'),count>13);
    if(count===13)continue;
    const bind=inspectPose(unit,'bind'),fired=inspectPose(unit,'release');
    for(const {name} of rig.bones) {
      const delta=fired.at(name).clone().sub(bind.at(name));
      if(name==='round_l_07'||name==='round_r_07') {
        const axis=new Vector3(0,0,1).transformDirection(rig.bone(name).matrixWorld);
        assert.ok(axis.y>.34);
        assert.ok(delta.distanceTo(axis.multiplyScalar(196*UNIT))<1e-7);
      } else assert.ok(delta.length()<1e-7,name);
    }
  }
});

test('rack hinge and nested blaster reproduce the corresponding equipment settings',()=>{
  const config={...configuration('hailfire'),payload:'partial',cannon:'retract'};
  const unit=riggedSubject(config);
  for(const [pose,change] of [['racks',{posture:'salvo'}],['stow',{cannon:'level'}],['gun',{cannon:'down'}]]) {
    const batch=poseBatch(unit,pose),target=poseBatch(riggedSubject({...config,...change}));
    for(const [i,mesh] of batch.children.entries()) {
      for(const field of ['position','normal']) {
        const a=mesh.geometry.attributes[field].array,b=target.children[i].geometry.attributes[field].array;
        assert.equal(a.length,b.length);
        for(let j=0;j<a.length;j++)if(!(Math.abs(a[j]-b[j])<1e-6))assert.fail(pose+' '+field+' '+mesh.name);
      }
      mesh.geometry.dispose();
      target.children[i].geometry.dispose();
    }
  }
});
