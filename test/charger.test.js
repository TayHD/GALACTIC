import test from 'node:test';
import assert from 'node:assert/strict';
import {Raycaster,Vector3} from 'three';
import {configuration} from '../src/armory/catalog.js';
import {references} from '../src/armory/sources.js';
import {createMachine} from '../src/machines/index.js';
import {compareProportions,extent} from '../src/references/measure.js';
import {riggedSubject} from '../src/rig/index.js';
import {inspectPose} from './rigChecks.mjs';
import {matchesBuild} from './propChecks.mjs';

const base=configuration('charger');
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-6,a+' vs '+b);

test('the chamber floors and both pairs of brass contacts meet the uncapped cells',()=>{
  const {model,m,exportScale:k}=createMachine(base);
  const loose=createMachine({...configuration('powerCell'),cap:'off'});
  const height=extent(loose.head,o=>o===loose.weapon).max.y*loose.exportScale;
  near(height,.2545);
  near(extent(model).max.y*k,.515);
  for(const bay of model.getObjectsByProperty('name','Charging bay')) {
    const cell=bay.getObjectByName('Power cartridge'),ram=bay.getObjectByName('Contact ram');
    const center=cell.getWorldPosition(new Vector3()).multiplyScalar(k);
    near(Math.abs(center.x),.098);
    near(center.y,.048);
    near(center.z,.054);
    near(extent(cell).max.y*k,height+center.y);
    near(extent(cell).min.y*k,center.y);
    for(const dx of [-.012,.012]) {
      // Sample the contact face away from the shared triangle fan center.
      const p=new Vector3(center.x+dx+.002,height+center.y,center.z+.001).divideScalar(k);
      for(const [target,dir] of [[cell,-1],[ram,1]]) {
        const axis=new Vector3(0,dir,0);
        const origin=p.clone().addScaledVector(axis,-.01);
        const hit=new Raycaster(origin,axis).intersectObject(target)[0];
        assert.equal(hit.object.material,m.tab);
        near(hit.point.distanceTo(p),0);
      }
    }
  }
});

test('one cartridge tips without moving its neighbour or the parked caps',()=>{
  const dock=riggedSubject(base),k=dock.exportScale;
  const closed=inspectPose(dock,'bind'),open=inspectPose(dock,'present');
  for(const name of ['cell_l','ram_l','cap_r','cap_l','cradle_r','carry_grip'])
    near(closed.at(name).distanceTo(open.at(name)),0);
  near((open.at('ram_r').y-closed.at('ram_r').y)*k,.02);
  near(open.bounds('cradle_r').minY*k,.004332365);
  const lift=inspectPose(dock,'lift');
  const axis=lift.at('cell_r').clone().sub(open.at('cell_r')).multiplyScalar(k);
  near(axis.length(),.115);
  near(axis.x,0);
  near(Math.atan2(axis.z,axis.y),28.5*Math.PI/180);
  near(inspectPose(dock,'handle').bounds('carry_grip').maxY*k,.6076);
  matchesBuild(dock,'present',{load:'service'});
  matchesBuild(riggedSubject({...base,load:'service'}),'dock',{load:'full'});
});

test('every load retains its socket positions and a joint per installed part',()=>{
  for(const [load,n] of [['full',2],['service',2],['one',1],['empty',0]]) {
    const config={...base,load},subject=riggedSubject(config);
    const {keys}=references('charger',config),{rows}=compareProportions(subject);
    assert.equal(rows.length,5);
    for(const row of rows)assert.ok(row.within&&keys.includes(row.study),row.label);
    assert.equal(subject.rig.bones.length,7+n*2);
    const both=inspectPose(subject,'both');
    for(const side of ['_r','_l']) {
      near(both.bounds('ram'+side).minY*subject.exportScale,.3225);
      assert.ok(both.bounds('cradle'+side).minY>0);
    }
  }
});
