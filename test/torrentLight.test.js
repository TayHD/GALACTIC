import test from 'node:test';
import assert from 'node:assert/strict';
import {Box3} from 'three';
import {configuration} from '../src/armory/catalog.js';
import {batchModel} from '../src/model/batch.js';
import {riggedSubject} from '../src/rig/index.js';
import {facingAway} from './facing.mjs';

test('the parked V-19 is light and keeps the outline and joints of the full model',()=>{
  for(const wings of ['up','down']) {
    const [a,b]=['studio','light'].map(detail=>riggedSubject({...configuration('torrent'),wings,crew:'empty',detail}));
    const joints=s=>s.rig.bones.map(o=>o.name+o.position.toArray().map(v=>v.toFixed(4)));
    assert.deepEqual(joints(b),joints(a));
    const faces=batchModel(b.model).children.reduce((n,o)=>n+(o.geometry.index?.count??o.geometry.attributes.position.count)/3,0);
    assert.ok(faces<850,'triangles '+faces);
    const [p,q]=[a,b].map(s=>new Box3().setFromObject(s.model,true));
    for(const end of ['min','max'])assert.ok(p[end].distanceTo(q[end])<.05*p.max.distanceTo(p.min),wings+' '+end+' '+p[end].distanceTo(q[end]));
    assert.deepEqual([...facingAway(b.model)],[]);
  }
});
