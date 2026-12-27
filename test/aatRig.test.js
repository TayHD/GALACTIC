import assert from 'node:assert/strict';
import test from 'node:test';
import {Box3} from 'three';
import {configuration} from '../src/armory/catalog.js';
import {createMachine} from '../src/machines/index.js';
import {batchModel} from '../src/model/batch.js';
import {extent} from '../src/references/measure.js';
import {riggedSubject,profileFor} from '../src/rig/index.js';
import {poseBatch} from '../src/rig/pose.js';
import {inspectPose} from './rigChecks.mjs';

test('the two turret aerials stay outside the swept width of the lid',()=>{
  const {head}=createMachine(configuration('aatCommand'));
  const frame=head.matrixWorld.clone().invert();
  const lid=extent(head.getObjectByName('Lid hinge'),undefined,frame);
  const aerials=head.children.filter(p=>p.name==='Aerial');
  assert.equal(aerials.length,2);
  // Local X is constant throughout the lid's travel about its X pin.
  for(const mast of aerials) {
    const b=extent(mast,undefined,frame);
    assert.ok(b.max.x<lid.min.x||b.min.x>lid.max.x);
  }
});

test('the turret, gun and lid rotate on their own bearings',()=>{
  for(const id of ['aat','ddt']) {
    const spec=configuration(id),subject=riggedSubject(spec);
    const {rig}=subject,empty=id==='aat';
    assert.equal(rig.bones.length,empty?7:9);
    assert.equal(rig.bone('turret').parent.name,'hull');
    for(const key of ['lid','trunnion'])assert.equal(rig.bone(key).parent.name,'turret');
    for(const suffix of ['_l','_r'])assert.equal(rig.bone('repeater'+suffix).parent.name,'hull');
    if(!empty) {
      assert.equal(rig.bone('commander').parent.name,'turret');
      assert.equal(rig.bone('commander_head').parent.name,'commander');
    }
    const bind=inspectPose(subject,'bind');
    for(const bone of rig.bones)assert.equal(bind.bounds(bone.name).count>0,bone.name!=='root',bone.name);
    for(const [key] of profileFor(spec).poses.slice(1)) {
      const result=inspectPose(subject,key);
      assert.equal(result.count,bind.count);
      assert.equal(result.blends.size,0);
      for(const bone of rig.bones.slice(1))assert.ok(result.bounds(bone.name).minY>0,bone.name);
      if(key==='turn') {
        assert.ok(result.at('turret').distanceTo(bind.at('turret'))<1e-7);
        assert.ok(result.at('trunnion').distanceTo(bind.at('trunnion'))>.005);
      }
      if(key==='lift') {
        assert.ok(result.at('trunnion').distanceTo(bind.at('trunnion'))<1e-7);
        assert.ok(result.bounds('trunnion').maxY>bind.bounds('trunnion').maxY);
      }
      if(key==='flank') {
        assert.ok(result.bounds('repeater_l').minY<bind.bounds('repeater_l').minY);
        assert.ok(result.bounds('repeater_r').maxY>bind.bounds('repeater_r').maxY);
      }
      if(key==='hatch')assert.ok(empty&&result.bounds('lid').maxY>bind.bounds('lid').maxY+.1);
      if(key==='scan') {
        assert.ok(!empty);
        assert.deepEqual(result.bounds('lid'),bind.bounds('lid'));
        assert.ok(result.at('commander_head').distanceTo(bind.at('commander_head'))<1e-7);
      }
      if(key==='bank')assert.ok(result.at('repeater_l').y>result.at('repeater_r').y);
    }
  }
});

test('turning and elevating an already posed tank reproduce the selected static loadout',()=>{
  for(const [id,start,pose,end] of [['aatCommand','slew','lift','rise'],['ddt','high','turn','slew']]) {
    const spec={...configuration(id),bearing:start};
    const posed=poseBatch(riggedSubject(spec),pose);
    const target=batchModel(createMachine({...spec,bearing:end}).model);
    assert.equal(posed.children.length,target.children.length);
    for(const [i,item] of posed.children.entries())for(const key of ['position','normal']) {
      const a=item.geometry.attributes[key].array,b=target.children[i].geometry.attributes[key].array;
      assert.equal(a.length,b.length);
      for(let j=0;j<a.length;j++)if(Math.abs(a[j]-b[j])>1e-6)assert.fail(id+' '+item.name+' '+key);
    }
  }
});

test('the build for distant levels keeps every joint and the outline',()=>{
  for(const id of ['aat','ddt']) {
    const [near,far]=['studio','light'].map(detail=>riggedSubject({...configuration(id),detail}));
    assert.deepEqual(far.rig.bones.map(b=>b.name),near.rig.bones.map(b=>b.name),id);
    const [a,b]=[near,far].map(s=>new Box3().setFromObject(s.model));
    for(const end of ['min','max'])assert.ok(a[end].distanceTo(b[end])*near.exportScale<.05,id+' '+end);
    const count=s=>batchModel(s.model).children.reduce((n,o)=>n+o.geometry.index.count/3,0);
    assert.ok(count(near)-count(far)>70000,id+' keeps its small fittings');
  }
});
