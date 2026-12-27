import * as T from 'three';

const radius=1.324;
const height=.825;
// A forward bias keeps both raised muzzles inside the bubble while
// retaining clearance at the rear talon.
const offset=.17;
export function useField(config) {
  return config.machine==='droideka' && config.posture!=='roll' && config.deflector==='on';
}

// The studio field is analytic. Rays behind the floor are clipped, and
// flying inside the field leaves the machinery visible at full contrast.
export const shieldShader=`
  const float shieldRadius=${radius};
  const vec3 shieldCenter=vec3(0.,${height},${offset});
  vec3 deflect(vec3 color,float alpha){
    vec4 clip=projectionInv*vec4(vUv*2.-1.,.5,1.);
    vec3 ray=normalize(mat3(cameraWorld)*clip.xyz);
    vec3 eye=cameraWorld[3].xyz;
    vec3 toCenter=shieldCenter-eye;
    float axial=dot(ray,toCenter);
    float d=length(toCenter-ray*axial);
    float rim=shieldRadius-d;
    float aa=max(.001,fwidth(d));
    float t=axial-sqrt(max(0.,(shieldRadius+d)*rim));
    vec3 hit=eye+t*ray;
    float mask=smoothstep(-aa,aa,rim)*smoothstep(.01,.39,t);
    mask*=smoothstep(-aa,aa,hit.y);
    vec3 n=normalize(hit-shieldCenter);
    float wave=sin(dot(n,vec3(12.,39.,17.))+sin(dot(n,vec3(6.,-20.,3.)))*2.);
    float phase=abs(dot(n,ray));
    float band=exp(-max(0.,rim)*14.);
    float inner=exp(-abs(rim-.035-.009*wave)*84.);
    float edge=exp(-abs(rim)*163.);
    float flare=.044+band*(.48+.11*wave)+inner*.42+edge*.59;
    float grazing=pow(1.-min(phase,1.),3.);
    vec3 light=vec3(.151,.38,.963)*flare+vec3(.13,.22,.32)*edge;
    if(eye.y>0.&&ray.y<-.001){
      vec3 floorHit=eye-ray*(eye.y/ray.y);
      float distance=abs(length(floorHit-shieldCenter)-shieldRadius);
      color+=vec3(.04,.18,.47)*exp(-distance*34.)*(1.-alpha);
    }
    return color+(1.-color*.63)*mask*(light+vec3(.035,.083,.119)*grazing);
  }`;

// The analytic shield is absent from the draw list. Project the same
// clipped surface as the GLB for both the inspector and PNG framing.
function fieldGeometry() {
  return new T.SphereGeometry(radius,112,72,0,2*Math.PI,0,Math.acos(-height/radius));
}
let envelope;
export function fieldEnvelope() {
  if(!envelope) {
    const geometry=fieldGeometry().translate(0,height,offset);
    envelope={children:[{geometry}]};
  }
  return envelope;
}

// Portable GLB fallback. A translucent clipped sphere keeps this useful
// in ordinary PBR viewers that do not run the studio's GLSL shaders.
export function fieldMesh() {
  const geo=fieldGeometry();
  geo.deleteAttribute('uv');
  const mat=new T.MeshStandardMaterial({name:'Deflector',color:0x519dff,
    transparent:true,opacity:.095,emissive:0x244677,metalness:.19,roughness:.31,depthWrite:false,side:T.DoubleSide});
  const mesh=new T.Mesh(geo,mat);
  mesh.name='Deflector shield';
  mesh.position.set(0,height,offset);
  return mesh;
}
