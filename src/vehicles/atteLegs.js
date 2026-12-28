import {group,box,cylinder,sides,tau,tube} from '../model/geometry.js';
import {linkage,bar} from '../machines/hardware.js';
import {turned} from '../props/fabrication.js';
import {facets} from '../machines/sheet.js';
import {rivet} from './chassis.js';
import {at,axle,center,clampFace,corner,u} from './atteFrame.js';

// Solid capped drum with square shoulders. Sections are [radius, station],
// and every step keeps its own normals so the edges stay hard.
function drum(g,m,p,r,w,name='Joint drum',tilt=0) {
  const h=group(g,name,p,[0,0,tilt]),k=w/2,d=u(.03),n=r>u(.8)?44:32;
  const lathe=group(h,'Cast drum',[0,0,0],[0,0,-Math.PI/2]);
  turned(lathe,m.bearing,[[r*.74,-k],[r*.94,-k],[r,-k+d],[r,-k*.34],[r*.88,-k*.34],[r*.88,k*.34],[r,k*.34],[r,k-d],[r*.94,k],[r*.74,k]],n);
  for(let i=0;i<6;i++)box(h,m.under,[0,r*.9*Math.cos(tau*i/6),r*.9*Math.sin(tau*i/6)],[k*.5,r*.12,r*.2],u(.012),[tau*i/6,0,0]);
  for(const s of sides) {
    const cap=group(h,'Drum cap',[s*k,0,0]);cap.scale.x=s;
    const dish=group(cap,'Dish',[0,0,0],[0,0,-Math.PI/2]);
    turned(dish,m.bearing,[[r*.74,0],[r*.68,-r*.14],[r*.46,-r*.14],[r*.46,r*.02],[r*.4,r*.06],[.1,r*.06]],n);
    for(const z of [-1,1])box(cap,m.under,[r*.06,0,z*r*.17],[r*.05,r*.56,r*.09],u(.008));
    for(let i=0;i<8;i++) {
      const a=tau*(i+.5)/8;
      rivet(cap,m,[u(.004),r*.84*Math.cos(a),r*.84*Math.sin(a)],r*.036,'x');
    }
  }
  return h;
}

// Slim ankle, long neck and a bell that flares late. Four thick claws reach
// well beyond the rim, so the foot is a cross from above.
function foot(g,m,p,k,name) {
  const h=group(g,name,p),y=v=>v-p[1];
  const sole=group(h,'Sole');
  const R=u(.86)*k,H=p[1]-u(.44)*k;
  turned(sole,m.foot,[[.1,y(0)],[R*.95,y(0)],[R,y(u(.05))],[R,y(u(.24))],[R*.93,y(u(.28))],[R*.7,y(H*.5)]],40);
  turned(sole,m.shin,[[R*.7,y(H*.5)],[R*.5,y(H*.68)],[R*.44,y(H*.7)],[R*.44,y(H*.94)],[R*.38,y(H)],[R*.26,y(H)],[R*.26,y(p[1])]],40);
  for(const s of sides)box(h,m.under,[0,y(H+u(.06)),s*R*.3],[R*.46,u(.42)*k,R*.18],u(.02));
  for(let i=0;i<4;i++) {
    const claw=group(h,'Claw',[0,0,0],[0,Math.PI/4+i*Math.PI/2,0]),w=u(.24)*k;
    const cut=(z,b,q)=>[[w*q,y(b),z],[w*q,y(0),z],[-w*q,y(0),z],[-w*q,y(b),z]];
    // A thick toe on a hinge. Its root wraps the rim of the bell between two
    // lugs, and a pin runs through all three.
    facets(claw,m.foot,[cut(R*.72,u(.5)*k,.78),cut(R*.94,u(.58)*k,.78),cut(R*1.06,u(.56)*k,1),cut(R*1.34,u(.44)*k,1),cut(R*1.58,u(.2)*k,.76)]);
    for(const s of sides)facets(claw,m.shin,[R*.62,R*.86,R*1.06].map((z,j)=>{
      const x=s*w*.84,t=s*w*.24,b=u([.72,.68,.5][j])*k;
      return [[x,y(b),z],[x,y(u(.12)*k),z],[x+t,y(u(.12)*k),z],[x+t,y(b),z]];
    }));
    cylinder(claw,m.rubbed,[0,y(u(.4)*k),R*.95],u(.085)*k,w*2.5,'x',u(.085)*k,16);
    box(claw,m.rubbed,[0,y(u(.1)*k),R*1.5],[w*1.7,u(.14)*k,R*.2],u(.015));
    // Short toe ram from the neck down to the toe.
    const [ram,l]=linkage(claw,'Toe ram',[0,y(H*.86),R*.46],[0,y(u(.56)*k),R*1.1]);
    cylinder(ram,m.under,[0,l*.35,0],u(.07)*k,l*.7,'y',u(.07)*k,12);
    cylinder(ram,m.pin,[0,l*.6,0],u(.04)*k,l*.8,'y',u(.04)*k,10);
  }
  return h;
}

