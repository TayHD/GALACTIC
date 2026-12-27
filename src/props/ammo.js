import {ExtrudeGeometry,Shape,Path,Vector2} from 'three';
import {group,mesh,box,panel,cylinder,sides,tau} from '../model/geometry.js';
import {metal} from '../machines/hardware.js';
import {fastener,outline,plate,rim,turned,up} from './fabrication.js';
import {cellMaterials,makeCell} from './cell.js';

// The equipment is authored in millimetres. +Z is the side with the two
// catches. The hinge axis runs through the backs of the hinge knuckles.
export const boxScale=2;
export const hinge=[0,251,-172];
export const lidAngle=-Math.PI*7/12,catchAngle=Math.PI*11/12;
const sockets=[-62,62].flatMap(z=>[-180,-60,60,180].map(x=>[x,33,z]));

function tray(body,m,load) {
  const insert=group(body,'Cell tray');
  const shape=new Shape(outline(239,122,13).map(p=>new Vector2(...p)));
  // True circular openings leave the side of a partly extracted cell
  // visible down to the rubber pad. All builds use the same eight bores.
  for(const [x,,z] of sockets) {
    const points=Array.from({length:40},(_,i)=>{
      const a=tau*i/40;
      return new Vector2(x+56.5*Math.cos(a),-z+56.5*Math.sin(a));
    });
    shape.holes.push(new Path(points));
  }
  const core=new ExtrudeGeometry(shape,{depth:173,steps:1,bevelEnabled:true,
    bevelThickness:2,bevelSize:1.5,bevelSegments:2});
  mesh(insert,core,m.pad,[0,34,0],up).name='Socket block';
  for(const [i,p] of sockets.entries()) {
    const [x,y,z]=p;
    const seat=group(insert,'Cell seat',[x,y,z]);
    cylinder(seat,m.gasket,[0,-3,0],55,6);
    cylinder(seat,m.black,[0,-1,0],33,1.6);
    turned(seat,m.trim,[[55,168],[57,168],[57.7,175],[56.7,177],
      [55,177],[54.5,175],[55,168]]);
    if(load==='full'||(load==='half'&&[0,1,3,4].includes(i)))makeCell(seat,m);
  }
  for(let i=-1;i<=1;i++) {
    const stop=group(insert,'Tray anchor',[i*120,209,0],up);
    panel(stop,m.trim,outline(13,13,8),2,1.4);
    fastener(stop,m,0,0,2,6);
  }
}

// An end guard wraps from the latch channel to the hinge channel.
// Round the outer shoulder while preserving a planar insert for the grip.
function guard(g,m,s,lo,hi) {
  const corner=group(g,'End guard');
  corner.scale.x=s;
  const arc=[];
  for(let i=0;i<=6;i++) {
    const a=i*tau/24;
    arc.push([250+30*Math.sin(a),126+30*Math.cos(a)]);
  }
  const path=[[191,156],...arc,...[...arc].reverse().map(([x,y])=>[x,-y]),
    [191,-156],[191,-140],[242,-140],[262,-118],[262,118],[242,140],[191,140]];
  panel(corner,m.blue,path,hi-lo-10,5,[0,(lo+hi)/2,0],up);
  for(const z of sides) {
    const strip=group(corner,'Abrasion strip',[218,(lo+hi)/2,z*161],[0,z>0?0:Math.PI,0]);
    box(strip,m.band,[0,0,.6],[18,hi-lo-17,1.8],.7);
    for(const t of sides)box(strip,m.trim,[0,t*((hi-lo)/2-19),1.4],[18.4,3,1]);
  }
}

function carry(g,m,s) {
  const grip=group(g,'End handle',[s*285,153,0],[0,s*Math.PI/2,0]);
  panel(grip,m.trim,outline(102,52,24),4,2,[0,0,-2]);
  panel(grip,m.gasket,outline(93,44,21),1.5,1,[0,0,2]);
  for(const t of sides) {
    panel(grip,m.rim,outline(14,39,10),8,2,[t*77,0,7]);
    for(const q of sides)fastener(grip,m,t*77,q*26,13,4.5);
  }
  cylinder(grip,m.bearing,[0,8,13],10,155,'x',10,20);
  cylinder(grip,m.trim,[0,8,13],12,118,'x',12,16);
  for(let i=-4;i<=4;i++)cylinder(grip,m.black,[i*12,8,13],12.5,3,'x',12.5,16);
}

