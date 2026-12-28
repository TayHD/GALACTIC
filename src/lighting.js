import * as T from 'three';
import {surfaceMaps} from './model/finishMaps.js';
import {reflectance} from './reflectance.js';
import {finishFragment,finishVertex,wearFragment,finishUniforms} from './finish.js';

// The geometry stays still. Render the view from the key light only once,
// then filter by blocker distance for a soft studio penumbra.
const key=new T.Vector3(-.63,.75,.58).normalize();

function shadowFromKey(renderer,scene) {
  const previous=renderer.getRenderTarget();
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
  const light=new T.OrthographicCamera(-r,r,r,-r,.6,large?3*r+2:4.65);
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
  const footprint=Math.max(Math.abs(bounds.min.x),Math.abs(bounds.min.z),
    Math.abs(bounds.max.x),Math.abs(bounds.max.z));
  const floorSize=Math.max(1.08,footprint+.47);
  const floorCamera=new T.OrthographicCamera(-floorSize,floorSize,floorSize,-floorSize,.01,3.01);
  floorCamera.position.set(0,-.2,0);
  floorCamera.up.set(0,0,1);
  floorCamera.lookAt(0,0,0);
  const res=large?1024:768;
  const floor=new T.WebGLRenderTarget(res,res,{depthTexture:new T.DepthTexture(res,res)});
  depthMat.side=T.DoubleSide;
  depthMat.needsUpdate=true;
  renderer.setRenderTarget(floor);
  renderer.render(scene,floorCamera);
  renderer.setRenderTarget(previous);
  scene.overrideMaterial=null;
  for(const o of shadowless)o.visible=true;
  depthMat.dispose();
  const vp=new T.Matrix4().multiplyMatrices(light.projectionMatrix,light.matrixWorldInverse);
  return {shadow,floor,vp,floorSize,center:bounds.getCenter(new T.Vector3())};
}

const vertexShader=`
  ${finishVertex}
  varying vec3 nWorld, pWorld, keyPos;
  uniform mat4 lightVP;
  void main() {
    vLocal=stencil; vMargin=margin; vBox=boxEdge;
    #ifdef USE_COLOR
    vPaint=color;
    #endif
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
  uniform float opacity,body;
  ${finishFragment}
  ${wearFragment}
  float shadow(float facing) {
    float slope=.00038+.00051*(1.-facing);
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
  ${reflectance}
  void main(){
    vec3 n=normalize(nWorld), v=normalize(cameraPosition-pWorld);
    if(dot(n,v)<0.)n=-n;
    float facing=max(dot(n,key),0.);
    float visible=quick?1.-.74*step(.0015,keyPos.z-texture2D(shadowMap,keyPos.xy).r):shadow(facing);
    vec3 base; float rough,relief,metallic;
    finishSurface(pWorld,n,base,rough,relief,metallic);
    if(!quick)n=shadingNormal(pWorld,n,relief,base,rough);
    float grazing=pow5(1.-max(0.,dot(n,v)));
    vec3 diffuse=studioLight(n,v,base,rough,metallic,visible);
    if(lens>1.5) {
      // Preserve the coating reflections over the backlit insert.
      vec3 coat=environmentBRDF(vec3(.037),clamp(dot(n,v),0.,1.),rough);
      diffuse=base*(1.-coat)+softboxes(reflect(-v,n),rough)*coat;
    } else if(visorBounce && vLocal.w>.5 && vLocal.w<1.5 && vLocal.z>24.) {
      // Local bounce from the visor onto the brow and cheek bevels.
      float ax=abs(vLocal.x);
      float hot=falloff(vLocal.y-127.-.000555*ax*ax,7.)*falloff(max(ax-45.,0.),12.);
      float stem=falloff(ax-12.,4.)*falloff(vLocal.y-100.,13.)*max(0.,-n.x*sign(vLocal.x));
      diffuse+=vec3(.002,.083,.147)*(hot+.59*stem);
    }
    vec3 emission=surfaceType==6?base*glow:glow;
    // Projected light has no surface to reflect from or thicken at the rim.
    gl_FragColor=vec4(diffuse*body+emission,opacity+(1.-opacity)*grazing*.48*body);
  }
`;

export function studioMaterials(renderer,scene,config,map=surfaceMaps()) {
  const {shadow,floor,vp,floorSize,center}=shadowFromKey(renderer,scene);
  const quick={value:false};
  const cache=new Map();
  scene.traverse(obj=>{
    if(!obj.isMesh) return;
    const mat=obj.material;
    if(!cache.has(mat)) cache.set(mat,new T.ShaderMaterial({
      vertexColors:mat.vertexColors,
      uniforms:{
        ...finishUniforms(mat,config,map),shadowMap:{value:shadow.depthTexture},
        key:{value:key},lightVP:{value:vp},opacity:{value:mat.opacity},body:{value:mat.userData.light?0:1},quick
      },
      transparent:mat.transparent,depthWrite:!mat.transparent,
      side:T.DoubleSide,vertexShader,fragmentShader
    }));
    obj.material=cache.get(mat);
  });
  function wear(value) {
    cache.forEach(material=>material.uniforms.amount.value=value);
  }
  return {quick,shadow,floor,vp,floorSize,center,map,wear};
}
