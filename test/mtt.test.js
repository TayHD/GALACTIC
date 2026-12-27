import test from 'node:test';
import assert from 'node:assert/strict';
import {Vector3} from 'three';
import {configuration} from '../src/armory/catalog.js';
import {references} from '../src/armory/sources.js';
import {createMachine} from '../src/machines/index.js';
import {chassisScale} from '../src/model/exportScale.js';
import {UNIT} from '../src/model/materials.js';
import {compareProportions,extent} from '../src/references/measure.js';

test('MTT scale and hull origin stay fixed through deployment and elevation',()=>{
  let deck;
  for(const [load,count] of [['closed',0],['empty',0],['half',56],['full',112]]) {
    for(const aim of ['level','raise']) {
      const config={...configuration('mtt'),load,aim};
      const unit=createMachine(config),{model,exportScale}=unit;
      const {body,keys,parts}=references('mtt',config);
      assert.equal(body.length,6);
      assert.deepEqual(parts.map(p=>p.keys.length),load==='closed'?[4]:count?[2,3]:[2]);
      const {rows}=compareProportions(unit);
      assert.equal(rows.length,count?15:11);
      for(const r of rows)assert.ok(keys.includes(r.study)&&r.within,r.label+' '+r.value);
      const aft=extent(model.getObjectByName('Aft propulsion'));
      deck??=aft;
      assert.deepEqual(aft,deck);
      const hull=extent(model);
      assert.ok(hull.min.y>0);
      assert.ok(Math.abs((hull.max.y-hull.min.y)*exportScale-10.54)<.001);
      const length=(hull.max.z-hull.min.z)*exportScale;
      if(load==='closed')assert.ok(aim==='level'?Math.abs(length-35.94)<.001:length<35.94);
      else assert.ok(Math.abs(length-44.707)<.004);
      assert.equal(model.getObjectsByProperty('name','Stowed B1').length,count);
    }
  }
});

test('each MTT bay holds a full-scale folded B1 between its rails',()=>{
  const {model,exportScale}=createMachine(configuration('mttDeploy'));
  const rack=model.getObjectByName('Deployment rack');
  const crew=rack.getObjectsByProperty('name','Stowed B1');
  const shelves=rack.getObjectsByProperty('name','Rack rail');
  const places=new Set();
  for(const droid of crew) {
    const center=droid.getWorldPosition(new Vector3());
    const dir=new Vector3(0,0,1).transformDirection(droid.matrixWorld);
    assert.ok(dir.x*Math.sign(center.x)>.99999);
    assert.ok(Math.abs(droid.matrixWorld.getMaxScaleOnAxis()*exportScale/UNIT-chassisScale('b1'))<1e-8);
    const levels=shelves.filter(rail=>Math.sign(rail.children[0].position.x)===Math.sign(center.x));
    const idx=levels.findLastIndex(rail=>rail.getWorldPosition(new Vector3()).y<center.y);
    assert.ok(idx>=0&&idx<levels.length-1);
    const bounds=extent(droid);
    const heel=extent(levels[idx]);
    assert.ok(Math.abs(heel.max.y-bounds.min.y)<1e-7);
    const side=Math.sign(center.x);
    const stop=rack.children.find(o=>o.name==='Back stop'&&Math.sign(o.position.x)===side&&
      o.position.z===droid.position.z&&Math.abs(o.position.y-droid.position.y)<300);
    const pad=extent(stop.children[1]);
    assert.ok(Math.abs(side>0?bounds.min.x-pad.max.x:bounds.max.x-pad.min.x)<1e-7);
    assert.ok(bounds.max.y<extent(levels[idx+1]).min.y);
    places.add([idx,Math.sign(center.x),center.z].join('/'));
    const neighbor=crew.find(o=>o.position.x===droid.position.x&&o.position.y===droid.position.y&&o.position.z>droid.position.z);
    if(neighbor)assert.ok(bounds.max.z<extent(neighbor).min.z);
  }
  assert.equal(places.size,112);
});
