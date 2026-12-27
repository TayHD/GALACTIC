import test from 'node:test';
import assert from 'node:assert/strict';
import {Vector3} from 'three';
import {configuration} from '../src/armory/catalog.js';
import {references} from '../src/armory/sources.js';
import {createMachine} from '../src/machines/index.js';
import {extent,compareProportions} from '../src/references/measure.js';
import {batchModel} from '../src/model/batch.js';
import {riggedSubject,profileFor} from '../src/rig/index.js';
import {poseBatch} from '../src/rig/pose.js';
import {inspectPose} from './rigChecks.mjs';

const base=configuration('barricade');
const layouts=['single','line','corner'];
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-6,a+' vs '+b);

test('the barricade is grounded and the pin and bore share one vertical axis',()=>{
  for(const layout of layouts)for(const feet of ['up','down']) {
    const config={...base,layout,feet};
    const subject=createMachine(config),{model,exportScale:scale}=subject;
    const walls=model.getObjectsByProperty('name','Wall panel');
    assert.equal(walls.length,layout==='single'?1:2);
    const {keys,parts}=references('barricade',config);
    assert.equal(parts.length,walls.length);
    const {rows}=compareProportions(subject);
    assert.equal(rows.length,5);
    for(const row of rows)assert.ok(row.within&&keys.includes(row.study));
    const point=(wall,name)=>wall.getObjectByName(name).getWorldPosition(new Vector3()).multiplyScalar(scale);
    for(const wall of walls) {
      const b=extent(wall);
      near(b.min.y,0);
      near(b.max.y*scale,1.08);
      near(point(wall,'Sleeve station').distanceTo(point(wall,'Pin station')),3.6);
      const braces=wall.getObjectsByProperty('name','Folding brace');
      assert.equal(braces.length,2);
      for(const foot of braces) {
        if(feet==='down')near(extent(foot).min.y,0);
        else assert.ok(extent(foot).min.y*scale>.019);
      }
    }
    if(walls[1]) {
      near(point(walls[0],'Pin station').length(),0);
      near(point(walls[1],'Sleeve station').length(),0);
    }
  }
});

test('skinned brace and joint travel reaches the corresponding placement meshes',()=>{
  for(const layout of layouts) {
    const config={...base,layout};
    const subject=riggedSubject(config),{rig}=subject;
    assert.equal(rig.bones.length,layout==='single'?4:7);
    for(const [pose] of profileFor(config).poses) {
      if(pose==='bind'||pose==='bend') {
        const result=inspectPose(subject,pose);
        assert.equal(result.blends.size,0);
        for(const b of rig.bones.slice(1)) {
          const stats=result.bounds(b.name);
          assert.ok(stats.count>0);
          near(stats.minY,0);
        }
        continue;
      }
      const baked=poseBatch(subject,pose);
      const target=pose==='fold'?{...config,feet:'up'}:{...config,layout:pose};
      const direct=batchModel(createMachine(target).model);
      assert.equal(baked.children.length,direct.children.length);
      for(const [i,m] of baked.children.entries())for(const attr of ['position','normal']) {
        const a=m.geometry.attributes[attr].array,b=direct.children[i].geometry.attributes[attr].array;
        assert.equal(a.length,b.length);
        for(let j=0;j<a.length;j++)if(Math.abs(a[j]-b[j])>1e-6)assert.fail(layout+' '+pose+' '+attr+' '+j);
      }
    }
  }
});
