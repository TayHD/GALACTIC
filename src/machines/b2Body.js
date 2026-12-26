import {metal} from './hardware.js';
import {formed} from './sheet.js';
import {group,box,cylinder,ring,loft,tube,sides,ellipsoid,surface,through,panel,patch,mix,clamp,tau} from '../model/geometry.js';
import {pivot,port,vent} from './hardware.js';

export const hipCenter=[0,613,-11];
export const shoulderCenter=s=>[s*192,983,-12];

function abdomen(g,m) {
  const h=group(g,'B2 ventral bellows');
  // Overlapping flanges fade from a downward point to a rising arch.
  const row=(t,add=0)=>{
    const [y,w,d,z]=through([[612,39,47,-13],[641,57,66,-9],[684,76,85,-6],
      [723,90,95,0],[767,103,107,4],[816,112,116,8]],t,.94);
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
    box(h,m.under,[0,(ty+by)*.5,(tz+bz)*.5],[24,Math.hypot(ty-by,tz-bz)+2,11],1.18,[Math.atan2(tz-bz,ty-by),0,0]);
    box(h,m.edge,[0,ty,tz+5],[22,2,4],.79);
  }
  // Pelvis cap rising toward the circular hip couplings.
  const axle=group(g,'Pelvic axle',hipCenter);
  loft(axle,m.edge,[[10,48,44,0,4,1.21],[17,57,59,0,4,1.31],[35,59,68,0,3,1.31],[41,57,67,0,3,1.29]],
    ([x,y,z],{c})=>[x,y+10-38*Math.pow(Math.abs(c),3),z],42);
  pivot(axle,m,[0,0,0],41,108,m.bearing,2);
  for(const s of sides) {
    for(let i=0;i<4;i++) cylinder(axle,m.edge,[(18+11*i)*s,0,0],(42-i),6,'x');
    ring(axle,m.black,[s*56,0,0],38,4.2,'x');
  }
}

function breastplate(g,m,pack) {
  const h=group(g,'Arched breastplate');
  const curved=([x,y,z],{c})=>[x,y+Math.pow(Math.abs(c),2.88)*clamp((986-y)/240)*(c>0?124:39),z];
  const rows=[
    [744,122,120,0,-4],[747,126,126,0,-4],[754,132,128,0,-4],[772,140,132,0,-2],
    [800,155,135,0,0],[858,165,136,0,1],[917,167,132,0,1],[950,163,126,0,2],
    [991,151,117,0,2],[1025,126,102,0,0],[1062,90,75,0,-4],[1084,57,52,0,-6],[1090,20,29,0,-6]];
  // Inner impact shield and a free outer lip.
  const bottom=([x,y,z],{c})=>[x,y+Math.pow(Math.abs(c),3.25)*clamp((887-y)/160)*(c>0?89:13),z];
  loft(h,m.bearing,[[723,112,100],[732,120,109],[755,127,113],[801,139,122],[918,143,121]],bottom,64);
  loft(h,m.edge,[[730,115,111],[735,122,115],[755,132,119],[784,139,124],[853,146,124]],bottom,76);
  loft(h,m.skin,rows,curved,88);
  loft(h,m.edge,[[741,122,120,0,-4],[744,127,126,0,-4],[747,128,128,0,-4],[749,127,127,0,-4]],curved,88);
  tube(h,m.edge,Array.from({length:53},(_,i)=>{const a=(i/52-.5)*Math.PI;return curved([128*Math.sin(a),745,128*Math.cos(a)-4],{c:Math.cos(a)});}),2.1);
  for(const s of sides) {
    const rib=group(h,'Side service hatch',[s*138,821,-3],[0,s*Math.PI/2,0]);
    rib.rotateX(.21);
    ellipsoid(rib,m.under,[0,0,-3],[65,75,19]);
    ellipsoid(rib,m.edge,[0,0,1.5],[62,70,16]);
    ellipsoid(rib,m.bearing,[0,-2,7.8],[42,49,11]);
    vent(rib,m,[0,0,18],32,42,6);
  }
  loft(h,m.bearing,[[803,30,20,0,106],[813,34,24,0,107],[824,32,21,0,106],[831,26,16,0,103]],null,44);
  loft(h,m.skin,[[815,31,21,0,111],[832,27,22,0,111],[844,20,19,0,111],[852,10,14,0,111],[854,3,11,0,111]],null,44);
  for(const s of sides) {
    const [x,y,z]=shoulderCenter(s);
    cylinder(h,m.bearing,[x-s*34,y,z],52,44,'x');
    ring(h,m.black,[x-s*22,y,z],48,4,'x');
    const a=group(h,'Deltoid yoke'); a.scale.x=s;
    // Curved saddle runs from under the central cowling, over the shell
    // crown and back to the bearing. Its lower edge is a compound curve.
    const f=[
      [[42,989,128],[67,979,125],[101,951,112],[128,914,96],[143,884,80],[174,901,58],[186,912,45]],
      [[37,1037,112],[69,1023,112],[102,995,104],[132,963,91],[158,936,78],[177,934,65],[187,938,57]],
      [[37,1083,78],[70,1070,78],[105,1042,71],[135,1023,60],[159,1007,51],[180,994,46],[186,984,45]],
      [[36,1105,-9],[71,1092,-11],[102,1067,-12],[132,1050,-14],[158,1036,-12],[180,1021,-9],[185,1015,-5]],
      [[36,1079,-85],[66,1068,-86],[104,1046,-79],[135,1021,-71],[159,1003,-58],[180,986,-56],[186,979,-52]],
      [[36,1036,-116],[69,1020,-112],[104,991,-101],[134,960,-90],[159,933,-77],[177,928,-66],[185,931,-61]],
      [[37,983,-127],[66,967,-124],[96,944,-113],[127,899,-98],[142,880,-81],[173,900,-56],[185,909,-44]]
    ];
    // Turn the socket end of the yoke up toward the shoulder bearing
    // without crushing the centerline seam into the cowling.
    for(const row of f)for(const p of row) {
      const k=clamp((p[0]-121)/65);
      p[0]-=19*k;
      p[1]+=18*k;
      p[2]-=7*k;
    }
    const back=f.map(row=>row.map(([x,y,z])=>[x*.90,y-18,z*.82]));
    patch(a,m.skin,f,.92,5);
    patch(a,m.edge,back,.92,4,true);
    for(const i of [0,6]) {
      patch(a,m.under,[f[i],back[i]],.72,4,i===0);
      tube(a,m.edge,f[i],2.22,false,10);
      patch(a,m.edge,[f.map(row=>row[i]),back.map(row=>row[i])],.88,4,i===6);
    }
    const seam=Array.from({length:30},(_,i)=>{
      const v=i/29;
      const u=v<.33?(.9+Math.sqrt(v/.33)*1.1)/6:2/6;
      const point=through(f.map(row=>through(row,u,.92)),v,.92);
      point[2]+=v<.5?.61:-.62;
      return point;
    });
    tube(a,m.under,seam,1.47);
  }
  if(pack!=='jet') {
    const beacon=group(h,'Status light',[122,976,102],[-.23,.574,.04]);
    cylinder(beacon,m.edge,[0,0,-3],12,9,'z');
    port(beacon,m,[0,0,3.5],10,m.hot,'z',m.bearing);
    ellipsoid(beacon,m.hot,[0,0,7],[5.6,5.6,3.1]);
  }
  // A tapered center cap laps over two swept plates. These meet in a V
  // below the shoulder sockets, leaving the waist free to bend.
  const spine=group(h,'Back mount',[0,0,0],[0,Math.PI,0]);
  for(const s of sides) {
    const plate=group(spine,'Swept back plate');
    plate.scale.x=s;
    const warp=(x,y,z)=>[x,y,142+z-.0034*x*x-.0016*Math.max(0,y-893)**2];
    const outline=[[0,833],[64,872],[117,896],[143,903],[147,976],[107,971],[34,949],[0,930]];
    formed(plate,m.under,outline,14,warp);
    formed(plate,m.edge,[[1,839],[61,876],[114,899],[141,908],[144,971],[109,967],[37,945],[1,925]],8,warp,[0,0,6]);
    tube(plate,m.under,outline.slice(0,4).map(([x,y])=>warp(x,y,6)),2);
  }
  const fin=group(spine,'Dorsal keel');
  loft(fin,m.under,[[832,4,8,0,144],[907,37,22,0,136],[986,71,28,0,117],[1035,84,30,0,95],[1071,66,27,0,68],[1100,36,22,0,30]],null,48);
  loft(fin,m.skin,[[839,4,7,0,149],[915,34,20,0,141],[989,66,27,0,122],[1034,80,30,0,99],[1072,61,27,0,72],[1098,35,24,0,39],[1106,21,15,0,22]],null,48);
}

