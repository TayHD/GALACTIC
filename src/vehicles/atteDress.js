import {group,box,cylinder,ring,tube,panel,ellipsoid,sides,tau,mix,V} from '../model/geometry.js';
import {axial,bar,port,shaft,strut,vent} from '../machines/hardware.js';
import {hatch,rivet} from './chassis.js';
import {lap} from './lapped.js';

// Second layer of armor and fittings over the folded hull of the AT-TE.
// `f(u,v,h)` comes from the plate below. u runs along the hull and v from
// the lower fold to the upper one. Everything stays inside its own cell,
// so the main folds and their open seams keep the measured outline.
const base=5;
export function skinOf(f) {
  const at=(u,v,d)=>f(u,v,base+d),p=(...q)=>V(...at(...q));
  const du=p(.6,.5,0).sub(p(.4,.5,0)),dv=p(.5,.6,0).sub(p(.5,.4,0)),n=p(.5,.5,1).sub(p(.5,.5,0));
  const reverse=du.clone().cross(dv).dot(n)<0;
  const wide=p(1,.5,0).distanceTo(p(0,.5,0)),tall=p(.5,1,0).distanceTo(p(.5,0,0));
  return {at,reverse,wide,tall};
}
function plate(g,mat,s,cell,lift=3,o={}) {
  lap(g,mat,s.at,cell,{lift,gap:1.5,n:4,m:4,reverse:s.reverse,...o});
}
function screws(g,m,s,[u0,u1,v0,v1],d,r=2.5) {
  const a=7/s.wide,b=7/s.tall;
  for(const u of [u0+a,u1-a])for(const v of [v0+b,v1-b])rivet(g,m,s.at(u,v,d),r,'x');
}
// Slats stand in a raised frame. The well between them stays dark.
function louvers(g,m,s,[u0,u1,v0,v1],n,upright=true) {
  const h=group(g,'Louver bank');
  plate(h,m.edge,s,[u0,u1,v0,v1],3.4,{gap:.4});
  const a=6/s.wide,b=6/s.tall,U=[u0+a,u1-a],W=[v0+b,v1-b];
  plate(h,m.black,s,[...U,...W],4.1,{gap:.2,n:1,m:1});
  for(let i=0;i<n;i++) {
    const t=(i+.5)/n;
    if(upright)bar(h,m.edge,s.at(mix(...U,t),W[0],6),s.at(mix(...U,t),W[1],6),s.wide*(U[1]-U[0])/n*.5,4,.7);
    else bar(h,m.edge,s.at(U[0],mix(...W,t),6),s.at(U[1],mix(...W,t),6),s.tall*(W[1]-W[0])/n*.5,4,.7);
  }
}
// A bay with its cover off: bottles, a pipe loop and a junction block
// behind a deep coaming.
function openBay(g,m,s,[u0,u1,v0,v1]) {
  const h=group(g,'Service bay'),a=7/s.wide,b=7/s.tall;
  plate(h,m.black,s,[u0,u1,v0,v1],1.4,{gap:.3,n:1,m:1});
  for(const [x0,x1,y0,y1] of [[u0,u1,v0,v0+b],[u0,u1,v1-b,v1],[u0,u0+a,v0+b,v1-b],[u1-a,u1,v0+b,v1-b]])
    plate(h,m.edge,s,[x0,x1,y0,y1],9,{gap:.2,n:2,m:2});
  const u=t=>mix(u0+a*1.6,u1-a*1.6,t),v=t=>mix(v0+b*1.6,v1-b*1.6,t),r=Math.min(6.5,s.wide*(u1-u0)*.085);
  for(const t of [.1,.32]) {
    shaft(h,m.edge,s.at(u(t),v(.12),4),s.at(u(t),v(.84),4),r,r,14);
    for(const k of [.24,.68])shaft(h,m.under,s.at(u(t),v(k),4),s.at(u(t),v(k+.05),4),r*1.2,r*1.2,14);
    shaft(h,m.bearing,s.at(u(t),v(.84),4),s.at(u(t),v(.93),4),r*.5,r*.5,10);
  }
  tube(h,m.copper??m.bearing,[s.at(u(.52),v(.04),4),s.at(u(.52),v(.6),4),s.at(u(.62),v(.76),5),s.at(u(.93),v(.76),4)],3,false,8);
  tube(h,m.gun,[s.at(u(.63),v(.04),4),s.at(u(.63),v(.42),5),s.at(u(.74),v(.55),5),s.at(u(.93),v(.55),4)],3,false,8);
  lap(h,m.bearing,s.at,[u(.72),u(.95),v(.08),v(.4)],{lift:8,gap:.3,n:2,m:2,reverse:s.reverse});
  for(const t of [.16,.3])rivet(h,m,s.at(u(.83),v(t),8),2.4,'x',m.amber);
}
function access(g,m,s,cell,mat) {
  const h=group(g,'Access panel'),[u0,u1,v0,v1]=cell;
  plate(h,m.under,s,cell,2.4,{gap:.2,n:1,m:1});
  plate(h,mat,s,cell,5.2,{gap:3});
  screws(h,m,s,[u0+4/s.wide,u1-4/s.wide,v0+4/s.tall,v1-4/s.tall],5.8);
  const um=mix(u0,u1,.5),w=Math.min(.18,11/s.wide),y=mix(v0,v1,.3);
  tube(h,m.bearing,[s.at(um-w,y,5),s.at(um-w*.8,y,10),s.at(um+w*.8,y,10),s.at(um+w,y,5)],1.9,false,6);
}
function rail(g,m,s,a,b,d=9) {
  const h=group(g,'Grab rail');
  const p=t=>[mix(a[0],b[0],t),mix(a[1],b[1],t)];
  tube(h,m.bearing,[s.at(...a,3),s.at(...p(.05),d),s.at(...p(.95),d),s.at(...b,3)],2.8,false,8);
}

