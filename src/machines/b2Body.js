import {formed,facets} from './sheet.js';
import {hull,skinned,casting,flank,seat,trace} from './shell.js';
import {group,box,cylinder,ring,loft,tube,sides,ellipsoid,through,panel,clamp,surface,hose} from '../model/geometry.js';
import {metal,pivot,port,strut} from './hardware.js';

export const hipCenter=[0,613,-11];
export const shoulderCenter=s=>[s*192,983,-12];

function abdomen(g,m) {
  const h=group(g,'B2 ventral bellows');
  // Overlapping flanges fade from a downward point to a rising arch.
  const row=(t,add=0)=>{
    const [y,w,d,z]=through([[612,34,45,-10],[641,49,59,-5],[684,67,65,2],
      [723,77,70,10],[767,89,78,12],[818,96,80,13]],t,.94);
    return [y,w+add,d+add,0,z,1.33];
  };
  const slope=([x,y,z],{c})=>{
    const t=clamp((y-612)/184);
    return [x,y+32*Math.pow(Math.abs(c),3)*(2*t-1),z];
  };
  const front=t=>{
    const [y,,d,,z]=row(t);
    return slope([0,y,z+d],{c:1});
  };
  const n=12;
  const base=Array.from({length:24},(_,i)=>row(i/23,-1.25));
  loft(h,m.bearing,base,slope,48);
  for(let j=0;j<n;j++){
    const t=.108+j*.819/n;
    const lip=t+.819/n;
    loft(h,m.under,[row(t+.003,-.24),row(t+.012,1.16),row(lip-.007,1.95),row(lip,3.16)],slope,44);
    loft(h,m.edge,[row(lip-.012,1.93),row(lip-.009,3.34),row(lip-.002,3.32),row(lip,1.5)],slope,44);
    const [,ty,tz]=front(lip),[,by,bz]=front(t);
    box(h,m.under,[0,(ty+by)*.5,(tz+bz)*.5],[15,Math.hypot(ty-by,tz-bz)+2,11],1.18,[Math.atan2(tz-bz,ty-by),0,0]);
    box(h,m.edge,[0,ty,tz+5],[14,2,4],.79);
  }
  // Rams between the hip girdle and the trunk, each side of the bellows.
  for(const s of sides) {
    strut(h,m,[s*42,628,-42],[s*68,784,-52],9,.42,m.edge);
    hose(h,m.black,[[s*24,640,-52],[s*34,690,-68],[s*30,740,-74],[s*20,792,-62]],5.5,5.5,12);
  }
  // Pelvis cap rising toward the circular hip couplings.
  const axle=group(g,'Pelvic axle',hipCenter);
  const cap=([x,y,z],{c})=>[x,y+19-39*Math.pow(Math.abs(c),3),z];
  loft(axle,m.under,[[2,50,50,0,4,1.21],[12,58,57,0,4,1.25],[33,70,68,0,3,1.31]],cap,42);
  loft(axle,m.skin,[[9,55,53,0,4,1.21],[13,61,59,0,4,1.26],[17,68,66,0,4,1.31],[35,77,74,0,3,1.31],[41,78,74,0,3,1.31],[44,75,71,0,3,1.29]],cap,46);
  for(const z of sides) {
    const face=group(axle,'Girdle face',[0,14,z*61+4],[z*.24,z<0?Math.PI:0,0]);
    facets(face,m.edge,[[-34,3],[-26,15],[2,28],[8,29]].map(([y,w])=>[[-w,y,4],[w,y,4],[w*.86,y,12],[-w*.86,y,12]]));
    for(const x of sides)cylinder(face,m.metal,[x*17,1,12],3,3,'z',3,6);
  }
  pivot(axle,m,[0,0,0],36,108,m.bearing,2);
  // Ribbed gearbox under the axle. A droid without legs rests on it, so it
  // hangs no lower than the couplings.
  for(let i=0;i<3;i++)box(axle,i%2?m.under:m.edge,[0,-22-i*8,-2],[46-i*6,7,52-i*6],2.4);
  for(const s of sides) {
    for(let i=0;i<4;i++) {
      cylinder(axle,m.bearing,[(20+11*i)*s,0,0],38,6,'x');
      cylinder(axle,m.edge,[(25+11*i)*s,0,0],43.5-i,5.4,'x',43.5-i,44);
    }
    ring(axle,m.black,[s*60,0,0],38,4.2,'x');
    hose(axle,m.black,[[s*14,-26,22],[s*34,-32,20],[s*52,-28,14],[s*66,-14,-6]],4.4,5,10);
  }
}

