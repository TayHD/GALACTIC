import {group,box,panel,loft,ring,tube,cylinder,ellipsoid,sides,V,tau,through,surface,clamp,mix} from '../model/geometry.js';
import {bar,barrel,shaft,axial,strut,port,tooling,metal,vent,pivot} from '../machines/hardware.js';
import {rivet,fasteners,flange,chine} from './chassis.js';
import {plating} from './panels.js';

// Measurements of the arched shell in the Weapons Factory design.
// Stations: ridge Z, sill Z, height, sill, ridge radius, sill radius.
const center=[
  [457,334,591,129,146,308],[376,282,724,121,163,378],[247,186,843,117,181,449],
  [89,48,908,119,185,483],[-38,-22,913,122,177,489],[-184,-119,871,122,158,489],
  [-286,-217,805,126,147,452],[-394,-341,686,132,138,419]];
const rear=[[-247,-259,721,133,132,396],[-357,-344,679,126,128,416],[-468,-474,576,127,121,399],[-575,-618,449,127,115,355],[-654,-752,295,132,102,272]];

function shell(g,m,rows,main) {
  const h=group(g,main?'Armored arch':'Engine carapace');
  function side(u,v) {
    const [z0,z1,y,b,x,w]=through(rows,v,.92);
    const a=1.17*u;
    const p=Math.sin(a)/Math.sin(1.17),r=(1-Math.cos(a))/(1-Math.cos(1.17));
    return [mix(x,w,p),mix(y,b,r*.914+.086*u),mix(z0,z1,.33*u+.67*r)];
  }
  const roof=(u,v)=>{
    const [w,y,z]=side(0,v);
    return [w*(2*u-1),y+6.21*Math.sin(u*Math.PI),z];
  };
  const top=plating(h,roof);
  surface(h,m.under,26,42,roof);
  const cuts=main?[0,.193,.461,.721,1]:[0,.423,.829,1];
  for(let i=1;i<cuts.length;i++)top.tile(m.skin,0,1,cuts[i-1]+.0016,cuts[i]-.0015,4.83,16,12);
  if(main){
    for(const u of [.174,.826]){
      top.tile(m.ceramic,u-.031,u+.031,.126,.894,9,5,38);
      top.line(m.under,u,.234,u,.729,13,2.9,25);
    }
    top.tile(m.edge,.259,.741,.39,.623,7.91,11,14);
    top.tile(m.skin,.29,.71,.403,.612,10.21,11,14);
    const lock=top.at('Dorsal latch',.5,.548,13);
    box(lock,m.under,[0,0,0],[88,47,11],2.31);
    box(lock,m.bearing,[0,0,7],[64,31,7],2.12);
    for(const x of [-23,23])rivet(lock,m,[x,0,11],4.62);
  }
  for(const s of sides){
    const half=group(h,'Outer shell');
    half.scale.x=s;
    const skin=plating(half,side);
    surface(half,m.under,48,44,side);
    const heights=main?[0,.431,.765,1]:[0,.51,.81,1];
    for(let i=1;i<cuts.length;i++)for(let j=1;j<heights.length;j++){
      const left=cuts[i-1],right=cuts[i];
      const t=heights[j-1],bottom=heights[j];
      skin.tile(m.skin,t+.001,bottom-.001,left+.002,right-.001,5.12,15,13);
      if(i===2&&j===3)for(const v of [.25,.75]){
        const detail=skin.at('Carapace fastener',.824,mix(left,right,v),5);
        rivet(detail,m,[0,0,0],4.87);
      }
    }
    if(main) {
      skin.tile(m.ceramic,.063,.117,.001,.994,7.25,7,66);
      skin.tile(m.ceramic,.922,.997,.003,.986,7.25,7,66);
      for(const j of [.334,.846]){
        skin.line(m.edge,.096,j,.926,j,7,1.94,31);
        for(const u of [.19,.312,.771,.859])rivet(skin.at('Latch',u,j,8),m,[0,0,0],4.47);
      }
      for(let i=0;i<6;i++){
        const plate=skin.at('Service hatch',.683,.068+.018*i,5);
        box(plate,m.bearing,[0,0,0],[16,7,7],1.53);
      }
      for(const v of [.028,.972])skin.line(m.edge,.023,v,.987,v,9,6,50);
    } else {
      skin.tile(m.ceramic,.708,.811,.006,.989,6.97,5,57);
      for(const u of [.411,.491,.571]){
        skin.tile(m.under,u-.024,u+.027,.531,.98,8.6,3,18);
        skin.tile(m.edge,u-.034,u-.012,.531,.98,16,3,18);
      }
    }
    // The end walls are ruled surfaces. The central prow overlaps
    // the leading wall and the engine end exposes its heat rejection vanes.
    for(const j of [0,1]){
      surface(half,m.under,20,31,(u,v)=>{
        const [x,y,z]=side(1-v,j);
        return [x*u,y+6.13*v*Math.cos(u*Math.PI*.5),z];
      },{reverse:j===1});
    }
    surface(half,m.bearing,11,32,(u,v)=>{
      const [x,y,z]=side(1,v);
      return [x*u,y,z];
    });
  }
  return h;
}

