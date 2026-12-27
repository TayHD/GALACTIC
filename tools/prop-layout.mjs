// Assemble current Static model downloads in place. Preserve the baked
// triangles and maps byte for byte. Each repeated prop shares one mesh.
import {readFileSync,writeFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
import validator from 'gltf-validator';

const JSON_ID=0x4e4f534a,BIN_ID=0x004e4942;
function unpack(bytes) {
  const word=i=>bytes.readUInt32LE(i);
  const end=20+word(12);
  if(bytes.toString('ascii',0,4)!=='glTF'||word(4)!==2||word(8)!==bytes.length||
     word(16)!==JSON_ID||word(end+4)!==BIN_ID||end+8+word(end)!==bytes.length)
    throw Error('Expected a binary glTF 2 download');
  return [JSON.parse(bytes.toString('utf8',20,end)),bytes.subarray(end+8)];
}

function pack(scene,binaries,length) {
  scene.buffers=[{byteLength:length}];
  const text=Buffer.from(JSON.stringify(scene));
  const padded=(text.length+3)&~3;
  const header=Buffer.alloc(20+padded+8,32);
  header.write('glTF');
  const word=(index,value)=>header.writeUInt32LE(value,index);
  word(4,2);
  word(8,header.length+length);
  word(12,padded);
  word(16,JSON_ID);
  text.copy(header,20);
  word(20+padded,length);
  word(24+padded,BIN_ID);
  return Buffer.concat([header,...binaries]);
}

// The inspector bakes rigid parts into the same local space. Combining
// their primitives under one node keeps the floor pivot for placement.
function append(scene,data,key,offset) {
  const nodes=data.nodes,root=nodes[0];
  const bad=data.skins||data.animations||data.extensionsUsed||data.images?.length!==3||
    data.buffers?.length!==1||data.buffers[0].uri||data.images.some(im=>im.uri)||
    data.materials.some(m=>!m.normalTexture||m.alphaMode&&m.alphaMode!=='OPAQUE'||
      m.occlusionTexture||m.emissiveTexture||!m.pbrMetallicRoughness?.metallicRoughnessTexture||
      !m.pbrMetallicRoughness.baseColorTexture)||
    data.accessors.some(a=>a.sparse)||nodes.some(n=>n.matrix||n.scale||n.rotation||n.translation)||
    data.scenes[data.scene].nodes.length!==1||data.scenes[data.scene].nodes[0]!==0||
    root.mesh!==undefined||root.children?.length!==nodes.length-1||
    root.children.some(i=>nodes[i]?.mesh===undefined||nodes[i].children)||
    data.meshes.some(m=>m.primitives.some(p=>p.targets||p.indices===undefined||p.material===undefined));
  if(bad)throw Error(key+' needs an opaque Static model from the inspector');
  const view=scene.bufferViews.length,access=scene.accessors.length,image=scene.images.length;
  const texture=scene.textures.length,sampler=scene.samplers.length,surface=scene.materials.length;
  for(const v of data.bufferViews)scene.bufferViews.push({...v,byteOffset:offset+(v.byteOffset||0)});
  for(const a of data.accessors)scene.accessors.push({...a,bufferView:view+a.bufferView});
  for(const im of data.images)scene.images.push({...im,bufferView:view+im.bufferView});
  scene.samplers.push(...data.samplers);
  for(const t of data.textures)scene.textures.push({...t,source:image+t.source,sampler:sampler+t.sampler});
  for(const m of data.materials) {
    const p=m.pbrMetallicRoughness;
    for(const t of [p.metallicRoughnessTexture,p.baseColorTexture,m.normalTexture])
      t.index+=texture;
    scene.materials.push({...m,name:key+' / '+m.name});
  }
  const primitives=[];
  for(const child of root.children) {
    for(const p of data.meshes[nodes[child].mesh].primitives) {
      for(const name of Object.keys(p.attributes))p.attributes[name]+=access;
      primitives.push({...p,indices:p.indices+access,material:p.material+surface});
    }
  }
  return scene.meshes.push({name:key,primitives,extras:root.extras})-1;
}

export function assemble({name,assets,placements},inputs) {
  const roots=[],binaries=[],meshes=new Map(),indices=new Map();
  const scene={asset:{version:'2.0',generator:'GALACTIC'},scene:0,scenes:[{name,nodes:roots}],
    nodes:[],meshes:[],bufferViews:[],accessors:[],images:[],textures:[],samplers:[],materials:[]};
  let length=0;
  for(const bytes of inputs) {
    const [data,bin]=unpack(bytes);
    const spec=data.nodes?.[0]?.extras?.configuration;
    if(!spec||data.skins)continue;
    const matches=Object.keys(assets).filter(key=>
      Object.entries(assets[key]).every(([k,v])=>spec[k]===v));
    if(!matches.length)continue;
    if(matches.length>1)throw Error('Overlapping selections for '+matches.join(', '));
    const [key]=matches;
    if(meshes.has(key))throw Error('Multiple matching downloads for '+key);
    meshes.set(key,append(scene,data,key,length));
    length+=bin.length;
    binaries.push(bin);
  }
  const missing=Object.keys(assets).filter(key=>!meshes.has(key));
  if(missing.length)throw Error('Missing Static model downloads for '+missing.join(', '));
  for(const {name,asset,mm,yaw=0,parent} of placements) {
    if(!name||indices.has(name)||!meshes.has(asset)||!Array.isArray(mm)||mm.length!==3||
       !mm.every(Number.isFinite)||!Number.isFinite(yaw))throw Error('Invalid placement '+name);
    const angle=yaw*Math.PI/360;
    const node={name,mesh:meshes.get(asset),translation:mm.map(x=>x/1000),
      rotation:[0,Math.sin(angle),0,Math.cos(angle)]};
    const index=scene.nodes.length;
    if(parent) {
      const base=scene.nodes[indices.get(parent)];
      if(!base)throw Error('Place '+parent+' before '+name);
      (base.children??=[]).push(index);
    } else roots.push(index);
    indices.set(name,index);
    scene.nodes.push(node);
  }
  return pack(scene,binaries,length);
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href) {
  const [layout,out,...files]=process.argv.slice(2);
  if(!files.length)throw Error('Usage: node tools/prop-layout.mjs layout.json scene.glb model.glb ...');
  if([layout,...files].some(f=>resolve(f)===resolve(out)))throw Error('Choose a separate scene file');
  const recipe=JSON.parse(readFileSync(layout,'utf8'));
  function* inputs() { for(const file of files)yield readFileSync(file); }
  const result=assemble(recipe,inputs());
  const {issues}=await validator.validateBytes(result);
  if(issues.numErrors||issues.numWarnings)throw Error(JSON.stringify(issues.messages));
  writeFileSync(out,result);
  console.log(recipe.name,recipe.placements.length,'placements',out);
}
