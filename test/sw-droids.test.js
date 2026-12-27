import test from 'node:test';
import assert from 'node:assert/strict';
import {Box3,Vector3} from 'three';
import {configuration} from '../src/armory/catalog.js';
import {createMachine} from '../src/machines/index.js';
import {extent} from '../src/references/measure.js';

// Measure the actual triangles at the review plane, excluding arm and
// equipment siblings. A bounding box would pick up the shoulder pins.
function section(root,y) {
  const bounds=new Box3(),a=new Vector3(),b=new Vector3();
  root.traverseVisible(part=>{
    if(!part.isMesh)return;
    const {index,attributes:{position}}=part.geometry;
    const point=(v,i)=>v.fromBufferAttribute(position,index?index.getX(i):i).applyMatrix4(part.matrixWorld);
    for(let i=0;i<(index?.count??position.count);i+=3) {
      for(let j=0;j<3;j++) {
        point(a,i+j);
        point(b,i+(j+1)%3);
        if((a.y<=y)!==(b.y<=y))bounds.expandByPoint(a.lerp(b,(y-a.y)/(b.y-a.y)));
      }
    }
  });
  return bounds.getSize(new Vector3());
}

function check(value,target,spread) {
  assert.ok(Math.abs(value-target)<=spread,`${value}% outside ${target} ± ${spread}%`);
}

test('B1 chest taper and receiver casing exclude the blaster and aerials',()=>{
  const {model}=createMachine(configuration('b1'));
  const part=name=>model.getObjectByName(name);
  const height=extent(part('Cranial casting')).max.y;
  const shell=section(part('B1 torso'),height*.74);
  check(100*shell.x/height,11.27,.65);
  const casing=extent(part('Receiver casing')).getSize(new Vector3());
  check(100*casing.x/height,15.38,.55);
  check(100*casing.y/height,21.44,.65);
  const whips=part('Dorsal receiver').getObjectsByProperty('name','Aerial');
  assert.equal(whips.length,2);
  for(const whip of whips)assert.ok(extent(whip).min.x>0);
});

test('B2 lower chest section keeps the front and side silhouettes through aim',()=>{
  for(const posture of ['rest','aim','salvo']) {
    const {model}=createMachine({...configuration('b2'),posture});
    const height=extent(model.getObjectByName('Integrated sensor head')).max.y;
    const shell=section(model.getObjectByName('Arched breastplate'),height*.7914);
    check(100*shell.x/height,22.16,.7);
    check(100*shell.z/height,18.05,1);
  }
});
