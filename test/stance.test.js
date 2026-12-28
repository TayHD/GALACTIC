import assert from 'node:assert/strict';
import test from 'node:test';
import {Line3,Quaternion,Vector3} from 'three';
import {configuration} from '../src/armory/catalog.js';
import {batchModel} from '../src/model/batch.js';
import {layStance,mirrored,poseBatch} from '../src/rig/pose.js';
import {stance} from '../src/rig/stance.js';
import {riggedSubject} from '../src/rig/index.js';

const at=(rig,name)=>rig.bone(name).getWorldPosition(new Vector3());
const subject=(id,laid)=>{
  const s=riggedSubject({...configuration(id),weapon:'unarmed'});
  if(laid)layStance(s.rig,laid);
  return s;
};

test('the stance turns every moving joint and keeps its bones their length',()=>{
  const a=subject('p1').rig,b=subject('p1',stance).rig;
  const moving=a.bones.map(x=>x.name).filter(n=>!/^(root|ik_|interaction|center)/.test(n));
  assert.deepEqual(Object.keys(stance.turns).sort(),moving.sort());
  for(const q of Object.values(stance.turns))assert.ok(Math.abs(Math.hypot(...q)-1)<1e-4);
  for(const bone of a.bones)if(bone.parent&&stance.turns[bone.name]&&bone.name!=='pelvis') {
    const length=rig=>at(rig,bone.name).distanceTo(at(rig,bone.parent.name));
    assert.ok(Math.abs(length(a)-length(b))<1e-6,bone.name);
  }
  assert.ok(Math.abs(at(b,'pelvis').x-stance.shift[0])<1e-6);
});

test('feet stand together and flat, with the weight over one of them',()=>{
  for(const [laid,s,o] of [[stance,'l','r'],[mirrored(stance),'r','l']]) {
    const {rig}=subject('p1',laid),bind=subject('p1').rig;
    const foot=at(rig,'foot_'+s),free=at(rig,'foot_'+o),side=s==='l'?1:-1;
    assert.ok(Math.abs(foot.x-free.x)<.25&&Math.abs(foot.z-free.z)<.1);
    for(const n of ['foot_','ball_'])for(const k of [s,o])
      assert.ok(Math.abs(at(rig,n+k).y-at(bind,n+k).y)<.004,n+k);
    // Rough middle of the mass: trunk, head, arms and legs by their share.
    const mass=new Vector3();
    for(const [name,share] of [['pelvis',.16],['spine_03',.26],['spine_05',.14],['head',.08],['lowerarm_l',.05],['lowerarm_r',.05],['calf_l',.13],['calf_r',.13]])mass.addScaledVector(at(rig,name),share);
    assert.ok(side*(mass.x-(foot.x+free.x)/2)>.03,'over the carrying leg '+mass.x);
    assert.ok(Math.abs(at(rig,'head').x-foot.x)<.09);
    // The loose knee is bent, the other nearly straight.
    const bend=k=>{const h=at(rig,'thigh_'+k),n=at(rig,'calf_'+k),f=at(rig,'foot_'+k);return n.clone().sub(h).angleTo(f.sub(n))*180/Math.PI;};
    assert.ok(bend(o)>bend(s)+6&&bend(s)<14,bend(s)+' '+bend(o));
  }
});

test('soles reach the ground and the arms stay outside the clothes',()=>{
  for(const id of ['p1','deckMechanic','deckMarshal']) {
    const s=subject(id),batch=poseBatch(s,'ease'),{rig}=s;
    const laid=subject(id,stance).rig,p=new Vector3(),near=new Vector3(),trunk=[],low=[9,9];
    const forearms=['l','r'].map(k=>new Line3(at(laid,'lowerarm_'+k),at(laid,'hand_'+k)));
    for(const {geometry:{attributes:{position,skinIndex,skinWeight}}} of batch.children)for(let i=0;i<position.count;i++) {
      let best=0;
      for(let k=1;k<4;k++)if(skinWeight.getComponent(i,k)>skinWeight.getComponent(i,best))best=k;
      const name=rig.bones[skinIndex.getComponent(i,best)].name;
      p.fromBufferAttribute(position,i);
      if(/^(foot|ball)_/.test(name))low[+name.endsWith('_r')]=Math.min(low[+name.endsWith('_r')],p.y);
      if(/^(spine|pelvis)/.test(name))for(const arm of forearms)trunk.push(arm.closestPointToPoint(p,true,near).distanceTo(p));
    }
    for(const y of low)assert.ok(Math.abs(y)<.008,id+' sole '+y);
    assert.ok(trunk.reduce((a,b)=>Math.min(a,b))>.055,id+' forearm '+trunk.reduce((a,b)=>Math.min(a,b)));
  }
});

test('the poses leave the rig as they found it',()=>{
  const s=subject('p1'),before=s.rig.bones.map(b=>b.quaternion.clone());
  poseBatch(s,'ease');
  s.rig.bones.forEach((b,i)=>assert.ok(b.quaternion.angleTo(before[i])<1e-6));
  assert.ok(new Quaternion(...mirrored(mirrored(stance)).turns.head).angleTo(new Quaternion(...stance.turns.head))<1e-6);
  assert.ok(batchModel(s.model,true,s.rig).children.length);
});
