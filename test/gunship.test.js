import test from 'node:test';
import assert from 'node:assert/strict';
import {Vector3} from 'three';
import {configuration} from '../src/armory/catalog.js';
import {createMachine} from '../src/machines/index.js';
import {compareProportions} from '../src/references/measure.js';
import {project} from '../src/references/gunship.js';

test('LAAT/i landmarks in the supplied open-cage front three-quarter view',()=>{
  // Image points from the supplied 596 by 335 render, read at the centers
  // of the bearings and muzzles. The front left lamp and opposite rear lamp
  // are the nearest geometry landmarks to the two apparent outer corners.
  const ship=createMachine(configuration('laat'));
  const frame=ship.model.getObjectByName('LAAT/i');
  const inv=frame.matrixWorld.clone().invert();
  const points=[
    ['Navigation lamp',0,49,175],['Navigation lamp',3,560,196],
    ['Wing turret',0,108,154],['Wing turret',1,504,166],
    ['Side turret',0,120,216],['Side turret',1,341,228],
    ['Launcher muzzle',0,176,58],['Launcher muzzle',1,276,56],
    ['Chin cannon',0,139,253],['Chin cannon',1,198,261]
  ];
  let squared=0;
  for(const [name,i,x,y] of points) {
    const p=frame.getObjectsByProperty('name',name)[i].getWorldPosition(new Vector3()).applyMatrix4(inv);
    const [u,v]=project(p,'open');
    const error=Math.hypot(x-u,y-v);
    assert.ok(error<8,name+' '+i+' off by '+error.toFixed(1)+' pixels');
    squared+=error**2;
  }
  assert.ok(Math.sqrt(squared/points.length)<5);
  const {rows}=compareProportions(ship);
  assert.equal(rows.length,4);
  for(const row of rows)assert.ok(row.within,row.label);
});

test('LAAT/i passenger space and stores respond independently to the five equipment controls',()=>{
  function check(changes) {
    const {model}=createMachine({...configuration('laat'),...changes});
    const count=name=>model.getObjectsByProperty('name',name).length;
    const {crew,load,doors,ramp,pods}=changes;
    assert.equal(count('Flight crew'),crew==='pair'?2:0);
    assert.equal(count('Wing rocket'),load==='loaded'?8:0);
    assert.equal(count('Release rail'),8);
    assert.equal(count('Wing turret'),2);
    assert.equal(count('Side turret'),pods==='four'?2:0);
    assert.equal(count('Beam elevation'),pods==='four'?4:2);
    assert.equal(count('Slung DC-15S'),0);
    assert.equal(count('Forward leaf'),2);
    assert.equal(count('Aft leaf'),2);
    const z=model.getObjectByName('Forward leaf').position.z;
    assert.ok(Math.abs(z-({shut:0,half:-178,open:-356})[doors])<.01);
    assert.equal(model.getObjectByName('Loading ramp').rotation.x<-1.5,ramp==='lower');
  }
  check({doors:'shut',ramp:'up',pods:'four',crew:'pair',load:'empty'});
  check({doors:'half',ramp:'lower',pods:'wing',crew:'empty',load:'loaded'});
  check({doors:'open',ramp:'up',pods:'four',crew:'pair',load:'loaded'});
});
