import assert from 'node:assert/strict';
import test from 'node:test';
import {BoxGeometry,Group,Mesh,MeshStandardMaterial,Vector3} from 'three';
import {makeAtlas} from '../src/model/atlas.js';
import {batchModel} from '../src/model/batch.js';

test('UV charts and their mirrored sides reconstruct the same increasing U and V directions',()=>{
  for(const scale of [1,-1]) {
    const model=new Group();
    const box=new Mesh(new BoxGeometry(3,4,5),new MeshStandardMaterial());
    box.scale.set(scale,.77,1.25);
    box.rotation.set(.231,-.57,.15);
    model.add(box);
    const batch=batchModel(model,true);
    makeAtlas(batch,512);
    const g=batch.children[0].geometry;
    const {normal,tangent,position,uv}=g.attributes;
    const signs=new Set();
    const at=i=>new Vector3().fromBufferAttribute(position,i);
    for(let i=0;i<g.index.count;i+=3) {
      const [a,b,c]=g.index.array.subarray(i,i+3);
      const n=new Vector3().fromBufferAttribute(normal,a);
      const t=new Vector3().fromBufferAttribute(tangent,a);
      const w=tangent.getW(a);
      signs.add(w);
      const bitangent=n.clone().cross(t).multiplyScalar(w);
      const ab=at(b).sub(at(a)),ac=at(c).sub(at(a));
      const du=uv.getX(b)-uv.getX(a),dv=uv.getY(b)-uv.getY(a);
      const eu=uv.getX(c)-uv.getX(a),ev=uv.getY(c)-uv.getY(a);
      const det=du*ev-dv*eu;
      const increasingU=ab.clone().multiplyScalar(ev).addScaledVector(ac,-dv).divideScalar(det);
      const increasingV=ac.clone().multiplyScalar(du).addScaledVector(ab,-eu).divideScalar(det);
      assert.ok(t.dot(increasingU.normalize())>.999999);
      assert.ok(bitangent.dot(increasingV)>0);
      assert.equal(Math.sign(det),w);
    }
    assert.deepEqual(signs,new Set([-1,1]));
  }
});
