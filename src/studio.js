import {useField,shieldShader} from './machines/deflector.js';
import {visorGlow} from './glow.js';
import * as T from 'three';
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js';

import {studioMaterials} from './lighting.js';

const fragment = `
varying vec2 vUv;
uniform sampler2D frame, aura, floorDepth;
uniform bool useAura,fieldActive;
uniform sampler2D depth;
uniform mat4 projectionInv;
uniform mat4 cameraWorld;
uniform vec2 size;
uniform float aoPower,stage;

vec3 viewPosition(vec2 uv) {
  float z=texture2D(depth,uv).r;
  vec4 p=projectionInv*vec4(uv*2.-1.,z*2.-1.,1.);
  return p.xyz/p.w;
}
${shieldShader}
float hash(vec2 co) {
  return fract(52.982*fract(dot(co.xy,vec2(.06711056,.00583715))));
}

// Sample the depth buffer in a spiral around a surface point. Choosing
// the shorter of each pair of derivatives keeps creases sharp.
float cavity(vec3 p) {
  vec2 dx=vec2(1.,0.)/size, dy=vec2(0.,1.)/size;
  vec3 l=p-viewPosition(vUv-dx), r=viewPosition(vUv+dx)-p;
  vec3 d=p-viewPosition(vUv-dy), u=viewPosition(vUv+dy)-p;
  vec3 n=normalize(cross(abs(l.z)<abs(r.z)?l:r,abs(d.z)<abs(u.z)?d:u));
  float angle=hash(gl_FragCoord.xy)*6.28318;
  vec2 dir=vec2(cos(angle),sin(angle));
  float radius=clamp(.075/abs(r.x),8.,96.);
  float sum=0.;
  for(int i=0;i<32;i++) {
    float t=(float(i)+.5)/32.;
    vec2 offset=round((1.3+radius*t*t)*dir);
    vec3 delta=viewPosition(vUv+offset/size)-p;
    float dist=max(.0001,length(delta));
    sum+=max(dot(n,delta)/dist-.105,0.)*(1.-smoothstep(.001,.115,dist));
    dir=mat2(-.73737,.67549,-.67549,-.73737)*dir;
  }
  return exp(-aoPower*sum/32.);
}

float oval(vec2 q,vec2 scale) {
  q/=scale;
  return exp(-dot(q,q));
}

float contact(vec2 p) {
  if(max(abs(p.x),abs(p.y))>1.79) return 1.;
  float angle=hash(gl_FragCoord.xy)*6.28318;
  vec2 dir=vec2(cos(angle),sin(angle)), mid=.5+p/3.7;
  float sum=0.;
  for(int i=0;i<21;i++){
    float u=(float(i)+.5)/21.;
    float r=.0035+.197*u*u;
    float h=max(texture2D(floorDepth,mid+dir*r/3.7).r*3.-.19,0.);
    sum+=(1.-smoothstep(0.,.036+2.8*r,h))*(1.-u*.38);
    dir=mat2(-.73737,.67549,-.67549,-.73737)*dir;
  }
  return exp(-sum*.233);
}

vec3 background() {
  vec2 q=(vUv-.5)*vec2(size.x/size.y,1.);
  float glow=oval(q-vec2(.04,.025),vec2(.525,.66));
  vec3 color=mix(vec3(.047,.055,.066),vec3(.28,.307,.336),glow);
  color+=vec3(.065,.049,.028)*oval(q-vec2(-.09,.22),vec2(.31,.43));

  vec4 viewRay=projectionInv*vec4(vUv*2.-1.,.5,1.);
  vec3 ray=mat3(cameraWorld)*viewRay.xyz;
  vec3 eye=cameraWorld[3].xyz;
  vec2 p=eye.xz-ray.xz*(eye.y/min(-.000001,ray.y));
  float distanceToCenter=length(p);
  if(ray.y<0. && eye.y>0. && distanceToCenter<5.) {
    vec3 ground=vec3(.178,.194,.218)+.069*oval(p,vec2(.88,1.06));
    ground*=mix(.34,1.,oval(p,vec2(1.02,1.25)));
    // Survey rings and azimuth ticks lie on the actual ground plane.
    float aa=max(.0006,fwidth(distanceToCenter));
    float ring=1.-smoothstep(.0001,aa,abs(distanceToCenter-.574));
    float band=1.-smoothstep(.0001,1.35*aa,abs(distanceToCenter-.604));
    float phase=atan(p.x,p.y)*.63662;
    float d=abs(fract(phase*24.+.5)-.5);
    float major=1.-step(.04,abs(fract(phase*4.+.5)-.5));
    float marks=(1.-smoothstep(.01,.046+aa,d))*(1.-smoothstep(.005+major*.011,.008+major*.011+aa,abs(distanceToCenter-.550)));
    float accent=1.-smoothstep(.035,.043,abs(fract(phase+.5)-.5));
    ground+=stage*(vec3(.13,.14,.155)*(ring*.62+band*.29+marks*.94)+
      vec3(.62,.345,.12)*accent*ring)*clamp(.016/aa,.05,1.);
    ground*=1.-.37*oval(p-vec2(.05,-.09),vec2(.48,.33));
    ground*=1.-.28*oval(p-vec2(.32,-.22),vec2(.46,.3));
    ground*=contact(p);
    color=mix(color,ground,(1.-smoothstep(.45,3.5,distanceToCenter)));
  }
  return color;
}

vec3 filmic(vec3 x) {
  return clamp((x*(2.51*x+0.03))/(x*(2.43*x+0.59)+0.14),0.,1.);
}

void main() {
  vec4 rgba=texture2D(frame,vUv);
  vec3 finalColor=background();
  if(rgba.a>.001) {
    vec3 p=viewPosition(vUv);
    float ao=1.;
    if(rgba.a>.94 && aoPower>0.) ao=cavity(p);
    vec3 exposed=rgba.rgb/rgba.a*ao*.75;
    vec3 shaded=sRGBTransferOETF(vec4(filmic(exposed),1.)).rgb;
    finalColor=mix(finalColor,shaded,rgba.a);
  }
  if(useAura) {
    vec3 emission=texture2D(aura,vUv).rgb;
    finalColor+=(1.-finalColor*.56)*emission*.46;
  }
  if(fieldActive) finalColor=deflect(finalColor,rgba.a);
  finalColor+=(hash(gl_FragCoord.xy)-.5)*.014;
  gl_FragColor=vec4(finalColor,1.);
}
`;

