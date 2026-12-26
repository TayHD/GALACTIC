import assert from 'node:assert/strict';
import test from 'node:test';
import {Vector3} from 'three';
import {configuration} from '../src/armory/catalog.js';
import {references} from '../src/armory/sources.js';
import {createMachine} from '../src/machines/index.js';
import {compareProportions,extent} from '../src/references/measure.js';
import {origin} from '../src/rig/skin.js';

test('the IG-100 keeps its stature and grip spacing through each fitting',()=>{
  let measured;
  for(const mantle of ['cloak','hood','bare'])for(const weapon of ['staff','active']) {
    const id=mantle==='bare'?'magnaBare':'magna',config={...configuration(id),mantle,weapon};
    const subject=createMachine(config);
    const {model,head,weapon:staff,exportScale}=subject;
    const {rows}=compareProportions(subject),{keys,parts,body}=references(id,config);
    assert.ok(body.length>=3);
    assert.equal(parts.length,{bare:1,hood:2,cloak:3}[mantle]);
    for(const part of parts)assert.ok(part.keys.length>=3);
    assert.equal(rows.length,16);
    for(const row of rows)assert.ok(keys.includes(row.study)&&row.within,row.label+' '+row.value);
    if(measured)assert.deepEqual(rows,measured);
    measured=rows;
    assert.equal(!!model.getObjectByName('Head wrapping'),mantle!=='bare');
    assert.equal(!!model.getObjectByName('Cape'),mantle==='cloak');
    assert.equal(staff.getObjectsByProperty('name','Arc discharge').length,weapon==='active'?2:0);
    assert.ok(Math.abs(extent(head).max.y*exportScale-1.95)<1e-4);
    const claws=staff.getObjectsByProperty('name','Staff grip');
    assert.equal(claws.length,2);
    for(const [i,side] of ['Right','Left'].entries()) {
      const arm=model.getObjectByName(side+' arm'),leg=model.getObjectByName(side+' leg');
      const elbow=origin(arm.getObjectByName('Forearm'));
      const wrist=origin(arm.getObjectByName('Wrist bearing'));
      assert.ok(Math.abs(elbow.distanceTo(origin(arm.getObjectByName('Shoulder bearing')))-181)<1e-6);
      assert.ok(Math.abs(elbow.distanceTo(wrist)-174)<1e-6);
      const coupling=new Vector3(0,0,-46).applyMatrix4(claws[i].matrixWorld);
      assert.ok(coupling.distanceTo(arm.getObjectByName('Wrist bearing').getWorldPosition(new Vector3()))<1e-7);
      for(const name of ['Heel pad','Toe tip'])assert.ok(Math.abs(extent(leg.getObjectByName(name)).min.y)<1e-6);
    }
  }
});
