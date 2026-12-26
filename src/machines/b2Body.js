import {metal} from './hardware.js';
import {formed} from './sheet.js';
import {group,box,cylinder,ring,loft,tube,sides,ellipsoid,surface,through,panel,patch,mix,clamp,tau} from '../model/geometry.js';
import {axial,linkage,pivot,bar,strut,port,vent,mast} from './hardware.js';

function abdomen(g,m) {
  const h=group(g,'B2 ventral bellows');
  // Overlapping flanges fade from a downward point to a rising arch.
  const row=(t,add=0)=>{
    const [y,w,d,z]=through([[518,43,54,-15],[557,85,86,-10],[626,93,92,-6],
      [683,100,98,0],[738,113,110,4],[790,118,116,8]],t,.94);
    return [y,w+add,d+add,0,z,1.33];
  };
  const slope=([x,y,z],{c})=>{
    const t=clamp((y-520)/243);
    return [x,y+32*Math.pow(Math.abs(c),3)*(2*t-1),z];
  };
  const n=15;
  const base=Array.from({length:24},(_,i)=>row(i/23,-1.25));
  loft(h,m.bearing,base,slope,48);
  for(let j=0;j<n;j++){
    const t=.108+j*.819/n;
    const lip=t+.819/n;
    loft(h,m.under,[row(t+.003,-.24),row(t+.012,1.16),row(lip-.007,1.95),row(lip,3.16)],slope,44);
    loft(h,m.edge,[row(lip-.012,1.93),row(lip-.009,3.34),row(lip-.002,3.32),row(lip,1.5)],slope,44);
    const [y,w,d,_x,z]=row(lip);
    const ty=y+32*(2*clamp((y-520)/243)-1);
    const [py,,pd,,pz]=row(t);
    const by=py+32*(2*clamp((py-520)/243)-1);
    box(h,m.under,[0,(ty+by)*.5,(d+z+pd+pz)*.5],[33,(ty-by)+2,15],1.18,[Math.atan2((d+z-pd-pz),ty-by),0,0]);
    box(h,m.edge,[0,ty,d+z+6],[30,3,4],.79);
  }
  // Pelvis cap rising toward the circular hip couplings.
  loft(h,m.edge,[[517,81,71,0,-9,1.21],[525,93,83,0,-8,1.31],[541,95,85,0,-8,1.31],[548,92,85,0,-8,1.29]],
    ([x,y,z],{c})=>[x,y+13-36*Math.pow(Math.abs(c),3),z],42);
  pivot(h,m,[0,529,-11],50,139,m.bearing,2);
  for(const s of sides) {
    for(let i=0;i<4;i++) cylinder(h,m.edge,[(37+11*i)*s,529,-11],(48-i),6,'x');
    ring(h,m.black,[s*73,529,-11],42,6.2,'x');
  }
}

function breastplate(g,m,pack) {
  const h=group(g,'Arched breastplate');
  const curved=([x,y,z],{c,j})=>[x,y+Math.pow(Math.abs(c),2.88)*Math.max(0,1-(y-700)/275)*145*(c>0?1:.48),z];
  const rows=[
    [705,134,129,0,-4],[708,138,134,0,-4],[721,140,136,0,-4],[757,146,136,0,-2],
    [800,155,135,0,0],[858,165,136,0,1],[917,167,132,0,1],[950,163,126,0,2],
    [991,151,117,0,2],[1025,126,102,0,0],[1062,90,75,0,-4],[1084,57,52,0,-6],[1090,20,29,0,-6]];
  // Inner impact shield and a free outer lip.
  const bottom=([x,y,z],{c})=>[x,y+Math.pow(Math.abs(c),3.25)*68*clamp((814-y)/142)*(c>0?1:.65),z];
  loft(h,m.bearing,[[684,123,103],[693,134,112],[728,137,118],[801,145,122],[918,143,121]],bottom,64);
  loft(h,m.edge,[[693,133,113],[698,134,115],[715,137,120],[759,142,124],[853,146,124]],bottom,76);
  loft(h,m.skin,rows,curved,88);
  loft(h,m.edge,[[703,135,129,0,-4],[704,138,135,0,-4],[707,139,135,0,-4],[711,138,135,0,-4]],curved,88);
  tube(h,m.edge,Array.from({length:53},(_,i)=>{const a=(i/52-.5)*Math.PI;return curved([139*Math.sin(a),706,135*Math.cos(a)-4],{c:Math.cos(a)});}),2.51);
  for(const s of sides) {
    const rib=group(h,'Side service hatch',[s*141,775,-3],[0,s*Math.PI/2,-.043*s]);
    ellipsoid(rib,m.under,[0,0,-.5],[72,88,15]);
    ellipsoid(rib,m.edge,[0,0,1.5],[69,83,15.5]);
    ellipsoid(rib,m.bearing,[0,-2,6.7],[45,63,11]);
    vent(rib,m,[0,0,17],34,44,6);
  }
  loft(h,m.bearing,[[747,37,22,0,103],[756,39,26,0,103],[772,36,24,0,104],[781,29,17,0,103]],null,44);
  loft(h,m.skin,[[767,37,24,0,105],[788,31,25,0,106],[805,20,23,0,106],[810,15,21,0,106],[813,9,18,0,106],[815,3,14,0,106]],null,44);
  for(const s of sides) {
    cylinder(h,m.bearing,[s*174,954,-4],58,62,'x');
    ring(h,m.black,[s*192,954,-4],51,6,'x');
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
  const beacon=group(h,'Status light',[143,951,89],[-.18,.517,.04]);
  cylinder(beacon,m.edge,[0,0,-3],13.2,9,'z');
  port(beacon,m,[0,0,3.5],11.8,m.hot,'z',m.bearing);
  ellipsoid(beacon,m.hot,[0,0,7],[6.27,6.27,3.3]);
  }
  // The dorsal access panel is defined separately from the chest.
  const spine=group(h,'Back mount',[0,0,0],[0,Math.PI,0]);
  loft(spine,m.edge,[[754,47,17,0,107,.62],[818,77,28,0,112,.55],[938,87,32,0,104,.55],[1014,66,27,0,92,.7],[1075,41,18,0,53]],null,36);
  box(spine,m.edge,[0,884,130],[85,96,15],2.42,[.065,0,0]);
  vent(spine,m,[0,884,138],68,79,10,[.065,0,0]);
  for(const s of sides) {
    bar(spine,m.under,[s*44,819,138],[s*49,958,130],6,7,1);
    port(spine,m,[s*28,803,136],7,m.bearing);
  }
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
