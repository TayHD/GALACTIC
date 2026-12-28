import {group,box,cylinder,ring,surface,tube,sides,tau} from '../model/geometry.js';
import {axial,bar,metal,strut,tooling} from '../machines/hardware.js';
import {facets} from '../machines/sheet.js';
import {turned} from '../props/fabrication.js';
import {displayScale} from '../model/vehicleScale.js';
import {republicFinish,rivet} from './chassis.js';
import {controls} from './cloneCrew.js';
import {heavyPaint,heavyWeather} from './heavyPaint.js';
import {walkerMeters} from './atteFrame.js';
import {flat,onPlane,outlineOf,shrink,slab} from './slab.js';
import {faceOf} from './dress.js';
import {patch} from './weather.js';
import {at,drum,gun,leg,u} from './av7Frame.js';

// One plate with an optional sunk field, in metres. The face lies on the
// outline, so neighbors meet in a hairline.
function plate(g,mat,points,behind,{depth=.08,face=.012,well,floor}={}) {
  const shape=outlineOf(points.map(p=>at(...p)),at(...behind));
  const hole=well&&shrink(shape,Array.isArray(well)?well.map(u):u(well));
  slab(g,mat,shrink(shape,u(.004)),{depth:u(depth),bevel:u(.01),lift:u(face-depth),float:.25,holes:hole?[onPlane(shape,hole.p.map(p=>p.toArray()))]:[]});
  if(hole)slab(g,floor,shrink(hole,-u(.01)),{depth:u(.02),bevel:u(.005),lift:u(face-.06),float:.25});
  return shape;
}
const prism=(g,mat,profile,half,axis='x')=>facets(g,mat,[-half,half].map(k=>profile.map(([a,y])=>axis==='x'?at(k,y,a):at(a,y,k))));

// Low plinth, the block that takes the four arms, and claw fins at each end.
function base(g,m) {
  const h=group(g,'Gun base');
  const plan=(x,z,c,y)=>[[x-c,z],[x,z-c],[x,-z+c],[x-c,-z],[-x+c,-z],[-x,-z+c],[-x,z-c],[-x+c,z]].map(([a,b])=>at(a,y,b));
  facets(h,m.under,[plan(1.36,1.42,.4,.82),plan(1.44,1.5,.44,.9),plan(1.44,1.5,.44,1.16)]);
  facets(h,m.bearing,[plan(1.3,1.36,.4,1.14),plan(1.3,1.36,.4,1.86)]);
  for(const s of sides)for(const z of sides) {
    const f=group(h,'Plinth plate');f.scale.set(s,1,z);
    plate(f,m.skin,[[1.445,.86,0],[1.445,1.18,0],[1.445,1.18,1.05],[1.445,.86,1.05]],[0,1,.5]);
    plate(f,m.skin,[[1.445,.86,1.065],[1.445,1.18,1.065],[1.01,1.18,1.505],[1.01,.86,1.505]],[0,1,0]);
    plate(f,m.skin,[[1.0,.86,1.505],[1.0,1.18,1.505],[.42,1.18,1.505],[.42,.86,1.505]],[0,1,0]);
  }
  for(const z of sides)for(const x of [-.26,0,.26]) {
    // Three curved claws hug the plinth and hold the cradle of the drum.
    const row=[[1.3,2.0],[1.56,1.92],[1.74,1.66],[1.78,1.3],[1.72,.84],[1.56,.8],[1.52,1.3],[1.46,1.56],[1.3,1.7]];
    facets(h,x?m.skin:m.edge,[x-.08,x+.08].map(k=>row.map(([a,y])=>at(k,y,z*a))));
  }
  for(let i=0;i<4;i++)box(h,m.gun,at((i%2?1:-1)*.62,.98,(i<2?1:-1)*1.53),at(.2,.1,.06),u(.01));
  return h;
}

