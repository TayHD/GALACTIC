import validator from 'gltf-validator';
import fs from 'node:fs';
import assert from 'node:assert/strict';
for(const path of process.argv.slice(2)) {
  const data=fs.readFileSync(path);
  const json=JSON.parse(data.toString('utf8',20,20+data.readUInt32LE(12)));
  const {issues,info}=await validator.validateBytes(new Uint8Array(data),{uri:path,maxIssues:10});
  console.log(path,info.totalTriangleCount,'triangles,',info.totalVertexCount,'vertices');
  console.log(json.nodes[0].name,json.nodes[0].extras,issues);
  console.log(info.images);
  assert.equal(issues.numErrors,0);
  assert.equal(issues.numWarnings,0);
  const spec=json.nodes[0].extras.configuration;
  assert.ok(spec.helmet||spec.machine,'export must identify a trooper or a machine');
  assert.equal(json.images.length,2);
  for(const mat of json.materials){
    assert.ok(mat.pbrMetallicRoughness.baseColorTexture);
    assert.ok(mat.pbrMetallicRoughness.metallicRoughnessTexture);
  }
}
