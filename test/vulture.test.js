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

// Clear distance between the upper and lower blade of one pair. Compare the
// facing edges in short stations along the pair.
function clearance(s) {
  const turn=named(s,'Shoulder')[0],edges=[1,-1].map((side,k)=>{
    const row=new Map();
    for(const p of points(named(s,'Blade')[k],turn)){
      const key=Math.round(p.z/60);
      row.set(key,Math.min(row.get(key)??Infinity,side*p.y));
    }
    return row;
  });
  return Math.min(...[...edges[0]].filter(([k])=>edges[1].has(k)).map(([k,y])=>y+edges[1].get(k)));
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
  const s=make('flight');
  const set=(name,axis,range,t,kind)=>{
    for(const o of named(s,name))o[kind][axis]=(range[0]+(range[1]-range[0])*t)*(kind==='rotation'?Math.PI/180:1);
  };
  for(const [a,b] of [['flight','walk'],['flight','rack']])for(let k=0;k<=8;k++){
    const t=k/8,span=row=>[row[a],row[b]];
    set('Shoulder','x',span(travel.shoulder),t,'rotation');
    set('Splay','z',span(travel.splay),t,'rotation');
    set('Blade carriage','y',span(travel.gap),t,'position');
    set('Blade','x',span(travel.blade),t,'rotation');
    set('Weapon spar','z',span(travel.spar),t,'position');
    s.model.updateMatrixWorld(true);
    const why=a+' to '+b+' at '+t;
    assert.ok(clearance(s)>8,why+' blades '+clearance(s));
    const frame=named(s,'Airframe')[0];
    for(const blade of named(s,'Blade'))for(const p of points(blade,frame))
      if(Math.hypot(p.y,p.z)<900)assert.ok(Math.abs(p.x)>bodyWidth/2,why+' hull '+p.x);
  }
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