function face(g,m) {
  const f=group(g,'Front recess',[0,0,147]);
  panel(f,m.trim,outline(142,103,23),6,3,[0,134,0]);
  panel(f,m.blue,outline(105,75,8),4,2,[0,155,7]);
  for(const s of sides) {
    const rail=group(f,'Front rail',[s*127,0,0]);
    rail.scale.x=s;
    panel(rail,m.cap,[[-20,33],[21,11],[21,244],[-20,226]],12,3,[0,0,9]);
    for(const t of [82,217])fastener(rail,m,-10,t,18,4);
    const end=group(f,'Status pad',[s*127,172,19]);
    panel(end,m.trim,outline(17,23,4),4,1.7);
    panel(end,m.black,outline(14,19,3),2,1,[0,0,4.6]);
    for(let r=-1;r<=1;r++)for(const a of [-1,0,1])
      box(end,r>0?m.signal:a===0?m.amber:m.rim,[a*8,r*10,6],[5.6,6,1.3],.45);
  }
  for(const [lo,hi] of [[61,78],[227,246]]) {
    const top=hi>200;
    panel(f,m.cap,[[-142,top?hi:lo],[142,top?hi:lo],[104,top?lo:hi],[-104,top?lo:hi]],
      11,2.5,[0,0,9.5]);
  }
  box(f,m.trim,[0,50,8],[209,16,9],2);
}

function shell(body,m) {
  plate(body,m.trim,274,150,25,18,25,4);
  plate(body,m.liner,246,131,19,30,5,1);
  rim(body,m.blue,269,148,22,135,224,23,2);
  rim(body,m.rim,272,151,25,244,10,26,1.5);
  rim(body,m.gasket,264,143,22,249,3,11,.7);
  for(const s of sides) {
    guard(body,m,s,6,249);
    carry(body,m,s);
    for(const t of sides) {
      // Center the pad over one of the two outer runners inside the
      // freight well. The same footprint fits the stacking rail above.
      const foot=group(body,'Box foot',[s*262,0,t*89]);
      plate(foot,m.gasket,17,32,7,5,10,2);
      const channel=group(body,'Catch channel',[s*169,0,t*150],[0,t>0?0:Math.PI,0]);
      box(channel,m.trim,[0,130,0],[33,223,7],2);
      for(let i=0;i<3;i++)box(channel,m.rim,[0,42+i*9,4],[23,4,3],1);
    }
    const rib=group(body,'Rear rail',[s*127,128,-150],[0,Math.PI,0]);
    box(rib,m.cap,[0,0,0],[47,230,13],3);
    for(let i=-1;i<=1;i++)fastener(rib,m,0,80*i,6.5,4);
  }
  const rear=group(body,'Rear insert',[0,130,-148],[0,Math.PI,0]);
  panel(rear,m.trim,outline(94,83,24),7,3);
  panel(rear,m.blue,outline(84,73,18),6,3,[0,0,8]);
  for(let i=-2;i<=2;i++)box(rear,m.trim,[0,i*20,14],[126,7,4],1);
  face(body,m);
}

function cover(lid,m) {
  const shell=group(lid,'Box cover',[0,-hinge[1],-hinge[2]]);
  rim(shell,m.rim,272,151,25,256,9,26,1.5);
  rim(shell,m.blue,269,148,22,299,82,23,2);
  plate(shell,m.blue,271,150,24,337,21,4);
  // The liner stops short of the heads. The broad central panel protects
  // the brass contacts if the tray is carried upside down.
  plate(shell,m.trim,246,125,15,325,10,2);
  plate(shell,m.pad,235,118,15,319,8,2);
  for(let j=-3;j<=3;j++) {
    const pad=group(shell,'Cushion',[j*63,315,0]);
    plate(pad,m.foam,29,105,9,0,10,3);
    for(const s of sides)box(pad,m.pad,[0,-5,s*62],[39,10,2.5],1);
  }
  for(const s of sides) {
    guard(shell,m,s,253,353);
    for(const t of sides) {
      const socket=group(shell,'Stacking rail',[s*261,0,t*89]);
      plate(socket,m.rim,22,37,7,356,12,2);
      const continuation=group(shell,'Upper channel',[s*169,0,t*150],[0,t>0?0:Math.PI,0]);
      box(continuation,m.trim,[0,299,0],[33,91,7],2);
      if(t>0)box(continuation,m.rim,[0,271,4],[23,13,4],1.4);
      fastener(continuation,m,0,322,3.5,4);
      box(shell,m.cap,[s*127,300,t*155],[47,92,15],3);
    }
    const band=group(shell,'Top band',[s*127,349,0]);
    box(band,m.cap,[0,0,0],[46,20,315],5);
    for(const t of sides)fastener(group(band,'Top stud',[0,10,t*131],up),m,0,0,0,5);
  }
  for(const t of sides) {
    box(shell,m.cap,[0,272,t*155],[218,30,15],3);
    box(shell,m.cap,[0,348,t*68],[231,21,23],4);
  }
  const hatch=group(shell,'Lid plate',[0,348,0],up);
  panel(hatch,m.trim,outline(91,47,16),5,2);
  panel(hatch,m.blue,outline(81,38,13),5,1.8,[0,0,6]);
  for(const s of sides)for(const t of sides)fastener(hatch,m,s*60,t*24,10,4);
}