// Part of a turned ring about the X axis, open below the deck. Rows are
// [radius, x] in metres, measured from the center of the drum.
const deck=1.18-drum.center;
function arch(g,mat,rows,s=1,n=48) {
  for(let i=1;i<rows.length;i++) {
    const reach=t=>Math.acos(Math.max(-1,Math.min(1,deck/t)));
    surface(g,mat,n,1,(a,b)=>{
      const [q,x]=rows[i-1+b],t=(a*2-1)*reach(Math.max(q,.8));
      return at(s*x,q*Math.cos(t),q*Math.sin(t));
    },{reverse:s<0});
  }
}
// Flat face with the outline of the drum end.
const drumFace=(q,x,behind)=>{
  const a=Math.acos(deck/q);
  return outlineOf(Array.from({length:41},(_,i)=>{const t=(i/20-1)*a;return at(x,q*Math.cos(t),q*Math.sin(t));}),at(behind,0,0));
};

// The recoil drum lies across the base. Ribs run round the middle and each
// end carries a ready rack of three shells in a red frame.
function recoilDrum(g,m) {
  const h=group(g,'Recoil drum',at(0,drum.center,0));
  arch(h,m.black,[[drum.rib-.1,-drum.inner],[drum.rib-.1,drum.inner]]);
  const lathe=group(h,'Rib bank');
  for(let i=0;i<9;i++) {
    const x=-1.0+i*.25,r=drum.rib;
    arch(lathe,m.bearing,[[r-.12,x-.075],[r-.02,x-.075],[r,x-.05],[r,x+.05],[r-.02,x+.075],[r-.12,x+.075]]);
  }
  for(const s of sides) {
    const e=group(h,s>0?'Port drum end':'Starboard drum end'),a0=drum.inner,a1=drum.outer,R=drum.rim;
    arch(e,m.skin,[[1.2,a0],[R-.06,a0],[R,a0+.06],[R,a1-.1],[R-.1,a1],[R-.24,a1]],s);
    arch(e,m.under,[[R-.24,a1],[R-.26,a1-.12]],s);
    arch(e,m.rubbed,[[R-.235,a1+.004],[R-.255,a1+.004],[R-.27,a1-.03]],s);
    const disc=drumFace(R-.25,s*(a1-.14),0);
    slab(e,m.under,disc,{depth:u(.02),bevel:u(.004),float:.25});
    slab(e,m.bearing,shrink(disc,u(.2)),{depth:u(.02),bevel:u(.006),lift:u(.016),float:.25});
    for(let i=0;i<11;i++) {
      const t=(i/10-.5)*3.7;
      rivet(e,m,at(s*a1,(R-.16)*Math.cos(t),(R-.16)*Math.sin(t)),3.6,'x',m.bearing);
    }
    // Deck plate and bracket that carry the overhanging end.
    box(e,m.edge,at(s*(a0+a1)/2,deck-.03,0),at(a1-a0,.08,2.94),u(.015));
    facets(e,m.bearing,[-.86,.86].map(z=>[[1.3,deck-.05],[1.62,deck-.05],[1.62,.86-drum.center],[1.3,.84-drum.center]].map(([x,v])=>at(s*x,v,z))));
    // The rack hangs on the face and reaches down over the plinth.
    const r=group(h,'Shell rack');r.scale.x=s;
    const y=v=>v-drum.center,X=drum.outer-.08;
    const line=[[.2,2.98],[.48,2.42],[.72,.86],[-.72,.86],[-.48,2.42],[-.2,2.98]];
    const inner=[[-.4,1.22],[-.36,2.34],[.36,2.34],[.4,1.22]];
    const face=outlineOf(line.map(([z,v])=>at(X,y(v),z)),at(0,0,0));
    slab(r,m.band,face,{depth:u(.26),bevel:u(.03),back:true,float:.25,holes:[onPlane(face,inner.map(([z,v])=>at(X,y(v),z)))]});
    box(r,m.under,at(X-.02,y(1.78),0),at(.05,1.2,.86));
    box(r,m.edge,at(X+.14,y(1.2),0),at(.2,.07,.84),u(.012));
    for(const z of [-.25,0,.25]) {
      const c=group(r,'Shell',at(X+.13,y(1.24),z));
      turned(c,m.rubbed,[[.1,0],[.11,.02],[.11,.2]].map(p=>p.map(u)),20);
      turned(c,m.warning,[[.112,.2],[.112,.3]].map(p=>p.map(u)),20);
      turned(c,m.shin,[[.11,.3],[.11,.74],[.1,.8],[.06,.94],[.012,1.04]].map(p=>p.map(u)),20);
    }
    for(const v of [1.52,1.98])box(r,m.gun,at(X+.27,y(v),0),at(.035,.05,.86),u(.008));
  }
  return h;
}

