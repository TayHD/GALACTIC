import test from 'node:test';
import assert from 'node:assert/strict';
import {BoxGeometry,Group,Mesh,Vector3} from 'three';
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