function knuckle(g,m,h,r,bore) {
  const bearing=group(g,'Bearing',[0,0,0],[0,0,-Math.PI/2]);
  const d=h/2;
  turned(bearing,m.rim,[[bore,-d],[r-1,-d],[r,1-d],[r,d-1],[r-1,d],
    [bore,d],[bore,-d]],28);
}

function hingePair(body,lid,m,x) {
  const pin=group(body,'Lid hinge',[x,hinge[1],hinge[2]]);
  cylinder(pin,m.bearing,[0,0,0],4,70,'x',4,24);
  for(const s of sides) {
    const ear=group(pin,'Hinge ear',[s*24,0,0]);
    cylinder(ear,m.trim,[0,0,0],10,15,'x',10,24);
    box(ear,m.trim,[0,-14,0],[14,29,15],2);
    box(ear,m.rim,[0,-23,14],[14,15,33],2);
    cylinder(ear,m.pin,[10*s,0,0],6,5,'x',6,12);
  }
  const leaf=group(lid,'Upper leaf',[x,0,0]);
  knuckle(leaf,m,30,11,5);
  box(leaf,m.rim,[0,14,0],[26,14,13],2);
  box(leaf,m.trim,[0,21,12],[27,13,32],2);
  box(leaf,m.rim,[0,37,15],[26,41,11],2);
}

function latch(body,m,x,open) {
  const bracket=group(body,'Catch pivot',[x,219,166]);
  cylinder(bracket,m.bearing,[0,0,0],3.4,39,'x',3.4,20);
  for(const s of sides) {
    const ear=group(bracket,'Catch ear',[s*15,0,0]);
    cylinder(ear,m.trim,[0,0,0],7,7,'x',7,20);
    box(ear,m.rim,[0,0,-9],[7,13,16],1.5);
  }
  const lever=group(bracket,'Lever',[0,0,0],[open?catchAngle:0,0,0]);
  knuckle(lever,m,20,8,4.2);
  box(lever,m.band,[0,33,0],[19,54,11],2);
  box(lever,m.trim,[0,31,5.5],[13,26,2],.8);
  for(let i=-1;i<=1;i++)box(lever,m.brass,[0,31+i*6,7],[12,2,2],.6);
  box(lever,m.rim,[0,53,-3],[20,10,12],1.5);
  fastener(lever,m,0,53,5.5,4);
}

export function fieldBox(parent,m,config) {
  cellMaterials(m);
  m.pad=metal('Rubber block',0x252932,.77,.025,.38);
  m.foam=metal('Lid padding',0x343a46,.82,.015,.35);
  const open=config.lid==='open';
  const body=group(parent,'Field case');
  shell(body,m);
  tray(body,m,config.load);
  const lid=group(parent,'Hinged lid',hinge,[open?lidAngle:0,0,0]);
  cover(lid,m);
  for(const s of sides) {
    hingePair(body,lid,m,127*s);
    latch(body,m,169*s,open);
  }
  return {head:body,weapon:lid};
}

export function ammoBox(model,m,config) {
  const parent=group(model,'Ammunition box');
  parent.scale.setScalar(boxScale);
  return fieldBox(parent,m,config);
}
