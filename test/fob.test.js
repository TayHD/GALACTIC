import test from 'node:test';
import assert from 'node:assert/strict';
import {Box3,Vector3} from 'three';
import {configuration} from '../src/armory/catalog.js';
import {references} from '../src/armory/sources.js';
import {batchModel} from '../src/model/batch.js';
import {createMachine} from '../src/machines/index.js';
import {UNIT} from '../src/model/materials.js';
import {profileFor,riggedSubject} from '../src/rig/index.js';
import {poseBatch} from '../src/rig/pose.js';
import {compareProportions} from '../src/references/measure.js';
import {petalAngles,stayLength,umbrella} from '../src/field/fob/rayShield.js';
import {domeRadius} from '../src/field/fob/shieldField.js';
import {bore} from '../src/field/fob/ewebNest.js';
import {matchesBuild} from './propChecks.mjs';

const ids=['rayShield','shieldField','spawnBeacon','gnkStation','ewebNest'];
const states=['work','build','hurt','wreck'];
const make=(id,changes={})=>createMachine({...configuration(id),...changes});
const faces=b=>b.children.reduce((n,o)=>n+o.geometry.index.count/3,0);
const unit=s=>s.model.userData.dimensions.display*UNIT;
function box(s,b=batchModel(s.model),solid=false) {
  const out=new Box3(),v=new Vector3();
  for(const o of b.children){
    if(solid&&o.material.transparent)continue;
    const p=o.geometry.attributes.position;
    for(let i=0;i<p.count;i++)out.expandByPoint(v.fromBufferAttribute(p,i).divideScalar(unit(s)));
  }
  return out;
}

test('Forward base set has three studies each and agrees with its measured ratios',()=>{
  for(const id of ids){
    const spec=configuration(id),library=references(id,spec);
    assert.ok(library.keys.length>=3,id);
    const {rows}=compareProportions(make(id));
    assert.ok(rows.length>0,id);
    for(const row of rows)assert.ok(row.within&&library.keys.includes(row.study),id+' '+row.label+' '+row.value);
  }
});

test('Game levels stay in budget, share joints and keep the outline in every condition',()=>{
  const limits={near:7000,mid:3300,far:2000};
  for(const id of ids)for(const state of states){
    let last=Infinity,old;
    const studio=box(make(id,{state}));
    const joints=riggedSubject({...configuration(id),state}).rig.bones.map(b=>b.name).join();
    for(const detail of Object.keys(limits)){
      const s=make(id,{state,detail}),b=batchModel(s.model),n=faces(b),why=[id,state,detail,n].join(' ');
      assert.ok(n<limits[detail]&&n<last,why);
      const e=box(s,b);
      // Aerials may go at a distance. The ground outline may not.
      for(const axis of ['x','z'])assert.ok(Math.abs(e.min[axis]-studio.min[axis])<75&&Math.abs(e.max[axis]-studio.max[axis])<75,why+' '+axis);
      assert.ok(e.min.y>-60&&e.min.y<12,why+' ground '+e.min.y);
      assert.equal(riggedSubject({...configuration(id),state,detail}).rig.bones.map(b=>b.name).join(),joints,why);
      last=n;old=e;
    }
    assert.ok(old);
  }
});

test('Working, unfinished and destroyed pieces differ in lamps, markers and height',()=>{
  const lit=s=>batchModel(s.model).children.filter(o=>o.material.emissive.getHex()).map(o=>o.material.name);
  for(const id of ids.filter(id=>id!=='shieldField')){
    const work=make(id),build=make(id,{state:'build'}),hurt=make(id,{state:'hurt'}),wreck=make(id,{state:'wreck'});
    assert.ok(lit(work).includes('Ready lamp')&&lit(work).includes('Ray emitter')||id==='ewebNest',id);
    assert.ok(lit(work).includes('Ready lamp'),id);
    assert.ok(lit(build).includes('Service lamp')&&!lit(build).includes('Ray emitter'),id);
    assert.ok(lit(hurt).includes('Service lamp'),id);
    assert.deepEqual(lit(wreck),[],id);
    assert.ok(build.model.getObjectByName('Assembly site')&&!work.model.getObjectByName('Assembly site'));
    assert.ok(box(wreck,undefined,true).max.y<box(work,undefined,true).max.y*.9,id);
  }
});

