import {group,box,cylinder,sides} from '../model/geometry.js';
import {linkage,bar} from '../machines/hardware.js';
import {turned} from '../props/fabrication.js';
import {facets} from '../machines/sheet.js';
import {at,axle,center,corner,u} from './atteFrame.js';

// Solid capped drum with square shoulders. Sections are [radius, station],
// and every step keeps its own normals so the edges stay hard.
function drum(g,m,p,r,w,name='Joint drum',tilt=0) {
  const h=group(g,name,p,[0,0,tilt]),k=w/2,d=u(.03);
  const lathe=group(h,'Cast drum',[0,0,0],[0,0,-Math.PI/2]);
  turned(lathe,m.bearing,[[r*.74,-k],[r*.94,-k],[r,-k+d],[r,-k*.34],[r*.88,-k*.34],[r*.88,k*.34],[r,k*.34],[r,k-d],[r*.94,k],[r*.74,k]],48);
  for(const s of sides) {
    const cap=group(h,'Drum cap',[s*k,0,0]);cap.scale.x=s;
    const dish=group(cap,'Dish',[0,0,0],[0,0,-Math.PI/2]);
    turned(dish,m.bearing,[[r*.74,0],[r*.68,-r*.14],[r*.46,-r*.14],[r*.46,r*.02],[r*.4,r*.06],[.1,r*.06]],44);
    for(const z of [-1,1])box(cap,m.under,[r*.06,0,z*r*.17],[r*.05,r*.56,r*.09],u(.008));
  }
  return h;
}

// Tall bell: neck, sloped shoulder, long flare and an upright rim. Four
// blunt claws stand on the diagonals.
function foot(g,m,p,k,name) {
  const h=group(g,name,p),y=v=>v-p[1];
  const sole=group(h,'Sole');
  const R=u(.96)*k,H=p[1]-u(.42)*k;
  turned(sole,m.bearing,[[.1,y(0)],[R*.95,y(0)],[R,y(u(.05))],[R,y(u(.27))],[R*.94,y(u(.31))],[R*.73,y(H*.74)],[R*.68,y(H*.78)],
    [R*.52,y(H*.84)],[R*.52,y(H*.97)],[R*.46,y(H)],[R*.3,y(H)],[R*.3,y(p[1])]],48);
  for(const s of sides)box(h,m.under,[0,y(H+u(.06)),s*R*.3],[R*.5,u(.42)*k,R*.18],u(.02));
  for(let i=0;i<4;i++) {
    const claw=group(h,'Claw',[0,0,0],[0,Math.PI/4+i*Math.PI/2,0]),w=u(.15)*k;
    const cut=(z,b,q)=>[[w*q,y(b),z],[w*q,y(0),z],[-w*q,y(0),z],[-w*q,y(b),z]];
    facets(claw,m.edge,[cut(R*.8,u(.46)*k,1.25),cut(R*1.02,u(.4)*k,1.1),cut(R*1.29,u(.09)*k,.8)]);
  }
  return h;
}

// Cast strut that narrows from the shoulder to the ankle. Local Y runs
// from a to b and X across the leg.
function casting(g,m,a,b,rows,name) {
  const [h,l]=linkage(g,name,a,b,[0,0,1]);
  facets(h,m.bearing,rows.map(([t,w,d,x=0])=>{
    const c=Math.min(w,d)*.28;
    return [[w-c,d],[w,d-c],[w,-d+c],[w-c,-d],[-w+c,-d],[-w,-d+c],[-w,d-c],[-w+c,d]].map(([i,j])=>[x+u(i),l*t,u(j)]);
  }));
  return [h,l];
}
function ram(g,m,a,b,r) {
  const [h,l]=linkage(g,'Hydraulic ram',a,b);
  cylinder(h,m.pin,[0,l*.5,0],r*.55,l,'y',r*.55,16);
  cylinder(h,m.under,[0,l*.3,0],r,l*.6,'y',r,20);
}

function shortLeg(h,m,label,{hip,knee,ankle},stride,spread) {
  const [p,q]=[at(...hip),at(...knee)];
  const r=[u(ankle[0])+spread,u(ankle[1]),u(ankle[2])+stride];
  const socket=group(h,label==='Front'?'Leading leg':'Trailing leg',p);
  box(socket,m.under,[-u(.3),u(.05),0],at(1.0,.72,.9),u(.08));
  const [thigh]=casting(h,m,p,q,[[-.12,.2,.34],[.5,.17,.28],[1.05,.16,.3]],label+' upper arm');
  thigh.name=label+' upper arm';
  const hock=group(h,label+' hock',q);
  drum(hock,m,[0,0,0],u(.6),u(.56));
  const fork=group(h,label+' fork',q),end=r.map((v,i)=>v-q[i]);
  // Two arms with daylight between them, and the ram in the gap.
  for(const s of sides)casting(fork,m,[s*u(.19),0,0],[end[0]+s*u(.17),end[1],end[2]],[[.02,.055,.34],[.3,.06,.3],[.94,.05,.15]],'Cast arm');
  ram(fork,m,[0,u(-.02),0],end,u(.1));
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
    const seat=group(hub,'Lifting seat',[u(.5),0,0],[0,0,lean]);
    cylinder(seat,m.edge,[0,0,0],u(.4),u(.05),'x',u(.4),36);
    // A single broad load plate, slotted low down for the ram.
    const [arm]=casting(h,m,top,low,[[.1,.16,.4],[.25,.15,.8],[.36,.14,.78],[.82,.12,.34],[.97,.12,.3]],'Center fork');
    arm.name='Center fork';
    box(arm,m.under,[u(.13),u(1.75),0],at(.07,1.05,.24),u(.03));
    box(arm,m.under,[u(-.13),u(1.75),0],at(.07,1.05,.24),u(.03));
    const pad=foot(h,m,low,1,'Center pad');
    drum(pad,m,[0,0,0],u(.66),u(.78));
    const from=at(...center.ram),to=[low[0]-u(.34),low[1]+u(.05),low[2]];
    const [socket]=linkage(h,'Jack housing',from,to,[0,0,1]),[rod]=linkage(h,'Jack rod',to,from,[0,0,1]);
    cylinder(socket,m.under,[0,u(.72),0],u(.17),u(1.44),'y',u(.17),24);
    cylinder(socket,m.bearing,[0,u(1.4),0],u(.2),u(.12),'y',u(.2),24);
    cylinder(rod,m.pin,[0,u(.95),0],u(.1),u(1.9),'y',u(.1),20);
    for(const j of [socket,rod])cylinder(j,m.bearing,[0,0,0],u(.22),u(.46),'z',u(.22),24);
    for(const [label,key] of [['Front','fore'],['Hind','aft']])shortLeg(h,m,label,corner[key],stride,spread);
  }
}
