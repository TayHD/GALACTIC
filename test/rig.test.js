import assert from 'node:assert/strict';
import test from 'node:test';
import {BufferGeometry,DoubleSide,Float32BufferAttribute,Group,Raycaster,Vector3} from 'three';
import {configuration,variants} from '../src/armory/catalog.js';
import {batchModel} from '../src/model/batch.js';
import {Binding} from '../src/rig/skin.js';
import {riggedSubject} from '../src/rig/index.js';
import {poseBatch} from '../src/rig/pose.js';

test('skin writer compacts, combines and sorts influences, restarting on each mesh',()=>{
  const rig=new Binding(new Group(),'Two joints');
  rig.add('tip','root',[0,30,0]);
  const position=count=>new BufferGeometry().setAttribute('position',new Float32BufferAttribute(new Float32Array(count*3),3));
  const part=()=>({geometry:position(2)});
  const one=part(),two=part(),geometry=position(4);
  const visited=[];
  for(const obj of [one,two])rig.attach(obj,(_,mesh,i)=>{
    visited.push([mesh===one,i]);
    return i===0?['root',0,'tip',1]:['root',.4,'tip',.3,'tip',.3];
  });
  rig.assign(geometry,[one,two]);
  assert.deepEqual(visited,[[true,0],[true,1],[false,0],[false,1]]);
  const {skinIndex,skinWeight}=geometry.attributes;
  assert.deepEqual([...skinIndex.array.slice(0,8)],[1,0,0,0,1,0,0,0]);
  assert.equal(skinWeight.getX(0),1);
  assert.ok(Math.abs(skinWeight.getX(1)-.6)<1e-6);
  assert.equal(skinWeight.getZ(1),0);
  for(const bad of [['tip',.4],['tip',NaN],['root',1.1,'tip',-.1],['missing',1]]) {
    rig.attach(one,()=>bad);
    assert.throws(()=>rig.assign(position(2),[one]));
  }
});

test('all Republic personnel bind to 89 joints with ordered, normalized skin weights',()=>{
  for(const {id,spec} of variants.filter(v=>!v.spec.machine)) {
    const {model,rig}=riggedSubject(configuration(id));
    const batch=batchModel(model,false,rig);
    assert.equal(rig.bones.length,89,id);
    const excluded=new Set(rig.bones.flatMap((joint,index)=>
      /^(root$|ik_|center_of_mass$|interaction$)/.test(joint.name)?[index]:[]));
    const used=new Set();
    let soft=0;
    for(const mesh of batch.children) {
      const {skinIndex,skinWeight,position}=mesh.geometry.attributes;
      assert.equal(position.count,skinWeight.count,id);
      const indices=skinIndex.array,weights=skinWeight.array;
      for(let i=0;i<weights.length;i+=4) {
        let sum=0,prev=1;
        for(let j=i;j<i+4;j++) {
          const w=weights[j],index=indices[j];
          if(w<0||w>prev||!Number.isFinite(w))assert.fail(id+' invalid weight order');
          if(w>0) {
            if(index>=89||excluded.has(index))assert.fail(id+' assigned to control joint '+index);
            used.add(rig.bones[index].name);
          } else if(index)assert.fail(id+' stray joint at zero weight');
          sum+=w;
          prev=w;
        }
        if(Math.abs(sum-1)>1e-6)assert.fail(id+' unnormalized vertex');
        if(weights[i+1])soft++;
      }
      mesh.geometry.dispose();
    }
    assert.ok(soft>0,id+' has no blends');
    for(const name of ['head','spine_05','pelvis','thigh_l','thigh_r','hand_l','hand_r','foot_l','foot_r']) {
      assert.ok(used.has(name),id+' / '+spec.helmet+' missing '+name);
    }
  }
});

test('every breathing hose is locked to the carrier and head at both cuffs, including center vertices',()=>{
  for(const id of ['pilot1','driver','pilot2','pilotStealth','closedPilot','scuba']) {
    const {model,rig}=riggedSubject(configuration(id));
    const leads=model.getObjectByName('Equipment').children.filter(o=>o.name==='Breathing hose');
    assert.equal(leads.length,id==='pilotStealth'?1:2,id);
    for(const lead of leads) {
      const geometry=lead.geometry.clone().applyMatrix4(lead.matrixWorld);
      rig.assign(geometry,[lead]);
      const {uv,skinIndex,skinWeight}=geometry.attributes;
      const joint=i=>rig.bones[skinIndex.getX(i)].name;
      let mixed=0;
      for(let i=0;i<uv.count;i++) {
        const t=uv.getY(i);
        if(t===0||t===1) {
          assert.equal(joint(i),t?'head':'spine_05',id);
          assert.equal(skinWeight.getX(i),1,id);
        } else if(skinWeight.getY(i)>0)mixed++;
      }
      assert.equal(joint(uv.count-1),'head',id);
      assert.equal(joint(uv.count-16),'spine_05',id);
      assert.ok(mixed>uv.count/4,id);
      geometry.dispose();
    }
  }
});

