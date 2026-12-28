import {group,box,cylinder,ellipsoid,sides,tau,tube} from '../model/geometry.js';
import {axial,bar} from '../machines/hardware.js';
import {facets} from '../machines/sheet.js';
import {controls} from './cloneCrew.js';
import {outlineOf,shrink,slab} from './slab.js';
import {ballCollar} from './atteFit.js';
import {faceOf,louvers} from './dress.js';
import {at,cannon,u} from './atteFrame.js';

// Ball in a low ring, with a thin barrel on one side of a slot.
function ball(wall,m,label,p,yaw,pitch,r,snapped=false) {
  const seat=group(wall,label,at(...p));
  const gimbal=group(seat,'Gimbal',[0,0,0],[0,yaw,0]);
  gimbal.rotation.set(pitch,yaw,0,'YXZ');
  // Painted like the hull. Bare metal here mirrors the sky like a bowl.
  ellipsoid(gimbal,m.edge,[0,0,0],[u(r),u(r),u(r)],undefined,28);
  ballCollar(gimbal,m,r);
  box(gimbal,m.under,[0,0,u(r*.8)],at(r*.34,r*.9,r*.5),u(.03));
  if(snapped) {
    axial(gimbal,m.char,[[u(r*.9),u(.09)],[u(r+.22),u(.09)],[u(r+.24),u(.05)],[u(r+.52),u(.055)]],14);
    return seat;
  }
  // A thick jacket, a stout tube and a flash cup. A thinner gun is a hair at
  // the distance of play.
  axial(gimbal,m.under,[[u(r*.86),u(.17)],[u(r+.08),u(.17)],[u(r+.12),u(.125)]],18);
  axial(gimbal,m.barrel,[[u(r+.08),u(.12)],[u(r+.62),u(.112)],[u(r+.65),u(.075)],[u(r+1.16),u(.068)]],18);
  for(let i=0;i<3;i++)cylinder(gimbal,m.under,[0,0,u(r+.2+i*.16)],u(.132),u(.05),'z',u(.132),18);
  axial(gimbal,m.heat,[[u(r+1.14),u(.07)],[u(r+1.18),u(.1)],[u(r+1.42),u(.106)]],18);
  cylinder(gimbal,m.recess,[0,0,u(r+1.42)+.3],u(.07),1,'z',u(.07),14);
  return seat;
}
export function casemates(front,rear,m,c) {
  const split=c.fire==='split',wreck=c.condition==='wreck',broken=wreck||c.condition==='damaged';
  for(const s of sides) {
    const fore=group(front,'Fire control');fore.scale.x=s;
    const yaw=split?.43:.041;
    ball(fore,m,'Upper socket',[1.16,5.0,5.06],wreck?.5:yaw,wreck?.34:split?-.149:0,.5,wreck&&s>0);
    ball(fore,m,'Lower socket',[1.22,3.84,5.84],yaw*.92,split?.223:0,.46,broken&&s<0);
    const aft=group(rear,'Rear gun');aft.scale.x=s;
    ball(aft,m,'Upper socket',[.8,5.42,-6.92],Math.PI-(split?.32:.047),0,.44);
  }
}

