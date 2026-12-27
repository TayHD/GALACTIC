import test from 'node:test';
import assert from 'node:assert/strict';
import {Raycaster,Vector3} from 'three';
import {configuration} from '../src/armory/catalog.js';
import {createMachine} from '../src/machines/index.js';

// See docs/sw-armor.md for the orthographic sections and datums.
// Shoot through the specified skin only. Guns and hatch equipment may
// cross the same station when a different pose is selected.
function section(part,y,z) {
  const ray=new Raycaster();
  const hit=s=>{
    ray.ray.origin.copy(part.localToWorld(new Vector3(1000*s,y,z)));
    ray.ray.direction.set(-s,0,0).transformDirection(part.matrixWorld);
    const nearest=ray.intersectObject(part)[0];
    assert.ok(nearest,'Missing skin at '+[s,y,z]);
    return part.worldToLocal(nearest.point).x;
  };
  const left=hit(1),right=hit(-1);
  assert.ok(Math.abs(left+right)<.1,'Asymmetric armor at '+[y,z]);
  return left-right;
}

test('MTT hood narrows continuously above the bridge belt',()=>{
  const {model}=createMachine(configuration('mtt'));
  const hood=model.getObjectByName('Bridge dome');
  // Y starts 30 units above the origin, the keel-to-roof span is 498.55.
  for(const [height,target] of [[435,.2454],[480,.1772]]) {
    const width=section(hood,height+30,200);
    assert.ok(Math.abs(width/498.55-target)<.018,'Crown width '+width);
  }
});

test('AAT skirt carries its beam forward on both sides of the nose',()=>{
  const {model}=createMachine(configuration('aat'));
  const bow=model.getObjectByName('Armored bow');
  // Cut at the leading roll. The center of the fixed hull is near Z=13.5.
  for(const [station,target] of [[400,.7282],[500,.678],[600,.6064],[700,.4929]]) {
    const width=Math.max(...[154,166,179,193,203].map(y=>section(bow,y,station+13.5)));
    assert.ok(Math.abs(width/1669-target)<.024,'Bow width '+width);
  }
});
