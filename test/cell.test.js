import test from 'node:test';
import assert from 'node:assert/strict';
import {configuration} from '../src/armory/catalog.js';
import {references} from '../src/armory/sources.js';
import {createMachine} from '../src/machines/index.js';
import {extent,compareProportions} from '../src/references/measure.js';
import {batchModel} from '../src/model/batch.js';
import {riggedSubject,profileFor} from '../src/rig/index.js';
import {poseBatch} from '../src/rig/pose.js';
import {inspectPose} from './rigChecks.mjs';

const base=configuration('powerCell');
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-6,a+' vs '+b);

test('the capped cell and the loose insulator share one ground plane and scale',()=>{
  for(const cap of ['on','off']) {
    const spec={...base,cap};
    const subject=createMachine(spec),{model,weapon,exportScale:scale}=subject;
    const cartridge=extent(model,o=>o===weapon),insulator=extent(weapon);
    near(cartridge.min.y,0);
    near(cartridge.max.y*scale,.2545);
    if(cap==='on') {
      near(insulator.max.y*scale,.268);
      near(insulator.min.y*scale,.248);
    } else {
      near(insulator.min.y,0);
      assert.ok((insulator.min.x-cartridge.max.x)*scale>.017);
    }
    const {keys,parts}=references('powerCell',spec);
    assert.equal(parts[0].keys.length,cap==='on'?3:0);
    const {rows}=compareProportions(subject);
    assert.equal(rows.length,6);
    for(const row of rows)assert.ok(row.within&&keys.includes(row.study));
  }
});

test('the three-joint cell releases the insulator above the terminals and seats it again',()=>{
  for(const cap of ['on','off']) {
    const spec={...base,cap};
    const subject=riggedSubject(spec);
    assert.deepEqual(subject.rig.bones.map(b=>b.name),['root','cell','cap']);
    for(const [pose] of profileFor(spec).poses) {
      const result=inspectPose(subject,pose);
      assert.equal(result.blends.size,0);
      const cell=result.bounds('cell'),cover=result.bounds('cap');
      near(cell.minY,0);
      assert.ok(cell.count&&cover.count);
      if(pose==='lift')assert.ok((cover.minY-cell.maxY)*subject.exportScale>.035);
      if(pose!=='off'&&pose!=='on')continue;
      const baked=poseBatch(subject,pose);
      const direct=batchModel(createMachine({...spec,cap:pose}).model);
      assert.equal(baked.children.length,direct.children.length);
      for(const [i,m] of baked.children.entries())for(const attr of ['position','normal']) {
        const a=m.geometry.attributes[attr].array,b=direct.children[i].geometry.attributes[attr].array;
        assert.equal(a.length,b.length);
        for(let j=0;j<a.length;j++)if(Math.abs(a[j]-b[j])>1e-6)assert.fail(cap+' '+pose+' '+attr+' '+j);
      }
    }
  }
});
