import test from 'node:test';
import assert from 'node:assert/strict';
import {Box3,Vector3} from 'three';
import {configuration} from '../src/armory/catalog.js';
import {extent} from '../src/references/measure.js';
import {riggedSubject} from '../src/rig/index.js';

const band=(root,low,high,accept=()=>true)=>{
  const box=new Box3(),v=new Vector3();
  root.traverseVisible(part=>{
    if(!part.isMesh||!accept(part))return;
    const p=part.geometry.attributes.position;
    for(let i=0;i<p.count;i++) {
      v.fromBufferAttribute(p,i).applyMatrix4(part.matrixWorld);
      if(v.y>=low&&v.y<=high)box.expandByPoint(v);
    }
  });
  return box;
};

test('clone shin has a slim ankle, a deep calf and a clear knee seal',()=>{
  const {model}=riggedSubject(configuration('p1'));
  const height=extent(model).max.y;
  const leg=model.getObjectByName('Left leg'),shin=leg.getObjectByName('Greave');
  const depth=t=>band(shin,(t-.012)*height,(t+.012)*height,o=>o.material.name==='Ivory plastoid').getSize(new Vector3());
  assert.ok(depth(.2).z/depth(.1).z>1.35);
  assert.ok(depth(.2).x/depth(.1).x>1.3);
  // The cap stays narrower than the seal, so the joint reads from the front.
  const cap=band(leg.getObjectByName('Knee'),0,3,o=>o.parent.name==='Knee shell').getSize(new Vector3());
  const seal=band(leg.getObjectByName('Knee'),0,3,o=>o.material.name==='Graphite seals').getSize(new Vector3());
  assert.ok(cap.x<seal.x*.95&&cap.y>cap.x*1.35);
});

test('squad leader collar ends above the ports of the back unit',()=>{
  const {model}=riggedSubject({...configuration('p1'),optic:'finder',shoulder:'arc'});
  const ports=extent(model.getObjectByName('Four-port insert'));
  const rear=band(model,ports.min.y,ports.max.y,o=>o.material.name==='Pauldron piping'||o.material.name==='Graphite'&&o.parent===model.getObjectByName('Equipment'));
  assert.ok(rear.isEmpty()||rear.min.z>ports.min.z||rear.min.y>ports.max.y-.03,'collar crosses the port plate');
});