// The trunk is one form. Every plate below is cut from it, so the gaps
// follow the barrel and the shells lap in the order they were bolted on.
// Rows: height, half width, front, rear.
const trunk=hull([
  [732,96,82,60],[768,111,97,71],[806,119,106,79],[846,123,109,83],[880,124.6,109.5,86],
  [915,134,112,101],[950,139,112,116],[985,134,104,126],[1020,118,91,127],[1055,95,72,115],
  [1085,63,42,90],[1103,34,18,60],[1109,14,6,34]],.93);
const arch=(top,drop)=>a=>top-drop*(1-Math.pow(Math.max(0,Math.cos(a*.97)),.85));
const half=Math.PI;

function yoke(h,m,s) {
  const a=group(h,'Deltoid yoke');
  a.scale.x=s;
  // Curved saddle from under the central cowling, over the crown and back
  // to the bearing. It stands proud of the breast and of the rear plates.
  const f=[
    [[24,984,110],[50,1002,101],[73,988,95],[94,960,90],[114,922,72],[142,928,52],[166,936,38]],
    [[25,1042,97],[53,1040,91],[83,1021,84],[104,1004,73],[126,985,60],[147,978,48],[166,980,40]],
    [[25,1086,68],[53,1080,66],[82,1062,63],[106,1046,57],[126,1036,50],[147,1027,43],[166,1019,38]],
    [[24,1109,-13],[53,1099,-16],[82,1084,-19],[106,1069,-20],[126,1060,-19],[148,1053,-16],[166,1046,-14]],
    [[25,1088,-94],[53,1080,-96],[82,1064,-94],[106,1048,-89],[126,1038,-81],[148,1029,-71],[166,1020,-63]],
    [[25,1040,-131],[53,1032,-130],[82,1020,-125],[106,1006,-115],[126,992,-103],[148,982,-88],[166,978,-72]],
    [[26,956,-133],[53,956,-131],[82,955,-125],[106,953,-115],[126,949,-101],[147,944,-85],[166,940,-68]]];
  const form=skinned(f,[40,950,-10]);
  const break_=v=>(2.35+1.05*Math.sin(Math.PI*v))/6;
  casting(a,m.under,form,{a:[.02,.94],y:[.02,.98],nu:10,nv:14,t:4,lift:-9});
  // The cowl laps over the shoulder casting along a swept joint.
  // Behind the crown it stops short of the keel and leaves a dark joint.
  const spine=v=>.235*clamp((v-.60)/.2)**2*(3-2*clamp((v-.60)/.2));
  casting(a,m.skin,form,{a:[spine,v=>break_(v)-.004],y:[0,1],nu:16,nv:36,t:9,bevel:2.2,lift:2.6});
  casting(a,m.skin,form,{a:[v=>break_(v)+.017,.955],y:[0,1],nu:20,nv:34,t:8,bevel:2});
  casting(a,m.edge,form,{a:[.962,1],y:[0,1],nu:3,nv:34,t:14,bevel:1.6,lift:2.6});
  tube(a,m.under,trace(form,t=>[.80+.035*Math.sin(Math.PI*t),.03+.94*t],.1,40),1.3);
  for(const [u,v] of [[.87,.2],[.87,.36],[.87,.64],[.87,.8],[.5,.06],[.52,.94]]) {
    const pin=seat(a,'Yoke bolt',form,u,v,.8,.01,.01);
    cylinder(pin,m.under,[0,0,0],3.5,3,'z',3.2,14);
  }
}

