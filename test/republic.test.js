import test from 'node:test';
import assert from 'node:assert/strict';
import {Box3,Triangle,Vector3} from 'three';
import {UNIT} from '../src/model/materials.js';
import {configuration} from '../src/armory/catalog.js';
import {riggedSubject} from '../src/rig/index.js';
import {poseBatch} from '../src/rig/pose.js';
import {compareProportions} from '../src/references/measure.js';

const rigged=(id,changes={})=>riggedSubject({...configuration(id),...changes});
const joint=(batch,key)=>batch.userData.joints.find(row=>row.name===key).position;
function bounds(batch,key) {
  const index=batch.userData.joints.findIndex(row=>row.name===key);
  const box=new Box3(),p=new Vector3();
  for(const mesh of batch.children) {
    const {position,skinIndex,skinWeight}=mesh.geometry.attributes;
    for(let i=0;i<position.count;i++){
      if(skinIndex.getX(i)!==index)continue;
      assert.equal(skinWeight.getX(i),1,key);
      box.expandByPoint(p.fromBufferAttribute(position,i));
    }
  }
  assert.ok(!box.isEmpty(),key+' has no vertices');
  return box;
}
function compare(subject,n) {
  const {rows}=compareProportions(subject);
  assert.equal(rows.length,n);
  for(const row of rows)assert.ok(row.within,row.label+' '+row.value);
}

test('AT-TE silhouette and loaded tripod stance use the weighted support geometry',()=>{
  const walker=rigged('atte');
  assert.equal(walker.rig.bones.length,41);
  compare(walker,14);
  const helmet=new Box3().setFromObject(walker.head,true).expandByScalar(6*UNIT);
  const face=new Triangle();
  walker.model.getObjectByName('Cannon hood').traverse(o=>{
    if(!o.isMesh)return;
    const {attributes:{position},index}=o.geometry;
    const at=(p,i)=>p.fromBufferAttribute(position,index?index.getX(i):i).applyMatrix4(o.matrixWorld);
    for(let i=0;i<(index?.count||position.count);i+=3){
      at(face.a,i);
      at(face.b,i+1);
      at(face.c,i+2);
      assert.ok(!helmet.intersectsTriangle(face),'splinter shield clips helmet');
    }
  });
  const before=poseBatch(walker);
  const step=poseBatch(walker,'step');
  const floor=(batch,leg)=>bounds(batch,leg).min.y/UNIT;
  for(const s of ['l','r'])for(const part of ['fore_ankle','aft_ankle','main_pad']) {
    const leg=part+'_'+s;
    assert.ok(Math.abs(floor(before,leg))<.02,leg);
    const raised=(part==='main_pad')===(s==='r');
    assert.ok(raised?floor(step,leg)>26:Math.abs(floor(step,leg))<.02,leg);
  }
  // Both ram axes must still lie on the line between the pivots.
  for(const b of [before,step]) {
    const rod=joint(b,'rod_r'),housing=joint(b,'jack_r');
    const arm=housing.clone().sub(rod),l=arm.length()/UNIT;
    assert.ok(l<428&&l>228,'insertion length '+l);
    for(const key of ['rod_r','jack_r']){
      const midpoint=bounds(b,key).getCenter(new Vector3());
      const offset=midpoint.sub(rod).cross(arm).length()/arm.length()/UNIT;
      assert.ok(offset<16,'off axis '+offset);
    }
  }
  const target=poseBatch(walker,'target');
  assert.ok(bounds(target,'recoil').max.y>bounds(before,'recoil').max.y+.087);
  assert.equal(joint(before,'driver_yaw').distanceTo(joint(target,'driver_yaw')),0);
  walker.model.getObjectByName('Hind pad').position.z+=250;
  const reach=compareProportions(walker).rows.find(row=>row.label==='Ankle spacing');
  assert.ok(!reach.within);
});
test('AT-TE accepts an empty seat, alternative stances and traverse settings',()=>{
  for(const stance of ['staggered','splay']) {
    const walker=rigged('atte',{crew:'empty',stance,turret:'turn',fire:'split'});
    compare(walker,11);
    assert.equal(poseBatch(walker,'target').userData.joints.length,41);
  }
});
