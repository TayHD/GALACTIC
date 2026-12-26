import test from 'node:test';
import assert from 'node:assert/strict';
import {BoxGeometry,Group,Mesh,Vector3} from 'three';
import {configuration} from '../src/armory/catalog.js';
import {fieldMesh} from '../src/machines/deflector.js';
import {createMachine} from '../src/machines/index.js';
import {batchModel} from '../src/model/batch.js';
import {extent} from '../src/references/measure.js';
import {dimensions} from '../src/references/dimensions.js';
import {detachedWeapon,riggedSubject} from '../src/rig/index.js';
import {Binding} from '../src/rig/skin.js';
import {scaleForExport} from '../src/model/exportScale.js';

test('physical export scales positions and local bind offsets exactly once',()=>{
  const batch=new Group();
  batch.add(new Mesh(new BoxGeometry(1,2,3)));
  const rig=new Binding(new Group(),'test');
  rig.add('deck','root',[100,90,83]);
  rig.add('turret','deck',[45,82,317]);
  rig.bone('deck').rotateY(.4);
  rig.bones[0].updateMatrixWorld(true);
  const before=rig.bones.map(b=>b.matrixWorld.clone());
  const pos=batch.children[0].geometry.attributes.position;
  const point=new Vector3().fromBufferAttribute(pos,0);
  assert.equal(scaleForExport(batch,rig),rig);
  for(const invalid of [-2,0,NaN,Infinity])assert.throws(()=>scaleForExport(batch,rig,invalid));
  const scaled=scaleForExport(batch,rig,4.3);
  const skin=scaled.skeleton();
  assert.ok(point.multiplyScalar(4.3).distanceTo(new Vector3().fromBufferAttribute(pos,0))<1e-6);
  for(const [i,bone] of scaled.bones.entries()) {
    const source=rig.bones[i];
    assert.notEqual(bone,source);
    assert.equal(bone.parent?.name,source.parent?.name);
    assert.deepEqual(source.matrixWorld,before[i]);
    assert.ok(bone.quaternion.equals(source.quaternion));
    assert.deepEqual(bone.scale.toArray(),[1,1,1]);
    const target=source.getWorldPosition(new Vector3()).multiplyScalar(4.3);
    assert.ok(bone.getWorldPosition(new Vector3()).distanceTo(target)<1e-9);
    assert.ok(target.applyMatrix4(skin.boneInverses[i]).length()<1e-9);
  }
  skin.dispose();
});

test('CIS scale follows the chassis even when equipment extends above it',()=>{
  for(const [base,alternate] of [['b1','b1command'],['b2','b2Boost'],['bx','bxshield'],['droideka','ddkWheel']]) {
    const spec=configuration(base);
    const {model,head,exportScale}=createMachine(spec);
    const top=base==='droideka'?model.getObjectByName('Dorsal carapace'):head;
    const height=(extent(top).max.y-extent(model).min.y)*exportScale;
    assert.ok(Math.abs(height-dimensions[base].height)<.0001,base);
    const changed=riggedSubject(configuration(alternate));
    assert.equal(changed.exportScale,exportScale);
    const bound=batchModel(changed.model,false,changed.rig);
    const box=extent(changed.model);
    scaleForExport(bound,changed.rig,exportScale);
    for(const corner of ['min','max']) {
      assert.ok(extent(bound)[corner].distanceTo(box[corner].multiplyScalar(exportScale))<1e-5,alternate);
    }
  }
});

test('a detached E-5 or E-5s fits the grip in metres on both the B1 and BX',()=>{
  for(const key of ['e5','e5s']) {
    let expected;
    for(const id of ['b1','bx','bxshield']) {
      const spec={...configuration(id),weapon:key};
      const unit=riggedSubject(spec),loose=detachedWeapon(spec);
      const inverse=unit.rig.bone('grip_r').matrixWorld.clone().invert();
      const held=extent(unit.weapon.children[0],undefined,inverse);
      const separate=extent(loose.weapon);
      for(const corner of ['min','max']) {
        const atSocket=held[corner].multiplyScalar(unit.exportScale);
        const point=separate[corner].multiplyScalar(loose.exportScale);
        assert.ok(atSocket.distanceTo(point)<1e-6,id+' '+key+' at grip');
        if(expected)assert.ok(expected[corner].distanceTo(point)<1e-6,id+' '+key+' size');
      }
      expected=separate;
    }
  }
});

test('the portable deflector scales about the ground origin',()=>{
  const batch=new Group(),field=fieldMesh();
  batch.add(field);
  batch.updateMatrixWorld(true);
  const start=extent(field);
  scaleForExport(batch,null,1.37);
  batch.updateMatrixWorld(true);
  const end=extent(field);
  for(const corner of ['min','max'])assert.ok(end[corner].distanceTo(start[corner].multiplyScalar(1.37))<1e-6);
});