function prow(g,m) {
  const h=group(g,'Forward armored wedge');
  const spine=(u,v)=>{
    const [y,z,w]=through([[86,721,89],[103,755,89],[151,749,83],[283,712,74],[383,663,72],[497,597,76],[528,558,84],[555,518,73],[568,452,66]],v);
    return [w*(u*2-1),y,z+Math.sin(u*Math.PI)*19];
  };
  for(const s of sides){
    const half=group(h,'Cheek armor');half.scale.x=s;
    const arc=(u,v)=>{
      const [x,y,z]=spine(1,v);
      const [w,tip,step]=through([[240,527,18],[264,528,25],[315,486,35],[308,439,38],[289,420,27],[249,400,23],[207,401,13],[173,395,8],[152,389,5]],v);
      const arch= Math.sin(u*1.318)/Math.sin(1.318);
      return [mix(x+6,w,arch),y+13*Math.sin(u*Math.PI)*Math.sin(v*Math.PI),mix(z-step,tip,u**1.282)];
    };
    surface(half,m.under,32,48,arc);
    surface(half,m.edge,4,48,(u,v)=>spine(1,v).map((p,i)=>mix(p,arc(0,v)[i],u)));
    const cheekBack=(u,v)=>{
      const [x,y,z]=arc(1,v);
      return [x+Math.sin(u*Math.PI)*9,y+u*28,mix(z,232,u)];
    };
    surface(half,m.under,9,48,cheekBack);
    for(const v of [0,1]) {
      surface(half,m.under,32,4,(u,t)=>{
        const [x,y,z]=arc(u,v);
        return [x,y+t*28,mix(z,232,t)];
      },{reverse:!v});
      surface(half,m.under,9,4,(u,t)=>{
        const [x,y,z]=spine(.5+u*.5,v);
        return [x+6*u*t,y+t*28,mix(z,232,t)];
      },{reverse:!v});
    }
    const face=plating(half,arc);
    for(const [a,b] of [[.019,.43],[.439,.744],[.753,.979]])face.tile(m.skin,a,b,.013,.952,15,14,43);
    face.tile(m.ceramic,.024,.971,.186,.25,17.81,24,6);
    for(const v of [.397,.479])face.line(m.under,.027,v,.436,v,17.7,5.77);
    face.line(m.edge,.44,.241,.44,.827,18.5,3.46);
    for(let j=0;j<7;j++){
      const fin=face.at('Cheek vent',.459+j*.071,.202,14);
      box(fin,m.under,[0,0,0],[16,51,26],2.06);
      box(fin,m.edge,[0,0,15],[6,48,8],1.54);
    }
    const hood=group(half,'Chin gun housing',[201,127,665]);
    axial(hood,m.under,[[-157,59,47],[-36,71,51],[34,51,44],[91,28,35]],34);
    axial(hood,m.skin,[[-139,56,46],[-28,69,58],[14,61,51],[42,49,43],[68,35,38]],34);
    for(const d of sides)barrel(hood,m,[0,d*16,76],d<0?91:119,8.71,m.gun,1.28);
  }
  surface(h,m.under,37,46,spine);
  const nose=plating(h,spine);
  nose.tile(m.skin,.012,.994,.018,.981,11,29,47);
  for(const s of [.065,.944])nose.tile(m.ceramic,s-.047,s+.037,.011,.981,16,6,49);
  for(let i=0;i<11;i++){
    const v=.193+i*.032;
    nose.tile(m.under,.346,.654,v,v+.012,14.88,7,3);
  }
  const optics=nose.at('Pilot hatch',.5,.631,4);
  ellipsoid(optics,m.under,[0,0,4],[72,82,28]);
  ellipsoid(optics,m.edge,[0,0,13],[64,77,27]);
  ellipsoid(optics,m.skin,[0,0,21],[57,65,24]);
  return h;
}

function drive(g,m,s,c){
  const h=group(g,'Lateral battery',[0,255,-109]);
  h.scale.x=s;
  cylinder(h,m.under,[441,0,0],191,109,'x',184,56);
  cylinder(h,m.edge,[494,0,0],178,66,'x',159,56);
  cylinder(h,m.skin,[538,0,0],157,25,'x',124,56);
  ring(h,m.under,[537,0,0],144,4.77,'x',60);
  flange(h,m,[548,0,0],114,29,'x',m.ceramic,13);
  port(h,m,[574,0,0],85,m.black,'x',m.under);
  ring(h,m.gun,[602,0,0],59,7,'x',44);
  // Independent, balanced short barrels over the side drive.
  const cradle=group(h,'Side guns',[448,97,94],[c.battery==='raised'?-.931:c.battery==='down'?-.041:-.494,0,0]);
  pivot(cradle,m,[0,0,0],57,107,m.edge,2);
  for(const x of [-21,21]) {
    const gun=group(cradle,'Autocannon',[x,0,8]);
    cylinder(gun,m.under,[0,0,56],21,112,'z');
    cylinder(gun,m.bearing,[0,0,93],17,76,'z');
    for(const z of [52,71,93])cylinder(gun,m.gun,[0,0,z],23,14,'z');
    barrel(gun,m,[0,0,117],93,13,m.under,1.32);
  }
  return cradle;
}

export function superTank(g,m,c) {
  tooling(m,0xb78956,0x8d633d,0x513824,.374);
  m.ceramic=metal('Dark ceramic',0x45465d,.346,.51,1.19);
  const h=group(g,'Geonosian hull');
  shell(h,m,center,true);shell(h,m,rear,false);
  const head=prow(h,m);
  const ventBay=group(h,'Rear heat sink',[0,223,-714],[0,Math.PI,0]);
  box(ventBay,m.under,[0,0,-27],[319,158,59],13.32);
  for(const d of sides) {
    vent(ventBay,m,[d*76,0,14],129,109,9,[0,0,0],m.edge);
    box(ventBay,m.under,[d*74,-3,7],[136,127,14],3.22);
    for(const z of [-461,0,332]){
      const disk=flange(h,m,[d*192,114,z],119,27,'-y',m.bearing);
      port(disk,m,[0,0,27],68,m.black,'z',m.under);
    }
  }
  box(h,m.under,[0,127,-39],[553,62,1184],21);
  const weapon=drive(h,m,-1,c);
  drive(h,m,1,c);
  return {head,weapon};
}
