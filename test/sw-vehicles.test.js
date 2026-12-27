import test from 'node:test';
import assert from 'node:assert/strict';
import {Raycaster,Vector3} from 'three';
import {configuration} from '../src/armory/catalog.js';
import {createMachine} from '../src/machines/index.js';
import {extent} from '../src/references/measure.js';

// Independent surface checks in design units. See docs/sw-vehicles.md
// for the registration and the differences between the studies.
function frame(id,name) {
  const {model}=createMachine(configuration(id));
  model.updateMatrixWorld(true);
  return model.getObjectByName(name);
}

function sample(part,from,direction) {
  const start=part.localToWorld(new Vector3(...from));
  const ray=new Raycaster(start,new Vector3(...direction).transformDirection(part.matrixWorld));
  const hit=ray.intersectObject(part)[0];
  assert.ok(hit,part.name+' is missing a surface at '+from);
  return part.worldToLocal(hit.point);
}

const height=(part,x,z)=>sample(part,[x,1000,z],[0,-1,0]).y;

test('TX-130 keeps the narrow toe, raised drive covers and recessed glacis',()=>{
  const tank=frame('saber','TX-130');
  for(const runner of tank.getObjectsByProperty('name','Runner')) {
    // Both runners use the same local axis before mirroring.
    const toe=sample(runner,[800,20,824],[-1,0,0]).x;
    assert.ok(toe>400&&toe<450);
    assert.ok(Math.abs(height(runner,480,-380)-169)<9);
  }
  const trough=height(tank,1,125);
  assert.ok(Math.abs(trough-211)<9);
  for(const side of [-1,1])assert.ok(height(tank,56*side,125)-trough>12);
});

test('all six AT-TE foot bells flare out above the cleats without moving the soles',()=>{
  const hull=frame('atte','AT-TE hull');
  for(const name of ['Front pad','Hind pad','Center pad']) {
    const pair=hull.parent.getObjectsByProperty('name',name);
    assert.equal(pair.length,2);
    for(const pad of pair) {
      const sole=pad.getObjectByName('Sole');
      const outer=sample(sole,[200,47,0],[-1,0,0]).x;
      assert.ok(outer>71&&outer<82);
      assert.ok(Math.abs(extent(pad).min.y)<1e-6);
    }
  }
});

test('HMP crown rises around the hub and both loaded rails sweep aft',()=>{
  const ship=frame('hmp','HMP airframe');
  const deck=ship.getObjectByName('Repulsor hull');
  assert.ok(Math.abs(height(deck,24,-565)-104)<7);
  assert.ok(height(deck,24,-355)>height(deck,24,-40)+10);
  for(const side of ['Left','Right']) {
    const rack=ship.getObjectByName(side+' hardpoint');
    const cases=rack.getObjectsByProperty('name','Store casing');
    const row=cases.slice(0,5).map(o=>ship.worldToLocal(o.getWorldPosition(new Vector3())));
    row.sort((a,b)=>Math.abs(a.x)-Math.abs(b.x));
    for(let i=1;i<row.length;i++)assert.ok(row[i-1].z-row[i].z>24);
    for(const casing of cases) {
      const bounds=extent(casing,undefined,casing.parent);
      assert.ok(bounds.min.z<0&&bounds.max.z>0,'launch pivot outside casing');
    }
  }
});
