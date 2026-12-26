import test from 'node:test';
import assert from 'node:assert/strict';
import {Vector3} from 'three';
import {configuration} from '../src/armory/catalog.js';
import {createMachine} from '../src/machines/index.js';
import {compareProportions,extent} from '../src/references/measure.js';

test('destroyer tripod contacts the floor and checks only fitted equipment',()=>{
  for(const id of ['droideka','ddkField','ddkSniper']) {
    const machine=createMachine(configuration(id));
    const legs=machine.model.children.filter(o=>o.name==='Talon');
    assert.equal(legs.length,3);
    for(const leg of legs)assert.ok(Math.abs(extent(leg).min.y)<.0005);
    const {rows}=compareProportions(machine);
    assert.equal(rows.length,5);
    for(const row of rows)assert.ok(row.within,id+' '+row.label);
  }
  const open=createMachine({...configuration('ddkSniper'),armor:'open'});
  assert.ok(!compareProportions(open).rows.some(row=>row.label==='Mantlet width'));
});

test('folded destroyer clears the roll circle and rests on the central claw',()=>{
  const machine=createMachine(configuration('ddkWheel'));
  const {model}=machine;
  const center=model.getObjectByName('Dorsal carapace').getWorldPosition(new Vector3());
  const p=new Vector3();
  let radius=0;
  // Sweeping all vertices about X also checks the intermediate angles
  // that would be missed by sampling just a few poses.
  model.traverseVisible(part=>{
    if(!part.isMesh)return;
    const positions=part.geometry.attributes.position;
    for(let i=0;i<positions.count;i++) {
      p.fromBufferAttribute(positions,i).applyMatrix4(part.matrixWorld).sub(center);
      radius=Math.max(radius,Math.hypot(p.y,p.z));
    }
  });
  assert.ok(radius<=center.y+.0005,'hardware projects through the floor during roll');
  const support=extent(model.getObjectByName('Talon'));
  assert.ok(Math.abs(support.min.y)<.0005);
  const a=extent(model.getObjectByName('Left cannon'));
  const b=extent(model.getObjectByName('Right cannon'));
  assert.ok(Math.abs(a.min.y-b.min.y)<1e-6);
  assert.ok(Math.abs(a.max.x+b.min.x)<1e-6);
  const {unit,rows}=compareProportions(machine);
  assert.equal(unit,'% of wheel height');
  assert.equal(rows.length,2);
  for(const row of rows)assert.ok(row.within,row.label+' '+row.value);
});
