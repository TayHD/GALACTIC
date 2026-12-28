import test from 'node:test';
import assert from 'node:assert/strict';
import {Matrix4,Quaternion,Vector3} from 'three';
import {configuration} from '../src/armory/catalog.js';
import {batchModel} from '../src/model/batch.js';
import {physicalScale} from '../src/model/vehicleScale.js';
import {riggedSubject} from '../src/rig/index.js';
import {sharedStates} from '../src/rig/states.js';

const names=['turbo','turboDamaged','turboWreck'];
const subject=id=>riggedSubject(configuration(id));
const place=joints=>joints.reduce((out,{p,q,parent})=>{
  const m=new Matrix4().compose(new Vector3(...p),new Quaternion(...q),new Vector3(1,1,1));
  out.push(parent<0?m:out[parent].clone().multiply(m));
  return out;
},[]);

test('one Juggernaut mesh rebuilds the intact, damaged and wrecked tank',()=>{
  const {batch,rig,poses,states}=sharedStates(names.map(id=>[id,subject(id)]));
  assert.deepEqual(states,names);
  const parents=rig.bones.map(b=>rig.bones.indexOf(b.parent));
  const world=id=>place(poses[id].map((j,i)=>({...j,parent:parents[i]})));
  const rest=world('turbo').map(m=>m.invert());
  let stored=0,separate=0;
  for(const mesh of batch.children)stored+=mesh.geometry.index.count;
  for(const [s,id] of names.entries()) {
    const original=subject(id),want=batchModel(original.model,true,original.rig);
    physicalScale(want,original.model.userData.dimensions,original.rig);
    // Compare every vertex position, rounded into 5 mm cells with overlap.
    const cells=new Set(),key=(x,y,z)=>x+','+y+','+z,size=.005;
    let triangles=0;
    for(const {geometry:g} of want.children) {
      triangles+=g.index.count;
      const p=g.attributes.position;
      for(let i=0;i<p.count;i++)cells.add(key(...[p.getX(i),p.getY(i),p.getZ(i)].map(v=>Math.round(v/size))));
    }
    separate+=triangles;
    const move=world(id).map((m,i)=>m.multiply(rest[i])),v=new Vector3();
    let found=0;
    for(const mesh of batch.children) {
      if(!(mesh.userData.states>>s&1))continue;
      found+=mesh.geometry.index.count;
      const {position:p,skinIndex:joint}=mesh.geometry.attributes;
      for(let i=0;i<p.count;i+=5) {
        v.fromBufferAttribute(p,i).applyMatrix4(move[joint.getX(i)]);
        const [x,y,z]=v.toArray().map(q=>Math.round(q/size));
        let near=false;
        for(let a=-1;a<2&&!near;a++)for(let b=-1;b<2&&!near;b++)for(let c=-1;c<2&&!near;c++)near=cells.has(key(x+a,y+b,z+c));
        assert.ok(near,id+' has a stray vertex on '+rig.bones[joint.getX(i)].name+' at '+v.toArray());
      }
    }
    assert.equal(found,triangles,id);
  }
  assert.ok(stored<separate*.5,'shared '+stored+' of '+separate);
});