const half=[-.68,.68];
// Long low gun house. Two roof planes fall from one ridge to swept cheeks.
// It is open behind the ridge, where the gunner sits between two rails.
function house(h,m) {
  const g=group(h,'Cannon hood');
  const nose=[.29,.43,1.84],ridge=[.25,.98,.42],back=[.27,.73,-.5];
  const cheek=[.42,.3,1.66],eave=[.68,.5,.3],tail=[.6,.5,-.78];
  const hem=[[.46,.1,1.4],[.74,.06,.34],[.64,.16,-1.05]];
  const sheet=(w,points,o={})=>slab(w,o.mat??m.skin,shrink(outlineOf(points.map(p=>at(...p)),at(o.x??-.4,-.6,.3)),u(.008)),{depth:u(o.k??.055),bevel:u(.02),back:true});
  sheet(g,[nose,ridge,[-ridge[0],ridge[1],ridge[2]],[-nose[0],nose[1],nose[2]]],{x:0,mat:m.line});
  sheet(g,[ridge,back,[-back[0],back[1],back[2]],[-ridge[0],ridge[1],ridge[2]]],{x:0,mat:m.line});
  for(const s of sides) {
    const w=group(g,'Hood sheet');w.scale.x=s;
    sheet(w,[nose,ridge,eave,cheek]);
    sheet(w,[ridge,back,tail,eave]);
    sheet(w,[cheek,eave,hem[1],hem[0]]);
    sheet(w,[eave,tail,hem[2],hem[1]]);
  }
  // Louvers on each lower cheek and lift eyes along the ridge.
  for(const s of sides) {
    const s1=faceOf([[s*.7,.12,.3],[s*.63,.2,-.9],[s*.6,.46,-.7],[s*.68,.46,.24]].map(p=>at(...p)),[s,0,0],u(.07));
    louvers(g,m,s1,[.12,.8,.14,.86],7);
  }
  for(const z of [.3,-.34])box(g,m.edge,at(0,z>0?1.05:.86,z),at(.16,.08,.1),u(.015));
  return g;
}