import {jointOverlay} from './rig/overlay.js';

export function makeStudio(canvas,model,config) {
  let overlay=jointOverlay(model.userData.joints),bones=false;
  const renderer=new T.WebGLRenderer({canvas,alpha:false,antialias:false,powerPreference:'high-performance'});
  renderer.setClearColor(0,0);
  const scene=new T.Scene();
  scene.add(model);
  let rig=studioMaterials(renderer,scene,config);
  const gl=renderer.getContext();
  const debug=gl.getExtension('WEBGL_debug_renderer_info');
  const software=debug && /SwiftShader|llvmpipe|software/i.test(gl.getParameter(debug.UNMASKED_RENDERER_WEBGL));
  const camera=new T.PerspectiveCamera(21,1,.045,24);
  const target=new T.WebGLRenderTarget(1,1,{
    type:renderer.extensions.has('EXT_color_buffer_float')?T.HalfFloatType:T.UnsignedByteType,
    samples:4,depthTexture:new T.DepthTexture(1,1,T.UnsignedIntType)
  });
  const moving=new T.WebGLRenderTarget(1,1,{depthTexture:new T.DepthTexture(1,1)});
  const glow=visorGlow(renderer);
  let bloom=config.helmet==='katarn'||!!config.machine;
  const uniforms={
    useAura:{value:false},aura:{value:null},
    fieldActive:{value:useField(config)},stage:{value:1},floorDepth:{value:rig.floor.depthTexture},
    frame:{value:target.texture},depth:{value:target.depthTexture},
    projectionInv:{value:camera.projectionMatrixInverse},cameraWorld:{value:camera.matrixWorld},
    size:{value:new T.Vector2(1,1)},aoPower:{value:5.0}
  };
  const quad=new FullScreenQuad(new T.ShaderMaterial({
    uniforms,depthTest:false,depthWrite:false,
    vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position,1.);}',
    fragmentShader:fragment
  }));
  let width=1,height=1;
  function resize(w,h) {
    width=w; height=h;
    camera.aspect=w/h;
    camera.updateProjectionMatrix();
  }
  function render(fast=false,showStage=true) {
    const draft=fast&&software;
    const buffer=draft?moving:target;
    const ratio=draft?Math.min(1,Math.sqrt(245000/(width*height))):1;
    const w=Math.round(width*ratio), h=Math.round(height*ratio);
    if(canvas.width!==w||canvas.height!==h) renderer.setSize(w,h,false);
    buffer.setSize(w,h);
    uniforms.size.value.set(w,h);
    uniforms.frame.value=buffer.texture;
    uniforms.depth.value=buffer.depthTexture;
    uniforms.aoPower.value=draft?0:5.1;
    uniforms.stage.value=showStage?1:0;
    rig.quick.value=draft;
    renderer.setRenderTarget(buffer);
    renderer.render(scene,camera);
    uniforms.useAura.value=bloom&&!draft;
    if(uniforms.useAura.value)uniforms.aura.value=glow.render(buffer,camera);
    renderer.setRenderTarget(null);
    quad.render(renderer);
    if(bones)overlay?.draw(renderer,camera);
  }
  function replace(batch,config) {
    overlay?.dispose();
    overlay=jointOverlay(batch.userData.joints);
    uniforms.fieldActive.value=useField(config);
    bloom=config.helmet==='katarn'||!!config.machine;
    const old=scene.children[0];
    scene.remove(old);
    scene.add(batch);
    const next=studioMaterials(renderer,scene,config,rig.map);
    old.traverse(o=>{
      if(!o.isMesh)return;
      o.geometry.dispose();
      o.material.dispose();
    });
    rig.shadow.dispose();
    rig.floor.dispose();
    uniforms.floorDepth.value=next.floor.depthTexture;
    rig=next;
  }
  return {renderer,camera,scene,resize,render,software,replace,
    showBones:value=>{bones=value;},wear:value=>rig.wear(value), map:rig.map};
}
