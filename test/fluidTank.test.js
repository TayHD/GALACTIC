import test from 'node:test';
import assert from 'node:assert/strict';
import {Raycaster,Vector3} from 'three';
import {configuration} from '../src/armory/catalog.js';
import {references} from '../src/armory/sources.js';
import {createMachine} from '../src/machines/index.js';
import {compareProportions,extent} from '../src/references/measure.js';
import {riggedSubject} from '../src/rig/index.js';
import {poseBatch} from '../src/rig/pose.js';
import {inspectPose} from './rigChecks.mjs';
import {matchesBuild} from './propChecks.mjs';

const base=configuration('fluidTank');
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-6,a+' vs '+b);
const sides=[-1,1];

test('both trusses and all four crate seats meet the stacking pitch',()=>{
  const {model,exportScale:k}=createMachine(base);
  const crate=createMachine(configuration('supplyCrate'));
  const faces=(x,z)=>{
    const cast=(y,dir)=>new Raycaster(new Vector3(x,y,z).divideScalar(k),new Vector3(0,dir,0))
      .intersectObject(model)[0].point.y*k;
    near(cast(1.25,-1),1.22);
    near(cast(-.01,1),0);
  };
  near(extent(model).max.y*k,1.22);
  for(const s of sides)for(const z of sides)for(const x of [.12,.303,.53,.645])faces(s*x,z*.303);
  for(const foot of crate.model.getObjectsByProperty('name','Stacking pad')) {
    const p=foot.getWorldPosition(new Vector3()).multiplyScalar(crate.exportScale);
    for(const s of sides)for(const t of sides)faces(p.x+.06*s,p.z+.06*t);
  }
});

test('the cap can pull free and move to the parking boss without rescaling the tank',()=>{
  for(const line of ['sealed','open','hose']) {
    const spec={...base,line},unit=riggedSubject(spec);
    const {keys}=references('fluidTank',spec),{rows}=compareProportions(unit);
    assert.equal(rows.length,8);
    for(const row of rows)assert.ok(row.within&&keys.includes(row.study),row.label);
    near(extent(unit.head).max.y*unit.exportScale,1.22);
    if(line==='hose')continue;
    const pull=inspectPose(unit,'pull');
    assert.ok(pull.bounds('dust_cap').maxX<pull.bounds('reservoir').minX);
    const target=line==='sealed'?'open':'sealed';
    matchesBuild(unit,target,{line:target});
  }
});

test('the flexible line keeps its inlet, link lengths and pick-up axis during withdrawal',()=>{
  const subject=riggedSubject({...base,line:'hose'}),k=subject.exportScale;
  const bind=inspectPose(subject,'bind'),lift=inspectPose(subject,'lift'),flow=inspectPose(subject,'flow');
  assert.equal(subject.rig.bones.length,23);
  assert.equal(lift.blends.size,16);
  const hose=i=>'hose_'+String(i).padStart(2,'0');
  for(let i=1;i<=16;i++) {
    const a=hose(i),b=hose(i+1);
    assert.ok(lift.blends.has(a+' '+b));
    near(bind.at(a).distanceTo(bind.at(b)),lift.at(a).distanceTo(lift.at(b)));
  }
  for(const part of [hose(1),hose(2),'receiver','dust_cap','valve'])near(bind.at(part).distanceTo(lift.at(part)),0);
  for(const part of [hose(16),hose(17),'probe']) {
    const delta=lift.at(part).clone().sub(bind.at(part)).multiplyScalar(k);
    near(delta.x,0);
    near(delta.z,0);
    near(delta.y,.092);
    near(bind.at(part).distanceTo(flow.at(part)),0);
  }
  near(bind.bounds('probe').minY*k,.533);
  near(lift.bounds('probe').minY*k,.625);
  near(lift.bounds('receiver').minY,0);
  near(lift.at('probe').x,lift.at('receiver').x);
  near(lift.at('probe').z,lift.at('receiver').z);
  // The circular wheel keeps the same bounds through a quarter turn.
  // Track its bronze index mark in the actual skinned display mesh.
  const marker=pose=>{
    const batch=poseBatch(subject,pose);
    const {position,skinIndex}=batch.children.find(o=>o.material===subject.m.band).geometry.attributes;
    const center=new Vector3(),v=new Vector3();
    const id=subject.rig.lookup.get('valve').index;
    let count=0;
    for(let i=0;i<position.count;i++)if(skinIndex.getX(i)===id) {
      center.add(v.fromBufferAttribute(position,i));
      count++;
    }
    assert.ok(count>0);
    return center.divideScalar(count).sub(bind.at('valve')).multiplyScalar(k);
  };
  const a=marker('bind'),b=marker('flow');
  near(a.y,.177);
  near(b.z,-a.y);
  near(b.y,a.z);
  near(b.x,a.x);
});
