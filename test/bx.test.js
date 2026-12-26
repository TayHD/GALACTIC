import assert from 'node:assert/strict';
import test from 'node:test';
import {Vector3} from 'three';
import {configuration} from '../src/armory/catalog.js';
import {references} from '../src/armory/sources.js';
import {createMachine} from '../src/machines/index.js';
import {compareProportions,extent} from '../src/references/measure.js';
import {origin} from '../src/rig/skin.js';

const fits=['bx','bxsniper','bxblade'].flatMap(id=>['none','shield'].map(offhand=>[id,{...configuration(id),offhand}]));

test('the commandos keep one stance and fixed links as the weapon and guard change',()=>{
  const baseline=[];
  for(const [id,config] of fits) {
    const subject=createMachine(config),{model}=subject;
    const {rows}=compareProportions(subject);
    const {body,keys,parts}=references(id,config);
    assert.ok(body.length>=3);
    assert.equal(parts.find(p=>p.slot==='offhand')?.keys.length,config.offhand==='shield'?2:undefined);
    for(const row of rows)assert.ok(keys.includes(row.study)&&row.within,id+' '+row.label+' '+row.value);
    const chassis=rows.filter(r=>!r.unit).map(r=>r.value);
    assert.equal(chassis.length,12);
    if(!baseline.length)baseline.push(...chassis);
    assert.deepEqual(chassis,baseline);
    for(const side of ['Right','Left']){
      const arm=model.getObjectByName(side+' arm'),leg=model.getObjectByName(side+' leg');
      const pin=name=>origin(arm.getObjectByName(name));
      const shoulder=pin('Shoulder bearing'),elbow=pin('Forearm'),wrist=pin('Wrist bearing');
      assert.ok(Math.abs(shoulder.distanceTo(elbow)-188)<1e-6,id+' upper arm');
      assert.ok(Math.abs(elbow.distanceTo(wrist)-154)<1e-6,id+' forearm');
      const foot=leg.getObjectByName('Pedal');
      assert.ok(Math.abs(extent(foot).min.y)<1e-6);
      assert.ok(extent(leg.getObjectByName('Shin rail')).intersectsBox(extent(foot)));
    }
    const shoulderWidth=extent(model.getObjectByName('BX chest')).getSize(new Vector3()).x;
    assert.ok(shoulderWidth<.4&&shoulderWidth>.36);
  }
});
