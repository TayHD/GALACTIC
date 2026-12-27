import test from 'node:test';
import assert from 'node:assert/strict';
import {Raycaster,Vector3} from 'three';
import {configuration} from '../src/armory/catalog.js';
import {references} from '../src/armory/sources.js';
import {createMachine} from '../src/machines/index.js';
import {compareProportions,extent} from '../src/references/measure.js';
import {profileFor,riggedSubject} from '../src/rig/index.js';
import {inspectPose} from './rigChecks.mjs';

const ids=['supplyCrate','cargoBox'];
const near=(n,value)=>assert.ok(Math.abs(n-value)<1e-6,n+' vs '+value);

test('the freight grid takes two square crates or one wide case on all pads',()=>{
  const tile=createMachine(configuration('supplyCrate'));
  const pads=tile.model.getObjectsByProperty('name','Stacking pad');
  assert.equal(pads.length,4);
  for(const id of ids) {
    const {model,weapon:lid,exportScale:scale}=createMachine(configuration(id));
    const bounds=extent(model),wide=id==='cargoBox';
    near(bounds.min.y,0);
    near(bounds.max.y*scale,.9);
    near(bounds.min.x*scale,wide?-.9:-.45);
    near(bounds.max.x*scale,wide?.9:.45);
    near(bounds.min.z*scale,-.45);
    near(bounds.max.z*scale,.45);
    for(const station of wide?[-.45,.45]:[0])for(const pad of pads) {
      near(extent(pad).min.y,0);
      const center=pad.getWorldPosition(new Vector3()).multiplyScalar(tile.exportScale);
      // Check each pad at its middle and near its four bevels.
      for(const [dx,dz] of [[0,0],[.066,.066],[.066,-.066],[-.066,.066],[-.066,-.066]]) {
        const from=new Vector3(center.x+station+dx,1,center.z+dz).divideScalar(scale);
        const ray=new Raycaster(from,new Vector3(0,-1,0));
        const hit=ray.intersectObject(lid)[0];
        assert.ok(hit);
        near(hit.point.y*scale,.9);
      }
    }
  }
});

test('both freight sizes hold their scale, release their locks and clear the well',()=>{
  for(const id of ids)for(const lid of ['closed','open','off']) {
    const config={...configuration(id),lid};
    const subject=riggedSubject(config),{rig,model,exportScale:scale}=subject;
    const {keys,parts}=references(id,config);
    assert.equal(parts.length,lid==='off'?0:1);
    for(const row of compareProportions(subject).rows)assert.ok(row.within&&keys.includes(row.study));
    assert.equal(rig.bones.length,(id==='cargoBox'?8:6)+Number(lid!=='off'));
    const well=extent(model.getObjectByName('Container'));
    const poses=new Map(profileFor(config).poses.map(([key])=>[key,inspectPose(subject,key)]));
    for(const {bounds,blends} of poses.values()) {
      assert.equal(blends.size,0);
      for(const bone of rig.bones.slice(1))assert.ok(bounds(bone.name).count>0);
      near(bounds('case_body').minY,0);
      near(bounds('case_body').maxY*scale,.838);
    }
    const lock=rig.bone(id==='cargoBox'?'lock_front_1':'lock_front');
    const axis=new Vector3(0,1,0).applyQuaternion(lock.quaternion);
    rig.testPose('turn');
    near(axis.dot(new Vector3(0,1,0).applyQuaternion(lock.quaternion)),0);
    if(lid==='off') {
      assert.equal(rig.lookup.has('lid'),false);
      continue;
    }
    const sealed=poses.get(lid==='closed'?'bind':'close').bounds('lid');
    const open=poses.get(lid==='closed'?'open':'bind').bounds('lid');
    near(sealed.maxY*scale,.9);
    near(open.minY,0);
    assert.ok(open.maxZ<well.min.z);
    assert.ok(poses.get('lift').bounds('lid').minY>well.max.y);
  }
});
