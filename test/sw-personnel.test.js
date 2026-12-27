import assert from 'node:assert/strict';
import test from 'node:test';
import {Group,Raycaster,Vector3} from 'three';
import {configuration} from '../src/armory/catalog.js';
import {grips} from '../src/machines/blasters.js';
import {buildHead} from '../src/model/headgear.js';
import {makeMaterials} from '../src/model/materials.js';
import {extent} from '../src/references/measure.js';
import {detachedWeapon} from '../src/rig/index.js';

function inspect(subject) {
  subject.removeFromParent();
  subject.position.set(0,0,0);
  subject.rotation.set(0,0,0);
  subject.updateMatrixWorld(true);
  const ray=new Raycaster(new Vector3(),new Vector3(0,0,-1));
  const front=(x,y)=>{
    ray.ray.origin.set(x,y,200);
    return ray.intersectObject(subject)[0]?.object;
  };
  const size=name=>extent(name?subject.getObjectByName(name):subject).getSize(new Vector3());
  return {front,size};
}

test('Phase I retains the T, fin and rolled flare under the lower ear casting',()=>{
  const config=configuration('p1'),m=makeMaterials(config);
  const head=buildHead(new Group(),m,config);
  const {front,size}=inspect(head);
  const {x,y}=size();
  assert.ok(Math.abs(x/y-.731)<.012);
  assert.ok(Math.abs(size('Nape grille').y/y-.23)<.018);
  assert.ok(extent(head.getObjectByName('Comlink')).max.y<128);
  assert.equal(front(0,202).parent.name,'Crown');
  for(const s of [-1,1]) {
    assert.equal(front(s*2,82).material,m.lens);
    assert.equal(front(s*23,111).material,m.lens);
    assert.equal(front(s*25,88).material,m.armor);
  }
});

test('DC-15A has a narrow cell window and shallow guard on the original axis',()=>{
  const {weapon}=detachedWeapon(configuration('p1'));
  assert.equal(weapon.position.x,22);
  assert.equal(weapon.position.y,41);
  const {front,size}=inspect(weapon);
  assert.ok(Math.abs(extent(weapon).max.x-466.86)<.02);
  assert.ok(Math.abs(size('Side rail').x/size().x-.069)<.006);
  assert.ok(front(-22,-41));
  assert.ok(front(19,-37));
  assert.equal(front(19,-47),undefined);
  assert.equal(front(19,-26),undefined);
  assert.ok(front(180,-44));
});

test('E-5 keeps the open bridge and both B1 hand contacts',()=>{
  const {weapon}=detachedWeapon(configuration('b1'));
  assert.deepEqual(grips.e5.right,[-3,-72,0]);
  assert.deepEqual(grips.e5.left,[153,-21,0]);
  assert.equal(weapon.position.x,3);
  assert.equal(weapon.position.y,72);
  const {front}=inspect(weapon);
  assert.ok(Math.abs(extent(weapon).max.x-257.78)<.02);
  assert.ok(front(-3,-72));
  assert.ok(front(153,-21));
  for(const x of [24,40,55]) {
    assert.equal(front(x,21),undefined);
    assert.ok(front(x,30));
    assert.ok(front(x,15));
  }
  assert.equal(front(42,-72),undefined);
  assert.ok(front(44,-98));
});
