import test from 'node:test';
import assert from 'node:assert/strict';
import {Box3,Vector3} from 'three';
import {configuration} from '../src/armory/catalog.js';
import {references} from '../src/armory/sources.js';
import {createMachine} from '../src/machines/index.js';
import {batchModel} from '../src/model/batch.js';
import {bodyWidth,travel} from '../src/machines/vulture.js';
import {compareProportions} from '../src/references/measure.js';
import {riggedSubject} from '../src/rig/index.js';
import {matchesBuild} from './propChecks.mjs';

const stances=['flight','walk','rack'];
const make=stance=>createMachine({...configuration('vulture'),stance});
const named=(s,name)=>s.model.getObjectsByProperty('name',name);

// Vertices of one part in millimetres, in the frame of another part.
function points(part,frame) {
  const out=[],inverse=frame.matrixWorld.clone().invert();
  part.traverse(o=>{
    if(!o.isMesh)return;
    const p=o.geometry.attributes.position,m=inverse.clone().multiply(o.matrixWorld);
    for(let i=0;i<p.count;i++)out.push(new Vector3().fromBufferAttribute(p,i).applyMatrix4(m));
  });
  return out;
}

// Lateral gap between the blades of one pair where one passes the other.
// Fill each blade into a side view grid and keep every surface it meets there.
function clearance(s) {
  const pair=named(s,'Toe')[0],inverse=pair.matrixWorld.clone().invert(),step=30;
  const v=[0,1,2].map(()=>new Vector3());
  const maps=named(s,'Blade carriage').slice(0,2).map(blade=>{
    const cells=new Map();
    blade.traverse(o=>{
      if(!o.isMesh)return;
      const {index,attributes:{position}}=o.geometry,m=inverse.clone().multiply(o.matrixWorld);
      const n3=index?.count??position.count,vertex=i=>index?index.getX(i):i;
      for(let i=0;i<n3;i+=3){
        v.forEach((p,j)=>p.fromBufferAttribute(position,vertex(i+j)).applyMatrix4(m));
        const n=Math.ceil(Math.max(v[0].distanceTo(v[1]),v[0].distanceTo(v[2]),v[1].distanceTo(v[2]))/step);
        for(let a=0;a<=n;a++)for(let b=0;a+b<=n;b++){
          const c=n-a-b,at=k=>(a*v[0][k]+b*v[1][k]+c*v[2][k])/(n||1);
          const key=Math.round(at('y')/step)*1000+Math.round(at('z')/step),x=Math.round(at('x')/4)*4,e=cells.get(key);
          if(e)e.add(x);else cells.set(key,new Set([x]));
        }
      }
    });
    return cells;
  });
  let gap=Infinity;
  // A root plate may run between the shell and the plate of the other blade.
  for(const [key,a] of maps[0])for(const y of maps[1].get(key)??[])for(const x of a)gap=Math.min(gap,Math.abs(x-y));
  return gap;
}

test('All stances are the same parts and agree with the measured ratios',()=>{
  const spec=configuration('vulture');
  const library=references('vulture',spec);
  assert.ok(library.keys.length>=3);
  const faces=stances.map(stance=>batchModel(make(stance).model).children.map(o=>o.material.name+o.geometry.index.count).join());
  assert.equal(new Set(faces).size,1);
  const studies=new Set();
  for(const stance of ['flight','walk'])for(const row of compareProportions(make(stance)).rows){
    assert.ok(row.within,stance+' '+row.label+' '+row.value);
    assert.ok(library.keys.includes(row.study));
    studies.add(row.study);
  }
  assert.deepEqual([...studies].sort(),['vultureSpar','vultureStand']);
});

test('Joints carry the droid from any stance to any other',()=>{
  for(const from of stances){
    const subject=riggedSubject({...configuration('vulture'),stance:from});
    for(const to of stances)if(to!==from)matchesBuild(subject,to,{stance:to});
  }
});

test('The light build keeps the joints, the outline and one closed skin',()=>{
  const build=(stance,detail)=>riggedSubject({...configuration('vulture'),stance,detail});
  for(const stance of stances){
    const [a,b]=['studio','light'].map(d=>build(stance,d));
    assert.deepEqual(b.rig.bones.map(o=>o.name),a.rig.bones.map(o=>o.name));
    const faces=batchModel(b.model).children.reduce((n,o)=>n+o.geometry.index.count/3,0);
    assert.ok(faces<9000,stance+' '+faces);
    const [p,q]=[a,b].map(s=>new Box3().setFromObject(s.model)),unit=named(a,'Vulture')[0].matrixWorld.getMaxScaleOnAxis();
    for(const end of ['min','max'])assert.ok(p[end].distanceTo(q[end])/unit<90,stance+' '+end+' '+p[end].distanceTo(q[end])/unit);
  }
});

