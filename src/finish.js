// Shared by WebGL and the GLB baker. White armor is unmarked. Color
// belongs to materials on physical accessories, controls and optics.
import {UNIT} from './model/materials.js';

export function finishUniforms(mat,config,map) {
  return {
    albedo:{value:mat.color},metal:{value:mat.metalness},roughness:{value:mat.roughness},
    glow:{value:mat.emissive.clone().multiplyScalar(mat.emissiveIntensity)},
    wearLevel:{value:mat.userData.wear},lens:{value:mat.userData.katarn?2:/visor|optics/i.test(mat.name)?1:0},
    surfaceType:{value:mat.userData.armor?1:mat.userData.enamel?2:mat.userData.cloth?3:mat.userData.chitin?4:mat.userData.film?5:mat.userData.projector?6:0},
    wearMap:{value:map},amount:{value:config.wear},visorBounce:{value:config.helmet==='katarn'}
  };
}

export const finishVertex=`
  attribute vec4 stencil;
  attribute vec2 margin;
  varying vec4 vLocal;
  varying vec2 vMargin;
`;

export const finishFragment=`
  varying vec4 vLocal;
  varying vec2 vMargin;
  uniform vec3 albedo,glow;
  uniform sampler2D wearMap;
  uniform int surfaceType;
  uniform float wearLevel,amount,roughness,metal,lens;
  uniform bool quick,visorBounce;

  vec4 field(vec3 p,vec3 w) {
    return texture2D(wearMap,p.yz).rgba*w.x+texture2D(wearMap,p.xz).rgba*w.y+
           texture2D(wearMap,p.xy).rgba*w.z;
  }
  float square(float x){return x*x;}
  float falloff(float d,float r){return exp(-square(d/r));}
`;