// Cast strut that narrows from the shoulder to the ankle. Local Y runs
// from a to b and X across the leg.
function casting(g,m,a,b,rows,name,mat=m.bearing) {
  const [h,l]=linkage(g,name,a,b,[0,0,1]);
  facets(h,mat,rows.map(([t,w,d,z=0,x=0])=>{
    const c=Math.min(w,d)*.28;
    return [[w-c,d],[w,d-c],[w,-d+c],[w-c,-d],[-w+c,-d],[-w,-d+c],[-w,d-c],[-w+c,d]].map(([i,j])=>[u(x+i),l*t,u(z+j)]);
  }));
  return [h,l];
}
function ram(g,m,a,b,r) {
  const [h,l]=linkage(g,'Hydraulic ram',a,b);
  cylinder(h,m.pin,[0,l*.5,0],r*.55,l,'y',r*.55,14);
  cylinder(h,m.under,[0,l*.3,0],r,l*.6,'y',r,18);
  for(const t of [.06,.57])cylinder(h,m.edge,[0,l*t,0],r*1.18,r*.6,'y',r*1.18,18);
}

function shortLeg(h,m,label,{hip,knee,ankle},stride,spread) {
  const [p,q]=[at(...hip),at(...knee)];
  const r=[u(ankle[0])+spread,u(ankle[1]),u(ankle[2])+stride];
  const socket=group(h,label==='Front'?'Leading leg':'Trailing leg',p);
  box(socket,m.under,[-u(.3),u(.05),0],at(1.0,.72,.9),u(.05));
  const [thigh]=casting(h,m,p,q,[[-.12,.2,.34],[.5,.17,.28],[1.05,.16,.3]],label+' upper arm');
  thigh.name=label+' upper arm';
  for(const s of sides)ram(thigh,m,[s*u(.24),u(.1),u(.12)],[s*u(.24),u(1.05),u(.1)],u(.065));
  const hock=group(h,label+' hock',q);
  drum(hock,m,[0,0,0],u(.6),u(.56));
  const fork=group(h,label+' fork',q),end=r.map((v,i)=>v-q[i]);
  // Two arms with daylight between them, and the ram in the gap.
  for(const s of sides) {
    const [arm,l]=casting(fork,m,[s*u(.21),0,0],[end[0]+s*u(.18),end[1],end[2]],[[.02,.06,.34],[.3,.065,.3],[.94,.05,.15]],'Cast arm',m.shin);
    const x=s*u(.07);
    facets(arm,m.bearing,[[.36,.2],[.62,.15],[.84,.1]].map(([t,d])=>[[x,l*t,u(d)],[x+s*u(.03),l*t,u(d-.03)],[x+s*u(.03),l*t,u(-d+.03)],[x,l*t,u(-d)]]));
    for(const t of [.42,.58,.76])rivet(arm,m,[s*u(.105),l*t,0],2.6,'x');
  }
  ram(fork,m,[0,u(-.02),0],end,u(.1));
  tube(fork,m.gun,[[u(-.02),u(.1),u(.34)],end.map((v,i)=>v*.4+[0,u(.16),u(.2)][i]),end.map((v,i)=>v*.85+[0,u(.12),u(.12)][i])],u(.035),false,8);
  const pad=foot(h,m,r,.86,label+' pad');
  drum(pad,m,[0,0,0],u(.5),u(.62));
}