test('the static check moves geometry and leaves the source skeleton in bind pose',()=>{
  const subject=riggedSubject(configuration('purge'));
  const baseline=subject.rig.bones.map(b=>b.matrixWorld.clone());
  const bind=poseBatch(subject),reach=poseBatch(subject,'reach');
  const p=new Vector3(),q=new Vector3();
  let moved=0;
  reach.children.forEach((mesh,i)=>{
    const a=bind.children[i].geometry.attributes.position,b=mesh.geometry.attributes.position;
    for(let j=0;j<b.count;j++) {
      const distance=p.fromBufferAttribute(a,j).distanceTo(q.fromBufferAttribute(b,j));
      if(!Number.isFinite(distance))assert.fail('non-finite vertex');
      if(distance>.1)moved++;
    }
  });
  assert.ok(moved>1000);
  subject.rig.bones.forEach((b,i)=>assert.ok(b.matrixWorld.equals(baseline[i]),b.name));
});

// Sample the actual posed glove against the radial envelope of every
// corrugation. This guards two known hand positions, not an arbitrary clip.
test('breathing hose rings clear glove vertices in the arm raise and knee lift',()=>{
  for(const id of ['pilot2','pilot1','driver','closedPilot','pilotStealth','scuba']) {
    const subject=riggedSubject(configuration(id));
    const tag=(mesh,name)=>{
      mesh.material=mesh.material.clone();
      mesh.material.name=name;
    };
    for(const side of ['Right','Left']) {
      subject.model.getObjectByName(side+' glove').traverseVisible(mesh=>{
        if(mesh.isMesh)tag(mesh,'Glove probe');
      });
    }
    let leads=0;
    subject.model.traverseVisible(mesh=>{
      if(mesh.name==='Breathing hose')tag(mesh,'Hose probe '+leads++);
    });
    for(const pose of ['step','reach']) {
      const batch=poseBatch(subject,pose);
      const positions=name=>batch.getObjectByName(name).geometry.attributes.position;
      const g=positions('Glove probe');
      const glove=Array.from({length:g.count},(_,i)=>new Vector3().fromBufferAttribute(g,i));
      const point=new Vector3(),center=new Vector3();
      const n=14;
      for(let j=0;j<leads;j++) {
        const pos=positions('Hose probe '+j);
        const end=pos.count-2*(n+1);
        assert.equal(end%n,0);
        let gap=Infinity;
        for(let k=0;k<end;k+=n) {
          center.set(0,0,0);
          for(let i=0;i<n;i++)center.add(point.fromBufferAttribute(pos,k+i));
          center.divideScalar(n);
          let r=0,d=Infinity;
          for(let i=0;i<n;i++)r=Math.max(r,center.distanceToSquared(point.fromBufferAttribute(pos,k+i)));
          for(const p of glove)d=Math.min(d,center.distanceToSquared(p));
          gap=Math.min(gap,Math.sqrt(d)-Math.sqrt(r));
        }
        assert.ok(gap>.01,id+' '+pose+' glove within '+Math.round(gap*1000)+' mm of hose '+j);
      }
      batch.children.forEach(mesh=>mesh.geometry.dispose());
    }
  }
});

test('the marine coat brace lies in front of the trouser panel on the raised leg',()=>{
  const subject=riggedSubject(configuration('marine'));
  const {model}=subject;
  const tag=(mesh,name)=>{
    mesh.material=mesh.material.clone();
    mesh.material.name=name;
    mesh.material.side=DoubleSide;
  };
  tag(model.getObjectByName('Left leg').getObjectByName('Insulated trousers'),'Left thigh fabric');
  const brace=model.getObjectsByProperty('name','Coat brace').find(o=>o.parent.scale.x>0);
  tag(brace.children[0],'Left brace');
  const pose=poseBatch(subject,'step');
  const points=pose.getObjectByName('Left brace').geometry.attributes.position;
  const trousers=pose.getObjectByName('Left thigh fabric');
  const ray=new Raycaster(),origin=new Vector3(),axis=new Vector3(0,0,-1);
  let overlap=0;
  for(let j=0;j<points.count;j++) {
    origin.fromBufferAttribute(points,j);
    const depth=origin.z;
    origin.z=2;
    ray.set(origin,axis);
    const [front]=ray.intersectObject(trousers);
    if(!front)continue;
    assert.ok(depth>front.point.z,'Hidden strap at vertex '+j);
    overlap++;
  }
  assert.ok(overlap>.5*points.count,'Brace must still cover the raised thigh');
});

test('cold assault hem stays behind the shin and the outer panel swings with the thigh',()=>{
  const subject=riggedSubject(configuration('snow'));
  const side=subject.model.getObjectByName('Kama').children.find(o=>o.scale.x===1);
  const skirt=side.children[0];
  skirt.material=skirt.material.clone();
  skirt.material.name='Thermal side panel';
  const pose=key=>poseBatch(subject,key).getObjectByName('Thermal side panel').geometry.attributes.position;
  const a=pose('bind'),b=pose('step');
  let hem=0,flap=0;
  const from=new Vector3(),to=new Vector3();
  for(let i=0;i<a.count;i++) {
    from.fromBufferAttribute(a,i);
    if(from.y>.55)continue;
    to.fromBufferAttribute(b,i);
    if(from.z<-.161&&from.x<.05) {
      assert.ok(to.distanceTo(from)<.004,'Rear hem pulled around leg');
      hem++;
    }
    if(from.z>0&&from.x>.214) {
      assert.ok(to.z>from.z+.12,'Outside panel fails to follow the raised thigh');
      flap++;
    }
  }
  assert.ok(hem>5&&flap>5,'Sample both sections of the lower hem');
});
