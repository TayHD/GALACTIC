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

// Cut every triangle edge in plan. Individual horizontal rays can hit the
// throat or miss a lip entirely, especially at the 80% station.
function projectedWidth(part,z) {
  const inverse=part.matrixWorld.clone().invert();
  let lo=Infinity,hi=-Infinity;
  part.traverse(o=>{
    if(!o.isMesh)return;
    const transform=inverse.clone().multiply(o.matrixWorld);
    const {index,attributes:{position}}=o.geometry;
    const p=new Vector3(),q=new Vector3();
    const at=(v,i)=>v.fromBufferAttribute(position,index?index.getX(i):i).applyMatrix4(transform);
    for(let i=0;i<(index?.count??position.count);i+=3){
      at(p,i+2);
      for(let j=0;j<3;j++){
        at(q,i+j);
        if((p.z<z)!==(q.z<z)){
          const x=p.x+(q.x-p.x)*(z-p.z)/(q.z-p.z);
          lo=Math.min(lo,x);
          hi=Math.max(hi,x);
        }
        p.copy(q);
      }
    }
  });
  assert.ok(Math.abs(lo+hi)<.1,'Asymmetric projected bow at '+z);
  return hi-lo;
}

test('AAT projected shoulder includes the lower lips of the open cells',()=>{
  const {model}=createMachine(configuration('aat'));
  const bow=model.getObjectByName('Armored bow');
  model.updateWorldMatrix(true,true);
  // Near 80% L the widest point sits BELOW the outer port. Include
  // the undercut in this silhouette, keeping the waterline test above.
  for(const [station,target] of [[400,.7282],[500,.678],[600,.6064],[700,.4929]]) {
    const width=projectedWidth(bow,station+13.5);
    assert.ok(Math.abs(width/1669-target)<.005,'Projected bow width '+width+' at '+station);
  }
});