// Arm, knee, broad shin and a split foot, all in the plane of the leg.
function limb(g,m,name,yaw,mirror) {
  const h=group(g,name,[0,0,0],[0,yaw,0]);
  const [kr,ky]=leg.knee,[ar,ay]=leg.ankle;
  const arm=group(h,'Leg arm',at(0,ky,leg.root));
  const beam=(from,to,w,t,mat,b=.05)=>facets(arm,mat,[from,to].map(z=>[[w-b,t],[w,t-b],[w,-t+b],[w-b,-t],[-w+b,-t],[-w,-t+b],[-w,t-b],[-w+b,t]].map(([x,y])=>at(x,y,z-leg.root))));
  beam(1.0,2.75,.24,.27,m.shin);beam(2.5,kr,.29,.32,m.bearing);
  for(const s of sides) {
    const side=group(arm,'Arm plate');side.scale.x=s;
    plate(side,m.skin,[[.29,-.27,1.08],[.29,.27,1.08],[.29,.27,2.42],[.29,-.27,2.42]].map(([x,y,z])=>[x,y,z]),[0,0,1.8],{depth:.03});
    box(side,m.gun,at(.3,-.0,.62),at(.02,.12,.8),u(.006));
  }
  plate(arm,m.skin,[[-.24,.325,1.06],[.24,.325,1.06],[.24,.325,2.5],[-.24,.325,2.5]],[0,0,1.8],{well:.07,floor:m.edge});
  strut(arm,m,at(0,-.36,-.1),at(0,-.36,2.3),u(.07),.4,m.under);

  const shin=group(h,'Leg shin',at(0,ky,kr));
  cylinder(shin,m.bearing,[0,0,0],u(.4),u(.78),'x',u(.4),8);
  for(const s of sides) {
    cylinder(shin,m.rubbed,at(s*.4,0,0),u(.27),u(.03),'x',u(.26),28);
    box(shin,m.black,at(s*.418,0,0),at(.012,.4,.07),0,[.4,0,0]);
  }
  // Outline of the shin beside the knee, [along, y] relative to it.
  const dz=ar-kr,dy=ay-ky,out=[[-.32,.42],[.26,.42],[dz+.34,dy+.18],[dz+.24,dy-.12],[dz-.18,dy-.2],[-.1,-.52],[-.32,-.2]];
  prism(shin,m.shin,out.map(([z,y])=>[z,y]),.25);
  for(const s of sides) {
    const side=group(shin,'Shin plate');side.scale.x=s;
    plate(side,m.skin,out.map(([z,y])=>[.3,y,z]),[0,-.3,.5],{depth:.06,well:.1,floor:m.edge});
  }
  const [a,b]=[out[1],out[2]];
  plate(shin,m.skin,[[-.3,a[1],a[0]],[.3,a[1],a[0]],[.3,b[1],b[0]],[-.3,b[1],b[0]]],[0,-.6,0],{depth:.06,well:.09,floor:m.edge});
  plate(shin,m.skin,[[-.3,.42,-.32],[.3,.42,-.32],[.3,.42,.25],[-.3,.42,.25]],[0,-.6,0]);
  strut(shin,m,at(0,-.42,-.32),at(0,dy+.02,dz-.26),u(.075),.42,m.under);

  const foot=group(h,'Leg foot',at(0,ay,ar));
  cylinder(foot,m.bearing,[0,0,0],u(.27),u(.66),'x',u(.27),8);
  for(const s of sides)cylinder(foot,m.rubbed,at(s*.34,0,0),u(.17),u(.03),'x',u(.16),24);
  const claw=(tip,w,split)=>{
    const [z,y]=[tip[0]-ar,-ay],d=Math.sign(z),n=.17;
    const line=[[-d*.05,.22],[d*.2,.2],[z+d*.06,y+.16],[z+d*.02,y],[z-d*.3,y],[-d*.12,-.16]];
    for(const x of split?[-1,1]:[0])facets(foot,m.foot,[x*w*.55-w*(split?.42:1),x*w*.55+w*(split?.42:1)].map(k=>line.map(([q,v])=>at(k,v,q))));
    if(split)box(foot,m.under,at(0,y*.4,z*.45),at(.06,.3,.3));
    const face=outlineOf([[-w*.8,line[1]],[w*.8,line[1]],[w*.8,line[2]],[-w*.8,line[2]]].map(([x,[q,v]])=>at(x,v,q)),at(0,-.4,0));
    if(!split)slab(foot,m.skin,shrink(face,u(.03)),{depth:u(.03),bevel:u(.008),lift:u(.002),float:.25});
    return n;
  };
  claw(leg.out,.24,true);claw(leg.back,.19,false);
  // Hoses follow the arm and cross the knee in one loop.
  tube(h,m.gun,[at(mirror*.2,ky-.3,1.5),at(mirror*.37,ky-.3,2.8),at(mirror*.42,ky-.5,kr-.3),at(mirror*.36,ky-.7,kr+.25)],u(.035),false,8);
  return h;
}

