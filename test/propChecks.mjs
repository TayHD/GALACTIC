import assert from 'node:assert/strict';
import {createMachine} from '../src/machines/index.js';
import {batchModel} from '../src/model/batch.js';
import {poseBatch} from '../src/rig/pose.js';

// At a mechanical stop, both the fully skinned prop and a new build
// at that setting must agree, including the normals on the hidden side.
export function matchesBuild(subject,pose,changes) {
  const baked=poseBatch(subject,pose);
  const direct=batchModel(createMachine({...subject.config,...changes}).model);
  assert.equal(baked.children.length,direct.children.length);
  for(const [i,mesh] of baked.children.entries()) {
    const other=direct.children[i];
    assert.equal(mesh.material.name,other.material.name);
    for(const attr of ['position','normal']) {
      const a=mesh.geometry.attributes[attr].array,b=other.geometry.attributes[attr].array;
      assert.equal(a.length,b.length);
      for(let j=0;j<a.length;j++) {
        if(!(Math.abs(a[j]-b[j])<1e-6))assert.fail(subject.config.machine+' '+pose+' '+attr+' '+j);
      }
    }
  }
}