test('Blades clear each other and the hull through the whole travel',()=>{
  const s=make('flight'),frame=named(s,'Airframe')[0];
  const set=(name,axis,value,kind)=>{
    for(const o of named(s,name))o[kind][axis]=value*(kind==='rotation'?Math.PI/180:1);
  };
  // The hips and the upper blade move outboard before the legs cross. Racking is direct.
  const stages=[['flight','walk',(t,name)=>['outrigger','hip'].includes(name)?t:0],
    ['flight','walk',(t,name)=>['outrigger','hip'].includes(name)?1:t],['flight','rack',t=>t]];
  for(const [i,[a,b,ease]] of stages.entries())for(let k=0;k<=8;k++){
    const at=(name,row=travel[name])=>row[a]+(row[b]-row[a])*ease(k/8,name);
    set('Outrigger','x',at('outrigger'),'position');
    set('Shoulder','x',at('shoulder'),'rotation');
    set('Splay','y',at('splay'),'rotation');
    set('Toe','z',at('toe'),'rotation');
    set('Hip pin','x',at('hip'),'position');
    set('Blade carriage','y',at('gap'),'position');
    set('Blade','x',at('blade'),'rotation');
    for(const [j,o] of named(s,'Weapon spar').entries())o.position.z=at(j%2?'spar':'reachOut');
    s.model.updateMatrixWorld(true);
    const why='stage '+i+' at '+k/8,gap=clearance(s);
    assert.ok(gap>5,why+' blades '+gap);
    for(const blade of named(s,'Blade'))for(const p of points(blade,frame))
      if(Math.hypot(p.y,p.z)<900)assert.ok(Math.abs(p.x)>bodyWidth/2,why+' hull '+p.x);
  }
});

test('Walking legs cross at the hip and stand apart',()=>{
  const s=make('walk'),turn=named(s,'Airframe')[0];
  const unit=turn.matrixWorld.getMaxScaleOnAxis(),z=o=>o.getWorldPosition(new Vector3()).z/unit;
  const [front,rear]=named(s,'Spar tip').map(z);
  assert.ok(front-rear>2800,'feet '+(front-rear));
  const [a,b]=named(s,'Blade shell').map(shell=>{
    let top=new Vector3(0,-Infinity,0);
    for(const p of points(shell,s.model))if(p.y>top.y)top=p;
    return top.z;
  });
  assert.ok(a<b,'the front leg leans back past the rear leg');
});

test('A walking droid stands on four spar tips and a racked one hides its spars',()=>{
  const walk=make('walk'),tips=named(walk,'Spar tip').map(o=>o.getWorldPosition(new Vector3()).y);
  const unit=named(walk,'Vulture')[0].matrixWorld.getMaxScaleOnAxis();
  assert.equal(tips.length,4);
  for(const y of tips)assert.ok(Math.abs(y/unit)<3,'foot '+y/unit);
  const rack=make('rack'),blade=named(rack,'Blade')[0];
  const front=name=>Math.max(...points(blade.getObjectByName(name),blade).map(p=>p.z));
  assert.ok(front('Weapon spar')<front('Blade shell'));
  assert.ok(travel.gap.rack<travel.gap.flight);
});

test('A hit droid keeps its joints and a crashed one lies in the sand',()=>{
  const joints=id=>riggedSubject(configuration(id)).rig.bones.map(b=>b.name+b.position.toArray().map(v=>v.toFixed(4)));
  assert.deepEqual(joints('vultureDamaged'),joints('vultureWalk'));
  const boxes=['studio','light'].map(detail=>{
    const s=createMachine({...configuration('vultureWreck'),detail}),unit=named(s,'Vulture')[0].matrixWorld.getMaxScaleOnAxis();
    const b=new Box3().setFromObject(s.model,true);
    // It reaches a little below the ground and stops there.
    assert.ok(Math.abs(b.min.y/unit+120)<2,detail+' '+b.min.y/unit);
    return {b,unit};
  });
  for(const end of ['min','max'])assert.ok(boxes[0].b[end].distanceTo(boxes[1].b[end])/boxes[0].unit<120,end);
});