// Pedestal, long wedge breech and the gunner's station, all on one bearing.
function mount(g,m,c) {
  const h=group(g,'Gun mount',at(...gun.yaw),[0,c.bearing==='sweep'?.4:0,0]);
  const y=v=>v-gun.yaw[1];
  turned(h,m.edge,[[.86,-.12],[.86,.02],[.8,.07],[.5,.07]].map(p=>p.map(u)),48);
  cylinder(h,m.bearing,at(0,.1,0),u(.72),u(.1),'y',u(.72),44);
  for(const s of sides) {
    const w=group(h,'Cradle cheek');w.scale.x=s;
    const line=[[-.95,.06],[.55,.06],[.42,.42],[.1,.78],[-.72,.78],[-.98,.4]];
    facets(w,m.bearing,[.5,.62].map(x=>line.map(([z,v])=>at(x,v,z))));
    plate(w,m.skin,line.map(([z,v])=>[.63,v,z]),[0,.3,-.2],{depth:.05,well:.09,floor:m.edge});
  }
  const a=c.bearing==='level'?0:c.bearing==='high'?-.52:-.24;
  const p=gun.pitch,tilt=group(h,'Gun cradle',at(p[0],y(p[1]),p[2]),[a,0,0]);
  const q=(x,v,z)=>[x,v-p[1],z-p[2]];
  cylinder(tilt,m.bearing,[0,0,0],u(.3),u(1.34),'x',u(.3),32);
  for(const s of sides) {
    cylinder(tilt,m.rubbed,at(s*.68,0,0),u(.2),u(.04),'x',u(.19),28);
    box(tilt,m.black,at(s*.704,0,0),at(.012,.3,.06));
  }
  // Breech outline, [z, y]. The back leans forward and the belly rises.
  const line=[[-2.05,4.48],[.55,4.5],[.94,4.36],[.94,3.7],[.35,3.46],[-2.3,3.42]];
  facets(tilt,m.under,[-.42,.42].map(x=>line.map(([z,v])=>at(...q(x,v>4?v-.03:v+.03,z>0?z-.03:z+.03)))));
  for(const s of sides) {
    const w=group(tilt,'Breech plate');w.scale.x=s;
    const shell=line.map(([z,v])=>q(.47,v,z));
    const wall=outlineOf(shell.map(v=>at(...v)),at(...q(0,4,-.7)));
    const port=[[-1.95,3.62],[-1.2,3.62],[-1.2,3.98],[-1.9,3.98]].map(([z,v])=>at(...q(.47,v,z)));
    slab(w,m.skin,shrink(wall,u(.004)),{depth:u(.08),bevel:u(.012),lift:-u(.06),float:.25,holes:[onPlane(wall,port)]});
    for(let i=0;i<6;i++)box(w,m.bearing,at(...q(.455,3.8,-1.85+i*.12)),at(.02,.3,.05),u(.005));
    box(w,m.black,at(...q(.43,3.8,-1.56)),at(.02,.36,.74));
    tube(w,m.gun,[at(...q(.5,3.7,.6)),at(...q(.6,3.62,.3)),at(...q(.6,3.6,-.6)),at(...q(.5,3.72,-.95))],u(.03),false,8);
    const s1=faceOf([q(.47,3.5,-2.2),q(.47,3.5,.9),q(.47,4.48,.9),q(.47,4.48,-2.2)].map(v=>at(...v)),[1,0,0],u(.022));
    patch(w,m.band,m.skin,s1,[[.55,.62,1],[.8,.5,1],[.985,.62],[.985,.85],[.87,.985],[.55,.985,1]],{seed:51+s,ragged:9,step:7,chips:.7,wear:.7});
  }
  const top=(z0,z1,mat,o)=>plate(tilt,mat,[q(-.47,4.485,z0),q(.47,4.485,z0),q(.47,4.5,z1),q(-.47,4.5,z1)],q(0,4,-.7),o);
  top(-2.05,-.8,m.skin,{well:.12,floor:m.edge});top(-.8,.55,m.skin);
  plate(tilt,m.skin,[q(-.47,4.5,.55),q(.47,4.5,.55),q(.47,4.36,.94),q(-.47,4.36,.94)],q(0,4,-.7));
  plate(tilt,m.edge,[q(-.47,4.36,.94),q(.47,4.36,.94),q(.47,3.7,.94),q(-.47,3.7,.94)],q(0,4,-.7));
  plate(tilt,m.edge,[q(-.47,4.48,-2.05),q(.47,4.48,-2.05),q(.47,3.42,-2.3),q(-.47,3.42,-2.3)],q(0,4,-.7),{well:.13,floor:m.under});
  for(let i=0;i<5;i++)box(tilt,m.bearing,at(...q(0,3.68+i*.14,-2.2+i*.033)),at(.6,.06,.05),u(.01));
  // Panoramic sight and two lift eyes on the roof.
  box(tilt,m.under,at(...q(-.24,4.6,.1)),at(.2,.18,.5),u(.02));
  cylinder(tilt,m.lens,at(...q(-.24,4.6,.36)),u(.07),u(.03),'z',u(.07),20);
  for(const z of [-1.85,.3])ring(tilt,m.bearing,at(...q(.2,4.54,z)),u(.07),u(.022),'x',18);
  const weapon=tubeOf(tilt,m,at(...q(0,gun.bore,.94)));
  const crew=station(h,m,c,y);
  return {weapon,crew};
}

