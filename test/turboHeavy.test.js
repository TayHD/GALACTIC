import test from 'node:test';
import assert from 'node:assert/strict';
import {Group,MeshStandardMaterial,Vector3} from 'three';
import {configuration} from '../src/armory/catalog.js';
import {createMachine} from '../src/machines/index.js';
import {compareProportions} from '../src/references/measure.js';
import {riggedSubject} from '../src/rig/index.js';
import {poseBatch} from '../src/rig/pose.js';
import {sharedStates} from '../src/rig/states.js';
import {armor} from '../src/vehicles/slab.js';
import {UNIT} from '../src/model/materials.js';

const rigged=id=>riggedSubject(configuration(id));
const unit=.926*UNIT;

test('the new Juggernaut keeps every joint of the current tank',()=>{
  const old=rigged('turbo').rig.bones,now=rigged('turboHeavy').rig.bones;
  assert.deepEqual(now.map(b=>b.name),old.map(b=>b.name));
  const at=b=>b.getWorldPosition(new Vector3());
  now.forEach((bone,i)=>{
    const slack=bone.name.startsWith('main_recoil')?4:.05;
    assert.ok(at(bone).distanceTo(at(old[i]))<slack*unit,bone.name+' '+at(bone).distanceTo(at(old[i]))/unit);
  });
});

test('the new Juggernaut matches the measured studies',()=>{
  for(const [id,least] of [['turboHeavy',9],['turboHeavyDamaged',9],['turboHeavyWreck',5]]) {
    const {rows}=compareProportions(createMachine(configuration(id)));
    assert.ok(rows.length>=least);
    for(const row of rows)assert.ok(row.within,id+' '+row.label+' '+row.value);
  }
});

test('steered and sprung wheels clear the castings above them',()=>{
  const batch=poseBatch(rigged('turboHeavy'),'drive');
  const index=name=>batch.userData.joints.findIndex(j=>j.name===name);
  const points=name=>{
    const i=index(name),out=[];
    for(const {geometry:{attributes:{position:p,skinIndex:k}}} of batch.children)
      for(let n=0;n<p.count;n++)if(k.getX(n)===i)out.push(new Vector3().fromBufferAttribute(p,n).divideScalar(unit));
    return out;
  };
  for(const side of ['l','r'])for(let i=1;i<=5;i++) {
    const wheel=points('spin_'+side+i);
    const top=wheel.reduce((y,p)=>Math.max(y,p.y),0);
    const near=wheel.reduce((x,p)=>Math.min(x,Math.abs(p.x)),999);
    assert.ok(top<360,side+i+' top '+top);
    assert.ok(near>196,side+i+' inner face '+near);
  }
});

test('an opening cannot cut through the rim of its plate',()=>{
  const outline=[[0,0,0],[100,0,0],[100,60,0],[0,60,0]],ring=x=>[[x,20,0],[x+30,20,0],[x+30,40,0],[x,40,0]];
  const cut=x=>armor(new Group(),new MeshStandardMaterial(),outline,[50,30,-20],{holes:[ring(x)]});
  assert.doesNotThrow(()=>cut(30));
  assert.throws(()=>cut(80),/crosses the edge/);
});

test('damage and wreck share the skeleton, the ground and most of the mesh',()=>{
  const ids=['turboHeavy','turboHeavyDamaged','turboHeavyWreck'],subjects=ids.map(id=>[id,rigged(id)]);
  const names=subjects.map(([,s])=>s.rig.bones.map(b=>b.name+'<'+(b.parent?.name??'')));
  assert.deepEqual(names[1],names[0]);assert.deepEqual(names[2],names[0]);
  let separate=0;
  for(const [id,s] of subjects) {
    const batch=poseBatch(s);
    let floor=9;
    for(const {geometry:{index,attributes:{position:p}}} of batch.children) {
      separate+=index.count;
      for(let i=0;i<p.count;i++)floor=Math.min(floor,p.getY(i)/unit);
    }
    assert.ok(floor>-12&&floor<3,id+' floor '+floor);
  }
  const {batch,states}=sharedStates(ids.map(id=>[id,rigged(id)]));
  assert.deepEqual(states,ids);
  assert.ok(batch.children.reduce((n,m)=>n+m.geometry.index.count,0)<separate*.6);
  // Soot travels with the parts that only a damaged hull has.
  const burnt=batch.children.filter(m=>!(m.userData.states&1)&&m.geometry.attributes.color);
  assert.ok(burnt.some(m=>m.geometry.attributes.color.array.some(v=>v<.3)));
});
