import assert from 'node:assert/strict';
import test from 'node:test';
import {Box3,Vector3} from 'three';
import {configuration} from '../src/armory/catalog.js';
import {createMachine} from '../src/machines/index.js';
import {batchModel} from '../src/model/batch.js';
import {scaleForExport} from '../src/model/exportScale.js';
import {riggedSubject,profileFor} from '../src/rig/index.js';
import {poseBatch} from '../src/rig/pose.js';

const loaded=configuration('hmp');
const empty={...loaded,payload:'empty',wings:'level',aim:'down'};

test('HMP bind offsets survive scaling to metres and each store has its own carrier',()=>{
  for(const spec of [loaded,empty]) {
    const {rig,model,exportScale}=riggedSubject(spec);
    const batch=batchModel(model,false,rig);
    const scaled=scaleForExport(batch,rig,exportScale);
    const ids=new Set();
    assert.equal(scaled.bones.length,spec===loaded?29:15);
    for(const mesh of batch.children) {
      const {skinIndex:i,skinWeight:w}=mesh.geometry.attributes;
      for(let k=0;k<w.count;k++) {
        if(w.getX(k)!==1||w.getY(k)||w.getZ(k)||w.getW(k))assert.fail('flexible HMP vertex');
        ids.add(i.getX(k));
      }
    }
    for(const [i,bone] of scaled.bones.entries()) {
      const before=rig.bones[i].getWorldPosition(new Vector3()).multiplyScalar(exportScale);
      assert.ok(before.distanceTo(bone.getWorldPosition(new Vector3()))<1e-6);
      assert.equal(ids.has(i),!['root','cheek_yaw_l','cheek_yaw_r'].includes(bone.name),bone.name);
      if(bone.name.startsWith('store_'))assert.equal(bone.parent.name,'pylon'+bone.name.slice(-2));
    }
    assert.equal(rig.bone('wing_gun_l').parent.name,'outrigger_l');
    assert.equal(rig.bone('chin_pitch').parent.name,'chin_yaw');
    for(const side of ['_r','_l']) {
      const pitch=scaled.bones.find(b=>b.name==='cheek_pitch'+side);
      assert.equal(pitch.parent.name,'cheek_yaw'+side);
      assert.ok(Math.hypot(pitch.position.x,pitch.position.z)<1e-6);
      assert.ok(pitch.position.y>.5&&pitch.position.y<.7);
    }
  }
});

test('skin deformation reproduces the equipment controls vertex for vertex',()=>{
  for(const spec of [loaded,empty]) {
    const subject=riggedSubject(spec);
    const rest=subject.rig.bones.map(b=>b.matrixWorld.clone());
    for(const [pose] of profileFor(spec).poses) {
      const batch=poseBatch(subject,pose);
      assert.ok(subject.rig.bones.every((b,i)=>b.matrixWorld.equals(rest[i])));
      if(pose==='bank') {
        const point=name=>batch.userData.joints.find(j=>j.name===name).position;
        assert.ok(point('outrigger_l').y<point('outrigger_r').y);
        assert.ok(point('airframe').y>rest[1].elements[13]);
        continue;
      }
      const target={...spec};
      if(pose==='wings')target.wings=spec.wings==='level'?'swept':'level';
      if(pose==='aim')target.aim=spec.aim==='down'?'level':'down';
      if(pose==='arc')target.aim=spec.aim==='spread'?'level':'spread';
      const direct=batchModel(createMachine(target).model);
      assert.equal(batch.children.length,direct.children.length);
      for(const [i,mesh] of batch.children.entries()) {
        const other=direct.children[i];
        for(const name of ['position','normal']) {
          const a=mesh.geometry.attributes[name].array,b=other.geometry.attributes[name].array;
          assert.equal(a.length,b.length);
          let max=0;
          for(let j=0;j<a.length;j++)max=Math.max(max,Math.abs(a[j]-b[j]));
          assert.ok(max<1e-6,pose+' '+mesh.name+' '+name+' error '+max);
        }
      }
    }
  }
});

test('the HMP build for distant levels keeps every joint and the outline',()=>{
  const [near,far]=['studio','light'].map(detail=>riggedSubject({...configuration('hmp'),detail}));
  assert.deepEqual(far.rig.bones.map(b=>b.name),near.rig.bones.map(b=>b.name));
  const [a,b]=[near,far].map(s=>new Box3().setFromObject(s.model));
  for(const end of ['min','max'])assert.ok(a[end].distanceTo(b[end])*near.exportScale<.02,end);
  const count=s=>batchModel(s.model).children.reduce((n,o)=>n+o.geometry.index.count/3,0);
  assert.ok(count(near)-count(far)>70000);
});
