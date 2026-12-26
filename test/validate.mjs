import validator from 'gltf-validator';
import fs from 'node:fs';
import assert from 'node:assert/strict';
for(const path of process.argv.slice(2)) {
  const data=fs.readFileSync(path);
  const json=JSON.parse(data.toString('utf8',20,20+data.readUInt32LE(12)));
  const {issues,info}=await validator.validateBytes(new Uint8Array(data),{uri:path,maxIssues:500});
  if(issues.numErrors||issues.numWarnings)console.error(issues.messages.filter(m=>m.severity<=1).slice(0,6));
  assert.equal(issues.numErrors,0);
  assert.equal(issues.numWarnings,0);
  assert.ok(!issues.truncated);
  const {configuration:spec,rig,joints}=json.nodes[0].extras;
  assert.ok(spec.helmet||spec.machine,'export must identify a trooper or a machine');
  assert.equal(json.images.length,3);
  if(rig) {
    assert.equal(json.skins.length,1);
    assert.equal(json.meshes.length,1);
    const [skin]=json.skins;
    assert.equal(json.nodes[0].skin,0);
    assert.equal(skin.joints.length,joints);
    assert.equal(json.nodes[skin.skeleton].name,'root');
    assert.equal(new Set(skin.joints.map(i=>json.nodes[i].name)).size,joints);
    assert.equal(json.accessors[skin.inverseBindMatrices].count,joints);
  }
  for(const mat of json.materials){
    if(mat.name==='Deflector'&&spec.deflector==='on'&&!rig)continue;
    const pbr=mat.pbrMetallicRoughness;
    const ids=[pbr.baseColorTexture.index,pbr.metallicRoughnessTexture.index,mat.normalTexture.index];
    assert.equal(mat.occlusionTexture.index,ids[1]);
    const sources=ids.map(i=>json.images[json.textures[i].source]);
    assert.equal(new Set(sources).size,3);
    assert.equal(sources[1].mimeType,'image/png');
    assert.equal(sources[2].mimeType,'image/png');
    for(const img of sources)assert.ok(json.bufferViews[img.bufferView].byteLength>0);
  }
  for(const mesh of json.meshes)for(const primitive of mesh.primitives) {
    if(json.materials[primitive.material].name==='Deflector')continue;
    const attrs=primitive.attributes;
    for(const name of ['NORMAL','TANGENT','TEXCOORD_0',...(rig?['JOINTS_0','WEIGHTS_0']:[])]) {
      assert.equal(json.accessors[attrs[name]]?.count,json.accessors[attrs.POSITION].count,name);
    }
  }
  console.log(path,info.totalTriangleCount,'triangles,',info.totalVertexCount,'vertices,',
    joints||0,'joints, base color + normal + ORM, no errors or warnings');
}
