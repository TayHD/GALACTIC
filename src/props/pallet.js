import {ExtrudeGeometry,Path,Shape,Vector2} from 'three';
import {box,group,mesh,panel,sides,surface,tau} from '../model/geometry.js';
import {bar,metal} from '../machines/hardware.js';
import {depotMaterials,fastener,indicator,outline,plate,turned,up} from './fabrication.js';
import {fieldBox} from './ammo.js';
import {crate} from './crate.js';
import {supplyDrum} from './drum.js';

export const palletScale=.92,deckHeight=150;

// Three continuous shoes. The webs leave two clear throughways across
// the long side as well as the two extending from end to end.
function runner(frame,m,side) {
  const skid=group(frame,side?'Outer runner':'Center runner',[0,0,side*453]);
  const w=side?51:46;
  const sole=group(skid,'Wear shoe');
  plate(sole,m.gasket,987,w-3,21,5,10,2);
  plate(skid,m.trim,994,w,19,13,11,2.2);
  plate(skid,m.rim,995,w,19,108,13,2.4);
  const post=(x,d)=>{
    const pier=group(skid,'Skid web',[x,0,0]);
    const path=[[-d,16],[d,16],[d,29],[d-16,44],[d-16,78],[d,93],[d,105],
      [-d,105],[-d,93],[16-d,78],[16-d,44],[-d,29]];
    panel(pier,m.trim,path,2*w-14,3);
    for(const s of sides) {
      const face=group(pier,'Web face',[0,60,s*(w-4)],[0,s===1?0:Math.PI,0]);
      panel(face,m.blue,outline(d-24,38,18),5,2);
      panel(face,m.black,outline(d-51,23,11),3,1,[0,0,5]);
      panel(face,m.cap,outline(d-73,18,7),2,1,[0,0,7]);
      for(const t of sides)fastener(face,m,t*(d-37),0,4.7,6);
      for(const t of sides)for(let i=0;i<3;i++)
        box(face,m.trim,[t*(d-84-i*15),0,9],[9,25,3],1,[0,0,-.31]);
      if(!x&&s===side) {
        panel(face,m.trim,outline(94,24,8),5,1.5,[0,0,11]);
        indicator(face,m,[0,0,15],.92).rotation.z=-Math.PI/2;
      }
    }
  };
  post(0,265);
  for(const s of sides) {
    post(s*790,158);
    const end=group(skid,'End shoe',[s*971,59,0],[0,s*Math.PI/2,0]);
    panel(end,m.cap,outline(w-6,41,14),60,4);
    panel(end,m.trim,outline(w-13,32,11),5,2,[0,0,35]);
    panel(end,m.blue,outline(w-22,23,6),3,1,[0,0,40]);
    for(const t of sides)fastener(end,m,t*(w-31),0,42,6);
    box(end,m.band,[0,0,43],[17,32,3],1);
  }
}

function web(frame,m,x) {
  const bay=group(frame,'Deck bracing',[x,0,0]);
  for(const s of sides) {
    const arm=bar(bay,m.cap,[-428,108,s*418],[428,108,-s*418],68,17,2,[0,1,0]);
    box(arm,m.trim,[0,606,-8],[43,1162,4],1);
  }
  for(const s of sides) {
    const flange=group(bay,'Web flange',[0,103,s*88]);
    plate(flange,m.trim,124,45,19,3,22,3);
    plate(flange,m.rim,104,37,15,-6,6,1.6);
    const face=group(flange,'Bearing strip',[0,-9,0],[-up[0],0,0]);
    panel(face,m.blue,outline(78,23,12),3,1.2,[0,0,1]);
    for(const t of sides)fastener(face,m,t*89,0,0,6);
  }
}

// Sweep a 13 mm bar around a closed D in the deck plane. The straight
// segment passes through a bored eye so the loop can turn about local Z.
function loop(pivot,m) {
  const p=new Path(),q=tau/4;
  p.moveTo(0,-21);
  p.lineTo(0,21);
  p.absarc(11,21,11,2*q,q,true);
  p.lineTo(27,32);
  p.absarc(27,0,32,q,-q,true);
  p.lineTo(11,-32);
  p.absarc(11,-21,11,-q,-2*q,true);
  const points=Array.from({length:65},(_,i)=>[p.getPointAt(i/64),p.getTangentAt(i/64)]);
  surface(pivot,m.brass,14,64,(u,v,i,j)=>{
    const [c,d]=points[j],r=6.5*Math.cos(tau*u);
    return [c.x+d.y*r,6.5*Math.sin(tau*u),c.y-d.x*r];
  },{wrap:true});
}

