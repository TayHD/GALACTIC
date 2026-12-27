import test from 'node:test';
import assert from 'node:assert/strict';
import {Raycaster,Vector3} from 'three';
import {configuration} from '../src/armory/catalog.js';
import {references} from '../src/armory/sources.js';
import {createMachine} from '../src/machines/index.js';
import {extent,compareProportions} from '../src/references/measure.js';
import {riggedSubject,profileFor} from '../src/rig/index.js';
import {inspectPose} from './rigChecks.mjs';
import {matchesBuild} from './propChecks.mjs';

const base=configuration('ammoBox');
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-6,a+' vs '+b);
const point=(o,k)=>o.getWorldPosition(new Vector3()).multiplyScalar(k);

test('four loaded boxes stack on the freight runners with room under the lid',()=>{
  const box=createMachine({...base,lid:'closed'});
  const crate=createMachine(configuration('supplyCrate'));
  const floor=crate.model.getObjectByName('Dunnage');
  const feet=box.model.getObjectsByProperty('name','Box foot');
  const size=extent(box.model).getSize(new Vector3()).multiplyScalar(box.exportScale);
  near(size.y,.362);
  near(size.x,.621);
  near(size.z,.357);
  near(extent(crate.weapon).min.y*crate.exportScale-(.082+size.y*2),.01);
  assert.equal(feet.length,4);
  for(const foot of feet) {
    near(extent(foot).min.y,0);
    const center=point(foot,box.exportScale);
    for(const [x,z] of [[0,0],[-.012,-.024],[-.012,.024],[.012,-.024],[.012,.024]]) {
      for(const [target,k,level,row] of [
        [floor,crate.exportScale,.082,-.188],[floor,crate.exportScale,.082,.188],
        [box.weapon,box.exportScale,size.y,0]
      ]) {
        const p=new Vector3(center.x+x,level+.005,center.z+row+z).divideScalar(k);
        const hit=new Raycaster(p,new Vector3(0,-1,0)).intersectObject(target)[0];
        assert.ok(hit);
        near(hit.point.y*k,level);
      }
    }
  }
});

test('the two rows use the loose cartridge dimensions and eight open sockets',()=>{
  const loose=createMachine(configuration('powerCell'));
  const full=createMachine(base),k=full.exportScale;
  const empty=createMachine({...base,load:'empty'});
  const size=extent(loose.model).getSize(new Vector3()).multiplyScalar(loose.exportScale);
  const cells=full.model.getObjectsByProperty('name','Power cartridge');
  assert.equal(cells.length,8);
  for(const [i,cell] of cells.entries()) {
    const p=point(cell,k);
    near(p.x,(i%4-1.5)*.12);
    near(p.y,.033);
    near(p.z,i<4?-.062:.062);
    near(extent(cell).getSize(new Vector3()).multiplyScalar(k).distanceTo(size),0);
    for(const offset of [0,.039,-.039]) {
      const start=new Vector3(p.x+offset,.31,p.z).divideScalar(empty.exportScale);
      const hit=new Raycaster(start,new Vector3(0,-1,0)).intersectObject(empty.head)[0];
      assert.ok(hit);
      near(hit.point.y*empty.exportScale,p.y);
    }
  }
});

test('catches and lid reach their stops and occupied pockets retain stable joint indices',()=>{
  for(const lid of ['open','closed'])for(const [load,slots] of [
    ['full',[1,2,3,4,5,6,7,8]],['half',[1,2,4,5]],['empty',[]]
  ]) {
    const spec={...base,lid,load};
    const subject=riggedSubject(spec),{rig,exportScale:k}=subject;
    const {keys,parts}=references('ammoBox',spec);
    assert.equal(parts.length,slots.length?3:2);
    const {rows}=compareProportions(subject);
    assert.equal(rows.length,lid==='closed'?7:5);
    for(const row of rows)assert.ok(row.within&&keys.includes(row.study));
    assert.deepEqual(rig.bones.slice(5).map(b=>b.name),slots.map(i=>'cell_0'+i));
    const poses=profileFor(spec).poses.map(([pose])=>pose);
    assert.equal(poses.includes('take'),slots.length>0);
    for(const pose of poses) {
      if(pose==='open'||pose==='closed') {
        matchesBuild(subject,pose,{lid:pose});
        continue;
      }
      const {bounds,blends}=inspectPose(subject,pose);
      assert.equal(blends.size,0);
      for(const joint of rig.bones.slice(1))assert.ok(bounds(joint.name).count);
      for(const i of slots) {
        const cell=bounds('cell_0'+i);
        near(cell.minY*k,pose==='take'&&i===5?.271:.033);
        near((cell.maxY-cell.minY)*k,.268);
      }
    }
  }
});
