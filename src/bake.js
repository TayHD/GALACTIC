import {useField,fieldMesh} from './machines/deflector.js';
import * as T from 'three';
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js';
import {batchModel} from './model/batch.js';
import {makeAtlas} from './model/atlas.js';
import {scaleForExport} from './model/exportScale.js';
import {finishFragment,finishVertex,wearFragment,finishUniforms} from './finish.js';
import {writeSkinnedGLB} from './rig/export.js';

const vertexShader=`
  ${finishVertex}
  #ifndef USE_TANGENT
    attribute vec4 tangent;
  #endif
  varying vec3 p,n;
  varying vec4 atlasTangent;
  void main() {
    vLocal=stencil; vMargin=margin;
    p=position; n=normal; atlasTangent=tangent;
    gl_Position=vec4(uv*2.-1.,0.,1.);
  }
`;
const fragmentShader=`
  ${finishFragment}
  ${wearFragment}
  varying vec3 p,n;
  varying vec4 atlasTangent;
  layout(location=1) out vec4 physical;
  layout(location=2) out vec4 surfaceNormal;
  void main() {
    vec3 color; float rough,relief;
    vec3 N=normalize(n);
    finishSurface(p,N,color,rough,relief);
    vec3 detail=reliefNormal(p,N,relief);
    vec3 T=normalize(atlasTangent.xyz-N*dot(N,atlasTangent.xyz));
    vec3 B=cross(N,T)*atlasTangent.w;
    vec3 local=vec3(dot(T,detail),dot(B,detail),dot(N,detail));
    surfaceNormal=vec4(.5+.5*local,1.);
    gl_FragColor=vec4(sRGBTransferOETF(vec4(max(color,vec3(0.)),1.)).rgb,1.);
    physical=vec4(1.,rough,metal,1.);
  }
`;

// Grow each UV island into the gutter. The temporary alpha value tracks
// distance from a covered pixel, so a single scan cannot flood a row.
function extend(bytes,side,passes,normal) {
  const words=new Uint32Array(bytes.buffer);
  const n=words.length;
  for(let pass=0;pass<passes;pass++) {
    const alpha=255-pass;
    for(let i=side+1;i<n-side-1;i++) {
      if(bytes[i*4+3]) continue;
      const k=i*4+3;
      const row=side*4;
      const j=bytes[k-4]===alpha?i-1:bytes[k+4]===alpha?i+1:
        bytes[k-row]===alpha?i-side:bytes[k+row]===alpha?i+side:
        bytes[k-row-4]===alpha?i-side-1:bytes[k-row+4]===alpha?i-side+1:
        bytes[k+row-4]===alpha?i+side-1:bytes[k+row+4]===alpha?i+side+1:0;
      if(j) {
        words[i]=words[j];
        bytes[k]=alpha-1;
      }
    }
  }
  // Keep distant, uncovered texels flat when a sampler uses coarse mips.
  for(let k=3;k<bytes.length;k+=4) {
    if(normal&&!bytes[k]) {
      bytes[k-3]=bytes[k-2]=128;
      bytes[k-1]=255;
    }
    bytes[k]=255;
  }
}

function atlasTexture(renderer,target,channel,pad) {
  const size=target.width;
  const bytes=new Uint8Array(size*size*4);
  renderer.readRenderTargetPixels(target,0,0,size,size,bytes,undefined,channel);
  extend(bytes,size,pad,channel===2);
  const image=document.createElement('canvas');
  image.width=image.height=size;
  image.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(bytes.buffer),size,size),0,0);
  // The first readback row was rendered at UV.y=0. glTF also addresses
  // the first image row as UV.y=0, so no canvas inversion is necessary.
  const texture=new T.CanvasTexture(image);
  texture.name=['Pigment and weathering','Roughness and metalness','Tangent-space normals'][channel];
  if(!channel) texture.colorSpace=T.SRGBColorSpace;
  texture.flipY=false;
  texture.userData.mimeType=channel?'image/png':'image/jpeg';
  return texture;
}

function bake(batch,studio,config,size,pad) {
  const {renderer,map}=studio;
  const target=new T.WebGLRenderTarget(size,size,{count:3,depthBuffer:false,stencilBuffer:false});
  const bakeScene=new T.Scene();
  const camera=new T.OrthographicCamera();
  const cache=new Map();
  for(const mesh of batch.children) {
    const mat=mesh.material;
    if(!cache.has(mat)) cache.set(mat,new T.ShaderMaterial({
      uniforms:{...finishUniforms(mat,config,map),quick:{value:false}},
      side:T.DoubleSide,vertexShader,fragmentShader,depthWrite:false,depthTest:false
    }));
    const copy=new T.Mesh(mesh.geometry,cache.get(mat));
    copy.frustumCulled=false;
    bakeScene.add(copy);
  }
  const previous=renderer.getRenderTarget();
  try {
    renderer.setRenderTarget(target);
    renderer.render(bakeScene,camera);
    const paint=atlasTexture(renderer,target,0,pad);
    const rough=atlasTexture(renderer,target,1,pad);
    const normal=atlasTexture(renderer,target,2,pad);
    return {paint,rough,normal};
  } finally {
    renderer.setRenderTarget(previous);
    target.dispose();
    cache.forEach(m=>m.dispose());
    bakeScene.clear();
  }
}

// Keep editable source geometry and the display draw list untouched.
// Both exports use the same baked textures, Y-up coordinates and metres.
export async function exportGLB(trooper,studio,description) {
  const {rig}=trooper;
  const batch=batchModel(trooper.model,true,rig);
  const config=structuredClone(trooper.config);
  batch.name=description.name+(description.custom?' · custom':'');
  batch.userData={preset:description.id,configuration:config};
  if(description.format==='weapon')batch.userData.attachment='Hand grip · +X forward';
  if(rig&&!config.machine) {
    batch.userData.detachedWeapon=config.weapon;
    batch.userData.configuration.weapon='unarmed';
  }
  const size=Math.min(studio.renderer.capabilities.maxTextureSize,
    matchMedia('(pointer:coarse)').matches?2048:4096);
  const {pad}=makeAtlas(batch,size);
  const {paint,rough,normal}=bake(batch,studio,config,size,pad);
  const outMaterials=new Map();
  for(const mesh of batch.children) {
    const source=mesh.material;
    if(!outMaterials.has(source)) {
      const mat=source.clone();
      mat.color.set(0xffffff);
      mat.map=paint;
      if(source.userData.projector)mat.emissiveMap=paint;
      if(source.userData.katarn) {
        mat.emissive.setHex(0xffffff);
        mat.emissiveMap=paint;
        mat.emissiveIntensity=1.3;
      }
      mat.metalnessMap=mat.roughnessMap=rough;
      mat.roughness=mat.metalness=1;
      mat.normalMap=normal;
      outMaterials.set(source,mat);
    }
    mesh.material=outMaterials.get(source);
    // Release GPU buffers before dropping the two bake-only attributes.
    mesh.geometry.dispose();
    mesh.geometry.deleteAttribute('stencil');
    mesh.geometry.deleteAttribute('margin');
  }
  const field=!rig&&useField(config)?fieldMesh():null;
  if(field) batch.add(field);
  try {
    const physicalRig=scaleForExport(batch,rig,trooper.exportScale);
    if(physicalRig)return await writeSkinnedGLB(batch,physicalRig);
    return await new GLTFExporter().parseAsync(batch,{binary:true,onlyVisible:true});
  } finally {
    field?.geometry.dispose(); field?.material.dispose();
    paint.dispose(); rough.dispose(); normal.dispose();
    outMaterials.forEach(m=>m.dispose());
  }
}
