import {group,box,cylinder,surface,V,ring,tube,panel,ellipsoid,mix,through,sides,tau,clamp,loft} from '../model/geometry.js';
import {bar,barrel,axial,linkage,shaft,pivot,vent,strut,port,metal,tooling} from './hardware.js';
import {plating} from '../vehicles/panels.js';
import {flange,rivet} from '../vehicles/chassis.js';

// Four bladed walking vanes. The table describes height, spanwise
// deflection, distance from the central axle, width, and camber.
// The leading edge stays fair even as the foot is moved outboard.
const section=[
  [2,79,388,11,9],[62,78,392,18,12],[191,69,395,26,16],
  [302,57,383,34,19],[349,54,374,44,20],[413,47,366,68,27],
  [487,38,347,73,33],[655,21,291,83,38],[811,4,234,84,36],[906,-1,192,82,37],
  [981,-13,156,72,35],[1063,-24,117,55,27],[1165,-39,74,37,16],[1294,-52,19,4,4]
];
function vane(g,m,s,d,c) {
  const h=group(g,'Walking vane');
  h.scale.set(s,1,d);
  const step=c.legs==='stride'?s*d*118:c.legs==='wide'?136:0;
  const sweep=v=> {
    const [y,def,z,w,t]=through(section,v,.938);
    const weight=(1-clamp(y/862));
    return [y,451+def+weight*(c.legs==='wide'?59:0),z+step*weight*weight,w,t];
  };
  const face=(u,v,height=0)=>{
    const [y,x,z,w,t]=sweep(v);
    const k=2*u-1;
    return [x+w*k,y,z+t*(1-k*k*.891)+height];
  };
  const back=(u,v,height=0)=>{
    const [y,x,z,w,t]=sweep(v);
    const k=2*u-1;
    return [x+w*k,y,z-t*(.375+.072*Math.cos(k*Math.PI))+height];
  };
  const f=plating(h,face),b=plating(h,(u,v)=>back(1-u,v));
  surface(h,m.edge,26,88,(u,v)=>face(u,v));
  surface(h,m.under,17,65,(u,v)=>back(u,v),{reverse:true});
  for(const i of [0,1]) {
    surface(h,m.edge,66,2,(u,v)=>face(i,u).map((a,j)=>mix(a,back(i,u)[j],v)),{reverse:i===1});
    surface(h,m.edge,15,2,(u,v)=>face(u,i).map((a,j)=>mix(a,back(u,i)[j],v)),{reverse:i===0});
  }
  for(const [v0,v1,mat] of [[.291,.397,m.trim],[.4,.691,m.blue],[.694,.822,m.skin],[.825,.911,m.blue],[.913,.994,m.skin]]){
    f.tile(mat,.013,.983,v0,v1,5,8,7,6.4);
  }
  // The lower third is the weapon spar: a bare casting in two rails with a
  // dark slot between them, clamped into a collar at the end of the wing.
  for(const [a,b] of [[.02,.41],[.59,.98]]) {
    f.tile(m.steel,a,b,.007,.136,8,4,6,10);
    f.tile(m.steel,a,b,.144,.262,11,4,5,13);
  }
  f.tile(m.black,.41,.59,.012,.262,2.5,2,8,4);
  f.tile(m.under,.004,.996,.266,.288,13,12,1,15);
  for(const v of [.05,.095,.17,.225])for(const u of [.2,.8])rivet(h,m,f.sample(u,v,v<.14?9:12),4);
  // Raised armor strakes run the length of the wing on both edges.
  f.tile(m.trim,.687,.969,.311,.791,12,3,16,8);
  f.tile(m.navy,.013,.122,.301,.834,12,2,16,8);
  f.tile(m.edge,.74,.92,.44,.6,15,2,5,4);
  for(const u of [.227])f.line(m.under,u,.308,u,.784,5.5,1.27,24);
  for(const v of [.452,.607,.764]) {
    f.line(m.under,.13,v,.68,v,5.7,1.28,8);
    for(const u of [.09,.858])rivet(h,m,f.sample(u,v+.016,12.5),3.08);
  }
  for(let j=0;j<5;j++)f.line(m.edge,.011,.753+j*.011,.985,.753+j*.011,8.22,4.61,19);
  // Three tapered silver recognition chevrons sit under the waxed edge.
  for(let j=0;j<3;j++){
    surface(h,m.silver,10,9,(u,v)=>{
      const at=.445+.068*j+.066*u;
      const lo=.14;
      const hi=.65-.485*Math.abs(2*u-1);
      return f.sample(mix(lo,hi,v),at,8.5);
    },{reverse:true});
  }
  for(let k=0;k<3;k++)f.tile(m.edge,.11+k*.136,.17+k*.136,.818,.846,11,2,2,7);
  b.tile(m.under,.071,.934,.274,.82,4,9,33,8.3);
  for(let j=0;j<7;j++) {
    const v=.335+j*.061;
    b.tile(m.edge,.162,.863,v,v+.049,5.81,8,6,6);
  }
  // The lock runs down the inner side to a narrow black contact pad.
  const tread=plating(h,(u,v)=>{
    const t=1-u;
    const [y,x,z,w,r]=sweep(v*.33);
    const f=clamp(w*.47+5,9,25);
    return [x+(2*t-1)*f,y-2,z-r*.32-31*Math.sin(Math.PI*t)-4];
  });
  tread.tile(m.black,0,1,0,1,2.3,13,22,7);
  for(let k=0;k<8;k++){
    const v=.113+.094*k;
    tread.tile(k===7?m.edge:m.bearing,.147,.851,v,v+.051,12,6,3,12);
  }
  const claw=group(h,'Landing pad');
  for(const sign of sides){
    const path=Array.from({length:9},(_,j)=>back(.5+sign*.312,(j+1)*.033,-3));
    tube(claw,m.bearing,path,6);
  }
  const [,tx,tz]=sweep(0);
  box(claw,m.under,[tx,7,tz-17],[24,14,49],2.38);
  const row=group(h,'Pivot case',[453,824,218],[-.389,0,0]);
  panel(row,m.edge,[[-56,-136],[37,-142],[65,-61],[59,111],[13,142],[-43,125],[-62,39]],27,3.17,[0,0,-18]);
  panel(row,m.trim,[[-48,-94],[34,-96],[47,-34],[31,99],[-29,108],[-46,47]],16,2.1,[0,0,-33]);
  pivot(row,m,[0,0,-44],36,164,m.under,2);
  flange(row,m,[0,78,-46],24,13,'-z',m.edge,8);
  for(const y of [-79,63]) {
    bar(row,m.bearing,[-62,y,-21],[57,y,-21],18,42,2.03);
    for(const x of [-49,49])rivet(row,m,[x,y,-42],6);
  }
  const pc=[453,805,155];
  strut(h,m,pc,[452,847,38],25,.41,m.under);
  bar(h,m.bearing,[451,826,12],pc,73,54,3.53,[0,1,0]);
  pivot(h,m,pc,28,149,m.bearing,1);
  // Cannons follow the inside of the four legs.
  const muzzle=group(h,'Laser bank',[462,658,253],[1.223,0,0]);
  box(muzzle,m.bearing,[0,0,32],[73,36,207],3.13);
  for(const x of [-26,0,26]){
    cylinder(muzzle,m.under,[x,16,31],12,178,'z',10,22);
    for(const z of [41,76,111])ring(muzzle,m.edge,[x,16,z],12,2.34,'z',17);
    barrel(muzzle,m,[x,16,106],63,8,m.bearing,1.216);
  }
}