test('Rig poses reach the same vertices as a fresh build at that setting',()=>{
  const rig=(id,c={})=>riggedSubject({...configuration(id),...c});
  for(const legs of ['half','fold'])matchesBuild(rig('rayShield'),legs,{legs});
  matchesBuild(rig('rayShield',{legs:'fold'}),'deploy',{legs:'deploy'});
  for(const mast of ['half','stow'])matchesBuild(rig('spawnBeacon',{signal:'off'}),mast,{mast});
  matchesBuild(rig('gnkStation'),'shut',{bays:'shut'});
  matchesBuild(rig('gnkStation',{bays:'shut'}),'serve',{bays:'serve'});
  assert.deepEqual(profileFor({...configuration('gnkStation'),state:'wreck'}).poses.map(([key])=>key),['bind']);
});

test('One collar closes the stay linkage through the whole petal travel',()=>{
  let last=Infinity;
  for(let a=petalAngles.fold;a<=petalAngles.deploy;a+=2){
    const {collar,stay}=umbrella(a),t=stay*Math.PI/180,r=a*Math.PI/180;
    const end=[190+stayLength*Math.sin(t),collar+stayLength*Math.cos(t)];
    const pin=[372+300*Math.sin(r)-40*Math.cos(r),200+300*Math.cos(r)+40*Math.sin(r)];
    assert.ok(Math.hypot(end[0]-pin[0],end[1]-pin[1])<1e-6);
    // The ring stays on the cage between the base cover and the crown.
    assert.ok(collar>372&&collar<1057&&collar<last,a+' '+collar);
    last=collar;
  }
});

test('Petals fold into a shell and rest on the ground without overlapping',()=>{
  const s=riggedSubject(configuration('rayShield'));
  const folded=box(s,poseBatch(s,'fold')),open=box(s,poseBatch(s,'deploy'));
  assert.ok(open.max.x-open.min.x>2300&&folded.max.x-folded.min.x<960);
  assert.ok(Math.abs(open.min.y)<12);
});

test('Gunner grips follow the barrel over the cover plates at hand height',()=>{
  const s=riggedSubject(configuration('ewebNest')),{model,rig}=s,u=unit(s);
  const at=o=>o.getWorldPosition(new Vector3()).divideScalar(u);
  const hands=model.getObjectsByProperty('name','Grip socket').map(at);
  assert.equal(hands.length,2);
  for(const p of hands)assert.ok(p.y>930&&p.y<1090&&p.z<-560,p.toArray().join());
  assert.ok(Math.abs(hands[0].x-hands[1].x)>300&&Math.abs(hands[0].x-hands[1].x)<420);
  const names=n=>model.getObjectsByProperty('name',n);
  const plates=new Box3();
  for(const o of names('Cover plate'))plates.union(new Box3().setFromObject(o,true));
  assert.ok(plates.max.y/u<bore-124,'the barrel clears every plate through its traverse');
  assert.equal(rig.bone('eweb_grip_l').parent.name,'eweb_pitch');
  assert.equal(rig.bone('eweb_pitch').parent.name,'eweb_yaw');
});

test('The droid stands on the pad and the field meets the ground',()=>{
  const g=make('gnkStation'),u=unit(g);
  for(const o of g.model.getObjectsByProperty('name','Droid foot')){
    const y=new Box3().setFromObject(o,true).min.y/u;
    assert.ok(Math.abs(y-84)<3,'sole '+y);
  }
  const f=make('shieldField'),b=box(f);
  assert.ok(Math.abs(b.max.y-domeRadius)<60&&b.min.y>=0&&b.min.y<8);
  const wall=box(make('shieldField',{shape:'wall'}));
  assert.ok(Math.abs(wall.max.y-2500)<12&&wall.max.x-wall.min.x>6100);
});
