import assert from 'node:assert/strict';
import test from 'node:test';
import {Vector3} from 'three';
import {configuration} from '../src/armory/catalog.js';
import {restoreBuild} from '../src/armory/builds.js';
import {references} from '../src/armory/sources.js';
import {compareProportions,extent} from '../src/references/measure.js';
import {createMachine} from '../src/machines/index.js';
import {riggedSubject,profileFor} from '../src/rig/index.js';
import {poseBatch} from '../src/rig/pose.js';
import {child,children} from '../src/rig/skin.js';
import {stowedB1} from '../src/vehicles/stowedB1.js';
import {crewMaterials} from '../src/vehicles/droidCrew.js';
import {UNIT} from '../src/model/materials.js';

test('HMP builds retain the selected hardpoints when adding or removing a deployment rack',()=>{
  const old={...configuration('hmp'),payload:'empty',aim:'down'};
  delete old.bay;
  assert.deepEqual(restoreBuild({id:'hmp',spec:old}).spec,{...old,bay:'none'});
  assert.equal(restoreBuild({id:'hmp',spec:{...old,bay:'unknown'}}),undefined);
  const transport={id:'hmpTransport',spec:configuration('hmpTransport')};
  assert.deepEqual(restoreBuild(transport),transport);
  const {body,parts}=references('hmpTransport');
  assert.ok(body.length>=3);
  const [racks,passenger]=parts.filter(p=>p.slot==='bay');
  assert.deepEqual(racks.keys,['hmpDropship']);
  assert.ok(passenger.keys.length>=3&&passenger.keys.every(k=>!body.includes(k)));
});

test('both rows preserve the scale of the folded B1 and fit behind the hardpoints',()=>{
  const spec=configuration('hmpTransport');
  const subject=riggedSubject(spec),{model,exportScale}=subject;
  const {rows}=compareProportions(subject);
  assert.equal(rows.filter(r=>r.study==='hmpDropship').length,3);
  assert.equal(rows.filter(r=>r.study==='b1Fold').length,4);
  const keys=references('hmpTransport').keys;
  for(const row of rows)assert.ok(row.within&&keys.includes(row.study),row.label+' '+row.value);
  const standing=createMachine(configuration('b1'));
  const crown=extent(standing.head).max.y*standing.exportScale;
  const height=extent(model.getObjectByName('Stowed B1')).getSize(new Vector3()).y;
  const folded=rows.find(r=>r.label==='Folded height');
  assert.ok(Math.abs(folded.value-100*height*exportScale/crown)<.01);
  const original=stowedB1(crewMaterials(spec));
  original.updateMatrixWorld(true);
  const size=extent(original).getSize(new Vector3()).multiplyScalar(UNIT*standing.exportScale);
  for(const side of ['Right','Left']) {
    const rail=model.getObjectByName(side+' transit rail');
    const hardpoint=model.getObjectByName(side+' hardpoint');
    assert.ok(!extent(rail).intersectsBox(extent(hardpoint)));
    const places=children(rail,'Cradle mount');
    assert.equal(places.length,6);
    let prior;
    for(const mount of places) {
      const hook=child(mount,'Cradle'),passenger=child(hook,'Stowed B1');
      const plate=child(mount,'Cradle plate');
      const box=extent(passenger);
      const dims=box.getSize(new Vector3()).multiplyScalar(exportScale);
      assert.ok(dims.distanceTo(size)<1e-6);
      assert.ok(new Vector3(0,0,1).transformDirection(passenger.matrixWorld).z<-.99999);
      const disc=extent(plate);
      assert.ok(disc.min.z>box.max.z);
      // The plate spans the soles and shoulders. In the rear view of
      // the loaded rail the crown projects slightly above its rim.
      const shoulder=passenger.getObjectByName('Folded shoulder').getWorldPosition(new Vector3());
      assert.ok(disc.min.y<box.min.y&&disc.max.y>shoulder.y);
      assert.ok((box.max.y-disc.max.y)*exportScale<.08);
      if(prior) {
        const gap=Math.max(prior.min.z-box.max.z,box.min.z-prior.max.z);
        assert.ok(gap*exportScale>.03,'less than 3 cm between passengers');
      }
      prior=box;
      const seat=child(hook,'Transit saddle');
      const pads=seat.children.filter(o=>o.material?.name==='Carbon steel'&&o.position.y<-140);
      assert.equal(pads.length,2);
      for(const pad of pads)assert.ok(Math.abs(extent(pad).max.y-box.min.y)<1e-6);
    }
  }
});

test('each HMP cradle rotates around a fixed rail and carries its own rigid passenger',()=>{
  for(const bay of ['racks','b1'])for(const payload of ['missiles','empty']) {
    const spec={...configuration('hmp'),bay,payload};
    const subject=riggedSubject(spec),{rig}=subject;
    assert.ok(profileFor(spec).poses.some(([name])=>name==='racks'));
    assert.equal(rig.bones.length,29+(bay==='b1'?12:0)+(payload==='missiles'?14:0));
    const batch=poseBatch(subject,'racks');
    const ids=new Set();
    for(const mesh of batch.children) {
      const {skinIndex:i,skinWeight:w}=mesh.geometry.attributes;
      for(let k=0;k<i.count;k++) {
        if(w.getX(k)!==1||w.getY(k)||w.getZ(k)||w.getW(k))assert.fail('unexpected flexible part');
        ids.add(i.getX(k));
      }
    }
    const pos=name=>batch.userData.joints.find(j=>j.name===name).position;
    const atRest=name=>rig.bone(name).getWorldPosition(new Vector3());
    for(const suffix of ['_r','_l'])for(let n=1;n<=6;n++) {
      const id='_0'+n+suffix,hook='cradle'+id;
      assert.equal(rig.bone(hook).parent.name,'rail'+suffix);
      assert.ok(ids.has(rig.lookup.get(hook).index));
      assert.ok(atRest(hook).distanceTo(pos(hook))<1e-8);
      const passenger='passenger'+id;
      if(bay==='b1') {
        assert.equal(rig.bone(passenger).parent.name,hook);
        assert.ok(ids.has(rig.lookup.get(passenger).index));
        assert.ok(pos(passenger).z<atRest(passenger).z);
        assert.ok(Math.abs(pos(passenger).x-atRest(passenger).x)<1e-8);
        const radius=atRest(hook).distanceTo(atRest(passenger));
        assert.ok(Math.abs(radius-pos(hook).distanceTo(pos(passenger)))<1e-8);
      } else assert.ok(!rig.lookup.has(passenger));
    }
  }
});
