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
  assert.equal(json.images.length,2);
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
    assert.ok(mat.pbrMetallicRoughness.baseColorTexture);
    assert.ok(mat.pbrMetallicRoughness.metallicRoughnessTexture);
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
      for(const name of ['NORMAL','TEXCOORD_0','JOINTS_0','WEIGHTS_0']) {
        assert.equal(json.accessors[a[name]].count,count,name);
      }
    }
  }
}