// Recipes by section, station and face. No two neighbors repeat.
export function dressCell(h,m,f,{rear,j,face}) {
  const s=skinOf(f),k=(rear?'r':'f')+j+face;
  switch(k) {
    // Forward shoulders beside the cannon.
    case 'f01':break;
    case 'f00':plate(h,m.panel,s,[.1,.9,.12,.86]);rail(h,m,s,[.2,.5],[.8,.5]);break;
    case 'f10':louvers(h,m,s,[.1,.62,.16,.84],6);plate(h,m.patch,s,[.68,.93,.16,.84]);break;
    case 'f20':plate(h,m.skin,s,[.07,.93,.52,.9]);access(h,m,s,[.12,.7,.1,.46],m.edge);break;
    case 'f30':plate(h,m.skin,s,[.08,.9,.12,.86]);break;
    case 'f11':
      plate(h,m.patch,s,[.12,.9,.63,.93]);screws(h,m,s,[.12,.9,.63,.93],3);
      louvers(h,m,s,[.14,.88,.33,.58],7);
      plate(h,m.skin,s,[.1,.9,.05,.28]);break;
    case 'f21':
      plate(h,m.skin,s,[.08,.92,.72,.95]);
      openBay(h,m,s,[.14,.88,.28,.68]);
      plate(h,m.edge,s,[.08,.92,.05,.23]);screws(h,m,s,[.08,.92,.05,.23],3);break;
    case 'f31':
      plate(h,m.edge,s,[.08,.45,.1,.9]);access(h,m,s,[.5,.92,.42,.9],m.skin);
      plate(h,m.patch,s,[.5,.92,.1,.38]);break;
    // Lower skirt. Kick plates and drains take the ground dirt.
    case 'f02':case 'f22':case 'r12':case 'r32':
      plate(h,m.edge,s,[.06,.94,.3,.93]);plate(h,m.under,s,[.06,.94,.08,.24]);
      for(let i=0;i<4;i++)bar(h,m.black,s.at(.2+i*.17,.44,3.5),s.at(.27+i*.17,.76,3.5),5,2,.4);break;
    case 'f12':case 'r22':
      access(h,m,s,[.1,.56,.2,.88],m.edge);plate(h,m.edge,s,[.62,.92,.2,.88]);break;
    case 'r02':case 'r42':plate(h,m.edge,s,[.07,.93,.16,.9]);break;
    // Rear shoulders. Rails lead aft from the drive to the hatch.
    case 'r00':plate(h,m.skin,s,[.12,.92,.14,.86]);break;
    case 'r10':louvers(h,m,s,[.08,.92,.18,.82],8);break;
    case 'r20':plate(h,m.patch,s,[.07,.46,.14,.86]);plate(h,m.skin,s,[.52,.93,.14,.86]);rail(h,m,s,[.56,.5],[.9,.5]);break;
    case 'r30':access(h,m,s,[.08,.46,.14,.86],m.skin);louvers(h,m,s,[.54,.92,.16,.84],4);break;
    case 'r40':plate(h,m.panel,s,[.1,.88,.13,.86]);break;
    // Rear flank around the two recognition bars.
    case 'r01':plate(h,m.skin,s,[.1,.92,.55,.92]);louvers(h,m,s,[.16,.86,.14,.48],6);break;
    case 'r11':
      plate(h,m.skin,s,[.56,.95,.52,.93]);access(h,m,s,[.57,.94,.12,.46],m.edge);break;
    case 'r21':
      plate(h,m.patch,s,[.56,.95,.6,.93]);plate(h,m.skin,s,[.56,.95,.09,.54]);screws(h,m,s,[.56,.95,.09,.54],3);break;
    case 'r31':
      plate(h,m.edge,s,[.07,.93,.74,.94]);openBay(h,m,s,[.12,.9,.36,.7]);
      plate(h,m.skin,s,[.07,.93,.07,.31]);break;
  }
}