// A long tube in clear sections: collar, white jacket, dark flutes, muzzle.
function tubeOf(g,m,p) {
  const h=group(g,'Gun tube',p),L=gun.muzzle-.94,z=v=>u(v);
  const run=(mat,rows)=>axial(h,mat,rows.map(([a,r])=>[z(a),u(r)]),36);
  run(m.warning,[[-.02,.38],[.1,.38],[.3,.3]]);
  for(let i=0;i<10;i++) {
    const w=group(h,'Collar rib',[0,0,0],[0,0,i*tau/10]);
    bar(w,m.under,at(0,.385,.0),at(0,.31,.29),u(.05),u(.03),1,[1,0,0]);
  }
  run(m.under,[[.28,.29],[.4,.29]]);
  run(m.line,[[.4,.315],[.52,.315]]);
  run(m.under,[[.52,.3],[.6,.3]]);
  run(m.skin,[[.6,.31],[.64,.328],[2.98,.316],[3.02,.3]]);
  for(const a of [1.0,1.06])run(m.under,[[a,.331],[a+.03,.331]]);
  run(m.barrel,[[3.0,.27],[4.9,.262]]);
  for(const [a,b] of [[3.02,3.12],[4.76,4.88]])run(m.barrel,[[a,.335],[b,.33]]);
  for(let i=0;i<12;i++) {
    const w=group(h,'Cooling flute',[0,0,0],[0,0,i*tau/12]);
    box(w,m.barrel,at(0,.285,3.94),at(.075,.07,1.66),u(.012));
  }
  run(m.skin,[[4.88,.272],[4.94,.288],[5.62,.276],[5.66,.262]]);
  run(m.barrel,[[5.66,.25],[L-.28,.242]]);
  run(m.heat,[[L-.28,.262],[L-.24,.274],[L-.03,.27],[L,.25]]);
  cylinder(h,m.recess,[0,0,z(L)+.4],u(.185),1,'z',u(.185),28);
  ring(h,m.rubbed,[0,0,z(L)],u(.21),u(.018),'z',32);
  for(let i=0;i<6;i++)box(group(h,'Muzzle slot',[0,0,0],[0,0,(i+.5)*tau/6]),m.black,at(0,.27,L-.14),at(.05,.02,.12));
  // Recoil cylinders run under the jacket to a yoke.
  for(const s of sides) {
    cylinder(h,m.under,at(s*.2,-.36,.95),u(.09),u(1.9),'z',u(.09),20);
    cylinder(h,m.pin,at(s*.2,-.36,2.15),u(.05),u(.7),'z',u(.05),14);
    for(const a of [.2,1.0,1.84])cylinder(h,m.bearing,at(s*.2,-.36,a),u(.115),u(.09),'z',u(.115),20);
  }
  box(h,m.bearing,at(0,-.3,2.46),at(.64,.24,.12),u(.025));
  return h;
}

