import {group,panel,ellipsoid,loft,box,cylinder,ring,tube,sides,surface,V,through,clamp,bell,tau,mix,hose} from '../model/geometry.js';
import {port,linkage,pivot,bar,strut,shaft,axial,vent,barrel,tooling,metal,mast} from './hardware.js';
import {facing,formed} from './sheet.js';

function dome(g,m,tall) {
  const base=group(g,'Three-sector command sphere');
  const layers=[[-162,53],[-147,102],[-116,142],[-76,166],[-49,177],[-14,184],[24,184],
    [56,176],[88,162],[111,146],[131,125],[148,101],[162,67],[170,36],[171,7]];
  const shell=loft(base,m.edge,layers,null,108);
  for(let k=0;k<18;k++) {
    const i=k*6, dark=k%6===2||k%6===4;
    const strip=(mat,bottom,top,range,height)=>facing(base,mat,shell,108,bottom,top,u=>i+(u-.5)*range,height,6);
    strip(dark?m.blue:m.skin,6,10,5.87,3.17);
    strip(m.skin,10,12,5.81,2.9);
    strip(m.edge,1,4,5.79,2.1);
    strip(m.under,3,7,.2,2.72);
    const band=group(base,'Equator',[0,0,0],[0,i*tau/108,0]);
    for(const s of sides) {
      cylinder(band,m.under,[s*11,104,151],3.67,5,'z',3.67,10);
      box(band,m.under,[s*10,32,185],[8,13,5],.83);
    }
  }
  for(const [y,r,t,mat] of [[-131,132,4,m.under],[-127,138,4,m.skin],[-65,173,6,m.bearing],[-51,179,6,m.bearing],[-37,182,6,m.bearing],
    [-19,184,3,m.under],[27,186,2,m.under],[132,125,2,m.under],[149,99,2,m.bearing],[163,67,2.21,m.bearing]])ring(base,mat,[0,y,0],r,t,'y',84);
  cylinder(base,m.skin,[0,5,0],188,41,'y',188,72);
  cylinder(base,m.edge,[0,166,0],53,15);
  cylinder(base,m.under,[0,174,0],42,4);
  cylinder(base,m.skin,[0,178,0],31,6);
  // Three arched, vertical range-finding apertures at 120 degrees.
  for(let k=0;k<3;k++) {
    const bay=group(base,'Optical alcove',[0,0,0],[0,k*tau/3,0]);
    const points=[[-40,-128],[-52,-68],[-51,-21],[-45,10],[-27,42],[-10,57],[0,59],[12,55],[31,39],[47,6],[53,-26],[52,-61],[42,-128]];
    const curve=(x,y,z)=>[x,y,z+187.2-.0025*x*x-.00305*y*y];
    formed(bay,m.under,points,22,curve);
    formed(bay,m.skin,points.map(([x,y])=>[x*.946,y*.978-3]),15,curve,[0,0,7]);
    formed(bay,m.black,points.map(([x,y])=>[x*.785,y*.925-10]),9,curve,[0,0,14]);
    for(let i=0;i<6;i++) {
      const y=-101+i*13;
      const z=207.5-y*y*.003;
      for(const s of sides)box(bay,m.bearing,[s*27,y,z-1.67],[18,6,7],.94,[.006*y,0,s*.028]);
    }
    const cell=group(bay,'Emitter',[0,-119,158],[.599,0,0]);
    port(cell,m,[0,0,0],21,m.hot,'z',m.bearing);
    ellipsoid(cell,m.hot,[0,0,8],[10,10,5],undefined,20);
    if(!tall)port(bay,m,[0,96,157],16,m.under,'z',m.edge);
    const back=group(bay,'Radiator',[0,0,0],[0,Math.PI,0]);
    vent(back,m,[0,78,169],51,32,4,[-.426,0,0]);
    for(const s of sides) {
      bar(back,m.under,[s*33,61,178],[s*33,96,159],4,5,.93);
      cylinder(back,m.metal,[s*24,3,187],4,6,'z',4,8);
    }
  }
  return base;
}
function mount(g,m,angle,tall,spread) {
  const h=group(g,'Independent gun mount',[0,-194,0],[0,angle,0]);
  const yoke=group(h,'Gun yoke',[0,0,119]);
  pivot(yoke,m,[0,0,0],31,94,m.brass,2);
  box(yoke,m.bearing,[0,25,-14],[68,42,71],2.13);
  for(const s of sides) {
    bar(yoke,m.under,[s*36,1,2],[s*56,59,-25],14,20,1.66);
    strut(yoke,m,[s*39,-8,-11],[s*44,1,84],10,.44,m.brass);
  }
  const gun=group(yoke,'Laser cannon',[0,0,0],[spread?.233:.03,0,0]);
  axial(gun,m.bearing,[[-29,20],[-18,28],[18,26],[31,24],[72,23],[84,16]],28);
  const L=tall?324:219;
  barrel(gun,m,[0,0,64],L-40,tall?10:13,m.bearing,tall?.782:1.31);
  for(const [z,r,dy] of [[48,26,7],[78,19,7],[L*.61,17,12],[L*.91,18,11]])cylinder(gun,m.brass,[0,0,z],r,dy,'z');
  if(!tall) {
    cylinder(gun,m.edge,[0,0,L-22],23,79,'z',21);
    cylinder(gun,m.bearing,[0,0,L+18],24,10,'z');
    port(gun,m,[0,0,L+23],18,m.light,'z',m.under);
    tube(gun,m.bearing,[[0,23,L-56],[0,24,L-26],[0,37,L+7]],3.74);
  }
  tube(gun,m.brass,[[21,13,-9],[46,29,20],[58,2,82],[48,0,L*.52],[17,7,L*.64]],3.6);
  for(const s of sides)bar(gun,m.brass,[s*24,4,39],[s*45,37,54],9,9,1.12);
  return h;
}
function hub(g,m) {
  const h=group(g,'Neck and power distributor');
  loft(h,m.under,[[-41,59],[-21,93],[29,95],[56,89],[93,76],[123,91],[151,106]],null,40);
  for(const [y,r,l,mat] of [[-29,72,16,m.edge],[0,101,32,m.blue],[43,94,22,m.under],[58,81,11,m.bearing],
    [77,86,13,m.edge],[99,82,14,m.bearing],[128,90,9,m.brass],[159,113,28,m.edge],[181,121,22,m.blue],[219,103,38,m.bearing]]) {
    cylinder(h,mat,[0,y,0],r,l);
  }
  for(let i=0;i<12;i++) {
    const post=group(h,'Spine rod',[0,0,0],[0,i*tau/12,0]);
    strut(post,m,[0,135,82],[0,221,123],7,.47,m.under);
    box(post,m.bearing,[0,-8,99],[13,27,16],1.11);
  }
  for(let i=0;i<3;i++) {
    const bracket=group(h,'Hip mount',[0,0,0],[0,i*tau/3+Math.PI,0]);
    box(bracket,m.blue,[0,9,107],[96,42,69],4.08);
    cylinder(bracket,m.under,[0,32,130],38,33);
    pivot(bracket,m,[0,62,130],40,85,m.bearing,1);
  }
  return h;
}

