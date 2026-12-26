// Shared by the WebGL material and the GLB texture baker. The pattern mask
// lives in armor-part space, the weathering field in world space. Both
// remain attached to the sculpture when the viewer orbits or zooms.
import * as T from 'three';
import {UNIT} from './model/materials.js';
import {patternID} from './armory/catalog.js';

export function finishUniforms(mat,config,map) {
  return {
    albedo:{value:mat.color},metal:{value:mat.metalness},roughness:{value:mat.roughness},
    glow:{value:mat.emissive.clone().multiplyScalar(mat.emissiveIntensity)},
    wearLevel:{value:mat.userData.wear},lens:{value:mat.userData.katarn?2:/visor|optics/i.test(mat.name)?1:0},
    surfaceType:{value:mat.userData.armor?1:mat.userData.enamel?2:mat.userData.cloth?3:mat.userData.chitin?4:mat.userData.film?5:0},
    wearMap:{value:map},amount:{value:config.wear},accent:{value:new T.Color(config.color)},
    pattern:{value:patternID(config.pattern)},
    helmetKind:{value:({p1:1,arc1:1,welded:2,p2:2,hybrid:2,katarn:3})[config.helmet]||0}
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
  uniform vec3 albedo,accent,glow;
  uniform sampler2D wearMap;
  uniform int pattern, surfaceType, helmetKind;
  uniform float wearLevel,amount,roughness,metal,lens;
  uniform bool quick;

  vec4 field(vec3 p,vec3 w) {
    return texture2D(wearMap,p.yz).rgba*w.x+texture2D(wearMap,p.xz).rgba*w.y+
           texture2D(wearMap,p.xy).rgba*w.z;
  }
  bool band(float val,float a,float b){return a<val && val<b;}
  float square(float x){return x*x;}
  float falloff(float d,float r){return exp(-square(d/r));}

  // The region number comes from the actual part, so a marking on a
  // shin cannot accidentally paint the hand or weapon in front of it.
  float markings(int k,vec3 q,vec3 p,vec4 noise,inout vec3 pigment) {
    int f=pattern;
    if(f==0 || k==0) return 0.;
    float x=abs(q.x), y=q.y, z=q.z, ax=abs(p.x);
    bool head=k==1,chest=k==2,shoulder=k==3,arm=k==4,fore=k==5;
    bool gauntlet=k==6,leg=k==7,knee=k==8,shin=k==9,boot=k==10,belt=k==11,hip=k==12;
    // Paint along the vertical stems only. The two visor profiles differ
    // both in width at the nose and in their curvature at the eyes.
    bool phase2=helmetKind==2;
    bool eye=z>58. && (phase2 ?
        band(y,68.,114.) && x<8.3+.156*(y-68.)+.0071*square(max(y-88.,0.)) :
        helmetKind==1 && band(y,68.,115.) && x<10.6+.345*(y-68.));
    bool crest=(x<9.3 && y>121.) || (helmetKind==1 && band(y,125.,132.));
    bool nose=x<(phase2?7.:8.5)&&z>69.&&y<(phase2?68.:70.);
    bool officer=head&&(crest||eye||nose);
    bool dots=chest&&z>52.&&q.x>24.&&q.x<74.&&
      length(vec2(mod(q.x-24.,12.5)-6.25,y-861.+.12*(q.x-24.)))<4.6;
    bool outside=(shoulder&&x>123.&&abs(z)<32.)||(arm&&x>29.)||
      (fore&&(abs(q.x)<14.&&q.z>14.))||gauntlet;
    bool mark=officer;
    if(f==1||f==2) {
      mark=officer||outside||dots||(f==2&&(knee||shin&&q.z>25.&&x<11.));
    } else if(f==3) {
      mark=(head&&((x<16.&&z>26.)||(y>140.&&x>27.)||eye))||
        shoulder||fore||gauntlet||knee||(chest&&abs(y-827.-.61*x)<5.)||
        (leg&&x>30.)||(shin&&band(y,85.,193.)&&mod(y,29.)<8.);
    } else if(f==4||f==11) {
      bool crown=y>114.&&x<(phase2 ? 22.+.32*(y-121.) : 9.+.24*(y-121.))&&
        !(phase2&&x<9.3&&y>153.) && (z>1.||y>136.);
      mark=(head&&(crown||nose||eye))||
        (chest&&y<908.&&z>0.&&(x<10.||abs(y-792.+.66*x)<6.&&y<794.)&&y>744.)||
        shoulder||gauntlet||(knee&&y<-.76*x-21.)||(fore&&y<21.)||(chest&&z< -66.&&y>788.);
      if(f==11 && head) {
        pigment=vec3(.89,.134,.009);
        mark=z>22.&&!(y>127.&&abs(x-.52*(y-126.))<6.5)&&
          !(y>133.&&abs(x-24.)+abs(y-144.)<8.5)&&!(x<4.&&y>129.);
      }
    } else if(f==5||f==9) {
      mark=(head&&(y>126.&&x<(y-122.)*.44||y<58.&&x>42.))||
        (chest&&x>60.&&y<858.-.4*x)||(shoulder&&z>0.&&p.x<0.)||
        (arm&&abs(y-65.+x*.36)<23.)||gauntlet||
        (leg&&x>18.&&y>95.&&y<151.)||(knee&&y>0.)||(shin&&y<47.);
      if(f==9)mark=mark||(hip&&x>28.)||(shoulder&&x>142.)||(shin&&x>22.);
    } else if(f==6) {
      mark=(head&&(y<80.&&abs(x-31.)<21.||y>126.&&x<10.||band(y,125.,137.)&&mod(x,6.)<3.))||
        (chest&&y>837.+.45*x)||shoulder||(arm&&band(y,52.,82.)&&mod(y,14.)<6.)||
        belt||shin||boot||(leg&&band(y,104.,164.)&&x<11.);
    } else if(f==7) {
      mark=(head&&(y>122.&&x>3.&&abs(y-143.-x*.73)>5.||y<85.&&abs(x-32.)<8.))||
        (chest&&y>854.+.42*(57.-x))||shoulder||(fore&&p.y<727.)||gauntlet||knee||
        (shin&&abs(y-73.-.85*x)>35.);
      if(shoulder&&p.x>0.&&mod(y+abs(z)*.68,16.)<6.) mark=false;
    } else if(f==8) {
      mark=officer||outside||(belt&&x<25.)||knee||(chest&&x<9.&&y<870.);
    } else if(f==10) {
      vec2 pt=head?vec2(q.x-21.,y-148.):vec2(q.x,y-850.);
      float scale=head?.74:1.;
      mark=((head||chest)&&z>42.&&length(pt)<19.*scale&&
        (abs(pt.x)>1.8||pt.y>0.)&&!(pt.y>1.&&length(pt-vec2(0.,5.))<5.5*scale))||
        (leg&&x>50.&&y>110.&&y<144.);
    } else if(f==12) {
      mark=(head&&(y>118.||x>36.||y<23.))||
        (chest&&(abs(y-903.+x*.8)<6.||x>77.||y<747.))||
        fore||arm||(shoulder&&x>135.)||leg||knee||belt||hip;
    } else if(f==13||f==14) {
      mark=(head&&(crest||eye||y<50.&&x>28.))||
        (chest&&y>837.-.55*x)||shoulder||shin||boot||belt||(arm&&mod(y,20.)<6.);
      if(f==14)mark=mark||fore||knee||(leg&&x>33.);
    } else if(f==15) {
      mark=(head&&z>30.&&y>119.&&band(x+.78*y,108.,126.)&&mod(x+.78*y,11.)<7.&&q.x<0.)||
        (chest&&q.x>0.&&band(y-.55*x,813.,838.)&&mod(y-.55*x,14.)<8.)||
        (shoulder&&p.x>0.)||(leg&&band(y+.5*x,96.,133.)&&mod(y+.5*x,20.)<11.)||
        (p.x>0.&&knee)||(p.x<0.&&gauntlet);
    } else if(f==16||f==17||f==18||f==19) {
      mark=(head&&(y>132.&&x<28.||nose))||shoulder||gauntlet||
        (chest&&band(y-.42*x,811.,849.))||(arm&&y>70.);
      if(f==17) mark=mark||shin||fore||arm||hip;
      if(f==18) mark=(head&&x<7.)||fore||belt||hip||knee||boot||(leg&&p.x<0.&&x<28.);
      if(f==19) mark=(head&&noise.g>.47&&q.x<21.)||shin||fore||(chest&&noise.g>.59);
    } else if(f==20||f==21) {
      float f1=texture2D(wearMap,(p.xy+p.z*vec2(.46,.17))/148.).g;
      float v=noise.g*.68+f1*.32;
      if(f==21) v=texture2D(wearMap,floor((p.xy+p.z*.4)/7.)/29.).g;
      if(v>.66) pigment=vec3(.08,.065,.034);
      else if(v>.53) pigment*=.58;
      else if(v>.46) pigment=mix(pigment,vec3(.42,.34,.21),.75);
      else pigment=vec3(.49,.47,.345);
      if(f==21)pigment=vec3(.05+floor(v*5.)*.129);
      return 1.;
    } else if(f==22) mark=shoulder||chest||arm||fore;
    else if(f==23) mark=head&&(y>120.&&x<42.||x>62.);
    else if(f==24)mark=(head&&(nose||eye||x<6.&&y>119.))||fore||gauntlet||(shoulder&&z<10.);
    else if(f==25)mark=(head&&(x<20.||eye))||arm||shoulder||shin||fore||(chest&&abs(x-.39*(y-762.))<9.);
    else if(f==26)mark=(head&&x>56.)||(chest&&y<734.)||belt||shoulder;
    else if(f==27)mark=(head&&band(x-(y-122.)*.35,-6.,7.))||(chest&&y<863.-x*.42)||
      (leg&&abs(y-135.)<28.)||(fore&&abs(y-55.)<9.);
    else if(f==28)mark=(head&&y>130.&&x<15.)||(shoulder&&y<875.);
    else if(f==29)mark=(head&&y>119.&&x>13.)||arm||fore||knee||shin||leg&&x>24.||belt;
    return mark?1.:0.;
  }
`;

export const wearFragment=`
  // chip mask, paint, scuffing and dust sediment are separate layers.
  void finishSurface(vec3 point, vec3 normalW, out vec3 base, out float rough, out float relief) {
    base=albedo; rough=roughness; relief=0.;
    vec3 p=point/${UNIT.toFixed(9)};
    vec3 w=normalW*normalW;
    w*=w; w/=max(.01,w.x+w.y+w.z);
    vec4 broad=field(p/258.,w);
    vec3 pigment=accent;
    int zone=int(vLocal.w+.5);
    float painted=surfaceType==1?markings(zone,vLocal.xyz,p,broad,pigment):0.;
    base=mix(base,pigment,painted);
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
    float chipped=clamp(max(painted,surfaceType==2?1.:0.)*damage*1.27,0.,1.);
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
