import test from 'node:test';
import assert from 'node:assert/strict';
import {Vector3} from 'three';
import {configuration} from '../src/armory/catalog.js';
import {batchModel} from '../src/model/batch.js';
import {physicalScale} from '../src/model/vehicleScale.js';
import {riggedSubject} from '../src/rig/index.js';
import {poseBatch} from '../src/rig/pose.js';
import {walkerMeters} from '../src/vehicles/atteFrame.js';
import {UNIT} from '../src/model/materials.js';

const rigged=(id,options={})=>riggedSubject({...configuration(id),...options});
const near=(a,b,e=1e-3)=>assert.ok(Math.abs(a-b)<e,a+' vs '+b);

test('the new AT-TE keeps the joints, the gun line and the footprint of the old one',()=>{
  const old=rigged('atte'),s=rigged('atteHeavy');
  assert.deepEqual(s.rig.bones.map(b=>b.name),old.rig.bones.map(b=>b.name));
  const batch=batchModel(s.model,true,s.rig);
  physicalScale(batch,s.model.userData.dimensions,s.rig);
  physicalScale(batchModel(old.model,true,old.rig),old.model.userData.dimensions,old.rig);
  const at=(subject,name)=>subject.rig.bone(name).getWorldPosition(new Vector3());
  const now=at(s,'recoil'),then=at(old,'recoil');
  near(now.x,then.x);near(now.z,then.z,.002);near(now.y,7.12);
  let wide=0,front=0,back=0,floor=0;
  for(const {geometry:{attributes:{position:p}}} of batch.children)for(let i=0;i<p.count;i++) {
    wide=Math.max(wide,Math.abs(p.getX(i)));front=Math.max(front,p.getZ(i));
    back=Math.min(back,p.getZ(i));floor=Math.min(floor,p.getY(i));
  }
  assert.ok(wide<=5.21,'width '+wide);
  assert.ok(front<=8.92&&back>=-8.92,'length '+[back,front]);
  near(floor,0);
  // Each short leg keeps spare reach for its stride and uneven ground.
  for(const end of ['fore','aft'])for(const side of ['l','r']) {
    const [h,k,a]=['hip','knee','ankle'].map(n=>at(s,end+'_'+n+'_'+side));
    const reach=h.distanceTo(k)+k.distanceTo(a);
    const far=Math.hypot(h.y-a.y+.24,Math.abs(h.z-a.z)+.84,h.x-a.x);
    assert.ok(far<reach,end+' leg '+far+' of '+reach);
  }
});

test('the loaded tripod stays planted while the other three feet lift',()=>{
  const s=rigged('atteHeavy',{crew:'empty'}),step=poseBatch(s,'step');
  const low=name=>{
    const bone=step.userData.joints.findIndex(j=>j.name===name);
    let y=Infinity;
    for(const {geometry:{attributes:{position:p,skinIndex:i}}} of step.children)
      for(let k=0;k<p.count;k++)if(i.getX(k)===bone)y=Math.min(y,p.getY(k));
    return y/UNIT;
  };
  for(const [side,middle] of [['l',false],['r',true]]) {
    for(const end of ['fore','aft'])assert.ok(middle?Math.abs(low(end+'_ankle_'+side))<.05:low(end+'_ankle_'+side)>5,end+side);
    const y=low('main_pad_'+side);
    assert.ok(middle?y>20:Math.abs(y)<.05,'main '+side+' '+y);
  }
});

test('damage and wreck keep the joints, the link lengths and the ground',()=>{
  const old=rigged('atteHeavy'),at=(s,n)=>s.rig.bone(n).getWorldPosition(new Vector3());
  const length=(s,a,b)=>at(s,a).distanceTo(at(s,b));
  for(const id of ['atteHeavyDamaged','atteHeavyWreck']) {
    const s=rigged(id),wreck=id==='atteHeavyWreck';
    assert.deepEqual(s.rig.bones.map(b=>b.name+'<'+b.parent?.name),old.rig.bones.map(b=>b.name+'<'+b.parent?.name));
    const batch=batchModel(s.model,true,s.rig);
    let low=Infinity,high=-Infinity;
    for(const {geometry:{attributes:{position:p}}} of batch.children)for(let i=0;i<p.count;i++) {
      low=Math.min(low,p.getY(i));high=Math.max(high,p.getY(i));
    }
    // The wreck is pressed into the ground a little and lies much lower.
    const meters=v=>v*walkerMeters/UNIT;
    assert.ok(meters(low)<=.01&&meters(low)>-.25,id+' floor '+meters(low));
    if(!wreck){near(meters(high),7.972,.05);continue;}
    assert.ok(meters(high)<5.6,'height '+meters(high));
    for(const side of ['l','r'])for(const end of ['fore','aft']) {
      if(end+side==='forel')continue;
      for(const [a,b] of [['hip','knee'],['knee','ankle']])
        near(meters(length(s,end+'_'+a+'_'+side,end+'_'+b+'_'+side)),meters(length(old,end+'_'+a+'_'+side,end+'_'+b+'_'+side)),.02);
    }
    // The torn off foot lies clear of the hull.
    assert.ok(meters(at(s,'fore_ankle_l').z-at(s,'fore_hip_l').z)>1.5);
  }
});

test('a shot rocks the shoulders of the gunner while hands and boots hold on',()=>{
  const s=rigged('atteHeavy'),recoil=s.rig.lookup.get('recoil').index,batch=batchModel(s.model,true,s.rig),points=[];
  for(const {name,geometry:{attributes:{position:p,skinIndex:i,skinWeight:w}}} of batch.children)if(name.startsWith('Crew '))
    for(let k=0;k<p.count;k++){let part=0;for(let a=0;a<4;a++)if(i.getComponent(k,a)===recoil)part+=w.getComponent(k,a);points.push([p.getY(k),part]);}
  points.sort((a,b)=>a[0]-b[0]);
  const share=list=>list.reduce((n,q)=>n+q[1],0)/list.length,n=Math.floor(points.length/10);
  assert.ok(share(points.slice(0,n))<.001,'boots');
  assert.ok(share(points.slice(-n))>.2,'head '+share(points.slice(-n)));
  assert.ok(points.every(q=>q[1]<.27));
  assert.ok(points.some(q=>q[0]>points[4*n][0]&&q[1]===0),'hands');
});