function breastplate(g,m,pack) {
  const h=group(g,'Arched breastplate');
  loft(h,m.bearing,[[752,60,40,0,0],[790,78,58,0,2],[850,104,86,0,3],[900,112,90,0,0],[960,110,92,0,-6],
    [1040,84,76,0,-14],[1080,48,48,0,-18],[1096,20,22,0,-16]],null,52);
  // Low crown behind the brow, between the two cowls and the keel.
  ellipsoid(h,m.edge,[0,1076,-34],[42,32,64]);
  // Two breast shells, one above the other. The upper laps the lower.
  const rim=arch(864,92),hem=arch(806,82);
  casting(h,m.edge,trunk,{a:[-1.62,1.62],y:[hem,a=>rim(a)+16],nu:56,nv:8,t:10,bevel:2.2,lift:-9});
  casting(h,m.skin,trunk,{a:[-1.5,1.5],y:[rim,1012],nu:60,nv:18,t:9,bevel:2.8});
  tube(h,m.under,trace(trunk,t=>[-1.36+2.72*t,rim(-1.36+2.72*t)+13],.1,48),1.25);
  // Rounded latch at the crown of the arch.
  const latch=group(h,'Breast latch');
  loft(latch,m.bearing,[[798,20,15,0,91],[806,24,19,0,91],[826,23,18,0,92]],null,34);
  loft(latch,m.skin,[[801,22,17,0,95],[806,25,21,0,95],[822,24,22,0,96],[840,19,20,0,96],[852,11,15,0,95],[856,3,8,0,94]],null,38);
  tube(latch,m.under,Array.from({length:13},(_,i)=>{const a=(i/12-.5)*2.5;return [25*Math.sin(a),811,95+21.4*Math.cos(a)];}),1.2);
  for(const s of sides) {
    // Open flank. The frame, two looms and a hatch sit behind the shells.
    casting(h,m.under,trunk,{a:flank(s,1.5,2.16),y:[752,946],nu:8,nv:10,t:4,lift:-13});
    for(let i=0;i<6;i++) {
      const y=776+i*26;
      casting(h,m.bearing,trunk,{a:flank(s,1.55,2.09),y:[y,y+13],nu:7,nv:2,t:6,bevel:2,lift:-7});
    }
    const hatch=seat(h,'Side service hatch',trunk,s*1.80,842,-6);
    box(hatch,m.edge,[0,0,0],[38,54,8],3);
    box(hatch,m.under,[0,8,4],[26,22,3],1);
    for(let i=0;i<4;i++)box(hatch,m.edge,[0,1+i*5,5.6],[24,2.4,2.4],.5);
    cylinder(hatch,m.bearing,[0,-16,4],6.5,5,'z',6,18);
    cylinder(hatch,m.metal,[0,-16,7],3,2,'z',3,6);
    hose(h,m.black,trace(trunk,t=>[s*(1.60+.05*Math.sin(5*t)),768+168*t],-3,6),4.2,5,10);
    hose(h,m.black,trace(trunk,t=>[s*(2.05-.05*Math.sin(5*t)),768+168*t],-3,6),4.2,5,10);
    const [x,y,z]=shoulderCenter(s);
    cylinder(h,m.bearing,[x-s*37,y,z],47,50,'x');
    for(const [d,r] of [[25,49],[18,46]])ring(h,m.black,[x-s*d,y,z],r-3,4,'x');
    yoke(h,m,s);
  }
  if(pack!=='jet') {
    const beacon=group(h,'Status light',[114,1003,67],[-.26,.54,.04]);
    cylinder(beacon,m.edge,[0,0,-4],10,13,'z');
    // The existing socket catches a dim red edge. Keep the brow optics
    // on the shared indicator so only this lens gets the brighter glow.
    m.statusLens=metal('B2 status lens',0x9e0015,.24,.18,0,0xff001a);
    m.statusLens.emissiveIntensity=5.4;
    m.statusEdge=metal('B2 status rim',0x440008,.37,.46,0,0xcb0012);
    m.statusEdge.emissiveIntensity=.42;
    port(beacon,{...m,recess:m.statusEdge},[0,0,3.5],8,m.statusLens,'z',m.bearing);
    ellipsoid(beacon,m.statusLens,[0,0,7],[4.9,4.9,2.7]);
  }
  backShell(h,m,pack);
}