function leg(g,m,index,tall,H) {
  const h=group(g,'Walking arm '+(index+1),[0,0,0],[0,index*tau/3+Math.PI,0]);
  const hip=[0,H+62,130];
  const lower=[0,H-(tall?158:176),tall?294:314];
  const upper=[0,H+(tall?109:183),tall?534:455];
  const heel=[0,181,tall?764:718];
  const [u,L]=linkage(h,'Upper armature',lower,hip);
  const plate=(mount,mat,points,t,x=0,r=2)=>panel(mount,mat,points,t,r,[x,0,0],[0,-Math.PI/2,0]);
  box(u,m.under,[0,L*.489,0],[55,L,48],4.88);
  plate(u,m.skin,[[-19,-82],[14,-84],[19,-12],[31,62],[27,L-30],[44,L-4],[33,L+17],[-21,L+29],[-52,L-13],[-34,L-114]],64);
  for(const s of sides){
    plate(u,m.edge,[[-31,55],[6,52],[14,L-26],[-27,L-32]],4,s*32,.97);
    box(u,m.under,[s*35,L*.49,-14],[4,L*.44,5],1.18);
    for(let j=0;j<3;j++)box(u,m.skin,[s*32,L-71-j*13,-22],[11,7,35],1.15);
  }
  const [shin,N]=linkage(h,'Inner blade',lower,upper);
  pivot(h,m,lower,34,91,m.blue,1);
  bar(shin,m.under,[0,6,-1],[0,N,6],46,37,2.4);
  const shape=[[-16,29],[15,29],[28,81],[16,N-143],[29,N-82],[32,N-2],[-29,N-3],[-23,N-61],[-17,137],[-25,97]];
  plate(shin,m.skin,shape,51);
  for(const s of sides) {
    bar(shin,m.edge,[s*26,79,-6],[s*26,N-71,-1],6,9,1.07);
    plate(shin,m.edge,[[21,N-58],[27,N-33],[29,N-3],[-26,N-8],[-23,N-76]],4,27*s,1.16);
    strut(shin,m,[s*18,35,-14],[s*16,N-61,-19],7,.26,m.bearing);
  }
  pivot(h,m,upper,38,81,m.blue,2);
  const [stilt,R]=linkage(h,'Outer blade',heel,upper);
  const outline=[[-34,2],[36,5],[28,101],[9,R*.42],[12,R-135],[41,R-85],[30,R+95],[9,R+116],[-39,R-12],[-25,R-79],[-16,189],[-28,91]];
  plate(stilt,m.skin,outline,54);
  plate(stilt,m.edge,[[34,R-63],[27,R+37],[21,R+143],[-9,R+87],[-16,R+39]],31);
  for(const s of sides) {
    plate(stilt,m.edge,[[-34,5],[31,8],[28,85],[-24,145]],4,s*28,1.32);
    plate(stilt,m.skin,[[-24,36],[19,35],[12,74],[-21,99]],3,s*32,1);
    box(stilt,m.edge,[s*26,R*.47,-1],[7,R*.4,26],1.52);
    for(const y of [63,77])cylinder(stilt,m.under,[s*35,y,-7],4,5,'x',4,10);
  }
  for(let j=0;j<14;j++) {
    const y=R-119-j*8;
    box(stilt,m.under,[0,y,-26],[36,4,16],.81);
  }
  pivot(h,m,heel,35,88,m.blue,2);
  const f=group(h,'Pincer foot',heel);
  plate(f,m.under,[[-61,77],[-42,61],[38,-15],[18,-57],[-35,-43],[-43,-19]],67);
  pivot(f,m,[0,-34,21],24,83,m.bearing,0);
  plate(f,m.skin,[[-9,-47],[21,-24],[61,-41],[78,-85],[87,-149],[91,-177],[43,-177],[51,-124],[29,-91]],44);
  plate(f,m.edge,[[-20,-8],[-55,-10],[-72,-55],[-64,-136],[-48,-160],[-11,-178],[-9,-165],[-41,-124],[-45,-61]],29);
  for(const s of sides) {
    plate(f,m.edge,[[23,-42],[53,-57],[77,-113],[46,-100],[4,-56]],4,s*24,1);
    for(let j=0;j<4;j++)box(f,m.under,[s*22,-160+10*j,69],[6,5,33-j*2],1.06);
  }
  box(f,m.under,[0,-178,69],[51,6,48],1.3);
  pivot(f,m,[0,-37,-35],11,71,m.skin,1);
  strut(f,m,[0,-39,-16],[0,-108,-51],9,.33,m.gun);
}
export function tri(g,m,c) {
  const tall=c.chassis==='large';
  tooling(m,0xb4b7b9,0x80878f,0x444850,.49);
  m.blue=metal('Oxide steel',0x3d475e,.385,.59,.98);
  const center=tall?556:484;
  hub(group(g,'Leg carrier',[0,center,0]),m);
  const h=group(g,'Rotating battery',[0,center+371,0],[0,c.direction==='staggered'?.365:0,0]);
  const head=dome(h,m,tall);
  let weapon;
  for(let i=0;i<3;i++) {
    const cannon=mount(h,m,i*tau/3,tall,c.direction==='staggered'&&i!==1);
    if(i===0)weapon=cannon;
    leg(g,m,i,tall,center);
  }
  return {head,weapon};
}
