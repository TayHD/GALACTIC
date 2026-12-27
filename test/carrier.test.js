import test from 'node:test';
import assert from 'node:assert/strict';
import {Vector3} from 'three';
import {configuration} from '../src/armory/catalog.js';
import {references} from '../src/armory/sources.js';
import {createMachine} from '../src/machines/index.js';
import {chassisScale} from '../src/model/exportScale.js';
import {UNIT} from '../src/model/materials.js';
import {compareProportions,extent} from '../src/references/measure.js';

test('carrier dimensions and both steering stations survive crew and load changes',()=>{
  for(const [load,seats] of [['clear',0],['empty',0],['half',16],['full',32]]) {
    for(const [crew,pilots] of [['empty',0],['solo',1],['both',2]]) {
      const config={...configuration('carrier'),load,crew};
      const unit=createMachine(config),{model,exportScale}=unit;
      const {body,keys,parts}=references('carrier',config);
      assert.equal(body.length,2);
      assert.deepEqual(parts.map(p=>p.keys.length),[
        ...(pilots?[0,3]:[]),...(seats?[2,0,3]:load==='clear'?[]:[2])
      ]);
      const {rows}=compareProportions(unit);
      assert.equal(rows.length,seats?17:load==='clear'?8:13);
      for(const r of rows)assert.ok(keys.includes(r.study)&&r.within,r.label+' '+r.value);
      const all=n=>model.getObjectsByProperty('name',n);
      assert.equal(all('Outboard pod').length,10);
      assert.equal(all('Guard rib').length,load==='clear'?0:26);
      assert.equal(all('Flight controls').length,2);
      assert.equal(all('Handlebar').length,4);
      assert.equal(all('B1 pilot').length,pilots);
      assert.equal(all('Stowed B1').length,seats);
      const hull=extent(model),size=hull.getSize(new Vector3()).multiplyScalar(exportScale);
      assert.ok(Math.abs(size.z-26)<.001&&Math.abs(size.x-9.57)<.002);
      assert.ok(Math.abs(hull.min.y*exportScale-.40625)<.001);
      if(load!=='clear')assert.ok(Math.abs(size.y-6.76)<.003);
      // The edge rails extend above the flat walking surface.
      const deck=extent(all('Deck')[0],o=>o.name==='Strut');
      for(const pilot of all('B1 pilot')) {
        const gap=(extent(pilot).min.y-deck.max.y)*exportScale;
        assert.ok(gap>=0&&gap<.0005);
      }
      for(const b1 of [...all('B1 pilot'),...all('Stowed B1')]) {
        assert.ok(Math.abs(b1.matrixWorld.getMaxScaleOnAxis()*exportScale/UNIT-chassisScale('b1'))<1e-8);
      }
    }
  }
});

test('each seat lines up with its patterned shelf and back stop',()=>{
  const {model}=createMachine(configuration('carrier'));
  const rack=model.getObjectByName('Deployment rack');
  const shelf=rack.children.filter(o=>o.name==='Rack rail');
  const places=new Set();
  for(const b1 of rack.children.filter(o=>o.name==='Stowed B1')) {
    const {side,level,column}=b1.userData.seat;
    const bounds=extent(b1);
    const rails=shelf.filter(o=>Math.sign(o.position.x)===side);
    assert.ok(Math.abs(bounds.min.y-extent(rails[level]).max.y)<1e-7);
    if(level===0)assert.ok(bounds.max.y<extent(rails[1]).min.y);
    const stops=rack.children.filter(o=>o.name==='Back stop'&&Math.sign(o.position.x)===side);
    const pad=extent(stops[level*8+column].children[1]);
    assert.ok(Math.abs(side>0?bounds.min.x-pad.max.x:bounds.max.x-pad.min.x)<1e-7);
    places.add([side,level,column].join('/'));
  }
  assert.equal(places.size,32);
});