export function suspension(g,m,c) {
  for(const s of sides) {
    const h=group(g,s<0?'Starboard truck':'Port truck');
    h.scale.x=s;
    const stride=c.stance==='staggered'?s*33:0,spread=c.stance==='splay'?46:0;
    const top=at(...axle),low=at(...center.ankle);
    low[0]+=spread;low[2]-=stride*1.8;
    const lean=Math.atan2(low[0]-top[0],top[1]-low[1])*.5;
    const hub=group(h,'Trunnion',top);
    drum(hub,m,[u(.06),0,0],u(.92),u(.8),'Center drive',lean);
    // The drum leans with the leg. The boss for a carrier's magnet is upright.
    const seat=group(hub,'Lifting seat',[clampFace-top[0],0,0]);
    cylinder(seat,m.bearing,[-u(.09),0,0],u(.34),u(.18),'x',u(.3),32);
    cylinder(seat,m.rubbed,[-u(.006),0,0],u(.24),u(.012),'x',u(.24),28);
    // Broad load arm with a real opening: a yoke, two rails and a foot.
    const [arm,l]=casting(h,m,top,low,[[.1,.16,.42],[.25,.16,.82],[.35,.15,.78],[.4,.15,.73]],'Center fork');
    arm.name='Center fork';
    for(const d of sides)casting(arm,m,[0,l*.38,0],[0,l*.84,0],[[0,.15,.16,d*.56],[.5,.14,.12,d*.38],[1,.13,.1,d*.26]],'Load rail',m.shin);
    casting(arm,m,[0,0,0],[0,l,0],[[.8,.13,.38],[.86,.13,.34],[.97,.12,.3]],'Arm foot',m.shin);
    box(arm,m.under,[0,l*.6,0],at(.12,.2,.66),u(.02));
    ram(arm,m,[0,l*.36,0],[0,l*.84,0],u(.09));
    for(const d of sides) {
      const face=u(.162)*d;
      box(arm,m.rubbed,[face,l*.24,0],at(.03,.34,.9),u(.012));
      for(const z of sides) {
        rivet(arm,m,[face*1.12,l*.2,z*u(.36)],3.2,'x');
        rivet(arm,m,[face*1.12,l*.28,z*u(.36)],3.2,'x');
      }
    }
    const pad=foot(h,m,low,1,'Center pad');
    drum(pad,m,[0,0,0],u(.66),u(.78));
    const from=at(...center.ram),to=[low[0]-u(.34),low[1]+u(.05),low[2]];
    const [socket]=linkage(h,'Jack housing',from,to,[0,0,1]),[rod]=linkage(h,'Jack rod',to,from,[0,0,1]);
    cylinder(socket,m.under,[0,u(.72),0],u(.17),u(1.44),'y',u(.17),24);
    for(const y of [.3,.9,1.4])cylinder(socket,m.bearing,[0,u(y),0],u(.2),u(.12),'y',u(.2),24);
    for(const z of sides)cylinder(socket,m.gun,[u(-.12),u(.72),z*u(.18)],u(.03),u(1.1),'y',u(.03),8);
    cylinder(rod,m.pin,[0,u(.95),0],u(.1),u(1.9),'y',u(.1),20);
    for(const j of [socket,rod]) {
      cylinder(j,m.bearing,[0,0,0],u(.22),u(.46),'z',u(.22),24);
      for(const d of sides)cylinder(j,m.under,[0,0,d*u(.25)],u(.13),u(.06),'z',u(.13),16);
    }
    bar(hub,m.under,[u(-.36),0,0],[u(-.9),0,0],u(.5),u(.5),u(.03));
    for(const [label,key] of [['Front','fore'],['Hind','aft']])shortLeg(h,m,label,corner[key],stride,spread);
  }
}
