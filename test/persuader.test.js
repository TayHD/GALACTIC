import assert from 'node:assert/strict';
import test from 'node:test';
import {Vector3} from 'three';
import {configuration} from '../src/armory/catalog.js';
import {references} from '../src/armory/sources.js';
import {createMachine} from '../src/machines/index.js';
import {chassisScale} from '../src/model/exportScale.js';
import {UNIT} from '../src/model/materials.js';
import {compareProportions,extent} from '../src/references/measure.js';
import {treadPath,trackFrames} from '../src/vehicles/treads.js';

test('NR-N99 scale, gun reach, board occupancy and evidence at both elevations',()=>{
  for(const id of ['persuader','persuaderB1'])for(const aim of ['level','raised']) {
    const config={...configuration(id),aim};
    const unit=createMachine(config),{model,weapon,exportScale}=unit;
    const {keys,body,parts}=references(id,config);
    const {rows}=compareProportions(unit);
    const boarded=config.riders==='boarded';
    assert.equal(body.length,3);
    assert.deepEqual(parts.map(p=>p.keys.length),boarded?[1,3]:[]);
    assert.equal(rows.length,boarded?9:8);
    for(const r of rows)assert.ok(keys.includes(r.study)&&r.within,r.label+' '+r.value);
    const box=extent(model),length=(box.max.z-box.min.z)*exportScale;
    assert.ok(Math.abs(box.max.y*exportScale-6.2)<.0001);
    assert.ok(aim==='level'?Math.abs(length-10.96)<.0001:length<10.96);
    const lower=weapon.getObjectByName('Ion cannon');
    const upper=weapon.getObjectByName('Repeating cannon');
    assert.ok(lower.position.y<upper.position.y);
    assert.ok(extent(lower).max.z>extent(upper).max.z);
    for(const belt of model.getObjectsByProperty('name','Continuous track')) {
      assert.ok(Math.abs(extent(belt).min.y)<1e-7);
    }
    const riders=model.getObjectsByProperty('name','B1 tank rider');
    assert.equal(riders.length,boarded?4:0);
    for(const rider of riders) {
      const body=rider.getObjectByName('Passenger');
      assert.ok(Math.abs(body.scale.x*exportScale-chassisScale('b1'))<1e-9);
      const direction=new Vector3(0,0,1).transformDirection(body.matrixWorld);
      assert.ok(direction.x*Math.sign(rider.position.x)>.999);
      const legs=extent(rider);
      assert.ok(legs.min.y>0&&legs.min.y<rider.position.y*UNIT);
      const deck=extent(model.getObjectByName('Deck plates'));
      const seat=extent(body.getObjectByName('B1 torso'));
      const gap=(seat.min.y-deck.max.y)*exportScale;
      assert.ok(gap>=0&&gap<.001);
    }
  }
});

test('the two kinds of track close with each pin inside the next clevis',()=>{
  const {model,exportScale}=createMachine(configuration('persuader'));
  const belts=model.getObjectsByProperty('name','Continuous track');
  assert.deepEqual(belts.map(b=>b.children.length),[67,42,42]);
  for(const belt of belts.slice(0,2)) {
    const {pitch,wheels}=belt.userData;
    const path=treadPath(wheels),n=belt.children.length;
    function end([z,y,r],side) {
      return new Vector3(0,y-side*pitch*.5*Math.sin(r),z+side*pitch*.5*Math.cos(r));
    }
    for(let i=-12;i<=36;i++) {
      const {frames}=trackFrames(path,n,path.length*i/36);
      for(const [j,point] of frames.entries()) {
        const gap=end(point,1).distanceTo(end(frames[(j+1)%n],-1));
        assert.ok(gap*UNIT*exportScale<.00008,'pin offset '+gap);
        if(i===36||i===0)assert.ok(end(point,0).distanceTo(belt.children[j].position)<1e-8);
      }
    }
  }
});
