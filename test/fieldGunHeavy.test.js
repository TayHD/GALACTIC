import test from 'node:test';
import assert from 'node:assert/strict';
import {Matrix4,Vector3} from 'three';
import {configuration} from '../src/armory/catalog.js';
import {references,studies} from '../src/armory/sources.js';
import {compareProportions} from '../src/references/measure.js';
import {riggedSubject} from '../src/rig/index.js';
import {poseBatch} from '../src/rig/pose.js';
import {UNIT} from '../src/model/materials.js';
import {bore,gunMeters} from '../src/vehicles/fieldGun.js';

const subject=(o={})=>riggedSubject({...configuration('fieldGunHeavy'),...o});
const metres=s=>gunMeters/(s.model.userData.dimensions.display*UNIT);
// Vertices of a part in metres, in the frame of another part.
function points(model,part,frame=part,skip) {
  const inverse=model.getObjectByName(frame).matrixWorld.clone().invert(),out=[];
  model.traverse(o=>{
    if(!o.isMesh)return;
    let found=false;
    for(let p=o;p;p=p.parent){if(p.name===skip)return;found||=p.name===part;}
    if(!found)return;
    const m=new Matrix4().multiplyMatrices(inverse,o.matrixWorld),p=o.geometry.attributes.position;
    for(let i=0;i<p.count;i++)out.push(new Vector3().fromBufferAttribute(p,i).applyMatrix4(m).multiplyScalar(gunMeters));
  });
  return out;
}

test('the standing J-1 keeps the joints of the dug-in gun and matches the studies',()=>{
  const s=subject(),k=metres(s),old=riggedSubject(configuration('fieldGun'));
  assert.deepEqual(s.rig.bones.map(b=>b.name),old.rig.bones.map(b=>b.name));
  const expect={head:[0,2.08,0],tube:[0,2.08,0],muzzle:[0,2.08,2.36],crew_seat:[0,.54,-2.05]};
  for(const [name,p] of Object.entries(expect))
    s.rig.bone(name).getWorldPosition(new Vector3()).multiplyScalar(k).toArray().forEach((v,i)=>assert.ok(Math.abs(v-p[i])<1e-4,name));
  assert.equal(new Set(references('fieldGunHeavy').body.map(key=>studies[key].url)).size,3);
  const {rows}=compareProportions(s);
  assert.ok(rows.length>=11);
  for(const row of rows)assert.ok(row.within,row.label+' '+row.value+' target '+row.target);
});

test('it stands on four feet and two jacks at ground level',()=>{
  const {model}=subject(),low={};
  for(const p of points(model,'Gun mount'))if(p.y<.12) {
    const key=Math.abs(p.x)<.6?'jack'+Math.sign(p.x):'foot'+Math.sign(p.x)+Math.sign(p.z);
    low[key]=Math.min(low[key]??9,p.y);
  }
  assert.equal(Object.keys(low).length,6);
  for(const [key,y] of Object.entries(low))assert.ok(Math.abs(y)<.02,key+' '+y);
});

test('the head clears the deck and legs, and the tube clears the hood and floor',()=>{
  const {model}=subject(),tube=points(model,'Gun tube'),head=points(model,'Gun head','Gun head','Gun tube');
  let reach=0;
  for(const p of head)if(p.z<0)reach=Math.max(reach,Math.hypot(p.x,p.z));
  assert.ok(reach<1.35,'head sweep '+reach);
  // Height of the legs at a distance from the pivot, in steps of 5 cm.
  const crown=[];
  for(const p of points(model,'Mount leg','Gun mount')){const i=Math.round(Math.hypot(p.x,p.z)*20);crown[i]=Math.max(crown[i]??0,p.y);}
  const lid=points(model,'Gun hood','Gun head').filter(p=>Math.abs(p.x)<.18);
  const axis=new Vector3(1,0,0);
  for(const pitch of [-.45,-.2,0,.15,.31])for(const slide of [0,-bore.recoil*gunMeters]) {
    for(let i=0;i<tube.length;i+=3) {
      const p=tube[i].clone();p.z+=slide;p.applyAxisAngle(axis,pitch);
      if(p.z<.5)assert.ok(p.y>-.6,'floor '+pitch+' '+p.toArray());
      for(const d of [-1,0,1])if(p.z>.6)assert.ok(p.y+2.08>(crown[Math.round(p.z*20)+d]??0)+.02,'greave '+pitch+' '+p.toArray());
      if(p.y>.45&&p.z<.62&&Math.abs(p.x)<.18) {
        const roof=Math.min(...lid.filter(q=>Math.abs(q.z-p.z)<.12&&q.y>.4).map(q=>q.y));
        assert.ok(p.y<roof,'hood '+pitch+' '+p.toArray()+' '+roof);
      }
    }
  }
});

test('recoil runs down the bore and every pose moves the mesh',()=>{
  const s=subject(),k=metres(s);
  const reach=pose=>poseBatch(s,pose).children.reduce((z,m)=>{const p=m.geometry.attributes.position;for(let i=0;i<p.count;i++)z=Math.max(z,p.getZ(i)*k);return z;},-9);
  const rest=reach('bind');
  assert.ok(Math.abs(rest-2.36)<.01);
  assert.ok(Math.abs(rest-reach('fire')-.17)<.005);
  for(const pose of ['high','slew'])assert.ok(rest-reach(pose)>.05,pose);
});

test('damage keeps the gun working and the wreck lies on the ground',()=>{
  const names=subject().rig.bones.map(b=>b.name+'<'+(b.parent?.name??''));
  for(const condition of ['damaged','wreck']) {
    const s=subject({condition}),k=metres(s),batch=poseBatch(s);
    assert.deepEqual(s.rig.bones.map(b=>b.name+'<'+(b.parent?.name??'')),names);
    let low=9,high=-9,reach=0;
    for(const {geometry:{attributes:{position:p}}} of batch.children)for(let i=0;i<p.count;i++) {
      low=Math.min(low,p.getY(i)*k);high=Math.max(high,p.getY(i)*k);
      reach=Math.max(reach,Math.hypot(p.getX(i),p.getZ(i))*k);
    }
    assert.ok(low>-.12&&low<.01,condition+' floor '+low);
    const muzzle=s.rig.bone('muzzle').getWorldPosition(new Vector3()).multiplyScalar(k);
    if(condition==='damaged') {
      assert.ok(Math.abs(muzzle.y-2.08)<1e-4&&Math.abs(high-2.98)<.03,'top '+high);
      for(const row of compareProportions(s).rows)assert.ok(row.within,row.label+' '+row.value);
    } else {
      assert.ok(high<2.4,'top '+high);
      assert.ok(muzzle.y>.1&&muzzle.y<.5,'muzzle '+muzzle.y);
      assert.ok(reach<3,'reach '+reach);
    }
  }
});
