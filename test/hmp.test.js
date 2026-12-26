import assert from 'node:assert/strict';
import test from 'node:test';
import {PerspectiveCamera,Vector3} from 'three';
import {preset} from '../src/camera.js';
import {configuration} from '../src/armory/catalog.js';
import {references} from '../src/armory/sources.js';
import {createMachine} from '../src/machines/index.js';
import {batchModel} from '../src/model/batch.js';
import {scaleForExport} from '../src/model/exportScale.js';
import {compareProportions,extent} from '../src/references/measure.js';
import {dimensions} from '../src/references/dimensions.js';
import {origin} from '../src/rig/skin.js';

const get=(o,name)=>o.getObjectByName(name);
const count=(o,name)=>o.getObjectsByProperty('name',name).length;

test('HMP pylons, cheek batteries and folding shields fit either stance',()=>{
  for(const payload of ['missiles','empty'])for(const wings of ['swept','level']) {
    for(const aim of ['level','down','spread']) {
      const spec={...configuration('hmp'),payload,wings,aim};
      const subject=createMachine(spec),{model}=subject;
      const {keys,body,parts}=references('hmp',spec);
      assert.ok(body.length>=3);
      const loaded=payload==='missiles';
      assert.equal(parts.find(p=>p.slot==='payload')?.keys.length,loaded?3:undefined);
      const {rows}=compareProportions(subject);
      assert.equal(rows.length,1+Number(wings==='swept')+Number(aim==='level')+Number(loaded));
      for(const row of rows)assert.ok(keys.includes(row.study)&&row.within,row.label+' '+row.value);
      assert.ok(extent(model).min.y>.1);
      const hull=extent(get(model,'Repulsor hull'));
      for(const side of ['Left','Right']) {
        const pylon=get(model,side+' hardpoint'),outrigger=get(model,side+' outrigger');
        const turret=get(model,side+' turret');
        assert.equal(count(pylon,'Missile'),loaded?7:0);
        assert.equal(count(turret,'Cheek blaster'),2);
        assert.equal(count(outrigger,'Wing gun'),1);
        assert.ok(extent(pylon).intersectsBox(hull));
        const hinge=get(outrigger,'Folding yoke'),pivot=get(hinge,'Wing pivot');
        // The inner bearing is above the store rail. The tip weapon
        // projects further forward but stays outboard of every store.
        const bearing=extent(hinge,o=>o.name==='Wing pivot'||o.name==='Outboard shield');
        assert.ok(!extent(pylon,o=>o.name==='Missile carrier').intersectsBox(bearing));
        if(loaded)assert.ok(extent(get(pylon,'Missile carrier')).max.y<bearing.min.y);
        assert.ok(!extent(pylon).intersectsBox(extent(pivot)));
        assert.ok(!extent(pylon).intersectsBox(extent(get(hinge,'Outboard shield'))));
        const d=origin(pivot).distanceTo(origin(hinge));
        assert.ok(Math.abs(d-Math.hypot(130,136,2))<1e-6);
        assert.ok(Math.abs(get(turret,'Gun ball').rotation.x-(aim==='down'?.29:0))<1e-6);
      }
      assert.ok(extent(get(model,'Impeller')).max.y<extent(get(model,'Radial brace')).min.y);
    }
  }
});

test('the level HMP keeps hover clearance and physical dimensions on export',()=>{
  const {model,exportScale}=createMachine(configuration('hmp'));
  const batch=batchModel(model);
  const before=extent(model);
  scaleForExport(batch,null,exportScale);
  const box=extent(batch),size=box.getSize(new Vector3());
  const {length,height,diameter}=dimensions.hmp;
  assert.ok(Math.abs(size.z-length)<.01);
  assert.ok(Math.abs(size.y-height)<.01);
  assert.ok(size.x>diameter&&size.x<diameter*1.12);
  assert.ok(Math.abs(box.max.x+box.min.x)<1e-5);
  assert.ok(Math.abs(box.min.y-before.min.y*exportScale)<1e-5);
  assert.deepEqual(before,extent(model));
});

test('a full HMP orbit stays inside the screen and clear of the equipment drawer',()=>{
  const spec=configuration('hmp');
  const model=batchModel(createMachine(spec).model);
  for(const [w,h] of [[1440,900],[390,844],[844,390]]) {
    const drawer={right:Math.min(364,w*.47)+10,top:h*.54-10};
    for(const panel of [null,drawer])for(let i=0;i<8;i++) {
      const orbit={a:i*Math.PI/4,b:[0,1.57,.2,-1.57][i%4]};
      const pose=preset(0,w,h,spec,panel,model,orbit);
      assert.equal(pose.a,orbit.a);
      assert.equal(pose.b,orbit.b);
      const cam=new PerspectiveCamera(21,w/h,.045,Math.max(24,pose.r+5));
      const {x,y,z,r,a,b,sx,sy}=pose;
      cam.setViewOffset(w,h,w*(.5-sx),h*(.5-sy),w,h);
      cam.position.set(x+r*Math.sin(a)*Math.cos(b),y+r*Math.sin(b),z+r*Math.cos(a)*Math.cos(b));
      cam.lookAt(x,y,z);
      cam.updateMatrixWorld();
      const matrix=cam.projectionMatrix.clone().multiply(cam.matrixWorldInverse);
      const box=extent(model,undefined,matrix);
      assert.ok(box.min.z>=-1&&box.max.z<1);
      assert.ok(box.min.x>=-1&&box.max.x<=1&&box.min.y>=-1&&box.max.y<=1);
      if(panel&&h>w)assert.ok(.5*h*(1-box.min.y)<panel.top);
      if(panel&&h<w)assert.ok(.5*w*(1+box.min.x)>panel.right);
    }
  }
});
