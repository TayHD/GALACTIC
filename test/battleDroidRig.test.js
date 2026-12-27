import test from 'node:test';
import assert from 'node:assert/strict';
import {Vector3} from 'three';
import {configuration,variants} from '../src/armory/catalog.js';
import {profileFor,riggedSubject} from '../src/rig/index.js';
import {poseBatch} from '../src/rig/pose.js';

const ids=variants.filter(v=>v.spec.machine==='b1').map(v=>v.id);
const origin=bone=>bone.getWorldPosition(new Vector3());
const relative=(a,b)=>a.matrixWorld.clone().invert().multiply(b.matrixWorld);
function unchanged(left,right,label) {
  assert.ok(left.elements.every((value,i)=>Math.abs(right.elements[i]-value)<1e-7),label);
}

test('B1 hold and aim preserve both grip frames, including the binocular eye relief',()=>{
  for(const id of ids) {
    const {rig}=riggedSubject(configuration(id));
    assert.equal(rig.bones.length,35);
    const left=rig.bone('grip_l'),right=rig.bone('grip_r'),head=rig.bone('head');
    const grip=relative(right,left),sight=relative(head,right);
    const before=origin(left);
    rig.testPose('aim');
    unchanged(grip,relative(right,left),id+' grip drift');
    if(id==='b1observer')unchanged(sight,relative(head,right),id+' ocular drift');
    assert.ok(before.distanceTo(origin(left))>.03,id+' pose is static');
    for(const suffix of ['_r','_l']) {
      assert.equal(rig.bone('thumb_02'+suffix).parent.name,'thumb_01'+suffix);
      assert.equal(rig.bone('grip'+suffix).parent.name,'wrist'+suffix);
      assert.equal(rig.bone('ankle'+suffix).parent.name,'knee'+suffix);
    }
  }
});

test('the deformed B1 mesh keeps one rigid carrier per vertex and a planted support foot',()=>{
  for(const id of ['b1','b1heavy','b1sniper','b1launcher','b1observer','b1Jet']) {
    const config=configuration(id);
    const subject=riggedSubject(config),{rig}=subject;
    const rest=rig.bones.map(b=>b.matrixWorld.clone());
    for(const [key] of profileFor(config).poses) {
      const batch=poseBatch(subject,key);
      const joints=batch.userData.joints;
      const at=name=>joints.find(j=>j.name===name).position;
      const lowest=Array(joints.length).fill(Infinity);
      const weightTotal=new Uint32Array(joints.length);
      for(const mesh of batch.children) {
        const {skinIndex,skinWeight,position}=mesh.geometry.attributes;
        for(let i=0;i<position.count;i++) {
          const j=4*i,index=skinIndex.array[j],w=skinWeight.array;
          if(index>=joints.length||w[j]!==1||w[j+1]||w[j+2]||w[j+3])assert.fail(id+' nonrigid influence');
          lowest[index]=Math.min(lowest[index],position.getY(i));
          weightTotal[index]++;
        }
        mesh.geometry.dispose();
      }
      const ground=side=>lowest[rig.lookup.get('ankle_'+side).index];
      assert.ok(Math.abs(ground('r'))<1e-5,id+' right sole');
      assert.ok(key==='step'?ground('l')>.1:Math.abs(ground('l'))<1e-5,id+' left sole');
      for(const [i,joint] of joints.entries()) {
        if(joint.name!=='root')assert.ok(weightTotal[i],id+' empty '+joint.name);
        unchanged(rest[i],rig.bones[i].matrixWorld,id+' unrestored '+joint.name);
      }
      if(key==='release') {
        assert.ok(at('grip_r').distanceTo(origin(rig.bone('grip_r')))<1e-6);
        assert.ok(at('grip_l').distanceTo(origin(rig.bone('grip_l')))>.08);
        assert.ok(at('index_02_l').distanceTo(origin(rig.bone('index_02_l')))>.055);
      }
    }
  }
});
