import assert from 'node:assert/strict';
import test from 'node:test';
import {Box3,Vector3} from 'three';
import {configuration} from '../src/armory/catalog.js';
import {references} from '../src/armory/sources.js';
import {batchModel} from '../src/model/batch.js';
import {createMachine} from '../src/machines/index.js';
import {createTrooper} from '../src/model/index.js';
import {UNIT} from '../src/model/materials.js';
import {compareProportions} from '../src/references/measure.js';
import {detachedItem,riggedSubject} from '../src/rig/index.js';
import {matchesBuild} from './propChecks.mjs';
import {facingAway} from './facing.mjs';

const crew=['deckMechanic','deckMarshal'];
const bounds=o=>{o.updateWorldMatrix(true,true);return new Box3().setFromObject(o,true);};
const count=(o,name)=>{let n=0;o.traverse(x=>{if(x.name===name)n++;});return n;};

test('deck crew share the skeleton and the armor of the plain trooper',()=>{
  const plain=riggedSubject({...configuration('p1'),weapon:'unarmed'});
  const names=plain.rig.bones.map(b=>b.name).join();
  for(const id of crew) {
    const {model,rig}=riggedSubject(configuration(id));
    assert.equal(rig.bones.map(b=>b.name).join(),names);
    for(const [i,b] of rig.bones.entries())assert.ok(b.position.distanceTo(plain.rig.bones[i].position)<1e-6,b.name);
    for(const part of ['Body armor','Left leg','Right leg']) {
      const a=bounds(model.getObjectByName(part)),b=bounds(plain.model.getObjectByName(part));
      assert.ok(a.min.distanceTo(b.min)+a.max.distanceTo(b.max)<1e-6,part);
    }
    assert.ok(model.getObjectByName('Work vest')&&model.getObjectByName('Tool belt')&&model.getObjectByName('Headset boom'));
    assert.equal(count(model,'Work gauntlet'),2);
    assert.equal(count(model,'DC-17 sidearm'),0);
  }
  // Only the marshaller is lit and holds the wands.
  const [mechanic,marshal]=crew.map(id=>createTrooper(configuration(id)).model);
  assert.equal(count(mechanic,'Vest light strip'),0);
  assert.ok(count(marshal,'Vest light strip')>5);
  assert.equal(count(mechanic,'Signal wand'),0);
  assert.equal(count(marshal,'Signal wand'),2);
});

test('the vest stays on the chest and the belt on the hips',()=>{
  const {model,rig}=riggedSubject(configuration('deckMechanic'));
  const carriers=name=>{
    const own=new Set(),used=new Set(),shown=new Map();
    model.getObjectByName(name).traverse(o=>own.add(o));
    model.traverse(o=>{if(o.isMesh){shown.set(o,o.visible);if(!own.has(o))o.visible=false;}});
    for(const {geometry:{attributes:{skinIndex,skinWeight}}} of batchModel(model,true,rig).children)
      for(let i=0;i<skinIndex.count;i++)for(let k=0;k<4;k++)if(skinWeight.getComponent(i,k)>0)used.add(rig.bones[skinIndex.getComponent(i,k)].name);
    for(const [o,v] of shown)o.visible=v;
    return [...used].sort();
  };
  assert.deepEqual(carriers('Work vest'),['spine_03','spine_05']);
  assert.deepEqual(carriers('Tool belt'),['pelvis']);
  assert.deepEqual(carriers('Work headset'),['head']);
});

test('case and wand hang from the point where a hand holds them',()=>{
  const box=bounds(detachedItem('toolCase').model),size=box.getSize(new Vector3());
  assert.ok(size.z>.51&&size.z<.56&&size.x<.26&&size.y<.43,size.toArray().join());
  assert.ok(box.max.y<.025);
  const wand=bounds(detachedItem('wand').model);
  assert.ok(wand.max.y>.38&&wand.min.y>-.13);
});

const droid=(changes={})=>({...configuration('astromech'),...changes});
const metres=changes=>{
  const s=createMachine(droid(changes)),k=s.model.userData.dimensions.display*UNIT*1000,b=bounds(batchModel(s.model));
  return new Box3(b.min.divideScalar(k),b.max.divideScalar(k));
};

test('the astromech agrees with its studies and stands on the floor',()=>{
  const library=references('astromech',droid());
  assert.ok(library.keys.length>=3);
  for(const stance of ['stand','roll']) {
    const {rows}=compareProportions(createMachine(droid({stance})));
    assert.ok(rows.length);
    for(const row of rows)assert.ok(row.within&&library.keys.includes(row.study),stance+' '+row.label+' '+row.value+' for '+row.target);
    const box=metres({stance});
    assert.ok(Math.abs(box.min.y)<.012,stance+' '+box.min.y);
    assert.ok(box.max.y>1.03&&box.max.y<1.12,stance+' '+box.max.y);
    assert.equal(facingAway(createMachine(droid({stance})).model).size,0);
  }
});

test('the astromech changes stance on its joints alone',()=>{
  const names=['astro','astro_legs','astro_body','astro_dome','astro_leg','astro_foot'];
  const rig=changes=>riggedSubject(droid(changes));
  for(const name of names)assert.ok(rig().rig.bones.some(b=>b.name===name),name);
  matchesBuild(rig(),'stand',{stance:'stand'});
  matchesBuild(rig({stance:'stand'}),'roll',{stance:'roll'});
});

test('the astromech levels keep outline and joints',()=>{
  const limits={near:9000,mid:4000,far:2500},studio=metres();
  const joints=riggedSubject(droid()).rig.bones.map(b=>b.name).join();
  for(const [detail,limit] of Object.entries(limits)) {
    const s=createMachine(droid({detail})),b=batchModel(s.model),box=metres({detail});
    const n=b.children.reduce((t,o)=>t+o.geometry.index.count/3,0);
    assert.ok(n<limit,detail+' '+n);
    assert.ok(box.min.distanceTo(studio.min)<.03&&box.max.distanceTo(studio.max)<.03,detail+' outline');
    assert.equal(riggedSubject(droid({detail})).rig.bones.map(b=>b.name).join(),joints);
    assert.equal(facingAway(s.model).size,0,detail+' '+[...facingAway(s.model).keys()]);
  }
});
