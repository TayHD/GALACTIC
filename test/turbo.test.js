import test from 'node:test';
import assert from 'node:assert/strict';
import {Box3,Vector3} from 'three';
import {UNIT} from '../src/model/materials.js';
import {configuration} from '../src/armory/catalog.js';
import {references,studies} from '../src/armory/sources.js';
import {createMachine} from '../src/machines/index.js';
import {batchModel} from '../src/model/batch.js';
import {physicalScale} from '../src/model/vehicleScale.js';
import {reliefOf,response} from '../src/model/matter.js';
import {compareProportions} from '../src/references/measure.js';
import {riggedSubject} from '../src/rig/index.js';
import {poseBatch} from '../src/rig/pose.js';
import {cargoPlaces,crateSize,deck,hold,seats} from '../src/vehicles/turboBay.js';
import {doorway} from '../src/vehicles/turboHull.js';
import {turboMeters} from '../src/vehicles/turbo.js';

const states=['turbo','turboDamaged','turboWreck'];
const rigged=(id='turbo',changes={})=>riggedSubject({...configuration(id),...changes});
const joint=(batch,key)=>batch.userData.joints.find(row=>row.name===key).position;
const unit=.926*UNIT;
function bounds(batch,key) {
  const index=batch.userData.joints.findIndex(row=>row.name===key),box=new Box3(),p=new Vector3();
  for(const {geometry:{attributes:{position,skinIndex}}} of batch.children)
    for(let i=0;i<position.count;i++)if(skinIndex.getX(i)===index)box.expandByPoint(p.fromBufferAttribute(position,i));
  assert.ok(!box.isEmpty(),key+' has no vertices');
  return box;
}

test('Juggernaut matches four independent studies in every state',()=>{
  for(const id of states) {
    const urls=new Set(references(id).body.map(key=>studies[key].url));
    assert.equal(urls.size,4);
    const {rows}=compareProportions(createMachine(configuration(id)));
    assert.ok(rows.length>=(id==='turboWreck'?5:9));
    for(const row of rows)assert.ok(row.within,id+' '+row.label+' '+row.value);
  }
});

test('three conditions share one skeleton and stand on the ground',()=>{
  let names;
  for(const id of states) {
    const subject=rigged(id),list=subject.rig.bones.map(b=>b.name+'<'+(b.parent?.name??''));
    names??=list;
    assert.deepEqual(list,names);
    assert.equal(list.length,124);
    const batch=poseBatch(subject);
    const floor=batch.children.reduce((y,m)=>Math.min(y,m.geometry.attributes.position.array.reduce((a,v,i)=>i%3===1&&v<a?v:a,9)),9)/unit;
    assert.ok(floor>-9&&floor<3,id+' floor '+floor);
    for(const side of ['l','r'])for(let i=1;i<=5;i++) {
      const wheel=bounds(batch,'spin_'+side+i).min.y/unit;
      assert.ok(Math.abs(wheel)<9,id+' wheel '+side+i+' '+wheel);
    }
  }
});

test('driving keeps both halves of each ram in line',()=>{
  const batch=poseBatch(rigged(),'drive'),rest=poseBatch(rigged());
  let moved=0;
  for(const side of ['l','r'])for(let i=1;i<=5;i++) {
    const id=side+i,housing=joint(batch,'ram_'+id),rod=joint(batch,'rod_'+id);
    const arm=rod.clone().sub(housing);
    for(const key of ['ram_','rod_']) {
      const middle=bounds(batch,key+id).getCenter(new Vector3());
      const off=middle.sub(housing).cross(arm).length()/arm.length()/unit;
      assert.ok(off<9,key+id+' off axis '+off);
    }
    // 96 of the housing and at least 40 of the bare rod remain engaged.
    assert.ok(arm.length()/unit<235&&arm.length()/unit>132,id+' length '+arm.length()/unit);
    if(Math.abs(joint(batch,'travel_'+id).y-joint(rest,'travel_'+id).y)>10*unit)moved++;
  }
  assert.equal(moved,10);
});

