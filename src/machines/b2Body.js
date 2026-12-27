import {formed} from './sheet.js';
import {group,box,cylinder,ring,loft,tube,sides,ellipsoid,through,panel,patch,clamp,surface} from '../model/geometry.js';
import {metal,pivot,port} from './hardware.js';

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
  // Pelvis cap rising toward the circular hip couplings.
  const axle=group(g,'Pelvic axle',hipCenter);
  loft(axle,m.edge,[[9,55,53,0,4,1.21],[17,67,65,0,4,1.31],[35,76,73,0,3,1.31],[42,75,71,0,3,1.29]],
    ([x,y,z],{c})=>[x,y+19-39*Math.pow(Math.abs(c),3),z],42);
  pivot(axle,m,[0,0,0],41,108,m.bearing,2);
  for(const s of sides) {
    for(let i=0;i<4;i++) cylinder(axle,m.edge,[(18+11*i)*s,0,0],(42-i),6,'x');
    ring(axle,m.black,[s*56,0,0],38,4.2,'x');
  }
}

function breastplate(g,m,pack) {
  const h=group(g,'Arched breastplate');
  // The front lip rises over the bellows. The rear edge stays almost
  // level. End the chest below the two saddle plates at the shoulder.
  const curved=([x,y,z],{c})=>[x,y+Math.pow(Math.max(c,0),2.6)*clamp((968-y)/195)*108,z];
  const rows=[
    [773,96,83,0,13],[776,99,85,0,13],[783,106,87,0,13],[801,115,90,0,13],
    [830,123,92,0,12],[853,126,93,0,12],[882,123,94,0,12],[914,130,92,0,10],
    [949,128,91,0,6],[987,118,86],[1025,97,78,0,-4],[1060,73,66,0,-7],
    [1086,43,44,0,-9],[1092,21,26,0,-10]];
  const bottom=([x,y,z],{c})=>[x,y+Math.pow(Math.max(c,0),2.8)*clamp((914-y)/157)*72,z];
  loft(h,m.bearing,[[755,90,74,0,14],[764,96,79,0,13],[801,108,84,0,12],[913,113,86,0,10]],bottom,64);
  loft(h,m.edge,[[764,94,79,0,14],[771,99,81,0,14],[799,111,86,0,13],[866,114,87,0,11]],bottom,76);
  loft(h,m.skin,rows,curved,88);
  loft(h,m.edge,[[771,96,84,0,13],[773,98,86,0,13],[776,100,87,0,13],[778,99,85,0,13]],curved,88);
  for(const s of sides) {
    const rib=group(h,'Side service hatch',[s*100,829,12],[0,s*Math.PI/2,0]);
    rib.rotateX(.17);
    ellipsoid(rib,m.under,[0,0,0],[52,65,26]);
  }
  loft(h,m.bearing,[[821,23,17,0,89],[830,23,19,0,89],[844,21,17,0,89]],null,40);
  loft(h,m.skin,[[824,25,21,0,93],[840,22,22,0,93],[853,16,19,0,93],[862,7,16,0,93],[864,3,14,0,93]],null,44);
  for(const s of sides) {
    const [x,y,z]=shoulderCenter(s);
    cylinder(h,m.bearing,[x-s*37,y,z],45,50,'x');
    ring(h,m.black,[x-s*22,y,z],44,4,'x');
    const a=group(h,'Deltoid yoke'); a.scale.x=s;
    // Curved saddle runs from under the central cowling, over the shell
    // crown and back to the bearing. Its lower edge is a compound curve.
    const f=[
      [[27,990,90],[50,1008,84],[73,995,80],[94,969,74],[112,935,51],[140,945,41],[164,954,28]],
      [[28,1042,91],[53,1040,86],[83,1021,81],[104,1004,71],[126,984,58],[147,974,45],[164,973,36]],
      [[28,1084,67],[53,1077,65],[82,1055,62],[106,1038,56],[126,1026,47],[147,1015,37],[164,1003,31]],
      [[26,1107,-11],[53,1095,-12],[82,1076,-13],[106,1056,-13],[126,1047,-13],[148,1039,-13],[164,1030,-13]],
      [[27,1089,-77],[53,1079,-76],[82,1058,-73],[106,1037,-69],[126,1025,-62],[148,1016,-56],[164,1003,-52]],
      [[27,1046,-107],[53,1035,-104],[82,1022,-99],[106,1008,-91],[126,990,-80],[148,976,-70],[164,976,-58]],
      [[28,966,-112],[53,970,-110],[82,975,-101],[106,979,-91],[126,983,-82],[147,986,-70],[164,989,-57]]
    ];
    const back=f.map(row=>row.map(([x,y,z])=>[x*.94,y-5,z*.82]));
    patch(a,m.skin,f,.92,5);
    patch(a,m.edge,back,.92,4,true);
    for(const i of [0,6]) {
      patch(a,m.under,[f[i],back[i]],.72,4,i===0);
      tube(a,m.edge,f[i],2.22,false,10);
      patch(a,m.edge,[f.map(row=>row[i]),back.map(row=>row[i])],.88,4,i===6);
    }
    const seam=Array.from({length:30},(_,i)=>{
      const v=i/29;
      const u=(2.1+1.1*Math.sin(Math.PI*v))/6;
      const point=through(f.map(row=>through(row,u,.92)),v,.92);
      point[2]+=v<.5?.61:-.62;
      return point;
    });
    tube(a,m.under,seam,1.47);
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
  // A tapered center cap laps over two swept plates. These meet in a V
  // below the shoulder sockets, leaving the waist free to bend.
  const spine=group(h,'Back mount',[0,0,0],[0,Math.PI,0]);
  for(const s of sides) {
    const plate=group(spine,'Swept back plate');
    plate.scale.x=s;
    const warp=(x,y,z)=>[x,y,92+z+.18*(y-878)-.0019*x*x];
    const outline=[[0,854],[82,911],[132,935],[163,953],[164,988],[82,977],[0,961]];
    formed(plate,m.under,outline,17,warp);
    formed(plate,m.edge,[[1,859],[82,915],[132,939],[161,955],[161,984],[82,973],[1,957]],9,warp,[0,0,6]);
    tube(plate,m.under,outline.slice(0,4).map(([x,y])=>warp(x,y,7)),1.7);
  }
  const fin=group(spine,'Dorsal keel');
  // The tapered ridge meets the swept plates just above the bottom V.
  loft(fin,m.skin,[[835,2,6,0,72],[870,7,14,0,88,.78],[919,29,21,0,98,.72],
    [988,58,31,0,100,.68],[1045,84,36,0,91,.68],[1060,79,35,0,88,.7],
    [1085,56,37,0,66,.74],[1101,34,29,0,40,.82],[1108,18,18,0,20]],null,60);
  if(pack==='jet')box(spine,m.bearing,[0,906,126],[114,76,53],5);
}

function hood(g,m) {
  const h=group(g,'Integrated sensor head');
  loft(h,m.edge,[[982,42,92,0,-4],[1044,50,81,0,-6],[1076,47,68,0,-6],[1093,41,55,0,-4],[1108,28,36,0,-6],[1112,15,21,0,-8]],null,48);
  const profile=[
    [943,24,14,0,97,.64],[949,26,17,0,96,.63],[983,28,21,0,91,.7],[1011,30,29,0,79,.78],[1044,33,34,0,65,.91],
    [1071,35,45,0,37],[1099,32,47,0,2],[1108,25,32,0,-2],[1111,14,22,0,-6]];
  loft(h,m.under,profile.map(([y,w,d,x,z,p])=>[y-2,w+2,d,x,z-1,p]),null,52);
  loft(h,m.edge,profile,null,56);
  // Slits lie on the same elliptical sections as the brow. A narrow
  // dark gasket stays visible between the raised optic and the shell.
  const dome=group(h,'Polished brow');
  const brow=[[1021,4,8,0,101],[1026,14,11,0,99],[1039,24,16,0,94],
    [1054,29,21,0,83],[1072,32,29,0,62],[1094,32,35,0,29],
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
  const grille=group(h,'Lower sensor',[0,942,114],[-.06,0,0]);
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
