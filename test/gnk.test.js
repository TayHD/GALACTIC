import assert from 'node:assert/strict';
import test from 'node:test';
import {Box3,Vector3} from 'three';
import {configuration} from '../src/armory/catalog.js';
import {batchModel} from '../src/model/batch.js';
import {createMachine} from '../src/machines/index.js';
import {UNIT} from '../src/model/materials.js';
import {compareProportions} from '../src/references/measure.js';
import {riggedSubject} from '../src/rig/index.js';
import {gait,stride} from '../src/field/fob/gnkDroid.js';
import {matchesBuild} from './propChecks.mjs';
import {facingAway} from './facing.mjs';

const spec=(changes={})=>({...configuration('gnkDroid'),...changes});
const make=changes=>createMachine(spec(changes));
const unit=s=>s.model.userData.dimensions.display*UNIT;
const soles=s=>s.model.getObjectsByProperty('name','Droid foot').map(o=>{
  const b=new Box3().setFromObject(o,true),k=unit(s);
  return {x:(b.min.x+b.max.x)/2/k,y:b.min.y/k};
}).sort((a,b)=>b.x-a.x);

test('the droid agrees with its studies and stands on the ground',()=>{
  const {rows}=compareProportions(make());
  assert.ok(rows.length>4);
  for(const row of rows)assert.ok(row.within,row.label+' '+row.value+' for '+row.target);
  for(const {y} of soles(make()))assert.ok(Math.abs(y)<3,'sole '+y);
  for(const pose of ['stand','pass'])assert.equal(facingAway(make({pose}).model).size,0,pose);
});

test('the carrying foot neither slides nor sinks through a cycle',()=>{
  const reach=211;
  for(let i=0;i<200;i++) {
    const phase=i/200,g=gait(phase);
    for(const [side,at] of [['left',phase],['right',(phase+.5)%1]]) {
      const {hip,lift,foot}=g[side],a=hip*Math.PI/180;
      const low=g.bob+reach-(reach-lift)*Math.cos(a),z=-(reach-lift)*Math.sin(a);
      assert.ok(lift>=-1e-6&&Math.abs(hip+foot)<1e-9);
      if(at<.6) {
        assert.ok(Math.abs(low)<4,side+' '+phase+' height '+low);
        assert.ok(Math.abs(z+at*stride-75)<8,side+' '+phase+' slide '+(z+at*stride-75));
      } else assert.ok(low>-1);
    }
  }
});

test('the poses follow the joints, and the levels keep them',()=>{
  for(const pose of ['step','pass','other'])matchesBuild(riggedSubject(spec()),pose,{pose});
  matchesBuild(riggedSubject(spec({pose:'pass'})),'stand',{pose:'stand'});
  const raised=soles(make({pose:'pass'}));
  assert.ok(raised[0].y<4&&raised[1].y>12,JSON.stringify(raised));
  const names=riggedSubject(spec()).rig.bones.map(b=>b.name).join();
  let last=Infinity;
  for(const detail of ['studio','near','mid','far']) {
    const n=batchModel(make({detail}).model).children.reduce((t,o)=>t+o.geometry.index.count/3,0);
    assert.ok(n<last,detail+' '+n);last=n;
    assert.equal(riggedSubject(spec({detail})).rig.bones.map(b=>b.name).join(),names);
  }
});