// Lower shell, two swept plates over it and the keel over both. They meet
// in a V below the shoulder sockets, leaving the waist free to bend.
function backShell(h,m,pack) {
  const vee=a=>826+126*Math.pow(Math.min(1,Math.abs(a-half)/1.22),.94);
  casting(h,m.edge,trunk,{a:[half-.94,half+.94],y:[a=>752+10*Math.cos((a-half)*1.6),960],nu:36,nv:10,t:9,bevel:2.2,lift:-6});
  for(const s of sides) {
    const at=x=>s>0?half-x:half+x;
    const range=(near,far)=>s>0?[half-far,half-near]:[half+near,half+far];
    casting(h,m.skin,trunk,{a:range(.05,1.24),y:[vee,1010],nu:26,nv:10,t:9,bevel:2.4,lift:9});
    tube(h,m.under,trace(trunk,t=>[at(.2+.96*t),vee(at(.2+.96*t))+13],9.1,24),1.25);
    // Exhaust louvres of the power unit, set into the lower shell.
    const vents=seat(h,'Cooling vent',trunk,at(.60),812,-6);
    box(vents,m.bearing,[0,0,0],[46,64,8],3);
    box(vents,m.recess,[0,0,3.4],[38,56,3],1);
    for(let i=0;i<6;i++)box(vents,m.edge,[0,-23.5+i*9.4,5],[37,3.2,7],.8,[-.62,0,0]);
    for(const [x,y] of [[-20,29],[20,29],[-20,-29],[20,-29]])cylinder(vents,m.metal,[x,y,4.4],2,2,'z',2,6);
  }
  const unit=seat(h,'Power unit',trunk,half,790,-6);
  box(unit,m.bearing,[0,0,1],[50,62,14],4);
  box(unit,m.edge,[0,3,8],[42,46,7],3);
  for(const y of [-9,3,15])box(unit,m.under,[0,y,11.6],[30,4,2.6],.8);
  for(const s of sides) {
    cylinder(unit,m.bearing,[s*15,-25,8],5.4,9,'z',5,16);
    box(unit,m.under,[s*22.5,4,7],[4,18,9],1);
  }
  const fin=group(h,'Dorsal keel');
  // The tapered ridge ends at the bottom of the V.
  const width=y=>.028+.70*Math.pow(Math.max(0,(y-820)/272),1.15);
  const ridge=(a,y,lift=0)=>{
    const w=width(y),k=Math.max(0,1-((a-half)/w)**2);
    return trunk(a,y,lift+11+4*clamp((y-930)/80)+4.5*Math.pow(k,.7));
  };
  const span=side=>v=>half+side*width(820+272*v);
  casting(fin,m.skin,ridge,{a:[span(-1),span(1)],y:[826,1092],nu:26,nv:26,t:9,bevel:2.4});
  for(const s of sides)tube(fin,m.under,trace(ridge,t=>[half+s*width(862+210*t)*.62,862+210*t],.1,24),1.2);
  if(pack==='jet')box(h,m.bearing,[0,906,-128],[114,76,53],5);
}

