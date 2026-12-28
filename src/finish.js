// Shared by WebGL and the GLB baker. White armor is unmarked. Color
// belongs to materials on physical accessories, controls and optics.
import {UNIT} from './model/materials.js';
import {response} from './model/matter.js';

// Detail stock per type of material: tile in metres and strength.
const STOCK={armor:['sprayed',.088,.10],paint:['sprayed',.088,.142],alloy:['brushed',.096,.13],steel:['brushed',.096,.155],
  bronze:['brushed',.096,.155],cast:['sprayed',.06,.34],rubber:['rubber',.055,.32],leather:['rubber',.047,.26],
  cloth:['weave',.047,.55],recess:['sprayed',.088,.12],auto:['sprayed',.088,.142]};

export function finishUniforms(mat,config,map) {
  const lens=mat.userData.katarn?2:/visor|optics|glass|lens|transparen/i.test(mat.name)?1:0;
  const {type,color,roughness,metalness}=response(mat);
  const [kind,tile,strength]=STOCK[type]??STOCK.auto;
  return {
    albedo:{value:color},metal:{value:metalness},roughness:{value:roughness},
    glow:{value:mat.emissive.clone().multiplyScalar(mat.emissiveIntensity)},
    wearLevel:{value:mat.userData.wear??0},lens:{value:lens},
    surfaceType:{value:mat.userData.armor?1:mat.userData.enamel?2:type==='cloth'?3:mat.userData.chitin?4:mat.userData.film?5:mat.userData.projector?6:0},
    stock:{value:map.detail(kind)},spacing:{value:tile},
    grainStrength:{value:lens?.019:strength},wearMap:{value:map.wear},
    amount:{value:config.wear},visorBounce:{value:config.helmet==='katarn'}
  };
}

export const finishVertex=`
  attribute vec4 stencil;
  attribute vec2 margin;
  attribute vec4 boxEdge;
  varying vec4 vBox;
  varying vec4 vLocal;
  varying vec2 vMargin;
  // Paint per vertex, a linear factor. Set the material's vertexColors for it.
  #ifdef USE_COLOR
  varying vec3 vPaint;
  #endif
`;

