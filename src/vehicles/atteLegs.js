import {Vector3} from 'three';
import {group,box,cylinder,sides,surface,tau,tube} from '../model/geometry.js';
import {linkage,bar} from '../machines/hardware.js';
import {turned} from '../props/fabrication.js';
import {facets} from '../machines/sheet.js';
import {rivet} from './chassis.js';
import {cloud} from './weather.js';
import {bend,shear} from './atteDamage.js';
import {at,axle,center,clampFace,corner,u,walkerMeters} from './atteFrame.js';

// Two half discs with a deep upright slot between them.
function halves(g,mat,r,gap,from,to) {
  for(const s of sides) {
    const a=Math.acos(gap/r),ring=Array.from({length:15},(_,i)=>{const t=-a+2*a*i/14;return [Math.sin(t)*r,s*Math.cos(t)*r];});
    facets(g,mat,[[from,1],[to-r*.05,1],[to,.93]].map(([x,k])=>ring.map(([y,z])=>[x,y*k,s*(gap+(Math.abs(z)-gap)*k)])));
  }
}

// Solid capped drum with square shoulders. Sections are [radius, station],
// and every step keeps its own normals so the edges stay hard.
function drum(g,m,p,r,w,name='Joint drum',tilt=0) {
  const h=group(g,name,p,[0,0,tilt]),k=w/2,d=u(.03),n=r>u(.8)?44:32;
  const lathe=group(h,'Cast drum',[0,0,0],[0,0,-Math.PI/2]);
  turned(lathe,m.bearing,[[r*.74,-k],[r*.94,-k],[r,-k+d],[r,-k*.34],[r*.88,-k*.34],[r*.88,k*.34],[r,k*.34],[r,k-d],[r*.94,k],[r*.74,k]],n);
  // Bright worn rims on both faces.
  turned(lathe,m.rubbed,[[r*1.004,k-d*2.4],[r*1.03,k-d*1.6],[r*1.03,k+d*.5],[r*.98,k+d*1.3],[r*.88,k+d*1.3],[r*.86,k]],n);
  turned(lathe,m.rubbed,[[r*.86,-k],[r*.88,-k-d*1.3],[r*.98,-k-d*1.3],[r*1.03,-k-d*.5],[r*1.03,-k+d*1.6],[r*1.004,-k+d*2.4]],n);
  for(let i=0;i<6;i++)box(h,m.under,[0,r*.9*Math.cos(tau*i/6),r*.9*Math.sin(tau*i/6)],[k*.5,r*.12,r*.2],u(.012),[tau*i/6,0,0]);
  for(const s of sides) {
    const cap=group(h,'Drum cap',[s*k,0,0]);cap.scale.x=s;
    const dish=group(cap,'Dish',[0,0,0],[0,0,-Math.PI/2]);
    turned(dish,m.bearing,[[r*.74,0],[r*.69,-r*.1]],n);
    cylinder(cap,m.black,[-r*.16,0,0],r*.7,r*.04,'x',r*.7,n);
    halves(cap,m.bearing,r*.67,r*.1,-r*.14,r*.03);
    for(let i=0;i<8;i++) {
      const a=tau*(i+.5)/8;
      rivet(cap,m,[u(.004),r*.84*Math.cos(a),r*.84*Math.sin(a)],r*.036,'x');
    }
  }
  return h;
}

// Worn red arc on the upper rim of a hip disc.
function arc(h,m,r,x) {
  const rows=[];
  for(let i=0;i<=22;i++) {
    const a=(i/22-.5)*2.3,b=(cloud(i*.9,3,7)-.5)*r*.11;
    rows.push([[x,Math.cos(a)*(r*.79+b),Math.sin(a)*(r*.79+b)],[x,Math.cos(a)*r*.925,Math.sin(a)*r*.925]]);
  }
  surface(h,m.line,1,22,(u,v,i,j)=>rows[j][i]);
  surface(h,m.line,1,22,(u,v,i,j)=>{const a=(j/22-.5)*2.3,q=r;return [x-r*.05-i*r*(.13+.07*cloud(j*.8,1,2)),Math.cos(a)*(q+.8),Math.sin(a)*(q+.8)];});
}

