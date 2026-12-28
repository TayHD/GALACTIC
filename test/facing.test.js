import test from 'node:test';
import assert from 'node:assert/strict';
import {BackSide,BoxGeometry,Group,Mesh,MeshBasicMaterial} from 'three';
import {configuration} from '../src/armory/catalog.js';
import {createTrooper} from '../src/model/index.js';
import {facingAway} from './facing.mjs';

// Presets that ship in a game build. Add a new one here when it is pinned.
const shipped=['p1','b1','b2','droideka','laat','atte','saber','saberDamaged','saberWreck','mtt','aat','vulture','vultureWalk','vultureRack','vultureDamaged','vultureWreck','hmp',
  'barricade','supplyCrate','cargoBox','powerCell','charger','drum','cube','wall',
  'laatc','fieldGun','fieldGunHeavy','fieldGunHeavyDamaged','fieldGunHeavyWreck','av7Heavy','atteHeavy','atteHeavyDamaged','atteHeavyWreck','turbo','turboHeavy','turboHeavyDamaged','turboHeavyWreck','turboDamaged','turboWreck',
  'kitOfficer','kitHeavy','kitArmor','kitMedic','kitRifle','kitEngineer',
  'deckMechanic','deckMarshal','astromech','gnkDroid','rayShield','shieldField','spawnBeacon','gnkStation','ewebNest','baseTower','baseDomes',
  'baseBarracks','baseArch','baseLamp','baseWall','baseLightFrame',
  'basePad','baseHut','baseBowser',
  'baseComms','baseGenerator','baseDock','basePallet',
  'sepTower','sepHall','sepPerch','sepShield','sepCrate','sepHologram','sepLander','sepShuttle','sepStaps'];

// There are no exceptions. Wind a reported part outward where it is built.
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

for(const id of shipped)test(id+' shows outward faces from every side',()=>{
  const faults=facingAway(createTrooper(configuration(id)).model);
  assert.deepEqual([...faults].map(([name,share])=>name+' '+(100*share).toFixed(2)+'% of the view'),[],id+' has inside-out parts');
});