// Deck fittings on the central ridge. The play camera looks down on these.
export function dressRidge(g,m,f,{rear,j}) {
  const s=skinOf(f),h=group(g,'Deck fittings');
  const top=(u,v,d)=>s.at(u,v,d);
  if(!rear)return;
  if(j===0) {
    // Twin engine grilles forward of the stern plate.
    for(const [a,b] of [[.12,.46],[.54,.88]])louvers(h,m,s,[a,b,.16,.84],6);
  } else if(j===1) {
    plate(h,m.patch,s,[.14,.86,.62,.9]);screws(h,m,s,[.14,.86,.62,.9],3);
    for(const x of [.3,.7]) {
      const lid=group(h,'Roof hatch',top(x,.32,3));
      lid.quaternion.setFromUnitVectors(V(0,1,0),V(...top(x,.32,4)).sub(V(...top(x,.32,3))).normalize());
      hatch(lid,m,24,false);
    }
  } else if(j===3) {
    plate(h,m.skin,s,[.1,.44,.12,.88]);plate(h,m.skin,s,[.56,.9,.12,.88]);
    rail(h,m,s,[.18,.25],[.18,.75]);rail(h,m,s,[.82,.25],[.82,.75]);
  } else if(j===4)plate(h,m.panel,s,[.12,.88,.18,.82],4);
}

// Four stacks, tied-down stores and running lamps on the rear hull.
export function rearDeck(g,m) {
  for(const s of sides) {
    const side=group(g,'Stern equipment');side.scale.x=s;
    for(const [i,z] of [-420,-468].entries()) {
      const stack=group(side,'Exhaust stack',[180+i*2,806-i*9,z],[-.12,0,-.62]);
      cylinder(stack,m.under,[0,2,0],21,9,'y',19,24);
      cylinder(stack,m.bearing,[0,19,0],13,31,'y',12,24);
      for(const y of [12,20,28])ring(stack,m.edge,[0,y,0],13.4,1.7,'y',22);
      cylinder(stack,m.black,[0,35,0],10,2,'y',10,20);
      ring(stack,m.gun,[0,35,0],12,2.4,'y',22);
      box(stack,m.edge,[0,43,-7],[22,3,17],.9,[.4,0,0]);
    }
    // Stores rest in a tray between the rail and the ridge.
    const tray=group(side,'Stowage tray',[179,829,-262],[-.03,0,-.86]);
    box(tray,m.under,[0,2,0],[62,5,104],1.2);
    for(const z of [-50,50])box(tray,m.edge,[0,8,z],[62,11,4],1);
    box(tray,m.webbing,[-9,17,-24],[37,25,41],2.4);
    box(tray,m.patch,[-7,15,23],[42,21,40],2);
    box(tray,m.edge,[-7,27,23],[36,3,34],1);
    for(const z of [-35,-13,14,33])tube(tray,m.black,[[-29,4,z],[-28,30,z],[12,30,z],[17,4,z]],1.9,false,6).userData.relief=null;
    cylinder(tray,m.bearing,[22,12,0],7,88,'z',7,16);
    // Hazard strip and marker lamp beside the main drive.
    const lamp=group(side,'Running lamp',[292,561,-352],[0,Math.PI/2,0]);
    box(lamp,m.under,[0,0,2],[46,17,9],2);
    box(lamp,m.warning,[-9,0,7],[21,9,3],.8);
    box(lamp,m.hot,[13,0,7],[13,9,3],.8);
  }
}

