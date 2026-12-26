import assert from 'node:assert/strict';
import test from 'node:test';
import {Vector3} from 'three';
import {configuration} from '../src/armory/catalog.js';
import {references} from '../src/armory/sources.js';
import {createMachine} from '../src/machines/index.js';
import {compareProportions,extent} from '../src/references/measure.js';
import {origin} from '../src/rig/skin.js';
import {canDetach,detachedWeapon} from '../src/rig/index.js';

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
    const chassis=rows.filter(r=>!r.unit&&r.study==='bxPlate').map(r=>r.value);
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

test('the detached blade shares the exact grip and drive axis of the mounted model',()=>{
  const spec={...configuration('bxblade'),offhand:'shield'};
  assert.ok(canDetach(spec));
  const {model,weapon}=detachedWeapon(spec);
  const {weapon:held}=createMachine(spec);
  const heldBody=held.getObjectByName('Vibroblade'),claw=held.getObjectByName('Manipulator');
  const basis=claw.matrixWorld.clone().invert();
  const attached=extent(heldBody,undefined,basis);
  const detached=extent(weapon,undefined,model.matrixWorld.clone().invert());
  for(const corner of ['min','max'])assert.ok(attached[corner].distanceTo(detached[corner])<1e-6);
  assert.ok(detached.max.x>-5*detached.min.x);
  assert.ok(extent(weapon.getObjectByName('Drive spring')).min.x>0);
  assert.ok(origin(weapon).length()<1e-8);
  for(const part of ['Deflector shield','Finger','Manipulator'])assert.ok(!model.getObjectByName(part));
});

test('all six projector faces radiate from the shield frame with outward normals',()=>{
  const config=configuration('bxshield');
  const shield=createMachine(config).model.getObjectByName('Projector frame');
  const panes=shield.children.filter(o=>o.material?.userData.projector);
  assert.equal(panes.length,6);
  for(const {geometry,material} of panes) {
    assert.ok(material.transparent&&material.opacity>0&&material.opacity<1&&!material.depthWrite);
    const {normal,cut}=geometry.attributes;
    const d=[];
    for(let i=0;i<normal.count;i++){
      assert.ok(normal.getZ(i)>.5);
      assert.ok(cut.getY(i)>=0&&cut.getY(i)<=1);
      d.push(cut.getX(i));
    }
    assert.equal(Math.min(...d),0);
    assert.ok(Math.max(...d)>20);
  }
});
