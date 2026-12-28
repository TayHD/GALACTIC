import assert from 'node:assert/strict';
import test from 'node:test';
import {Box3,BoxGeometry,Group,Mesh,Vector3} from 'three';
import {configuration} from '../src/armory/catalog.js';
import {createMachine} from '../src/machines/index.js';
import {aim,bind,carriage,footing,gait,guns,laser,legs,parents,reach,settled,shot,size,skeleton,stagger} from '../src/machines/og9Motion.js';
import {batchModel} from '../src/model/batch.js';
import {physicalScale} from '../src/model/vehicleScale.js';
import {createTrooper} from '../src/model/index.js';
import {riggedSubject} from '../src/rig/index.js';
import {inspectPose} from './rigChecks.mjs';
import {facingAway} from './facing.mjs';

const spec=(more={})=>({...configuration('homing'),...more});
// A bend over rough ground, much worse than a street.
const path=u=>({x:3*Math.sin(u/9),z:u,yaw:Math.atan(3/9*Math.cos(u/9))}),ground=(x,z)=>.35*Math.sin(x*.9)*Math.cos(z*.7);

test('the exported joints are the joints of the walk, at the same places',()=>{
  const s=riggedSubject(spec()),batch=batchModel(s.model,true,s.rig);physicalScale(batch,s.model.userData.dimensions,s.rig);
  const names=s.rig.bones.map(b=>b.name.replace('og9_','')).filter(n=>n!=='root'&&n!=='og9');
  assert.deepEqual([...names].sort(),Object.keys(parents).sort());
  const level={p:new Vector3(0,size.height,0),q:s.rig.bones[0].quaternion.clone().identity()},feet=Object.fromEntries(legs.map(l=>{const [x,,z]=footing(l);return [l.key,{x,y:0,z,yaw:0}];}));
  const {world}=skeleton(level,{feet});s.rig.bones[0].updateMatrixWorld(true);
  for(const n of names){const p=s.rig.bone('og9_'+n).getWorldPosition(new Vector3()),q=new Vector3().setFromMatrixPosition(world[n]);assert.ok(p.distanceTo(q)<2e-3,n+' '+p.distanceTo(q));}
});

test('a standing foot does not move, and the legs always reach it',()=>{
  let last=null,most=0;
  for(let u=0;u<30;u+=.03) {
    const body=carriage(u,path,ground),{world,legs:values}=skeleton(body);let up=0;
    for(const l of legs) {
      const f=body.feet[l.key],p=new Vector3().setFromMatrixPosition(world['foot_'+l.key]),v=values[l.key];
      assert.ok(p.distanceTo(new Vector3(f.x,f.y,f.z))<1e-6);
      if(f.air)up++;
      else if(last&&!last[l.key].air)assert.ok(Math.hypot(f.x-last[l.key].x,f.y-last[l.key].y,f.z-last[l.key].z)<1e-9);
      // The sleeve keeps hold of the plain part of the stilt.
      assert.ok(v.d>3.3&&v.d<4.45,'stilt '+v.d);assert.ok(v.ram>1.8&&v.ram<2.4,'ram '+v.ram);
      assert.ok(Math.abs(v.yaw-bind[l.key].yaw)<.6);
    }
    most=Math.max(most,up);last=body.feet;
  }
  assert.equal(most,1);
  for(const u of [0,3.3,7.9])assert.ok(legs.every(l=>!carriage(settled(u),path,ground).feet[l.key].air));
});

test('a hit swings the hull, the feet hold and it comes to rest',()=>{
  const calm=carriage(settled(4),path,ground);let far=0;
  for(let t=0;t<3.4;t+=.05) {
    const body=carriage(settled(4),path,ground,stagger(t,1.1));far=Math.max(far,body.p.distanceTo(calm.p));
    for(const l of legs)assert.deepEqual(body.feet[l.key],calm.feet[l.key]);
    skeleton(body);
  }
  assert.ok(far>.2&&far<.7,far);
  assert.ok(carriage(settled(4),path,ground,stagger(3.19,1.1)).p.distanceTo(calm.p)<.01);
});