// Seat and controls hang on the port side of the mount.
function station(g,m,c,y) {
  const [x,v,z]=gun.seat,h=group(g,'Operator station',at(x,y(v),z));
  bar(h,m.under,at(-.4,-.1,.5),at(.05,-.1,.0),u(.16),u(.14),2);
  box(h,m.bearing,at(.02,-.12,.42),at(.62,.05,1.5),u(.015));
  for(let i=0;i<9;i++)box(h,m.rubbed,at(.02,-.09,-.2+i*.15),at(.54,.02,.04),u(.004));
  box(h,m.under,at(.04,.2,-.18),at(.42,.1,.44),u(.02));
  cylinder(h,m.under,at(.04,.04,-.18),u(.09),u(.26),'y',u(.09),18);
  box(h,m.gun,at(.04,.52,-.42),at(.44,.6,.1),u(.03),[-.1,0,0]);
  for(const s of sides)tube(h,m.rubbed,[at(.04+s*.29,-.1,-.34),at(.04+s*.31,.42,-.34),at(.04+s*.31,.44,.1),at(.04+s*.3,.36,.3)],u(.022),false,8);
  bar(h,m.under,at(.04,-.1,.78),at(.04,.5,.66),u(.12),u(.1),2);
  const desk=group(h,'Fire control',at(.04,.62,.68),[-.35,0,0]);
  box(desk,m.skin,[0,0,0],at(.5,.3,.2),u(.03));
  box(desk,m.window,at(-.08,.02,-.105),at(.24,.18,.01));
  for(let i=0;i<4;i++)box(desk,i===1?m.amber:m.black,at(.13,-.08+i*.055,-.105),at(.08,.03,.015),u(.004));
  return controls(h,m,c,{position:at(.04,.3,-.15),scale:.20,lean:.12,grip:[127,176,327],knee:[119,-39,245],foot:[139,-326,217],look:-.05},at(.04,.62,.45));
}

export function av7Heavy(g,m,c) {
  republicFinish(tooling(m));
  heavyPaint(m);
  m.warning=metal('Yellow collar enamel',0xb98a2c,.5,.2,1.1);
  m.bolt=m.bearing;
  displayScale(g,walkerMeters);
  const h=group(g,'Gun platform');
  base(h,m);
  recoilDrum(h,m);
  const yaw=c.stance==='long'?.5:leg.yaw;
  for(const s of sides)for(const d of sides)
    limb(h,m,(d>0?'Front':'Rear')+(s>0?' port':' starboard')+' leg',Math.atan2(s*Math.sin(yaw),d*Math.cos(yaw)),s*d);
  const {weapon,crew}=mount(h,m,c);
  heavyWeather(g,h,walkerMeters,m);
  return {head:crew?.helmet||weapon,weapon};
}
