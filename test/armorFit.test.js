import test from 'node:test';
import assert from 'node:assert/strict';
import {Raycaster,Vector3} from 'three';
import {configuration} from '../src/armory/catalog.js';
import {createMachine} from '../src/machines/index.js';
import {compareProportions} from '../src/references/measure.js';

// Regression bounds for these assemblies. Leave the public study uncertainties
// alone. A mechanical revision should retain the closer fit of the new tooling.
function check(unit,labels) {
  const {rows}=compareProportions(unit);
  for(const label of labels) {
    const row=rows.find(r=>r.label===label);
    assert.ok(row,label);
    assert.ok(Math.abs(row.value-row.target)<=row.spread*.35,
      label+' at '+row.value+' vs '+row.target+' in '+row.study);
  }
}

function shoot(frame,origin,direction) {
  const ray=new Raycaster(frame.localToWorld(new Vector3(...origin)),
    new Vector3(...direction).transformDirection(frame.matrixWorld));
  const first=ray.intersectObject(frame)[0];
  assert.ok(first,'Miss at '+origin);
  return {object:first.object,point:frame.worldToLocal(first.point)};
}

test('TX-130 forward fittings align in profile and both pilot windows stay clear',()=>{
  const unit=createMachine(configuration('saber'));
  check(unit,['Cockpit visor','Outside of lights','Lamp spacing','Cupola width',
    'Paired bores','Crown above bores','Visor span']);
  const hull=unit.model.getObjectByName('TX-130');
  for(const side of [-1,1])for(const x of [65,120,182]){
    const {object}=shoot(hull,[side*x,289,1200],[0,0,-1]);
    assert.equal(object.material.name,'Tabard optics','Obscured glass at '+side*x);
  }
});

test('AAT pilot fairing and all three mirrored pairs match the frontal plate',()=>{
  const unit=createMachine(configuration('aat'));
  check(unit,['Pilot cover','Hull blasters','Inner ports','Middle ports','Outer ports']);
  const bow=unit.model.getObjectByName('Armored bow');
  const ports=bow.getObjectsByProperty('name','Launch chamber');
  assert.equal(ports.length,6);
  for(const port of ports) {
    // Sight down the chamber from outside the muzzle. A plate or a cap
    // over the mouth must fail even if all the socket centres match.
    const axis=new Vector3(0,0,1).applyQuaternion(port.quaternion);
    const o=port.position.clone().addScaledVector(axis,250);
    const {point}=shoot(bow,o.toArray(),axis.clone().negate().toArray());
    const depth=port.position.clone().sub(point).dot(axis);
    assert.ok(depth>50 && depth<110,'Chamber depth '+depth);
  }
});
