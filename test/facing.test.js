import test from 'node:test';
import assert from 'node:assert/strict';
import {BackSide,BoxGeometry,Group,Mesh,MeshBasicMaterial} from 'three';
import {configuration} from '../src/armory/catalog.js';
import {createTrooper} from '../src/model/index.js';
import {facingAway} from './facing.mjs';

// Presets that ship in a game build. Add a new one here when it is pinned.
const shipped=['p1','b1','b2','droideka','laat','atte','saber','mtt','aat','vulture','hmp',
  'barricade','supplyCrate','cargoBox','powerCell','charger','drum','cube','wall',
  'laatc','turbo','turboDamaged','turboWreck'];

// Faults recorded on 2026-12-27, waiting for the owner of each model. The
// list may only shrink. Wind the part outward, then delete its line.
const known={
  mtt:['Bridge fairing / Shell underlayer','Prow / Shell underlayer'],
  aat:['Armored bow / Shell underlayer','Armored bow / Machined shell','Armored bow / Carbon steel'],
  vulture:['Wing box / Oiled bearing'],
  hmp:['Intake hood / Shell underlayer','Outboard armor / Shell underlayer','Aft fan deck / Shell underlayer',
    'Outboard shield / Machined shell','Lower cheek / Keel plating','Optic housing / Armored deck'],
  p1:['Body armor / Ivory plastoid'],
  b1:['Cranial casting / Cast shell'],
  droideka:['Dorsal carapace / Machined shell','Talon / Shell underlayer','Forward shell / Bronzium shell']
};

test('the facing check tells an inside-out box from a sound one',()=>{
  const model=new Group(),box=(name,x)=>{
    const part=new Group();part.name=name;
    const geometry=new BoxGeometry(1,1,1);
    part.position.x=x;
    part.add(new Mesh(geometry,new MeshBasicMaterial({name:'Plate',side:BackSide})));
    model.add(part);
    return geometry.attributes.normal;
  };
  box('Sound',-1);
  const {array}=box('Inverted',1);
  for(let i=0;i<array.length;i++)array[i]*=-1;
  assert.deepEqual([...facingAway(model).keys()],['Inverted / Plate']);
});

for(const id of shipped)test(id+' shows outward faces from every side',t=>{
  const faults=facingAway(createTrooper(configuration(id)).model),waiting=known[id]??[];
  const fresh=[...faults].filter(([name])=>!waiting.includes(name));
  assert.deepEqual(fresh.map(([name,share])=>name+' '+(100*share).toFixed(2)+'% of the view'),[],id+' has inside-out parts');
  for(const name of waiting)if(!faults.has(name))t.diagnostic('Fixed, delete it from the known list: '+name);
});
