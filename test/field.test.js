import test from 'node:test';
import assert from 'node:assert/strict';
import {Box3,Vector3} from 'three';
import {configuration} from '../src/armory/catalog.js';
import {references} from '../src/armory/sources.js';
import {UNIT} from '../src/model/materials.js';
import {riggedSubject} from '../src/rig/index.js';
import {poseBatch} from '../src/rig/pose.js';
import {compareProportions} from '../src/references/measure.js';

function subject(id,options={},count) {
  const spec={...configuration(id),...options};
  const s=riggedSubject(spec);
  const library=references(id,spec);
  assert.ok(library.keys.length>=3);
  assert.equal(s.model.userData.dimensions.metersPerUnit,.001);
  const {rows}=compareProportions(s);
  assert.ok(rows.length>0);
  if(count!==undefined)assert.equal(rows.length,count);
  for(const row of rows){
    assert.ok(library.keys.includes(row.study),row.study);
    assert.ok(row.within,id+' / '+row.label+' '+row.value+' target '+row.target);
  }
  return s;
}

// Check every rigid vertex, including nested joints and mirrored carries,
// against a fresh build at the requested endpoint. Inverse bind drift and
// a reversed latch can hide in the whole-prop bounds.
function equivalent(a,b) {
  assert.equal(a.children.length,b.children.length);
  let error=0;
  const used=new Set();
  for(const [i,mesh] of a.children.entries()){
    const {position,skinIndex,skinWeight}=mesh.geometry.attributes;
    const target=b.children[i].geometry.attributes.position;
    assert.equal(position.count,target.count);
    for(let j=0;j<position.count;j++){
      assert.equal(skinWeight.getX(j),1);
      const k=skinIndex.getX(j);
      assert.ok(k>0);
      used.add(k);
      error=Math.max(error,Math.abs(position.getX(j)-target.getX(j)),
        Math.abs(position.getY(j)-target.getY(j)),Math.abs(position.getZ(j)-target.getZ(j)));
    }
  }
  assert.ok(error<1e-6,'Maximum vertex error '+error);
  assert.equal(used.size,a.userData.joints.length-1);
}

function bounds(s,b,keys) {
  const u=s.model.userData.dimensions.display*UNIT;
  const box=new Box3(),v=new Vector3();
  for(const mesh of b.children){
    const {position,skinIndex}=mesh.geometry.attributes;
    for(let i=0;i<position.count;i++){
      if(!keys||keys.includes(b.userData.joints[skinIndex.getX(i)].name))
        box.expandByPoint(v.fromBufferAttribute(position,i).divideScalar(u));
    }
  }
  assert.ok(!box.isEmpty());
  return box;
}

test('Supply crate lid, catches and both handles carry the complete mesh to all endpoints',()=>{
  const closed=subject('cube',{},12),open=subject('cube',{handles:'in',lid:'open'},8);
  const secured=subject('cube',{handles:'in'},11);
  assert.equal(closed.rig.bones.length,7);
  const a=poseBatch(closed),b=poseBatch(open);
  equivalent(poseBatch(closed,'open'),b);
  equivalent(poseBatch(open,'carry'),a);
  equivalent(poseBatch(open,'secure'),poseBatch(secured));
  const bin=bounds(closed,a);
  assert.ok(Math.abs(bin.min.y)<.001&&Math.abs(bin.max.y-704)<.001);
  assert.ok(bounds(open,b,['cube_lid']).max.z< -321);
  assert.ok(bounds(open,b,['cube_latch_l','cube_latch_r']).max.y<650);
  const empty=subject('cube',{inside:'empty'});
  equivalent(poseBatch(empty,'open'),poseBatch(subject('cube',{inside:'empty',lid:'open',handles:'in'})));
});

test('Portable cover folds the two supports independently, inside the end posts',()=>{
  const deployed=subject('wall',{},13),folded=subject('wall',{feet:'up'},13);
  const a=poseBatch(deployed),b=poseBatch(folded);
  assert.equal(deployed.rig.bones.length,4);
  equivalent(poseBatch(deployed,'fold'),b);
  equivalent(poseBatch(folded,'deploy'),a);
  const wall=bounds(deployed,a,['wall']);
  assert.ok(Math.abs(wall.min.y)<.001);
  for(const s of ['l','r']){
    const key=['wall_shoe_'+s];
    const inUse=bounds(deployed,a,key),stowed=bounds(folded,b,key);
    assert.ok(Math.abs(inUse.min.y)<.001&&inUse.min.z< -711);
    assert.ok(stowed.max.y>452&&stowed.min.y>25);
    assert.ok(stowed.min.z> -421&&stowed.min.x>wall.min.x&&stowed.max.x<wall.max.x);
  }
  const left=bounds(deployed,a,['wall_shoe_l']);
  const right=bounds(deployed,a,['wall_shoe_r']);
  assert.ok(left.min.x-right.max.x>1700);
});

test('Ammunition case releases both levers and lifts only the requested insert',()=>{
  for(const contents of ['full','empty']){
    const closed=subject('ammo',{contents},31),open=subject('ammo',{lid:'open',contents},15);
    const a=poseBatch(closed),b=poseBatch(open),released=poseBatch(closed,'release');
    assert.equal(closed.rig.bones.length,contents==='full'?10:5);
    equivalent(poseBatch(closed,'open'),b);
    equivalent(poseBatch(open,'secure'),a);
    const handles=['ammo_latch_l','ammo_latch_r'];
    assert.ok(Math.abs(bounds(closed,a).min.y)<.001);
    assert.ok(Math.abs(bounds(closed,a).max.y-352)<.001);
    assert.ok(bounds(closed,released,handles).max.z>306);
    assert.ok(bounds(closed,released,handles).min.y>10);
    assert.ok(bounds(open,b,['ammo_lid']).max.z< -184);
    if(contents==='empty')continue;
    const load=poseBatch(closed,'issue');
    for(let i=1;i<=5;i++){
      const key=['ammo_insert_'+i];
      const fitted=bounds(open,b,key),lifted=bounds(closed,load,key);
      assert.ok(fitted.max.y<196&&fitted.min.y>49);
      assert.ok(Math.abs(lifted.max.y-fitted.max.y-(i===3?116:0))<.001);
      assert.ok(Math.abs(lifted.min.x-fitted.min.x)<.001);
    }
  }
});
