import assert from 'node:assert/strict';
import test from 'node:test';
import {configuration} from '../src/armory/catalog.js';
import {riggedSubject} from '../src/rig/index.js';
import {poseBatch} from '../src/rig/pose.js';
import {inspectPose} from './rigChecks.mjs';

test('all three belts roll by the same ground distance without moving the frame',()=>{
  const config=configuration('persuaderB1');
  const unit=riggedSubject(config),{rig,exportScale}=unit;
  assert.equal(rig.bones.length,177);
  const bind=inspectPose(unit,'bind');
  for(const {name} of rig.bones)assert.equal(bind.bounds(name).count>0,name!=='root',name);
  const belts=['track_','track_l_','track_r_'].map(prefix=>rig.bones
    .map(b=>b.name).filter(n=>n.startsWith(prefix)&&n.length===prefix.length+2));
  assert.deepEqual(belts.map(b=>b.length),[67,42,42]);
  for(const [pose,distance] of [['forward',1.2],['reverse',-.55]]) {
    const rolled=inspectPose(unit,pose);
    assert.equal(bind.count,rolled.count);
    assert.equal(rolled.blends.size,0);
    for(const names of belts) {
      const deck=Math.min(...names.map(n=>bind.at(n).y));
      let touching=0;
      for(const [i,name] of names.entries()) {
        assert.equal(rig.bone(name).parent.name,'frame');
        assert.equal(rig.overlayLinks.get(name),names[(i+1)%names.length]);
        assert.ok(rolled.bounds(name).minY>-.000001,name);
        if(Math.abs(bind.at(name).y-deck)>1e-7||Math.abs(rolled.at(name).y-deck)>1e-7)continue;
        assert.ok(Math.abs(rolled.bounds(name).minY)<1e-6,name);
        const delta=rolled.at(name).clone().sub(bind.at(name)).multiplyScalar(exportScale);
        assert.ok(Math.abs(delta.z+distance)<.0001,name+' '+delta.z);
        assert.ok(Math.abs(delta.x)<1e-7);
        touching++;
      }
      assert.ok(touching>=7);
    }
    for(const bone of rig.bones.filter(b=>!b.name.startsWith('track_'))) {
      assert.ok(rolled.at(bone.name).distanceTo(bind.at(bone.name))<1e-7,bone.name);
    }
    for(const seat of ['front','rear'])for(const side of ['l','r']) {
      const name='rider_'+side+'_'+seat;
      assert.deepEqual(rolled.bounds(name),bind.bounds(name));
    }
  }
});

test('gun and sight bearings reproduce both elevation settings',()=>{
  for(const aim of ['level','raised']) {
    const config={...configuration('persuader'),aim};
    const unit=riggedSubject(config),{rig}=unit;
    assert.equal(rig.bones.length,173);
    const posed=poseBatch(unit,'aim');
    const target=poseBatch(riggedSubject({...config,aim:aim==='level'?'raised':'level'}));
    for(const [i,mesh] of posed.children.entries())for(const field of ['position','normal']) {
      const a=mesh.geometry.attributes[field].array,b=target.children[i].geometry.attributes[field].array;
      assert.equal(a.length,b.length);
      for(let j=0;j<a.length;j++)if(Math.abs(a[j]-b[j])>1e-6)assert.fail(aim+' '+field+' '+j);
    }
    const bind=inspectPose(unit,'bind'),scan=inspectPose(unit,'scan');
    for(const side of ['l','r']) {
      const gun='guns_'+side;
      assert.deepEqual(scan.bounds(gun),bind.bounds(gun));
      const eye='eye_'+side;
      assert.ok(scan.at(eye).distanceTo(bind.at(eye))<1e-7);
    }
    assert.ok(scan.bounds('eye_l').maxY>scan.bounds('eye_r').maxY);
  }
});
