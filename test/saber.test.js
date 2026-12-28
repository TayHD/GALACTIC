import test from 'node:test';
import assert from 'node:assert/strict';
import {Box3} from 'three';
import {configuration} from '../src/armory/catalog.js';
import {riggedSubject} from '../src/rig/index.js';
import {createMachine} from '../src/machines/index.js';
import {compareProportions} from '../src/references/measure.js';

test('the Saber keeps its measured shape and carries its fittings inside the plates',()=>{
  for(const id of ['saber','saberBeam']) {
    const unit=createMachine(configuration(id)),{rows}=compareProportions(unit),count=n=>unit.model.getObjectsByProperty('name',n).length;
    assert.ok(rows.length>=20);
    for(const row of rows)assert.ok(row.within,id+' '+row.label+' '+row.value+' target '+row.target);
    // No raised boxes. Every opening lies below the face of its plate.
    for(const name of ['Access panel','Louver bank','Service bay','Pressure slot','Deck catch'])assert.equal(count(name),0,name);
    for(const [name,n] of [['Inset hatch',14],['Louver well',16],['Launcher doors',2],['Runner latch',4]])assert.ok(count(name)>=n,name+' '+count(name));
  }
});

test('the Saber wears the paint of the AT-TE',()=>{
  const paint=id=>{const m={};createMachine(configuration(id)).model.traverse(o=>{if(o.isMesh&&o.material.vertexColors)m[o.material.name]=o.material.color.getHex();});return m;};
  const a=paint('saber'),b=paint('atteHeavy');
  for(const name of ['Hull enamel','Oxblood paint','Oxblood line'])assert.equal(a[name],b[name],name);
});

test('a hit Saber keeps every joint and a wreck lies on the ground',()=>{
  const joints=id=>riggedSubject(configuration(id)).rig.bones.map(b=>b.name+b.position.toArray().map(v=>v.toFixed(4)));
  assert.deepEqual(joints('saberDamaged'),joints('saber'));
  for(const detail of ['studio','light']) {
    const {model}=createMachine({...configuration('saberWreck'),detail}),b=new Box3().setFromObject(model),metre=(b.max.z-b.min.z)/8.19;
    assert.ok(model.getObjectByName('Torn rim')&&!model.getObjectByName('Gunner seat'));
    assert.ok(b.min.y/metre>-.25&&b.min.y/metre<0,detail+' '+b.min.y/metre);
  }
});