test('doors open to a bay that people and crates fit through',()=>{
  const meters=n=>n*turboMeters;
  assert.ok(meters(hold.roof-hold.floor)>3&&meters(doorway.y1-doorway.y0)>2.2);
  assert.ok(meters(doorway.z1-doorway.z0)>1.8);
  assert.ok(Math.abs(meters(crateSize)-.9)<1e-9);
  for(const [i,a] of cargoPlaces.entries()) {
    assert.ok(Math.abs(a[0])+crateSize/2<hold.half);
    assert.ok(a[2]-crateSize/2>hold.aft);
    assert.ok(meters(2*Math.abs(a[0])-crateSize)>2,'aisle');
    for(const b of cargoPlaces.slice(i+1))
      assert.ok(Math.abs(a[0]-b[0])>=crateSize||Math.abs(a[2]-b[2])>=crateSize,'crates overlap');
  }
  assert.ok(seats.every(({p:[x,y]})=>Math.abs(x)<deck.half&&y>hold.floor));
  // Either starting state reaches the same open and closed positions.
  for(const doors of ['closed','open']) {
    const open=poseBatch(rigged('turbo',{doors}),'unload'),shut=poseBatch(rigged('turbo',{doors}),'travel');
    assert.ok(Math.abs(bounds(open,'ramp').min.y)<5*unit);
    for(const side of ['l','r']) {
      assert.ok(Math.abs(bounds(open,'ladder_'+side+3).min.y)<17*unit,'ladder reaches the ground');
      const sill=bounds(open,'door_'+side),wheel=bounds(open,'spin_'+side+3);
      assert.ok(bounds(open,'ladder_'+side+3).max.x>wheel.max.x||bounds(open,'ladder_'+side+3).min.x<wheel.min.x);
      assert.ok(sill.min.y>wheel.max.y+30*unit,'sill clears the tire');
      const leaf=bounds(shut,'door_'+side);
      assert.ok(leaf.max.y-leaf.min.y>160*unit&&leaf.max.x-leaf.min.x<60*unit);
    }
  }
});

test('the roof gun can turn past the raised mast',()=>{
  const batch=poseBatch(rigged());
  const yaw=joint(batch,'main_yaw');
  const mast=bounds(batch,'mast_lower');
  const reach=Math.max(...['main_recoil_l','main_recoil_r'].map(key=>{
    const {min,max}=bounds(batch,key);
    return Math.hypot(Math.max(Math.abs(min.x-yaw.x),Math.abs(max.x-yaw.x)),max.z-yaw.z);
  }));
  const gap=Math.hypot(Math.min(Math.abs(mast.min.x-yaw.x),Math.abs(mast.max.x-yaw.x)),mast.min.z-yaw.z);
  assert.ok(reach+10*unit<gap,'barrel reach '+reach/unit+' mast '+gap/unit);
  const aim=poseBatch(rigged(),'aim');
  for(const id of ['main','fore','aft','side_l','side_r'])
    assert.ok(joint(aim,id+'_muzzle').y>joint(batch,id+'_muzzle').y+10*unit,id+' elevates');
});

test('burnt and dusty stock stays matte and working lines are not seams',()=>{
  const {m}=createMachine(configuration('turboWreck'));
  for(const key of ['char','voids','deck','keel']) {
    const {roughness,metalness}=response(m[key]);
    assert.ok(roughness>=.8&&metalness===0,key);
  }
  for(const key of ['scorch','burnt','frame','rib'])assert.equal(response(m[key]).type,'cast',key);
  for(const [id,...names] of [['saber','Side access panel','Smoke tube'],['laat','Hand grip','Door hydraulics'],['turbo','Relay dish']]) {
    const {model}=createMachine(configuration(id));
    for(const name of names) {
      const parts=model.getObjectsByProperty('name',name).flatMap(o=>o.children).filter(o=>o.isMesh);
      assert.ok(parts.length&&parts.every(o=>reliefOf(o)===null),id+' '+name);
    }
  }
});

test('right turn steers toward the right side',()=>{
  for(const [steer,sign] of [['right',-1],['left',1]]) {
    const {model}=createMachine({...configuration('turbo'),steer});
    const knuckles=model.getObjectsByProperty('name','Steering knuckle');
    for(const i of [0,5]) {
      const from=knuckles[i].localToWorld(new Vector3()),ahead=knuckles[i].localToWorld(new Vector3(0,0,1)).sub(from);
      assert.ok(ahead.x*sign>0,'front wheels, subject left is +X');
    }
  }
});

test('export is twice the length of the AT-TE',()=>{
  const size=id=>{
    const {model}=createMachine(configuration(id)),batch=batchModel(model);
    physicalScale(batch,model.userData.dimensions);
    return new Box3().setFromObject(batch).getSize(new Vector3());
  };
  const tank=size('turbo'),walker=size('atte');
  assert.ok(tank.z>26&&tank.z<29,'length '+tank.z);
  assert.ok(tank.z/walker.z>1.45&&tank.x>walker.x);
});
