import * as T from 'three';
import {microSurface} from './model/materials.js';
import {finishFragment,finishVertex,wearFragment,finishUniforms} from './finish.js';

// The geometry stays still. Render the view from the key light only once,
// then filter by blocker distance for a soft studio penumbra.
const key=new T.Vector3(-.63,.75,.58).normalize();

function shadowFromKey(renderer,scene) {
  const shadowless=[];
  scene.traverse(o=>{ if(o.isMesh && o.visible && o.material.transparent) {
    shadowless.push(o); o.visible=false;
  }});
  // Preserve the infantry light, but include the full footprint of a tank.
  const bounds=new T.Box3().setFromObject(scene);
  const extent=bounds.getSize(new T.Vector3());
  const large=extent.x>1.7||extent.z>1.67||bounds.max.y>2.045;
  const r=large?Math.max(1.16,extent.length()*.513):1.03;
  const target=large?bounds.getCenter(new T.Vector3()):new T.Vector3(0,.96,0);
  const light=new T.OrthographicCamera(-r,r,r,-r,.6,large?2*r+2:3.4);
  light.position.copy(key).multiplyScalar(large?r+1:2).add(target);
  light.lookAt(target);
  const n=large?2048:1536;
  const shadow=new T.WebGLRenderTarget(n,n,{depthTexture:new T.DepthTexture(n,n)});
  const depthMat=new T.MeshBasicMaterial({side:T.DoubleSide,colorWrite:false});
  scene.overrideMaterial=depthMat;
  renderer.setRenderTarget(shadow);
  renderer.render(scene,light);
  renderer.setRenderTarget(null);
  // Orthographic depth from just under the plinth gives a height field for
  // contact occlusion. Its X/Y axes correspond to world +X and +Z.
  const floorCamera=new T.OrthographicCamera(-1.85,1.85,1.85,-1.85,.01,3.01);
  floorCamera.position.set(0,-.2,0);
  floorCamera.up.set(0,0,1);
  floorCamera.lookAt(0,0,0);
  const floor=new T.WebGLRenderTarget(768,768,{depthTexture:new T.DepthTexture(768,768)});
  depthMat.side=T.DoubleSide;
  depthMat.needsUpdate=true;
  renderer.setRenderTarget(floor);
  renderer.render(scene,floorCamera);
  scene.overrideMaterial=null;
  for(const o of shadowless)o.visible=true;
  depthMat.dispose();
  const vp=new T.Matrix4().multiplyMatrices(light.projectionMatrix,light.matrixWorldInverse);
  return {shadow,floor,vp};
}

const vertexShader=`
  ${finishVertex}
  varying vec3 nWorld, pWorld, keyPos;
  uniform mat4 lightVP;
  void main() {
    vLocal=stencil; vMargin=margin;
    vec4 world=modelMatrix*vec4(position,1.);
    nWorld=mat3(modelMatrix)*normal;
    pWorld=world.xyz;
    keyPos=(lightVP*world).xyz*.5+.5;
    gl_Position=projectionMatrix*viewMatrix*world;
  }
`;