// Smooth bell in three steps with five pointed claws around its rim. No
// claw points straight out, so the foot stays inside its box.
function foot(g,m,p,k,name) {
  const h=group(g,name,p),y=v=>v-p[1];
  const sole=group(h,'Sole'),R=u(.94)*k,H=p[1]-u(.42)*k;
  const at=(r,t)=>[R*r,y(H*t)];
  // A low broad bell: flange, one long dome and a short neck under the disc.
  turned(sole,m.foot,[[.1,y(0)],at(1.02,0),at(1.12,.05),at(1.12,.15),at(1.06,.19),at(1.0,.2)],44);
  // One smooth cast dome, without a step that would read as turned wood.
  surface(sole,m.foot,44,8,(q,v)=>{const a=v*1.12,r=R*(.44+.57*Math.cos(a)**1.1),f=q*tau;return [r*Math.sin(f),y(H*(.2+.49*Math.sin(a))),r*Math.cos(f)];},{wrap:true});
  turned(sole,m.foot,[at(.69,.62),at(.6,.66),at(.46,.67),at(.46,.72),at(.4,.75),at(.36,.97),at(.31,1),at(.2,1)],44);
  turned(sole,m.rubbed,[at(1.06,.187),at(1.045,.215),at(1.0,.215)],44);
  for(const [r,t] of [[1.03,.2]])cylinder(sole,m.under,[0,y(H*t),0],R*(r+.02),u(.02),'y',R*(r+.02),44);
  for(const s of sides)box(h,m.under,[0,y(H+u(.06)),s*R*.27],[R*.42,u(.42)*k,R*.16],u(.02));
  for(let i=0;i<5;i++) {
    // Wide flat toes that grow out of the flange.
    const claw=group(h,'Claw',[0,0,0],[0,Math.PI/2+tau*(i+.5)/5,0]),w=u(.33)*k;
    const cut=(z,b,q)=>[[w*q*.7,y(b),z],[w*q,y(b*.6),z],[w*q,y(0),z],[-w*q,y(0),z],[-w*q,y(b*.6),z],[-w*q*.7,y(b),z]];
    facets(claw,m.foot,[cut(R*.92,u(.33)*k,1),cut(R*1.14,u(.28)*k,1),cut(R*1.26,u(.17)*k,.82),cut(R*1.35,u(.05),.5)]);
    box(claw,m.rubbed,[0,y(u(.05)),R*1.335],[w*.8,u(.05),R*.03],u(.008));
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
  drum(hock,m,[0,0,0],u(.6),u(.7));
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
  drum(pad,m,[0,0,0],u(.52),u(.74));
  return {parts:[hock,fork,pad],knee:q};
}

// Leg stations of the wreck. Hips follow the hull down, and the feet slide
// out on the ground with every link at its own length.
const span=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]));
function fallen(hull,s) {
  hull.updateMatrix();
  const drop=p=>{const q=new Vector3(...at(p[0]*s,p[1],p[2])).applyMatrix4(hull.matrix);return [q.x*s,q.y,q.z].map(v=>v*walkerMeters);};
  const out={axle:drop(axle),ram:drop(center.ram)};
  const slide=(from,ankle,l)=>{
    const d=[ankle[0]-from[0],0,ankle[2]-from[2]],k=Math.sqrt(l*l-(from[1]-ankle[1])**2)/Math.hypot(d[0],d[2]);
    return [from[0]+d[0]*k,ankle[1],from[2]+d[2]*k];
  };
  out.ankle=slide(out.axle,s>0?[4.3,1.9,-4.0]:[5.4,1.9,-2.4],span(axle,center.ankle));
  for(const [key,ankle] of [['fore',[3.5,1.52,s>0?4.6:5.3]],['aft',[3.45,1.52,s>0?-7.7:-7.2]]]) {
    const {hip,knee,ankle:old}=corner[key],p=drop(hip);
    // The torn off leg leaves its upper arm below the side, pointing out.
    out[key]={hip:p,ankle,knee:s>0&&key==='fore'?[2.68,.72,3.3]:bend(p,ankle,span(hip,knee),span(knee,old))};
  }
  return out;
}

export function suspension(g,m,c,hull) {
  const wreck=c.condition==='wreck';
  for(const s of sides) {
    const p=wreck?fallen(hull,s):{axle,ram:center.ram,ankle:center.ankle,...corner};
    const h=group(g,s<0?'Starboard truck':'Port truck');
    h.scale.x=s;
    const stride=c.stance==='staggered'?s*33:0,spread=c.stance==='splay'?46:0;
    const top=at(...p.axle),low=at(...p.ankle);
    low[0]+=spread;low[2]-=stride*1.8;
    const lean=wreck?.3:Math.atan2(low[0]-top[0],top[1]-low[1])*.5;
    const hub=group(h,'Trunnion',top);
    arc(drum(hub,m,[u(.06),0,0],u(.92),u(.8),'Center drive',lean),m,u(.92),u(.4)+.8);
    // The drum leans with the leg. The boss for a carrier's magnet is upright.
    const seat=group(hub,'Lifting seat',[clampFace-top[0],0,0]);
    halves(seat,m.rubbed,u(.36),u(.095),-u(.18),0);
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
    drum(pad,m,[0,0,0],u(.66),u(.92));
    const from=at(...p.ram),to=[low[0]-u(.34),low[1]+u(.05),low[2]];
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
    for(const [label,key] of [['Front','fore'],['Hind','aft']]){
      const limb=shortLeg(h,m,label,p[key],stride,spread);
      if(wreck&&s>0&&key==='fore')shear(g,h,m,limb.parts,limb.knee,[4.6,1,6.6],.5);
    }
  }
}