// Power and coolant lines cross the open waist over the bellows. Both
// hull halves share one carrier, so the lines need no flex joint.
export function waistLines(g,m) {
  const h=group(g,'Waist lines');
  for(const s of sides) {
    for(const [x,y,r,mat] of [[58,226,10,m.black],[84,217,8,m.gun],[106,205,10,m.black]]) {
      tube(h,mat,[[s*x,y-14,-104],[s*(x+3),y+9,-62],[s*(x+4),y+15,0],[s*(x+3),y+9,62],[s*x,y-14,118]],r,false,10,4);
      for(const z of [-70,-2,66])cylinder(h,m.edge,[s*(x+3.5),y+(Math.abs(z)<10?15:8),z],r*1.34,9,'z',r*1.34,18);
    }
    for(const z of [-96,108]) {
      box(h,m.under,[s*83,203,z],[91,29,17],2.2);
      box(h,m.edge,[s*83,219,z],[84,5,21],1.3);
    }
    strut(h,m,[s*146,176,-108],[s*146,176,112],13,.42,m.edge);
  }
  box(h,m.under,[0,219,0],[52,13,151],2.4);
  for(let i=0;i<7;i++)box(h,m.bearing,[0,227,-60+i*20],[45,4,9],1);
}

// Engine deck between the cab and the cannon ring, with real side walls.
export function cabDeck(h,m) {
  const deck=group(h,'Engine deck',[0,0,0]);
  for(const s of sides) {
    const wall=group(deck,'Engine cover',[s*93,768,356],[0,s*(Math.PI/2+.15),0]);
    box(wall,m.skin,[0,0,0],[128,86,7],2);
    vent(wall,m,[-17,-5,5],70,55,6,undefined,m.edge);
    box(wall,m.edge,[42,-4,5],[27,57,5],1.4);
    for(const x of [-57,57])for(const y of [-35,35])rivet(wall,m,[x,y,4],2.6);
    tube(deck,m.black,[[s*71,846,398],[s*80,861,366],[s*77,860,322],[s*64,842,296]],7,false,10);
    for(const y of [337,381])cylinder(deck,m.edge,[s*79,859,y],9.6,7,'z',9.6,18);
  }
  const roof=group(deck,'Radiator bank',[0,851,367],[.12,0,0]);
  box(roof,m.edge,[0,0,0],[119,9,83],2);
  box(roof,m.black,[0,5,0],[101,3,69],.7);
  for(let i=0;i<9;i++)box(roof,m.edge,[0,8,-31+i*7.8],[99,5,3.6],.6,[.5,0,0]);
  for(const x of [-34,0,34])box(roof,m.bearing,[x,8,0],[4,7,70],.8);
}

// Riveted bands, a brow and coolant jackets for one ball gun. These parts
// belong to the gimbal and follow both of its axes.
export function gunArmor(ball,m,aft=false) {
  const h=group(ball,'Ball armor');
  for(let i=0;i<4;i++) {
    const band=group(h,'Ball band',[0,0,0],[0,0,tau*(i+.5)/4]);
    tube(band,m.edge,[[0,57,6],[0,52,25],[0,41,41],[0,27,51]],4.2,false,8,3);
    rivet(band,m,[0,52,28],3,'y');
  }
  axial(h,m.edge,[[2,57.4],[4,59.6],[13,59.2],[15,57]],40,null,false);
  axial(h,m.bearing,[[50,24],[52,29],[59,29],[62,23]],28,null,false);
  if(!aft)box(h,m.under,[0,26,60],[21,11,24],1.8);
  port(h,m,[0,27,73],5.6,m.lens,'z',m.edge);
  for(const z of [126,186])cylinder(h,m.bearing,[0,0,z],7.4,15,'z',7.4,16);
  for(const z of [226,238,250])ring(h,m.black,[0,0,z],6.4,1.5,'z',16);
}

// Recoil cylinders ride on the trunnion beside the sleeve.
export function recoilGear(cradle,m) {
  for(const s of sides) {
    const h=group(cradle,'Recoil buffer',[s*52,-7,0]);
    cylinder(h,m.edge,[0,0,88],12,121,'z',12,22);
    for(const z of [35,73,140])cylinder(h,m.under,[0,0,z],14,9,'z',14,22);
    cylinder(h,m.pin,[0,0,168],6,48,'z',6,16);
    box(h,m.under,[-s*10,0,190],[29,18,13],2);
    tube(h,m.black,[[0,13,42],[s*7,21,71],[s*5,19,112],[0,13,134]],4,false,8);
  }
}
export function hoodFittings(h,m) {
  const top=group(h,'Hood fittings');
  for(const s of sides) {
    const lamp=group(top,'Hood lamp',[s*101,75,57],[0,s*.12,0]);
    cylinder(lamp,m.bearing,[0,0,0],11,17,'z',10,22);
    cylinder(lamp,m.light,[0,0,9],8,2,'z',7.6,20);
    box(lamp,m.edge,[0,11,2],[23,4,24],1.1);
    rail(top,m,{at:(u,v,d)=>[s*(mix(64,76,u)+d*.55),mix(127,109,u)+d*.8,mix(-19,46,v)]},[.5,.1],[.5,.9],8);
  }
}
