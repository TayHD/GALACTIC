import assert from 'node:assert/strict';
import test from 'node:test';
import {Vector3} from 'three';
import {configuration} from '../src/armory/catalog.js';
import {riggedSubject,profileFor} from '../src/rig/index.js';
import {inspectPose} from './rigChecks.mjs';

test('STAP press pose keeps both feet on the pads and each piston on its axis',()=>{
  const unit=riggedSubject({...configuration('stap'),crew:'pack'}),{rig}=unit;
  assert.equal(rig.bones.length,19);
  const bind=inspectPose(unit,'bind'),press=inspectPose(unit,'press');
  assert.equal(press.blends.size,0);
  for(const {name} of rig.bones)assert.equal(bind.bounds(name).count>0,name!=='root',name);
  assert.deepEqual(press.bounds('pilot'),bind.bounds('pilot'));
  assert.deepEqual(press.bounds('head'),bind.bounds('head'));
  const relative=(side)=>{
    const bone=n=>rig.bone(n+side);
    return bone('pedal').matrixWorld.clone().invert().multiply(bone('ankle').matrixWorld);
  };
  const sides=['_l','_r'];
  const neutral=sides.map(relative);
  rig.testPose('press');
  for(const [i,side] of sides.entries()) {
    const fixed=neutral[i].elements,posed=relative(side).elements;
    for(let j=0;j<16;j++)assert.ok(Math.abs(fixed[j]-posed[j])<1e-7,'sole slipped');
    const at=(view,key)=>view.at(key+side);
    for(const key of ['pedal','hip','cylinder'])assert.ok(at(press,key).distanceTo(at(bind,key))<1e-8);
    for(const key of ['knee','ankle','rod'])assert.ok(at(press,key).distanceTo(at(bind,key))>.001);
    const delta=at(press,'rod').clone().sub(at(press,'cylinder')).normalize();
    const axis=key=>new Vector3(0,1,0).transformDirection(rig.bone(key+side).matrixWorld);
    assert.ok(axis('rod').dot(delta)<-.99999);
    assert.ok(axis('cylinder').dot(delta)>.99999);
  }
});

test('STAP blaster and turbine checks leave the controls fixed',()=>{
  for(const crew of ['empty','pilot']) {
    const config={...configuration('stap'),crew};
    const unit=riggedSubject(config),{rig}=unit;
    assert.equal(rig.bones.length,crew==='empty'?11:19);
    const bind=inspectPose(unit,'bind');
    for(const [key] of profileFor(config).poses) {
      if(key==='bind'||key==='press')continue;
      const pose=inspectPose(unit,key);
      if(key==='bank') {
        assert.ok(pose.bounds('platform').minY>0);
        assert.ok(pose.at('platform').y>bind.at('platform').y);
      } else assert.deepEqual(pose.bounds('platform'),bind.bounds('platform'));
      if(key==='aim')assert.ok(pose.bounds('blasters').maxY>bind.bounds('blasters').maxY);
      if(key==='scan')assert.deepEqual(pose.bounds('pilot'),bind.bounds('pilot'));
    }
  }
});
