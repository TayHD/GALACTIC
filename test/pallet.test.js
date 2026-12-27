import test from 'node:test';
import assert from 'node:assert/strict';
import {Raycaster,Vector3} from 'three';
import {configuration} from '../src/armory/catalog.js';
import {references} from '../src/armory/sources.js';
import {createMachine} from '../src/machines/index.js';
import {extent,compareProportions} from '../src/references/measure.js';
import {riggedSubject,profileFor} from '../src/rig/index.js';
import {inspectPose} from './rigChecks.mjs';

const base=configuration('pallet'),sides=[-1,1];
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-6,a+' vs '+b);
const loads={empty:0,mixed:2,long:1,drums:2,supply:3};

test('a second pallet rests on the mats and both pairs of fork passages stay clear',()=>{
  const {head,exportScale:k}=createMachine({...base,cargo:'empty'});
  near(extent(head).min.y*k,0);
  near(extent(head).max.y*k,.15);
  const ray=(x,y,z,direction)=>new Raycaster(
    new Vector3(x,y,z).divideScalar(k),new Vector3(...direction)).intersectObject(head);
  // Cast toward both sides of the mating surfaces on all three shoes.
  // The center shoe bridges the 24 mm drain slots. Check both lands.
  for(const z of [-.427,-.033,.033,.427])for(const x of [-.79,-.65,-.14,.14,.65,.79]) {
    near(ray(x,-.01,z,[0,1,0])[0].point.y,0);
    near(ray(x,.16,z,[0,-1,0])[0].point.y*k,.15);
  }
  for(const s of sides)for(const y of [.026,.05,.081])for(const u of [-.09,0,.09]) {
    assert.equal(ray(-1.1,y,s*.225+u,[1,0,0]).length,0);
    assert.equal(ray(s*.45+u,y,-.55,[0,0,1]).length,0);
  }
});

test('every crate foot, case foot and drum rim lands on a pad in export space',()=>{
  for(const [cargo,count] of Object.entries(loads)) {
    const spec={...base,cargo},unit=createMachine(spec);
    const {model,head,exportScale:k}=unit;
    const {keys}=references('pallet',spec),{rows}=compareProportions(unit);
    assert.equal(rows.length,6);
    for(const row of rows)assert.ok(row.within&&keys.includes(row.study),row.label);
    const named=name=>model.getObjectsByProperty('name',name);
    const cargoes=named('Freight');
    assert.equal(cargoes.length,count);
    for(const o of cargoes)near(extent(o).min.y*k,.15);
    if(cargo==='supply')assert.equal(named('Power cartridge').length,16);
    function seat(part,x,z) {
      const p=part.getWorldPosition(new Vector3()).add(new Vector3(x,.01,z).divideScalar(k));
      const hit=new Raycaster(p,new Vector3(0,-1,0)).intersectObject(head)[0];
      near(hit.point.y*k,.15);
    }
    const feet=[...named('Stacking pad'),...named('Box foot')],drums=named('Drum base');
    assert.equal(feet.length/4+drums.length,cargo==='long'?2:count);
    for(const foot of feet)seat(foot,0,0);
    for(const drum of drums)for(let i=0;i<16;i++){
      const angle=i*Math.PI/8;
      seat(drum,.25*Math.sin(angle),.25*Math.cos(angle));
    }
  }
});

test('the eyes turn up on both ends and cargo can move separately from the deck',()=>{
  for(const [cargo,count] of Object.entries(loads)) {
    const spec={...base,cargo},unit=riggedSubject(spec);
    const {rig,exportScale:k}=unit;
    assert.equal(rig.bones.length,6+count);
    for(const [pose] of profileFor(spec).poses) {
      const {bounds,blends}=inspectPose(unit,pose);
      assert.equal(blends.size,0);
      const rise=pose==='carry'?.18:0;
      near(bounds('deck').minY*k,rise);
      for(const bone of rig.bones.slice(2)) {
        assert.equal(bone.parent,rig.bone('deck'));
        const b=bounds(bone.name);
        assert.ok(b.count);
        if(bone.name.startsWith('eye_')) {
          const top=b.maxY*k-rise;
          // Allow 0.1 mm for the sampled crown of the bend.
          if(pose==='up')assert.ok(Math.abs(top-.2005)<.0001);
          else if(pose==='half')assert.ok(top>.18&&top<.19);
          else assert.ok(top<.15);
        } else {
          const lifted=pose==='unload'&&bone.name==='load_01';
          near(b.minY*k,.15+rise+(lifted?.2:0));
        }
      }
    }
  }
});