export function battery(front,m,c) {
  const base=cannon.rise-28*.0085;
  const saddle=group(front,'Cannon ring',at(0,base,cannon.pivot));
  // Low armored collar on the roof, then the bearing and a short wide neck.
  const eight=(y,r,k=.72)=>[[r*k*.6,-r],[r,-r*.45],[r,r*.45],[r*k*.6,r],[-r*k*.6,r],[-r,r*.45],[-r,-r*.45],[-r*k*.6,-r]].map(([x,z])=>at(x,y,z));
  facets(saddle,m.skin,[eight(-1.0,1.16),eight(-.64,1.0),eight(-.58,.92)]);
  cylinder(saddle,m.bearing,[0,u(-.5),0],u(.82),u(.16),'y',u(.82),48);
  cylinder(saddle,m.under,[0,u(-.35),0],u(.68),u(.18),'y',u(.62),40);
  const h=group(saddle,'Projectile cannon',[0,0,0],c.condition==='wreck'?[.05,-.42,-.05]:[0,c.turret==='turn'?-.59:0,0]);
  // Deck: a long flat sled from the gun mount to the back of the seat.
  facets(h,m.edge,half.map(x=>[[-2.3,-.16],[-2.2,-.26],[.5,-.3],[1.15,-.14],[1.15,-.04],[-2.3,-.06]].map(([z,y])=>at(x*(z<-1?.7:1),y,z))));
  for(const s of sides) {
    const rail=[[.6,.02,-.2],[.62,.3,-.8],[.56,.34,-2.0],[.5,.0,-2.26]];
    for(let i=1;i<rail.length;i++)bar(h,m.under,at(s*rail[i-1][0],rail[i-1][1],rail[i-1][2]),at(s*rail[i][0],rail[i][1],rail[i][2]),u(.06),u(.08),u(.015));
    box(h,m.under,at(s*.5,.14,.62),at(.24,.42,.95),u(.03));
    // Cooling vanes on the mount, a feed box and the cable that serves it.
    for(let i=0;i<7;i++)box(h,m.edge,at(s*.635,.14,.24+i*.125),at(.05,.36,.05),u(.01));
    box(h,m.bearing,at(s*.46,.0,-.62),at(.3,.3,.62),u(.03));
    tube(h,m.gun,[at(s*.44,.02,-.3),at(s*.5,-.12,.0),at(s*.46,-.1,.3),at(s*.38,.1,.62)],u(.045),false,8);
  }
  house(h,m);
  const mount=group(h,'Cannon on trunnion',[0,28,u(cannon.trunnion)],[c.condition==='wreck'?.13:c.turret==='rise'?-.184:0,0,0]);
  cylinder(mount,m.bearing,[0,0,0],u(.25),u(.94),'x',u(.25),32);
  const gun=group(mount,'Mass driver');
  // Bare metal nearly all the way: jacket, thin tube, slotted muzzle.
  box(gun,m.under,at(0,0,-.1),at(.42,.42,1.0),u(.05));
  axial(gun,m.barrel,[[u(.3),u(.18)],[u(1.0),u(.18)],[u(1.04),u(.22)],[u(1.7),u(.2)],[u(1.74),u(.165)],[u(3.6),u(.145)],[u(3.63),u(.132)],[u(5.3),u(.118)],[u(5.33),u(.152)],[u(5.95),u(.15)],[u(5.98),u(.175)],[u(cannon.bore),u(.165)]],36);
  for(let i=0;i<5;i++)cylinder(gun,m.line,[0,0,u(.42+i*.125)],u(.235),u(.075),'z',u(.235),32);
  // Worn red sleeve on the root of the barrel.
  axial(gun,m.line,[[u(.98),u(.226)],[u(1.0),u(.236)],[u(2.18),u(.216)],[u(2.2),u(.2)]],32);
  // The last stretch and the jacket vents are burnt black.
  axial(gun,m.heat,[[u(6.02),u(.177)],[u(6.16),u(.178)],[u(cannon.bore)-1,u(.169)]],32);
  cylinder(gun,m.recess,[0,0,u(cannon.bore)+.4],u(.08),1,'z',u(.08),20);
  for(let i=0;i<4;i++)box(group(gun,'Muzzle slot',[0,0,0],[0,0,(i+.5)*tau/4]),m.black,[0,u(.146),u(5.65)],at(.05,.03,.4),u(.008));
  // Recoil cylinders below the jacket, a sight above and a loop of cable.
  for(const s of sides) {
    cylinder(gun,m.under,at(s*.17,-.24,1.0),u(.075),u(1.5),'z',u(.075),16);
    cylinder(gun,m.pin,at(s*.17,-.24,1.86),u(.042),u(.5),'z',u(.042),12);
    for(const z of [.4,1.0,1.66])cylinder(gun,m.edge,at(s*.17,-.24,z),u(.095),u(.09),'z',u(.095),16);
  }
  box(gun,m.edge,at(0,-.2,1.9),at(.44,.18,.1),u(.02));
  cylinder(gun,m.under,at(.24,.27,.9),u(.06),u(1.1),'z',u(.06),16);
  cylinder(gun,m.edge,at(.24,.27,1.47),u(.085),u(.12),'z',u(.085),16);
  cylinder(gun,m.lens,at(.24,.27,1.535),u(.06),1,'z',u(.06),16);
  tube(gun,m.gun,[at(-.2,.02,.5),at(-.34,-.24,.8),at(-.3,-.34,1.2),at(-.16,-.2,1.5)],u(.035),false,8);
  for(const z of [2.5,3.6])cylinder(gun,m.bearing,[0,0,u(z)],u(.172),u(.07),'z',u(.172),28);
  const seat=group(h,'Gunner seat',[0,-12,-175]);
  box(seat,m.under,[0,1,0],[65,11,73],2.21);
  box(seat,m.gun,[0,33,-36],[68,76,15],4.02,[-.073,0,0]);
  const {helmet}=controls(h,m,c,{position:[0,11,-171],scale:.20,lean:.47,look:0,grip:[149,185,331],knee:[124,-47,225],foot:[143,-322,187],toe:.085},[0,48,-80])||{};
  // Hours in the open: his plates carry the dust of the walker, or he stands
  // out from it as a white doll.
  const seen=new Set();
  h.getObjectByName('Seated clone')?.traverse(o=>{if(o.isMesh&&!seen.has(o.material)){seen.add(o.material);const {color:q}=o.material;if(q.r+q.g+q.b>1.2)q.setRGB(q.r*.72,q.g*.64,q.b*.54);}});
  return {weapon:gun,head:helmet||h};
}
