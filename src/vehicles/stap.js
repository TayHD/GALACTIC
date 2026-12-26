import {group,box,ring,cylinder,ellipsoid,surface,loft,panel,tube,through,sides,tau,V} from '../model/geometry.js';
import {barrel,axial,strut,bar,shaft,pivot,port,tooling,metal,linkage,vent} from '../machines/hardware.js';
import {facing,formed} from '../machines/sheet.js';
import {b1Head} from '../machines/b1Head.js';
import {b1Arm,b1Legs} from '../machines/b1Limbs.js';
import {trunk,backpack} from '../machines/b1.js';
import {crewMaterials,curledHand} from './droidCrew.js';
import {rivet,fasteners,chine,flange} from './chassis.js';

// Standing B1, riding slightly behind the hull. Both feet use the
// same inclined frame as the footplates and accelerator cranks.
function pilot(g,c) {
  const grip={},heel={},pitch=-.205;
  const h=group(g,'STAP pilot',[0,413,-265]);
  const scale=.847,occupied=c.crew!=='empty';
  h.scale.setScalar(scale);
  const ankle=s=>[s*191,76,41],knee=s=>[s*182,306,146];
  const m=crewMaterials(c);
  if(occupied) {
    trunk(h,m);
    if(c.crew==='pack')backpack(h,m,{pack:'receiver'});
    b1Head(h,m,{optic:'none'},[0,1023,30],.121,.312);
    b1Legs(h,m,{ankle,knee,yaw:.049,pitch});
  }
  for(const s of sides) {
    const wrist=[s*213,653,246];
    if(occupied) {
      b1Arm(h,m,s,wrist,[s*1.077,-.52,-.24]);
      curledHand(h,m,s,wrist,[.061,0,0]);
    }
    grip[s]=V(...wrist).add(V(0,-15,39)).multiplyScalar(scale).add(h.position).toArray();
    heel[s]=V(0,-62,43).applyAxisAngle(V(1,0,0),pitch).add(V(...ankle(s))).multiplyScalar(scale).add(h.position).toArray();
  }
  return {grip,heel,pitch};
}
function fin(g,m,heel,pitch) {
  const keel=group(g,'Ventral keel');
  const edge=[[93,6,11,0,-56],[106,13,21,0,-51],[151,17,36,0,-41],[211,21,50,0,-24],[262,25,65,0,-7],[346,34,92,0,21],[433,38,119,0,37],
    [521,49,121,0,52],[612,63,123,0,53],[677,75,137,0,49],[729,73,138,0,52],[774,61,91,0,95],[816,41,57,0,132],
    [852,18,27,0,158],[872,8,10,0,172],[875,2,3,0,174]];
  const contour=([x,y,z],{s,c,j})=>[x*(1-.335*Math.max(c,0)),y,z];
  const body=loft(keel,m.skin,edge,contour,64);
  facing(keel,m.edge,body,64,0,14,(u,v)=>(u-.5)*(3+1.68*v),1.34,7);
  facing(keel,m.under,body,64,1,12,u=>32+(u-.5)*6,1.14,9);
  for(const s of sides){
    const d=group(keel,'Footrest hinge');
    d.scale.x=s;
    facing(keel,m.edge,body,64,3,11,u=>s*12+u*.39,1.31,3);
    panel(d,m.edge,[[98,117],[97,218],[73,246],[33,236],[18,184],[56,112]],6,1.7,[13,0,0],[0,Math.PI/2,0]);
    const [x,y,z]=heel[s];
    const pad=group(keel,'Accelerator',[x,y,z],[pitch,s*.049,0]);
    box(pad,m.bearing,[0,-12,0],[73,21,171],6.83);
    box(pad,m.black,[0,-2,0],[65,9,162],3.36);
    box(pad,m.edge,[0,10,78],[73,26,14],2.11);
    for(let j=-3;j<=3;j++)box(pad,m.gun,[0,1,19*j],[59,5,8],1.44);
    const a=[Math.abs(x),y-29,z];
    pivot(d,m,a,16.81,67,m.bearing,1);
    const start=[149,386,-49];
    bar(d,m.under,start,a,21,32,2.33,[0,1,0]);
    strut(d,m,[154,401,-42],[164,y-31,z+59],9.65,.441,m.edge);
    pivot(d,m,start,14,48,m.bearing,1);
    const wing=[[11,-97],[228,-123],[281,-69],[263,-51],[52,-3],[12,46]];
    formed(d,m.skin,wing,13,(x,y,z)=>[x,y,z-.083*x+.00041*x*x],[0,403,-8],[Math.PI/2,0,0],6);
    bar(d,m.edge,[31,404,18],[246,394,-71],11,17,1.55,[0,1,0]);
    bar(d,m.edge,[34,401,-90],[197,396,-102],12,13,1.67,[0,1,0]);
    tube(d,m.under,[[18,408,-42],[103,406,-26],[149,382,-49]],4);
    bar(d,m.under,[43,385,-62],[177,386,-47],17,18,2);
    bar(d,m.edge,[148,390,-100],[193,392,-51],15,17,2.16,[0,1,0]);
    for(let j=0;j<5;j++)rivet(d,m,[71+28*j,412-j*1.9,-76],3.16,'y');
  }
  return keel;
}
function engine(g,m,s,power) {
  const h=group(g,'Repulsor turbine',[s*106,691,55],[0,s*.082,0]);
  axial(h,m.skin,[[-126,24],[-108,44],[-94,56],[-59,62],[44,61],[69,57],[82,52],[82,49],[57,43]],52,null,false);
  for(const z of [-83,-54,37,65])ring(h,m.under,[0,0,z],z<-74?57:z>59?57:61,2.12,'z',40);
  ring(h,m.edge,[0,0,78],52,3.53,'z',44);
  cylinder(h,m.black,[0,0,48],51,13,'z');
  for(let j=0;j<12;j++){
    const vane=group(h,'Vane',[0,0,60],[0,0,tau*j/12]);
    box(vane,m.bearing,[0,32,0],[8,29,7],1.3,[0,.226,.317]);
    if(j%2===0) {
      box(vane,m.under,[0,60,-46],[11,6,118],1.84);
      box(vane,m.edge,[0,63,-46],[7,4,96],1.75);
      rivet(vane,m,[0,66,-83],3.11,'y');
    }
  }
  ellipsoid(h,power?m.globe:m.bearing,[0,0,54],[41,41,18]);
  port(h,m,[0,0,74],17,power?m.amber:m.black,'z',m.brass);
  port(h,m,[0,0,-121],29,m.black,'-z',m.edge);
  return h;
}
function bridge(g,m,controls,c){
  const h=group(g,'Steering head');
  const base=group(h,'Linkage',[0,734,27],[-.358,0,0]);
  bar(base,m.bearing,[0,-31,0],[0,327,0],89,59,8.51);
  for(const s of sides) {
    bar(base,m.under,[s*31,3,-46],[s*43,307,-26],18,22,2.46);
    strut(base,m,[s*28,34,23],[s*41,295,43],16,.397,m.bearing);
    for(const y of [74,146,204])box(base,m.gun,[s*32,y,-1],[34,17,89],2.47);
    tube(base,m.black,[[s*24,46,-9],[s*62,119,-17],[s*65,225,0],[s*37,253,31]],6.5);
  }
  pivot(base,m,[0,283,0],47,155,m.bearing,2);
  const w=group(h,'Blaster cowl',[0,1043,34],[c.bearing==='up'?-.141:.011,0,0]);
  // The narrow leading chine wraps around the exposed gun cylinders.
  chine(w,m.under,[[-125,0,-24,24,109,11,14],[-16,0,-43,39,142,22,17],[89,0,-41,36,116,14,15],[135,0,-33,17,96,16,9]]);
  const hood=loft(w,m.skin,[[-14,159,161,0,-5,.686],[-7,163,165,0,-6,.73],[3,162,163,0,-6,.72],[34,141,153,0,-15,.711],
    [59,113,121,0,-17,.841],[74,79,82,0,-25,.946],[82,32,49,0,-31],[85,8,14,0,-37]],([x,y,z],{c,j})=>[x,y+Math.max(0,(Math.abs(x)-87))*(j<2?-.105:0),z+Math.pow(Math.max(c,0),4)*38],68);
  for(const s of sides){
    facing(w,m.edge,hood,68,0,6,(u,v)=>s*(3+4.6*v)+u*.39,1.73,3);
    facing(w,m.under,hood,68,0,7,u=>s*21+u*.37,1.14,2);
    const gun=group(w,'Twin blaster',[s*141,8,61]);
    cylinder(gun,m.gun,[0,0,71],26,178,'z');
    cylinder(gun,m.edge,[0,0,61],28,67,'z');
    for(let j=0;j<8;j++)ring(gun,m.bearing,[0,0,96+j*7],23,3,'z',24);
    barrel(gun,m,[0,0,123],175,11.41,m.metal,1.17);
    for(const k of [-1,1]){
      const d=group(gun,'Muzzle guard',[0,0,0],[0,0,k===1?0:Math.PI]);
      tube(d,m.skin,[[0,10,225],[0,20,232],[0,22,257],[0,13,281],[0,8,293]],5.6,false,8);
    }
    const point=controls.grip[s];
    const [x,y,z]=point;
    cylinder(h,m.bearing,[x,y,z],8.01,88,'x');
    cylinder(h,m.black,point,10.7,56,'x');
    for(const q of [s*39,-s*37])cylinder(h,m.edge,[x+q,y,z],13,9,'x');
    bar(h,m.under,[x-s*36,y,z],[s*107,1021,31],16,23,2.31);
    tube(h,m.black,[[x-s*36,y,z],[s*127,y-31,z+14],[s*64,989,12]],4.84);
    box(h,m.under,[x-s*36,y+7,z],[19,34,29],3.1);
  }
  box(w,m.bearing,[0,-23,152],[137,46,39],7.49);
  vent(w,m,[0,-22,173],116,36,6,[0,0,0],m.under);
  for(let j=-5;j<=5;j++)box(w,m.gun,[j*11,-22,176],[5,37,6],1.01);
  tube(w,m.edge,[[-139,-11,74],[-103,-13,127],[-55,-12,170],[0,-8,196],[55,-12,170],[103,-13,127],[139,-11,74]],4.42);
  for(const x of [-104,104]) {
    rivet(w,m,[x,29,99],5.79,'y');
    bar(w,m.bearing,[x,-14,58],[x,-14,126],11,11,1.68,[0,1,0]);
  }
  bar(w,m.edge,[-86,-18,142],[86,-18,142],6,9,1.31);
  for(const s of sides)bar(w,m.under,[s*63,-13,135],[s*57,-49,124],15,14,1.41);
  return w;
}

export function stap(g,m,c) {
  tooling(m,0xb78151,0xd1a16a,0x684b35,.43);
  m.globe=metal('Repulsor glow',0xe3b169,.254,.146,.16,0xd48c26);
  const controls=pilot(g,c);
  fin(g,m,controls.heel,controls.pitch);
  for(const s of sides)engine(g,m,s,c.drive==='on');
  const weapon=bridge(g,m,controls,c);
  return {head:weapon,weapon};
}