export const wearFragment=`
  // Physical height and screen derivatives are shared by the studio
  // and atlas bake. Both results are in the model's meter-scale frame.
  vec3 reliefNormal(vec3 p,vec3 n,float relief) {
    vec3 dx=dFdx(p),dy=dFdy(p);
    vec3 tx=cross(dy,n),ty=cross(n,dx);
    float area=dot(dx,tx);
    vec3 grad=sign(area)*(dFdx(relief)*tx+dFdy(relief)*ty);
    return normalize(n-grad*(.00038/max(.00000001,abs(area))));
  }

  // chip mask, paint, scuffing and dust sediment are separate layers.
  void finishSurface(vec3 point, vec3 normalW, out vec3 base, out float rough, out float relief) {
    base=albedo; rough=roughness; relief=0.;
    // Projected light falls off away from the emitter and frame.
    // Both distances travel with the panels in a posed mesh.
    if(surfaceType==6) {
      float border=falloff(vMargin.x,29.);
      float focus=falloff(1.-vMargin.y,.32);
      float halo=falloff(vMargin.x,85.);
      base=mix(vec3(.55,.182,.018),vec3(1.,.627,.165),.62*halo+.38*focus);
      base+=vec3(.13,.274,.188)*(.68*border+.32*focus);
      return;
    }
    vec3 p=point/${UNIT.toFixed(9)};
    vec3 w=normalW*normalW;
    w*=w; w/=max(.01,w.x+w.y+w.z);
    vec4 broad=field(p/258.,w);
    if(lens>1.5) {
      // Frosted optical insert illuminated from a concealed emitter bar.
      float x=abs(vLocal.x);
      float d=max(0.,122.7+.00098*x*x-vLocal.y);
      float center=.44+.56*falloff(x,32.);
      float lamp=.75+.19*square(cos(x*.294))+.053*sin(x*3.);
      float fog=.42+field(p/49.,w).g*field(p/28.,w).r*1.28;
      float edge=falloff(max(0.,d-11.)+.08*x,15.);
      base+=fog*center*(vec3(.003,.72,.98)*exp(-d*.103)*2.12+
        vec3(.001,.09,.13)*falloff(d-19.,17.));
      base+=vec3(.03,2.5,3.1)*falloff(d-2.1,3.9)*lamp;
      base+=vec3(1.44,5.1,5.8)*falloff(d-1.7,1.18)*lamp*center;
      base+=vec3(.02,.084,.125)*edge*max(.08,1.-.012*x);
    }
    // Organic surfaces carry their own pigment and fine relief even
    // when all soil is dialed away. No exposed primer on carapaces.
    if(surfaceType==4||surfaceType==5) {
      vec4 cells=field(p/(surfaceType==5?112.:56.),w);
      vec4 granules=field((p+13.1)/17.8,w);
      float grain=cells.g-.5;
      float pores=granules.g-.5;
      float scale=clamp(grain+pores*.64,-.5,.5);
      float stain=smoothstep(.3,.62,broad.g);
      float dust=(1.-smoothstep(15.,224.,p.y))*(1.-stain)*amount;
      vec3 tint=surfaceType==4?vec3(.88,.65,.28):vec3(1.,.9,.58);
      base*=max(.38,1.+scale*1.53+(broad.g-.5)*.63);
      base+=tint*(.047+max(0.,grain)*.32)*smoothstep(.07,.39,scale);
      base=mix(base,vec3(.135,.102,.06),dust*.67);
      relief=pores*.46+grain*.28+granules.a*.26;
      rough=clamp(rough+pores*.23+scale*.16+dust*.29,.21,.91);
      return;
    }
    if(quick||wearLevel<.001||amount<.002) return;

    vec4 specks=field((p+vec3(7.8,-31.,5.))/73.,w);
    vec4 micro=field(p/35.6,w);
    float dist=min(vMargin.x,vMargin.y);
    float edge=exp(-dist/2.55);
    float lip=exp(-dist/.91);
    float grit=micro.r-.5;
    float cloudy=broad.g*.53+specks.g*.32+micro.g*.15;
    float spots=smoothstep(.63,.89,specks.a+.37*grit);
    float hit=falloff(p.y-327.,49.)*smoothstep(36.,110.,p.z)+.41*falloff(p.y-851.,41.);
    float ground=1.-smoothstep(28.,305.,p.y);
    float heel=ground*ground;
    float use=wearLevel*amount*(.9+.49*hit+.44*ground);
    float stain=smoothstep(.48,.81,1.-cloudy+.15*grit);
    float soil=clamp(.22+stain*.67+edge*.45+.38*ground,.0,1.);
    float scar=max(broad.b,specks.b*.72);
    float sanding=clamp(specks.r*.55+micro.g*.6+grit*.21,0.,1.);
    float fractures=broad.a*(.3+.9*specks.g)+specks.a*.41+edge*(.3+.67*grit);
    float flakes=smoothstep(.56,.79,fractures+.34*amount);
    float graze=smoothstep(.15,.72,scar);
    float damage=clamp(use*(graze*1.6+flakes*.86+spots*.88+lip*sanding*.48),0.,1.);
    float chipped=clamp((surfaceType==2?1.:0.)*damage*1.27,0.,1.);
    bool cloth=surfaceType==3;
    float lightness=dot(base,vec3(.3,.6,.1));
    vec3 undercoat=mix(vec3(.16,.157,.15),vec3(.039,.037,.033),smoothstep(.35,.84,lightness));
    if(metal>.45)undercoat=vec3(.29,.30,.31);
    float patina=use*(.075+stain*.33+spots*.23+edge*(.15+.24*soil));
    base*=1.-clamp(patina,.0,.87);
    base*=1.+use*(grit*.22+(micro.g-.5)*.15+(broad.g-.5)*.23);
    if(!cloth) {
      base=mix(base,undercoat,damage*.88);
      base=mix(base,vec3(.69,.65,.57),chipped*.92);
      base+=max(0.,grit)*lip*use*.13;
    } else {
      vec2 stitch=(p.xy+p.z*.6)*3.7;
      base*=.94+.06*sin(stitch.x)*sin(stitch.y);
    }
    // Earth collects in the boot welt, under armor lips and in depressions.
    float mud=clamp((ground*.31+heel*.27+edge*.15+hit*.06+stain*.23)*
      (stain+.23+specks.a)*amount*wearLevel,0.,.87);
    base=mix(base,vec3(.126,.093,.064),mud);
    rough=clamp(rough+(soil-.4)*.24*use+grit*.14*use+mud*.31+damage*.13,.13,.98);
    relief=use*(grit*.16+specks.g*.12+mud*.32-damage*.47);
  }
`;