function anchorage(end,m,z) {
  const well=group(end,'Lashing well',[935,135,z]);
  const saddle=group(well,'Hinge saddle',[0,0,0],[Math.PI/2,0,0]);
  turned(saddle,m.rim,[[7.6,-18],[11,-18],[12,-17],[12,17],[11,18],[7.6,18],[7.6,-18]],32);
  box(well,m.rim,[0,-10.7,0],[19,5,35],1.2);
  for(const s of sides) {
    const lip=group(well,'Tie-down edge',[24,-3,49*s],up);
    panel(lip,m.rim,outline(43,7,4),16,1.5);
    for(const t of sides)fastener(lip,m,t*34,0,9,4);
  }
  loop(group(well,'Lashing ring'),m);
}

// The radial slots expose the metal of the pad. Leave the drum's
// contact annulus and all four crate seats completely uninterrupted.
function tread(pad,m) {
  const path=(x,y,c)=>outline(x,y,c).map(p=>new Vector2(...p));
  const cut=new Shape(path(448,454,39));
  cut.holes.push(new Path(path(85,85,44).reverse()));
  for(let i=0;i<4;i++) {
    const angle=i*tau/4;
    for(const [offset,length,width,a] of [[152,33,10,angle+tau/8],[338,59,12,angle]]) {
      const points=path(length,width,7).reverse().map(p=>{
        const x=p.x+offset,y=p.y;
        return new Vector2(x*Math.cos(a)-y*Math.sin(a),y*Math.cos(a)+x*Math.sin(a));
      });
      cut.holes.push(new Path(points));
    }
  }
  const geo=new ExtrudeGeometry(cut,{depth:3,steps:1,bevelSize:2,bevelThickness:1.5,bevelSegments:2});
  mesh(pad,geo,m.grip,[0,145.5,0],up);
  const socket=group(pad,'Deck socket',[0,144,0],up);
  panel(socket,m.rim,outline(77,77,41),2,1,[0,0,1]);
  panel(socket,m.trim,outline(64,64,32),2,1,[0,0,3]);
  for(const s of sides) {
    for(const t of sides)fastener(socket,m,s*36,t*36,4,6);
    box(socket,m.black,[s*14,0,5],[15,44,1.5],.5);
  }
}

function pad(frame,m,x) {
  const pad=group(frame,'Load pad',[x,0,0]);
  plate(pad,m.trim,454,460,37,140,8,1.7);
  tread(pad,m);
  // Keep the centers flat under both case sizes and the drum foot.
  for(const s of sides) {
    const stripe=group(pad,'Deck lip',[0,139,s*483],up);
    panel(stripe,m.cap,outline(448,22,14),6,2);
    for(const t of sides) {
      fastener(stripe,m,t*420,0,5,7);
      box(stripe,m.band,[t*371,0,5],[28,42,2],.8);
      for(let j=0;j<5;j++)
        box(stripe,m.trim,[t*(310-j*16),0,5],[7,26,2],.7,[0,0,t*.4]);
    }
    panel(stripe,m.trim,outline(121,11,5),2,1,[0,0,5]);
    for(const t of sides)fastener(stripe,m,t*100,0,7,5);
    box(stripe,m.black,[0,0,7],[148,14,2],1);
    for(const t of sides)box(stripe,m.rim,[t*28,0,8],[4,11,2],.6);
  }
}

function platform(frame,m) {
  for(const side of [-1,0,1])runner(frame,m,side);
  plate(frame,m.trim,1004,520,38,118,10,2);
  plate(frame,m.blue,916,519,26,131,20,3);
  for(const s of sides) {
    web(frame,m,s*460);
    pad(frame,m,s*460);
    const end=group(frame,'End plate',[0,0,0],[0,s<0?Math.PI:0,0]);
    const strip=(z,d)=>{
      const panel=group(end,'End rail',[962,0,z]);
      plate(panel,m.blue,46,d,13,132,23,3);
      plate(panel,m.cap,38,d-10,12,143,5,1.3);
      for(const t of sides)fastener(group(panel,'Stud',[0,145,t*(d-27)],up),m,0,0,0,7);
    };
    strip(0,274);
    for(const t of sides) {
      strip(t*440,53);
      anchorage(end,m,t*330);
    }
  }
}

export function pallet(model,m,{cargo}) {
  depotMaterials(m);
  m.grip=metal('Non-slip mat',0x292e36,.73,.06,.53);
  const root=group(model,'Freight pallet');
  root.scale.setScalar(palletScale);
  const frame=group(root,'Deck');
  platform(frame,m);
  const load=(x,z=0)=>group(root,'Freight',[x,deckHeight,z]);
  const barrel=x=>supplyDrum(load(x),{...m},{access:'closed'});
  if(cargo==='mixed'||cargo==='drums')barrel(-460);
  if(cargo==='mixed'||cargo==='long') {
    const wide=cargo==='long';
    crate(load(wide?0:460),{...m},{machine:wide?'cargoBox':'supplyCrate',lid:'closed'});
  }
  if(cargo==='supply'||cargo==='drums')barrel(460);
  if(cargo==='supply')for(const s of sides)
    fieldBox(load(-460,195*s),{...m},{lid:'closed',load:'full'});
  return {head:frame,weapon:root};
}
