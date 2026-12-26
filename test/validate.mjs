import validator from 'gltf-validator';
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {useField} from '../src/machines/deflector.js';
for(const path of process.argv.slice(2)) {
  const data=fs.readFileSync(path);
  const json=JSON.parse(data.toString('utf8',20,20+data.readUInt32LE(12)));
  const {issues,info}=await validator.validateBytes(new Uint8Array(data),{uri:path,maxIssues:10});
  console.log(path,info.totalTriangleCount,'triangles,',info.totalVertexCount,'vertices');
  console.log(json.nodes[0].name,json.nodes[0].extras,issues);
  console.log(json.images.map(image=>image.mimeType));
  assert.equal(issues.numErrors,0);
  assert.equal(issues.numWarnings,0);
  const spec=json.nodes[0].extras.configuration;
  assert.ok(spec.helmet||spec.machine,'export must identify a trooper or a machine');
  assert.equal(json.images.length,3);
  const imageId=slot=>json.textures[slot.index].source;
  const {rig,joints}=json.nodes[0].extras;
  const field=useField(spec)&&!rig;
  assert.equal(json.materials.filter(m=>m.name==='Deflector').length,field?1:0);
  for(const mat of json.materials){
    // The portable field is a translucent shell outside the surface atlas.
    if(mat.name==='Deflector') {
      assert.equal(mat.alphaMode,'BLEND');
      const alpha=mat.pbrMetallicRoughness.baseColorFactor[3];
      assert.ok(alpha>0&&alpha<1);
      continue;
    }
    const pbr=mat.pbrMetallicRoughness;
    const maps=[pbr.baseColorTexture,pbr.metallicRoughnessTexture,mat.normalTexture];
    assert.ok(maps.every(Boolean),mat.name+' missing surface map');
    const ids=maps.map(imageId);
    assert.equal(new Set(ids).size,3,mat.name+' texture channels must be distinct');
    for(const i of ids.slice(1))assert.equal(json.images[i].mimeType,'image/png');
    assert.equal(pbr.roughnessFactor??1,1);
    assert.equal(pbr.metallicFactor??1,1);
  }
  for(const mesh of json.meshes)for(const prim of mesh.primitives) {
    if(json.materials[prim.material].name==='Deflector')continue;
    const a=prim.attributes;
    for(const name of ['NORMAL','TEXCOORD_0','TANGENT']) {
      assert.equal(json.accessors[a[name]]?.count,json.accessors[a.POSITION].count,name);
    }
    assert.equal(json.accessors[a.TANGENT].type,'VEC4');
  }
  if(rig) {
    assert.equal(json.skins.length,1);
    assert.equal(json.meshes.length,1);
    const skin=json.skins[json.nodes[0].skin];
    assert.equal(skin.name,rig);
    assert.equal(skin.joints.length,joints);
    assert.equal(json.nodes[skin.skeleton].name,'root');
    assert.equal(json.accessors[skin.inverseBindMatrices].count,joints);
    for(const {attributes:a} of json.meshes[0].primitives) {
      const count=json.accessors[a.POSITION].count;
      for(const name of ['JOINTS_0','WEIGHTS_0']) {
        assert.equal(json.accessors[a[name]].count,count,name);
      }
    }
  }
}