function hood(g,m) {
  const h=group(g,'Integrated sensor head');
  loft(h,m.edge,[[982,42,92,0,-4],[1044,50,81,0,-6],[1076,47,68,0,-6],[1093,41,55,0,-4],[1108,28,36,0,-6],[1112,15,21,0,-8]],null,48);
  const profile=[
    [914,25,14,0,111,.6],[921,28,18,0,109,.6],[960,30,23,0,103,.66],[1006,32,32,0,87,.76],[1044,34,37,0,70,.9],
    [1071,35,45,0,37],[1099,32,47,0,2],[1108,25,32,0,-2],[1111,14,22,0,-6]];
  loft(h,m.under,profile.map(([y,w,d,x,z,p])=>[y-3,w+5,d,x,z-7,p]),null,40);
  loft(h,m.edge,profile,null,56);
  // Slits lie on the same elliptical sections as the brow. A narrow
  // dark gasket stays visible between the raised optic and the shell.
  const dome=group(h,'Polished brow');
  const brow=[[1016,4,8,0,112],[1021,15,12,0,109],[1036,25,18,0,101],
    [1054,30,24,0,87],[1072,32,29,0,62],[1094,32,35,0,29],
    [1106,26,33,0,9],[1111,14,19,0,-2]];
  loft(dome,m.under,brow.map(([y,w,d,x,z])=>[y-2,w+1.8,d,x,z-2]),null,52);
  loft(dome,m.skin,brow,null,52);
  for(const s of sides) {
    const point=(u,v,depth,width)=>{
      const t=.29+v*.26;
      const [y,w,d,,z]=through(brow,t,.15);
      const a=.58+.56*v+width*(u-.5)*(.09+.91*Math.sin(Math.PI*v));
      return [s*(w+depth)*Math.sin(a),y,z+(d+depth)*Math.cos(a)];
    };
    surface(dome,m.under,5,16,(u,v)=>point(u,v,1,.4),{reverse:s<0});
    surface(dome,m.hot,5,16,(u,v)=>point(u,v,1.5,.24),{reverse:s<0});
  }
  const grille=group(h,'Lower sensor',[0,913,126],[-.06,0,0]);
  panel(grille,m.bearing,[[-24,1],[-17,12],[-9,20],[0,23],[9,20],[17,12],[24,1]],6,1.5,[0,0,.5],null,(x,y,z)=>[x,y,z-x*x*.014]);
  tube(grille,m.edge,[[-24,2,-3],[-15,17,1],[0,23,5],[15,17,1],[24,2,-3]],1.84);
  return h;
}

// The B2-RP has two illuminated rectangular sensors behind overhanging
// brow plates. Its wedge is independent of the standard droid's cowling.
function jetVisor(g,m) {
  const h=group(g,'Repulsor flight sensors');
  loft(h,m.edge,[[836,8,7,0,141],[850,18,14,0,141,.52],[972,29,32,0,130,.64],
    [1028,35,36,0,124,.41],[1058,36,54,0,107,.41],[1066,33,74,0,63,.57],[1100,28,59,0,10,.68]],null,48);
  loft(h,m.skin,[[841,3,9,0,151,.64],[994,10,14,0,154,.41],[1064,16,18,0,149,.44],[1069,11,16,0,141,.41]],null,24);
  for(const s of sides) {
    const face=group(h,'Flight visor');
    face.scale.x=s;
    const curve=(x,y,z)=>[x,y,z+152-.00204*x*x-.043*(y-936)];
    formed(face,m.black,[[13,851],[11,1033],[100,1027],[168,1001],[153,942],[99,906]],26,curve);
    formed(face,m.edge,[[11,1018],[115,1010],[173,990],[135,1044],[68,1086],[14,1094]],48,
      (x,y,z)=>[x,y,z+142-.00201*x*x-.00763*(y-1001)**2]);
    formed(face,m.skin,[[13,1022],[115,1016],[166,998],[130,1041],[68,1080],[21,1092]],26,
      (x,y,z)=>[x,y,z+155-.00201*x*x-.00763*(y-1001)**2]);
    const iris=group(face,'Amber optical bank',[91,950,151],[.026,.374,0]);
    box(iris,m.bearing,[0,0,0],[62,33,14],2.21);
    box(iris,m.under,[0,0,7],[58,29,4],1.54);
    box(iris,m.amber,[0,0,10],[52,24,4],1.82);
    box(iris,m.core,[0,0,12],[44,17,3],1.24);
    for(let k=0;k<7;k++) {
      const u=24+9*k;
      box(face,m.brass,[u,859+k*5.9,158-.002*u*u],[6,16,4],.67,[0,u*.0039,.34]);
    }
  }
  return h;
}

export function b2Body(g,m,pack) {
  abdomen(g,m);
  breastplate(g,m,pack);
  if(pack==='jet') {
    m.core=metal('Flight optic',0xffce75,.22,.2,0,0xff980c);
    m.core.emissiveIntensity=3.7;
    return jetVisor(g,m);
  }
  const visor=hood(g,m);
  if(pack==='boost') for(const s of sides) {
    const p=group(visor,'Auxiliary sensor',[s*26,984,101],[0,s*.436,0]);
    panel(p,m.under,[[-10,-4],[7,-8],[13,7],[-9,10]],8,1.2);
    box(p,m.hot,[0,0,6],[10,5,4],1.1,[0,0,s*.27]);
  }
  return visor;
}
