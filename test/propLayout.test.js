import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {assemble} from '../tools/prop-layout.mjs';
import {chassis} from '../src/armory/machines.js';

const layout=JSON.parse(readFileSync(new URL('../layouts/cis-depot.json',import.meta.url)));

// A tiny stand-in for the inspector's flat node tree. Vary the chunk
// contents and part count so accidentally reusing the first atlas fails.
function input(configuration,value,parts=1,change={}) {
  const node={extras:{configuration},children:Array.from({length:parts},(_,i)=>i+1)};
  const bytes=Buffer.alloc(36,value);
  const doc={asset:{version:'2.0'},scene:0,scenes:[{nodes:[0]}],
    nodes:[node,...node.children.map((_,mesh)=>({mesh,...change}))],
    buffers:[{byteLength:36}],
    bufferViews:Array.from({length:5},(_,i)=>({buffer:0,byteOffset:4*i,byteLength:4})),
    accessors:[{bufferView:0},{bufferView:1}],
    samplers:[{}],textures:[0,1,2].map(source=>({source,sampler:0})),
    images:[2,3,4].map(bufferView=>({bufferView})),
    materials:[{name:'Outer',normalTexture:{index:2},pbrMetallicRoughness:{
      baseColorTexture:{index:0},metallicRoughnessTexture:{index:1}}}],
    meshes:node.children.map(()=>({primitives:[{attributes:{POSITION:0},indices:1,material:0}]}))};
  const s=Buffer.from(JSON.stringify(doc));
  const n=Math.ceil(s.length/4)*4;
  const header=Buffer.alloc(28+n,32);
  header.write('glTF');
  [2,header.length+36,n,0x4e4f534a].forEach((v,i)=>header.writeUInt32LE(v,4+i*4));
  s.copy(header,20);
  header.writeUInt32LE(36,20+n);
  header.writeUInt32LE(0x004e4942,24+n);
  return Buffer.concat([header,bytes]);
}

test('the supply point uses real slot values, local floor pivots and shared meshes',()=>{
  for(const {machine,...values} of Object.values(layout.assets)) {
    for(const [slot,wanted] of Object.entries(values)) {
      assert.ok(chassis[machine].slots[slot].rows.some(([value])=>value===wanted));
    }
  }
  const files=Object.values(layout.assets).reverse().map((spec,i)=>input(spec,i+1,2));
  const out=assemble(layout,files);
  const n=out.readUInt32LE(12);
  const data=JSON.parse(out.toString('utf8',20,20+n));
  assert.equal(data.nodes.length,13);
  assert.equal(data.meshes.length,10);
  assert.equal(data.images.length,30);
  assert.equal(data.scenes[0].nodes.length,8);
  const find=name=>data.nodes.find(o=>o.name===name);
  assert.equal(find('Reserve drum').mesh,find('Drum on deck').mesh);
  assert.deepEqual(find('Drum on deck').translation,[-.46,.15,0]);
  assert.deepEqual(find('Deck').children.map(i=>data.nodes[i].name),['Drum on deck','Crate on deck']);
  assert.equal(find('Deck').rotation[1],Math.sin(-Math.PI/120));
  for(const [i,mesh] of data.meshes.entries()) {
    assert.equal(mesh.primitives.length,2);
    for(const p of mesh.primitives) {
      assert.equal(p.material,i);
      assert.equal(data.accessors[p.indices].bufferView,i*5+1);
      assert.equal(data.accessors[p.attributes.POSITION].bufferView,i*5);
      const t=data.textures[data.materials[i].normalTexture.index];
      assert.equal(t.sampler,i);
      const view=data.bufferViews[data.images[t.source].bufferView];
      assert.equal(view.byteOffset,i*36+16);
      assert.equal(out[28+n+view.byteOffset],i+1);
    }
  }
});

test('a missing load, ambiguous input or transformed part cannot silently change a layout',()=>{
  const {assets,placements}=layout;
  const files=Object.values(assets).map(spec=>input(spec,1));
  assert.throws(()=>assemble(layout,files.slice(1)),/Missing.*BlastBarrier/);
  assert.throws(()=>assemble(layout,[...files,files[0]]),/Multiple.*BlastBarrier/);
  assert.throws(()=>assemble(layout,[input(assets.CargoBox,1,1,{scale:[2,2,2]})]),/Static model/);
  assert.throws(()=>assemble({...layout,placements:[...placements].reverse()},files),/before/);
  assert.throws(()=>assemble({...layout,placements:[...placements,placements[0]]},files),/Invalid/);
});