export const finishFragment=`
  #ifdef USE_COLOR
  varying vec3 vPaint;
  #endif
  varying vec4 vLocal;
  varying vec2 vMargin;
  uniform vec3 albedo,glow;
  varying vec4 vBox;
  uniform sampler2D wearMap,stock;
  uniform float spacing,grainStrength;
  uniform int surfaceType;
  uniform float wearLevel,amount,roughness,metal,lens;
  uniform bool quick,visorBounce;

  vec4 field(vec3 p,vec3 w) {
    return texture2D(wearMap,p.yz).rgba*w.x+texture2D(wearMap,p.xz).rgba*w.y+
           texture2D(wearMap,p.xy).rgba*w.z;
  }
  float square(float x){return x*x;}
  float falloff(float d,float r){return exp(-square(d/r));}

  // Distance to an exposed return on a plate, turned part or box. A face
  // point touches one plane, a sharp edge touches at least two planes.
  float edgeDistance() {
    if(vBox.w<=0.)return min(vMargin.x,vMargin.y);
    vec3 q=max(vec3(0.),vec3(vMargin,vBox.w)-abs(vBox.xyz));
    return min(max(q.x,q.y),min(max(q.x,q.z),max(q.y,q.z)));
  }

  // Blend height gradients in the shared surface plane. Using the XY
  // slopes avoids a flipped bump when a part is mirrored to the other side.
  vec3 stockNormal(vec3 p,vec3 n,inout vec3 base,inout float rough) {
    vec3 q=p/spacing;
    vec3 w=n*n; w*=w*w; w/=max(.01,w.x+w.y+w.z);
    vec4 a=texture2D(stock,q.yz),b=texture2D(stock,q.xz),c=texture2D(stock,q.xy);
    vec2 grain=a.ba*w.x+b.ba*w.y+c.ba*w.z-.5;
    rough=clamp(rough+grain.x*min(.34,grainStrength*1.15),.065,.99);
    base*=1.+grain.y*grainStrength*(surfaceType==3?.72:.33);
    vec3 s=vec3(0.,a.xy-.502)*w.x+vec3(b.x-.502,0.,b.y-.502)*w.y+
           vec3(c.xy-.502,0.)*w.z;
    return (s-n*dot(s,n))*2.*grainStrength;
  }

  vec3 shadingNormal(vec3 p,vec3 n,float relief,inout vec3 base,inout float rough) {
    vec3 dx=dFdx(p),dy=dFdy(p),tx=cross(dy,n),ty=cross(n,dx);
    float det=dot(dx,tx);
    vec3 grad=sign(det)*(dFdx(relief)*tx+dFdy(relief)*ty);
    vec3 perturb=grad*(.00032/max(.000000001,abs(det)));
    perturb/=max(1.,length(perturb)*2.6);
    return normalize(n-perturb+stockNormal(p,n,base,rough));
  }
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
  void finishSurface(vec3 point, vec3 normalW, out vec3 base, out float rough, out float relief, out float metallic) {
    base=albedo; rough=roughness; relief=0.; metallic=metal;
    #ifdef USE_COLOR
    base=min(base*vPaint,vec3(1.));
    #endif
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
      // Light enters behind the top rim. A narrow frosted strip fades
      // through blue glass to the smoked lower end of the T.
      float x=abs(vLocal.x);
      float d=max(0.,128.4+.000555*x*x-vLocal.y);
      float center=falloff(x,11.);
      float outer=1.-.64*smoothstep(49.,57.4,x);
      vec4 frost=field(vLocal.xyz/vec3(41.,82.,35.),w);
      float density=.68+.45*frost.g+.23*frost.r;
      float fall=exp(-d*(.136-.048*center));
      float bar=falloff(d-1.4,2.65)*(.89+.1*square(cos(x*.24)));
      base+=outer*density*(vec3(.002,1.02,1.82)*fall+
          vec3(.002,.113,.244)*falloff(d-11.,13.)+
          vec3(.042,1.46,1.87)*bar);
      base+=vec3(.001,.056,.134)*center*falloff(d-26.,18.);
      rough+=.045*frost.g;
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
    if(wearLevel<.001||amount<.002) return;

    vec4 specks=field((p+vec3(7.8,-31.,5.))/73.,w);
    vec4 micro=field(p/35.6,w);
    float dist=max(0.,edgeDistance());
    float edge=exp(-dist/3.05);
    float lip=exp(-dist/1.12);
    float grit=micro.r-.5;
    float cloudy=broad.g*.53+specks.g*.32+micro.g*.15;
    float spots=smoothstep(.63,.89,specks.a+.37*grit);
    float hit=falloff(p.y-327.,49.)*smoothstep(36.,110.,p.z)+.41*falloff(p.y-851.,41.);
    float ground=1.-smoothstep(28.,305.,p.y);
    float heel=ground*ground;
    float use=wearLevel*amount*(.94+.68*hit+.52*ground);
    float stain=smoothstep(.48,.81,1.-cloudy+.15*grit);
    float soil=clamp(.22+stain*.67+edge*.45+.38*ground,.0,1.);
    float scar=max(broad.b,specks.b*.72);
    float sanding=clamp(specks.r*.55+micro.g*.6+grit*.21,0.,1.);
    float fractures=broad.a*(.4+.95*specks.g)+specks.a*.42+edge*(.38+.67*grit);
    float flakes=smoothstep(.51,.7,fractures+.32*amount);
    float graze=smoothstep(.104,.55,scar);
    float broken=smoothstep(.43,.68,cloudy*.66+.51*specks.g+.09*grit-.36*micro.g);
    float exposed=(.5*edge+.91*lip)*(.28+1.45*broken);
    float damage=clamp(use*(graze*1.8+flakes*1.3+spots*.98+exposed*sanding*1.5),0.,1.);
    float chipped=smoothstep(.39,.87,damage+edge*amount*.25);
    bool cloth=surfaceType==3;
    float lightness=dot(base,vec3(.3,.6,.1));
    vec3 undercoat=mix(vec3(.126,.122,.117),vec3(.031,.029,.026),smoothstep(.31,.76,lightness));
    bool alloy=metal>.28||surfaceType==2;
    if(alloy)undercoat=mix(vec3(.069,.06,.047),vec3(.21,.224,.234),smoothstep(.36,.83,metal));
    float patina=use*(.05+stain*.44+spots*.32+edge*(.18+.24*soil));
    base*=1.-clamp(patina,.0,.87);
    base*=1.+use*(grit*.22+(micro.g-.5)*.15+(broad.g-.5)*.23);
    if(!cloth) {
      base=mix(base,undercoat,damage*.94);
      if(alloy) {
        base=mix(base,vec3(.51,.49,.44),chipped*(.61+.39*cloudy));
        metallic=mix(metallic,.9,chipped);
      }
      base+=max(0.,grit)*lip*use*.14;
    }
    // Earth collects in the boot welt, under armor lips and in depressions.
    float mud=clamp((ground*.31+heel*.27+edge*.15+hit*.06+stain*.23)*
      (stain+.23+specks.a)*amount*wearLevel,0.,.87);
    base=mix(base,vec3(.118,.088,.061),mud);
    metallic*=1.-mud;
    rough=clamp(rough+(soil-.4)*.31*use+grit*.21*use+
      (specks.g-.5)*.19+(broad.g-.5)*.18+mud*.35+damage*.16-(alloy?.21:.035)*chipped,.12,.98);
    relief=use*(grit*.19+specks.g*.12+mud*.34)-damage*.59-flakes*use*.2;
  }
`;