const fragmentShader=`
  varying vec3 nWorld,pWorld,keyPos;
  uniform sampler2D shadowMap;
  uniform vec3 key;
  uniform float opacity;
  ${finishFragment}
  ${wearFragment}
  float shadow(float facing) {
    float slope=.00056+.0006*(1.-facing);
    float blocker=keyPos.z-slope-texture2D(shadowMap,keyPos.xy).r;
    float width=.009+clamp(blocker*.14,.0,.011);
    float sum=0.;
    float phi=6.28318*fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
    vec2 d=vec2(cos(phi),sin(phi));
    for(int i=0;i<12;i++) {
      float t=(float(i)+.5)/12.;
      float z=texture2D(shadowMap,keyPos.xy+d*(width*t)).r;
      sum+=smoothstep(-.00005,.00045,keyPos.z-slope-t*width*.48-z);
      d=mat2(-.73737,.67549,-.67549,-.73737)*d;
    }
    return 1.-sum/12.;
  }
  // Rectangular strip lights, reflected at the metal edges and in the lens.
  float strip(vec3 r,vec3 axis,vec2 size,float blur) {
    vec3 tangent=normalize(vec3(axis.z,0.,-axis.x));
    vec2 point=abs(vec2(dot(tangent,r),dot(cross(axis,tangent),r)));
    float side=dot(axis,r);
    vec2 edge=point-size*side;
    return (1.-smoothstep(-blur,blur,max(edge.x,edge.y)))*max(0.,side);
  }
  float sq(float t){return t*t;}
  void main(){
    vec3 n=normalize(nWorld);
    vec3 v=normalize(cameraPosition-pWorld);
    if(dot(n,v)<0.) n=-n;
    float facing=max(dot(n,key),0.);
    float visible=quick?1.-.74*step(.0015,keyPos.z-texture2D(shadowMap,keyPos.xy).r):shadow(facing);
    float lit=facing*visible;
    vec3 base; float rough,relief;
    finishSurface(pWorld,n,base,rough,relief);
    n=reliefNormal(pWorld,n,relief);
    float rim=max(0.,dot(n,normalize(vec3(1.,.43,-.84))));
    float left=max(0.,dot(n,normalize(vec3(-.7,.6,-1.))));
    float fill=max(0.,dot(n,normalize(vec3(.6,.14,1.))));
    vec3 soft=vec3(.174,.183,.205)+.088*n.y+.07*fill;
    vec3 illumination=soft+vec3(.88,.86,.812)*lit+
       vec3(.48,.60,.76)*rim+vec3(.47,.49,.54)*left;
    // As the camera goes underneath a vehicle, a low softbox reveals
    // the downward-facing armor and recessed fittings. This light is
    // studio-only and never enters the baked base color.
    float below=smoothstep(.19,.82,-v.y);
    vec3 low=normalize(vec3(-.46,-.84,.31));
    illumination+=below*vec3(.37,.39,.43)*max(dot(n,low),0.);
    // Subtle bounce falloff close to the floor.
    illumination*=.74+.26*smoothstep(.0,.42,pWorld.y);
    float nv=clamp(dot(n,v),0.,1.);
    float grazing=pow(1.-nv,4.);
    vec3 r=reflect(-v,n);
    float keyHighlight=pow(max(dot(r,key),0.),mix(132.,6.,sqrt(rough)));
    float tight=pow(max(dot(r,key),0.),148.);
    float blur=sq(rough)*1.35+.022;
    float card=strip(r,normalize(vec3(-.79,.42,.55)),vec2(.19,.5),blur)+
               strip(r,normalize(vec3(.81,.26,.47)),vec2(.115,.58),blur)*.8+
               strip(r,normalize(vec3(-.2,.98,-.09)),vec2(.53,.24),blur)*.68+
               strip(r,normalize(vec3(.7,.24,-.65)),vec2(.08,.5),blur)*1.38+
               below*strip(r,low,vec2(.19,.51),blur)*.48;
    float sheen=(card*.87+keyHighlight*visible*.8+tight*visible*.73)*sq(1.-rough);
    vec3 specular=vec3(.98,1.,1.05)*(sheen*(.39+1.21*metal)+grazing*(.04+.11*metal));
    // Darker optical coating than the metal parts, with narrow highlights.
    specular*=1.-min(lens,1.)*.82;
    vec3 diffuse=base*illumination*(1.-.54*metal);
    if(lens>1.5) {
      diffuse=base*.96;
      specular*=vec3(.36,.47,.6);
    } else if(visorBounce && vLocal.w>.5 && vLocal.w<1.5 && vLocal.z>24.) {
      // Local bounce from the visor onto the brow and cheek bevels.
      float ax=abs(vLocal.x);
      float hot=falloff(vLocal.y-120.-.00144*ax*ax,10.)*falloff(max(ax-45.,0.),10.);
      diffuse+=vec3(.002,.117,.171)*hot;
    }
    vec3 emission=surfaceType==6?base*glow:glow;
    gl_FragColor=vec4(diffuse+specular+emission,opacity+(1.-opacity)*grazing*.48);
  }
`;

export function studioMaterials(renderer,scene,config,map=microSurface()) {
  const {shadow,floor,vp}=shadowFromKey(renderer,scene);
  const quick={value:false};
  const cache=new Map();
  scene.traverse(obj=>{
    if(!obj.isMesh) return;
    const mat=obj.material;
    if(!cache.has(mat)) cache.set(mat,new T.ShaderMaterial({
      uniforms:{
        ...finishUniforms(mat,config,map),shadowMap:{value:shadow.depthTexture},
        key:{value:key},lightVP:{value:vp},opacity:{value:mat.opacity},quick
      },
      transparent:mat.transparent,depthWrite:!mat.transparent,
      side:T.DoubleSide,vertexShader,fragmentShader
    }));
    obj.material=cache.get(mat);
  });
  function wear(value) {
    cache.forEach(material=>material.uniforms.amount.value=value);
  }
  return {quick,shadow,floor,map,wear};
}