function hood(g,m) {
  const h=group(g,'Integrated sensor head');
  loft(h,m.edge,[[982,53,115,0,4],[1044,57,100,0,3],[1076,51,82,0,7],[1093,41,74,0,8],[1108,32,46,0,9],[1112,18,31,0,7]],null,48);
  const profile=[
    [903,28,13,0,147,.64],[910,32,19,0,145,.63],[951,38,22,0,141,.7],[992,42,33,0,127,.78],[1039,47,44,0,103,.91],
    [1071,46,56,0,74],[1099,41,65,0,27],[1108,34,52,0,10],[1111,18,34,0,13]];
  loft(h,m.under,profile.map(([y,w,d,x,z,p])=>[y-2,w+2,d,x,z-1,p]),null,52);
  loft(h,m.edge,profile,null,56);
  const dome=group(h,'Polished brow',[0,1068,119],[-.874,0,0]);
  ellipsoid(dome,m.edge,[0,2,-20],[41,61,23]);
  ellipsoid(dome,m.under,[0,0,-4],[37,63,17]);
  ellipsoid(dome,m.skin,[0,0,0],[34,62,16]);
  const grille=group(h,'Lower sensor',[0,901,166],[-.06,0,0]);
  panel(grille,m.under,[[-28,1],[-21,17],[-12,27],[0,30],[12,27],[21,17],[28,1]],6,1.71,[0,0,-2],null,(x,y,z)=>[x,y,z-x*x*.014]);
  tube(grille,m.edge,[[-28,2,-5],[-17,23,0],[0,30,4],[17,23,0],[28,2,-5]],2.17);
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
    const p=group(visor,'Auxiliary sensor',[s*34,951,153],[0,s*.436,0]);
    panel(p,m.under,[[-10,-4],[7,-8],[13,7],[-9,10]],8,1.2);
    box(p,m.hot,[0,0,6],[10,5,4],1.1,[0,0,s*.27]);
  }
  return visor;
}
