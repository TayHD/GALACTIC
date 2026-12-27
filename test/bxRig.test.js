import assert from 'node:assert/strict';
import test from 'node:test';
import {Quaternion,Vector3} from 'three';
import {configuration} from '../src/armory/catalog.js';
import {profileFor,riggedSubject} from '../src/rig/index.js';
import {poseBatch} from '../src/rig/pose.js';
import {origin} from '../src/rig/skin.js';

const fits=['bx','bxsniper','bxblade'].flatMap(id=>
  ['none','shield'].map(offhand=>({...configuration(id),offhand})));
const relative=(a,b)=>a.matrixWorld.clone().invert().multiply(b.matrixWorld);
const equal=(a,b)=>a.elements.every((v,i)=>Math.abs(v-b.elements[i])<1e-7);

test('BX elbow pins stay perpendicular to both links as each held item moves',()=>{
  for(const config of fits)for(const [key] of profileFor(config).poses) {
    const {rig,model,weapon}=riggedSubject(config);
    assert.equal(rig.bones.length,41);
    const left=rig.bone('grip_l'),right=rig.bone('grip_r');
    const guard=config.offhand==='shield',blade=config.weapon==='blade';
    const shield=model.getObjectByName('Deflector shield');
    assert.equal(rig.rules.get(weapon),'grip_r');
    if(guard)assert.equal(rig.rules.get(shield),'grip_l');
    const L=left.matrixWorld.clone(),R=right.matrixWorld.clone(),offset=relative(right,left);
    const elbows=['_r','_l'].map(s=>rig.bone('elbow'+s).quaternion.clone());
    rig.testPose(key);
    for(const [i,s] of ['_r','_l'].entries()) {
      const elbow=rig.bone('elbow'+s);
      const upper=origin(rig.bone('shoulder'+s)).sub(origin(elbow));
      const lower=origin(rig.bone('wrist'+s)).sub(origin(elbow));
      const axis=new Vector3(1,0,0).applyQuaternion(elbow.getWorldQuaternion(new Quaternion()));
      assert.ok(Math.abs(upper.length()-188)<1e-6&&Math.abs(lower.length()-154)<1e-6);
      assert.ok(Math.abs(upper.dot(axis))+Math.abs(lower.dot(axis))<1e-6);
      const delta=elbows[i].invert().multiply(elbow.quaternion);
      assert.ok(Math.hypot(delta.y,delta.z)<1e-7,'elbow turned off its pin');
      const hand=origin(rig.bone('grip'+s)).sub(origin(rig.bone('wrist'+s)));
      assert.ok(hand.dot(lower)>0,'claw folded back into the forearm');
    }
    if(key==='aim'){
      assert.ok(!equal(R,right.matrixWorld));
      if(guard||blade)assert.ok(equal(L,left.matrixWorld));
      else assert.ok(equal(offset,relative(right,left)),'two-handed grip drift');
    } else if(key==='guard'||key==='release') {
      assert.equal(key==='guard',guard);
      assert.ok(equal(R,right.matrixWorld)&&!equal(L,left.matrixWorld));
    }
  }
});

test('only the BX spindle blends while the shield stays rigid and the support foot planted',()=>{
  for(const config of fits) {
    const subject=riggedSubject(config),{rig}=subject;
    const bind=rig.bones.map(b=>b.matrixWorld.clone());
    const guard=config.offhand==='shield';
    for(const [key] of profileFor(config).poses) {
      const batch=poseBatch(subject,key);
      const seen=new Set(),blended=new Set(),floor=Array(rig.bones.length).fill(Infinity);
      let panes=0;
      for(const mesh of batch.children) {
        const {skinIndex:i,skinWeight:w,position:p,normal:n}=mesh.geometry.attributes;
        const field=mesh.material.userData.projector;
        for(let k=0;k<p.count;k++) {
          const j=i.getX(k);
          if(!Number.isFinite(p.getX(k)+p.getY(k)+p.getZ(k)+n.getX(k)+n.getY(k)+n.getZ(k)))assert.fail('invalid vertex');
          if(j>=rig.bones.length||Math.abs(w.getX(k)+w.getY(k)-1)>1e-6||w.getZ(k)||w.getW(k))assert.fail('invalid weight');
          if(w.getY(k)) {
            const a=rig.bones[j],b=rig.bones[i.getY(k)];
            const [parent,child]=a.parent===b?[b,a]:[a,b];
            if(!child.name.startsWith('waist_')&&child.name!=='chest')assert.fail('soft plate');
            if(child.parent!==parent||w.getX(k)<w.getY(k))assert.fail('nonadjacent spindle weights');
            blended.add(child.name);
          }
          if(field) {
            if(rig.bones[j].name!=='grip_l'||w.getX(k)!==1)assert.fail('loose projector');
            panes++;
          }
          floor[j]=Math.min(floor[j],p.getY(k));
          seen.add(j);
        }
        mesh.geometry.dispose();
      }
      assert.equal(panes>0,guard);
      assert.equal(blended.size,7);
      assert.equal(seen.size,40);
      for(const [i,bone] of rig.bones.entries())assert.ok(equal(bone.matrixWorld,bind[i]));
      for(const side of ['_l','_r']){
        const height=floor[rig.lookup.get('ankle'+side).index];
        const lifted=key==='step'&&side===(guard?'_r':'_l');
        assert.ok(lifted?height>.15:Math.abs(height)<1e-6,'sole contact');
      }
    }
  }
});
