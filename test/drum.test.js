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

const base=configuration('drum');
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-6,a+' vs '+b);
const up=new Vector3(0,1,0),down=new Vector3(0,-1,0);

test('the raised cover supports the foot around the whole circumference',()=>{
  const {head,weapon,model,exportScale:k}=createMachine(base);
  near(extent(model).max.y*k,.61);
  // Sample three radii through the middle of each facet, away from the
  // common triangle edges. A center-only check would miss the actual rim.
  for(let i=0;i<80;i++)for(const r of [.247,.250,.253]) {
    const a=(i+.5)*Math.PI/40;
    const from=y=>new Vector3(r*Math.sin(a),y,r*Math.cos(a)).divideScalar(k);
    const [top]=new Raycaster(from(.615),down).intersectObject(weapon);
    const [bottom]=new Raycaster(from(-.005),up).intersectObject(head);
    near(bottom.point.y,0);
    near(top.point.y*k,.61);
  }
  const width=extent(model).getSize(new Vector3()).x*k;
  assert.ok(width>.64&&width<.65);
});

test('the filler and open mouth lead to the liner, and loose parts have support',()=>{
  for(const access of ['closed','port','open']) {
    const spec={...base,access};
    const unit=createMachine(spec),{model,weapon:lid,exportScale:k}=unit;
    const {keys}=references('drum',spec),{rows}=compareProportions(unit);
    assert.equal(rows.length,7);
    for(const row of rows)assert.ok(row.within&&keys.includes(row.study),row.label);
    const probe=(x,z)=>new Raycaster(new Vector3(x,.7,z).divideScalar(k),down).intersectObject(model)[0].point.y*k;
    // Sample the flat top of the key inside the bevel.
    near(probe(.009,.005),access==='closed'?.6085:.043);
    near(probe(-.137,.062),access==='open'?.043:.598);
    if(access==='open')near(extent(lid).min.y,0);
    if(access==='port') {
      const plug=lid.getObjectByName('Service plug');
      near(extent(plug).min.y*k,.598);
      // Keep the loose plug clear of the cover fasteners.
      for(const stud of lid.getObjectsByProperty('name','Cover rivet')) {
        const p=stud.getWorldPosition(new Vector3()).multiplyScalar(k);
        assert.ok(Math.hypot(p.x-.164,p.z)>.06);
      }
    }
  }
});

test('the filler follows the cover through each change of access',()=>{
  for(const access of ['closed','port','open']) {
    const spec={...base,access},unit=riggedSubject(spec);
    const {rig,exportScale:k}=unit;
    assert.equal(rig.bones.length,5);
    assert.equal(rig.bone('filler').parent,rig.bone('cover'));
    for(const [pose] of profileFor(spec).poses) {
      if(['closed','port','open'].includes(pose)) {
        matchesBuild(unit,pose,{access:pose});
        continue;
      }
      const {bounds,blends}=inspectPose(unit,pose);
      assert.equal(blends.size,0);
      for(const b of rig.bones.slice(1))assert.ok(bounds(b.name).count);
      if(pose==='lift') {
        near(bounds('cover').minY*k,.630);
        assert.ok(bounds('filler').minY>bounds('drum').maxY);
      }
    }
  }
});