function core(g,m,c) {
  const h=group(g,'Wing box',[0,815,0]);
  const sections=[[-417,23,-6,13],[-386,68,-3,19],[-276,91,0,36],[-228,132,1,54],[-180,232,0,61],[-140,318,0,69],
    [-98,382,1,70],[-32,407,0,73],[41,402,0,69],[119,364,0,63],[218,271,-4,54],[288,144,-11,37],[311,63,-11,21],[315,19,-16,8]];
  const shape=(u,v,s)=>{
    const [z,w,y,d]=through(sections,v,.856);
    const k=u*2-1;
    return [k*w,y+s*(7+d*(1-k*k)*.986),z];
  };
  const top=plating(h,(u,v)=>shape(1-u,v,1));
  const belly=plating(h,(u,v)=>shape(u,v,-1));
  for(const [panel,s] of [[top,1],[belly,-1]]){
    surface(h,s>0?m.skin:m.under,38,68,(u,v)=>panel.sample(u,v));
    panel.tile(m.blue,.008,.992,.407,.477,6,26,4,8);
    panel.tile(m.trim,.412,.588,.068,.24,8,6,6,10);
    if(s>0)for(const [a,b] of [[.05,.4],[.6,.95]]) {
      // Thick cheek plates over the reactor and a dark leading edge.
      panel.tile(m.plate,a<.5?.05:.69,a<.5?.31:.95,.54,.7,9,6,6,11);
      // Stop short of the fixed lasers so both barrels stay clear.
      panel.tile(m.skin,a<.5?.07:.69,a<.5?.31:.93,.715,.86,7,6,5,9);
      panel.tile(m.edge,a<.5?.03:.52,a<.5?.48:.97,.885,.965,6,10,3,8);
      panel.tile(m.under,a<.5?.16:.72,a<.5?.28:.84,.585,.65,12,3,2,4);
      for(let i=0;i<4;i++)panel.tile(m.steel,a<.5?.17:.73,a<.5?.27:.83,.592+i*.014,.599+i*.014,15,2,1,4);
    }
    for(const a of [.364,.551,.831]) panel.line(m.under,.02,a,.98,a,2,1.4,28);
    for(const d of sides) {
      const p=(x,v,y=0)=>panel.sample(d>0?x:1-x,v,y);
      surface(h,s>0?m.edge:m.bearing,19,21,(u,v)=>p(mix(.042+.198*v,.218+.22*v,u),.484+.438*v,s>0?1.2:2),{reverse:d<0});
      for(const at of [.259,.266,.406]){
        const seam=Array.from({length:22},(_,i)=>p(at+i*.0032,.389+.473*i/21,3));
        tube(h,m.under,seam,1.2,false,6);
      }
      for(let j=0;j<2;j++)surface(h,m.silver,7,8,(u,v)=>p(.072+j*.11+u*.096,.417+v*(.051-.043*Math.abs(2*u-1)),8.6),{reverse:d<0});
    }
  }
  for(const i of [0,1]) {
    surface(h,m.bearing,62,2,(u,v)=>shape(i,u,v*2-1),{reverse:!!i});
    surface(h,m.bearing,26,2,(u,v)=>shape(u,i,v*2-1),{reverse:!i});
  }
  for(const s of sides){
    cylinder(h,m.under,[349*s,0,0],62,104,'x');
    pivot(h,m,[425*s,0,0],54,113,m.edge,2);
    const gun=group(h,'Forward laser',[s*96,49,159],[.143,0,0]);
    axial(gun,m.under,[[-82,17],[-28,22],[51,19],[67,13]],29);
    for(const j of [-51,-41,-31,31,45])ring(gun,m.bearing,[0,0,j],19.71,2.41,'z',23);
    barrel(gun,m,[0,0,59],c.guns==='out'?114:49,9,m.bearing,1.07);
    const motor=group(h,'Rear drive',[s*142,1,-168],[0,s*.117,0]);
    cylinder(motor,m.under,[0,0,-15],45,171,'z',36,31);
    port(motor,m,[0,0,-104],47,m.black,'-z',m.edge);
    ring(motor,m.bearing,[0,0,-59],43,6,'z',31);
    box(h,m.bearing,[s*91,-52,-4],[76,68,224],4.21);
    vent(h,m,[s*91,-86,-51],48,85,7,[Math.PI/2,0,0],m.under);
    tube(h,m.edge,[[s*208,-14,-169],[s*289,-17,-139],[s*366,-19,-68],[s*431,-26,-27]],11);
  }
  flange(h,m,[0,-84,-11],71,18,'-y',m.under,12);
  return h;
}
function headUnit(g,m,c) {
  const foot=[0,879,-39];
  const tilt=c.head==='low',height=tilt?982:1101;
  const axis=[0,height,49];
  const [rod,length]=linkage(g,'Sensor mast',foot,axis);
  box(rod,m.under,[0,length*.51,0],[83,length,47],4.42);
  for(const x of [-41,41]) {
    bar(rod,m.edge,[x,0,-16],[x,length,-16],8,18,1.76);
    bar(rod,m.bearing,[x*.73,0,27],[x*.73,length,27],11,11,2.18);
  }
  for(const p of [foot,axis])pivot(g,m,p,36,137,m.under,2);
  const h=group(g,'Sensor head',axis,[tilt?-.034:.072,c.head==='look'?.654:0,0]);
  const profile=[[-196,11,17,25],[-181,63,-5,53],[-148,101,-13,89],[-96,127,4,129],[-22,138,17,147],
    [51,141,19,146],[147,127,10,127],[213,115,3,107],[291,92,-14,68],[357,51,-32,14],[385,22,-42,-29],[389,9,-43,-34]];
  const map=(u,v)=>{
    const a=(.5-u)*Math.PI;
    const [z,w,b,t]=through(profile,v,.902);
    return [w*Math.sin(a),mix(b,t,Math.cos(a)),z];
  };
  const ex=plating(h,map);
  surface(h,m.skin,54,66,map);
  // Thin black returns at the lower edge and a central slot for the neck.
  function underside(u,v){
    const [x,,z]=map(u,v);
    return [x,map(0,v)[1]-2-12*Math.sin(u*Math.PI),z];
  }
  surface(h,m.under,54,66,underside,{reverse:true});
  for(const i of [0,1]){
    surface(h,m.edge,54,2,(u,v)=>map(u,i).map((x,j)=>j===1?mix(underside(u,i)[1],x,v):x),{reverse:i===1});
    surface(h,m.under,66,1,(u,v)=>map(i,u).map((x,j)=>j===1?x-2+v*2:x),{reverse:i===0});
  }
  ex.tile(m.navy,.003,.993,.21,.338,9,24,4,11);
  // Nose cap, a ridge between the eyes and crown plates that stand proud
  // of the recessed sensor slits.
  ex.tile(m.steel,.005,.995,.862,.983,6,24,6,8);
  ex.tile(m.plate,.474,.526,.35,.85,10,3,14,11);
  ex.tile(m.skin,.345,.655,.05,.2,8,12,5,10);
  for(const d of sides)for(const [a,b,lift] of [[.36,.57,9],[.585,.83,7]])
    ex.tile(m.plate,d>0?.335:.605,d>0?.395:.665,a,b,lift,3,7,lift+2);
  for(const y of [.138,.349,.538,.733,.857])ex.line(m.under,.008,y,.99,y,1.4,1.6,36);
  for(const d of sides) {
    const side=(u,v,r=0)=>ex.sample(d===1?u:1-u,v,r);
    plating(h,(u,v)=>side(mix(.009,.314-.129*v,d>0?u:1-u),.067+.641*v)).tile(m.blue,0,1,0,1,7,8,14,9);
    const path=[[.461,.43,.457],[.491,.422,.454],[.595,.42,.455],[.612,.383,.454],[.663,.39,.455],[.772,.405,.45],[.831,.423,.439],[.843,.432,.438]];
    const visor=(u,v,r)=>{
      const [t,a,b]=through(path,v,.333);
      return side(mix(a,b,u),t,r);
    };
    surface(h,m.hot,11,39,(u,v)=>visor(u,v,3.25),{reverse:d<0});
    for(const s of [0,1])tube(h,m.bearing,Array.from({length:33},(_,i)=>visor(s,i/32,4)),3.4);
    const cheek=group(h,'Sensor hinge',[d*115,17,-84],[0,d*1.41,0]);
    cylinder(cheek,m.under,[0,0,0],37,30,'z');
    port(cheek,m,[0,0,19],26,m.black,'z',m.edge);
  }
  return h;
}
export function vulture(g,m,c){
  tooling(m,0x93948d,0x606770,0x353a46,.452);
  // Matte fighter paint over bare weapon castings.
  Object.assign(m.skin,{metalness:.22,roughness:.58});
  m.plate=metal('Armor plate',0x7c7f7b,.6,.26,1.3);
  m.steel=metal('Weapon casting',0x76746e,.44,.62,1.25);
  m.blue=metal('Vulture blue',0x34466b,.53,.3,1.3);
  m.navy=metal('Hull stripe',0x263044,.5,.34,1.1);
  m.silver=metal('Wing markings',0xc4c7c4,.58,.14,1.4);
  m.trim=metal('Wing cap',0x84888a,.5,.3,1.43);
  const h=group(g,'Ground deployment');
  const weapon=core(h,m,c);
  for(const s of sides)for(const d of sides)vane(h,m,s,d,c);
  const head=headUnit(h,m,c);
  return {head,weapon};
}