test('the upper dish follows a target overhead and the beam has its times',()=>{
  const body=carriage(settled(2),path,ground),target=[body.p.x+8,26,body.p.z-14],a=aim('upper',body,target);
  const {world}=skeleton(body,{aims:{upper:a}}),m=world.upper_pitch,o=new Vector3().setFromMatrixPosition(m);
  // The model carries both dishes level, so the joint starts on +Z.
  const d=new Vector3(0,0,1).transformDirection(m),to=new Vector3(...target).sub(o).normalize();
  assert.ok(d.angleTo(to)<.002,d.angleTo(to));
  assert.ok(aim('lower',body,target).pitch<=guns.lower.pitch[1]);
  assert.equal(shot(laser.charge-.01).beam,0);assert.ok(shot(laser.charge+.3).beam===1);assert.equal(shot(laser.charge+laser.beam+.01).beam,0);
  assert.ok(gait.swing<.25);assert.ok(reach(legs[0],footing(legs[0])).lean>.1);
});

test('the OG-9 has its height, its budget and no face turned inside out',()=>{
  const {model}=createMachine(spec()),b=inspectPose(riggedSubject(spec()),'stand');assert.ok(b);
  const scale=model.userData.dimensions,k=scale.metersPerUnit/scale.display/1.0;let top=0,low=9e9;
  model.updateMatrixWorld(true);const v=new Vector3(),unit=model.scale.x;
  model.traverse(o=>{if(o.isMesh){const p=o.geometry.attributes.position;for(let i=0;i<p.count;i++){const y=v.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld).y/unit*k;top=Math.max(top,y);low=Math.min(low,y);}}});
  assert.ok(top>7.1&&top<7.45,top);assert.ok(Math.abs(low)<.02,low);
  for(const [detail,limit] of [['studio',90000],['light',27000]]) {
    const n=batchModel(createMachine(spec({detail})).model).children.reduce((t,o)=>t+o.geometry.index.count/3,0);
    assert.ok(n<=limit,detail+' '+n);
    assert.deepEqual([...facingAway(createTrooper(spec({detail})).model).keys()],[],detail);
  }
});

test('the wreck lies on the ground with every joint and stays in its budget',()=>{
  const names=id=>riggedSubject(configuration(id)).rig.bones.map(b=>b.name+'<'+b.parent?.name);
  assert.deepEqual(names('homingWreck'),names('homing'));
  for(const detail of ['studio','light']) {
    const wreck={...configuration('homingWreck'),detail},{model}=createMachine(wreck),v=new Vector3();
    const {metersPerUnit,display}=model.userData.dimensions,k=metersPerUnit/display/model.scale.x,ball=[];let low=9,wide=0;
    model.updateMatrixWorld(true);
    model.traverse(o=>{if(!o.isMesh)return;let q=o;while(q&&q.name!=='Ball hull')q=q.parent;
      const p=o.geometry.attributes.position;for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld).multiplyScalar(k);low=Math.min(low,v.y);wide=Math.max(wide,Math.abs(v.x),Math.abs(v.z));if(q)ball.push(v.y);}});
    assert.ok(low>-.2&&low<=0,low);assert.ok(ball.reduce((a,b)=>Math.min(a,b))<.02);assert.ok(wide<8,wide);
    const n=batchModel(createMachine(wreck).model).children.reduce((t,o)=>t+o.geometry.index.count/3,0);assert.ok(n<=100000,n);
    // It is cut off below the ground, so the ground hides those open ends.
    const {model:lying}=createTrooper(wreck),box=new Box3().setFromObject(lying),size=box.getSize(new Vector3()),ground=new Mesh(new BoxGeometry(size.x,.01,size.z));
    ground.name='Ground';ground.position.set((box.min.x+box.max.x)/2,box.min.y,(box.min.z+box.max.z)/2);
    const scene=new Group();scene.add(lying,ground);
    assert.deepEqual([...facingAway(scene).keys()],[],detail);
  }
});
