import assert from 'node:assert/strict';
import test from 'node:test';
import {Box3,Group,Raycaster,Vector3} from 'three';
import {configuration} from '../src/armory/catalog.js';
import {buildHead} from '../src/model/headgear.js';
import {makeMaterials} from '../src/model/materials.js';

function inspect(id) {
  const config=configuration(id),m=makeMaterials(config);
  const head=buildHead(new Group(),m,config);
  head.position.set(0,0,0);
  head.rotation.set(0,0,0);
  head.updateMatrixWorld(true);
  const size=part=>new Box3().setFromObject(part,true).getSize(new Vector3());
  return {head,m,size,bounds:size(head)};
}

test('Phase II keeps a clean cheek from the eye to the frown',()=>{
  const {head,m,bounds}=inspect('p2');
  assert.ok(Math.abs(bounds.x/bounds.y-.801)<.01);
  assert.ok(Math.abs(bounds.z/bounds.y-.908)<.012);
  // Trace from the front to catch a band projecting through either cheek.
  const ray=new Raycaster(new Vector3(),new Vector3(0,0,-1));
  function front(x,y) {
    ray.ray.origin.set(x,y,200);
    return ray.intersectObject(head)[0]?.object;
  }
  for(const side of [-1,1]) {
    assert.equal(front(20*side,109).material,m.tinted);
    for(const x of [11,16,22,28,33])for(let y=71;y<=95;y+=2)
      assert.equal(front(side*x,y)?.material,m.armor,`Exposed cheek at ${side*x}, ${y}`);
    assert.equal(front(11*side,61).parent.name,'Seven tooth frown');
    assert.equal(front(29*side,15).parent.name,'Aerator');
  }
});

test('Katarn glass and crown keep their profiles with lit and passive optics',()=>{
  for(const id of ['rc','rcModern']) {
    const {head,size,bounds}=inspect(id);
    const lens=size(head.getObjectByName('Katarn visor'));
    assert.ok(Math.abs(lens.x/bounds.y-.564)<.012);
    assert.ok(Math.abs(bounds.x/bounds.y-.791)<.012);
    assert.ok(Math.abs(bounds.z/bounds.y-1.038)<.014);
    const cap=head.getObjectByName('Katarn crown');
    // Six percent down from the crown on the front turnaround.
    const top=new Box3().setFromObject(cap,true).max.y;
    const ray=new Raycaster(new Vector3(200,top-.06*bounds.y,0),new Vector3(-1,0,0));
    const shoulder=ray.intersectObject(cap)[0].point;
    assert.ok(Math.abs(2*shoulder.x/bounds.y-.44)<.025);
  }
});
