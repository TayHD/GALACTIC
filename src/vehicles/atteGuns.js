import {group,box,cylinder,ellipsoid,panel,ring,sides,tau} from '../model/geometry.js';
import {axial,bar} from '../machines/hardware.js';
import {facets} from '../machines/sheet.js';
import {controls} from './cloneCrew.js';
import {outlineOf,shrink,slab} from './slab.js';
import {at,cannon,u} from './atteFrame.js';

// Ball in a low ring, with a thin barrel on one side of a slot.
function ball(wall,m,label,p,yaw,pitch,r) {
  const seat=group(wall,label,at(...p));
  const gimbal=group(seat,'Gimbal',[0,0,0],[0,yaw,0]);
  gimbal.rotation.set(pitch,yaw,0,'YXZ');
  ellipsoid(gimbal,m.bearing,[0,0,0],[u(r),u(r),u(r)],undefined,36);
  box(gimbal,m.under,[0,0,u(r*.8)],at(r*.34,r*.9,r*.5),u(.03));
  axial(gimbal,m.gun,[[u(r*.9),u(.09)],[u(r+.22),u(.09)],[u(r+.24),u(.05)],[u(r+1.2),u(.04)],[u(r+1.22),u(.055)],[u(r+1.42),u(.055)]],18);
  return seat;
}
export function casemates(front,rear,m,c) {
  const split=c.fire==='split';
  for(const s of sides) {
    const fore=group(front,'Fire control');fore.scale.x=s;
    const yaw=split?.43:.041;
    const upper=ball(fore,m,'Upper socket',[1.16,4.98,4.98],yaw,split?-.149:0,.5);
    ring(upper,m.edge,[0,u(-.1),u(-.04)],u(.5),u(.055),'y',36);
    ball(fore,m,'Lower socket',[1.06,3.52,5.0],yaw*.92,split?.223:0,.47);
    const aft=group(rear,'Rear gun');aft.scale.x=s;
    ball(aft,m,'Upper socket',[1.0,5.0,-6.86],Math.PI-(split?.32:.047),0,.44);
  }
}

const half=[-.68,.68];
// Long low gun house. Two roof planes fall from one ridge to swept cheeks.
// It is open behind the ridge, where the gunner sits between two rails.
function house(h,m) {
  const g=group(h,'Cannon hood');
  const nose=[.2,.44,1.86],ridge=[.13,1.0,.42],back=[.15,.74,-.5];
  const cheek=[.42,.3,1.66],eave=[.68,.5,.3],tail=[.6,.5,-.78];
  const hem=[[.46,.1,1.4],[.74,.06,.34],[.64,.16,-1.05]];
  const sheet=(w,points,o={})=>slab(w,o.mat??m.skin,shrink(outlineOf(points.map(p=>at(...p)),at(o.x??-.4,-.6,.3)),u(.008)),{depth:u(o.k??.055),bevel:u(.02),back:true});
  sheet(g,[nose,ridge,[-ridge[0],ridge[1],ridge[2]],[-nose[0],nose[1],nose[2]]],{x:0});
  sheet(g,[ridge,back,[-back[0],back[1],back[2]],[-ridge[0],ridge[1],ridge[2]]],{x:0});
  for(const s of sides) {
    const w=group(g,'Hood sheet');w.scale.x=s;
    sheet(w,[nose,ridge,eave,cheek]);
    sheet(w,[ridge,back,tail,eave]);
    sheet(w,[cheek,eave,hem[1],hem[0]]);
    sheet(w,[eave,tail,hem[2],hem[1]]);
  }
  return g;
}

export function battery(front,m,c) {
  const base=cannon.rise-28*.0085;
  const saddle=group(front,'Cannon ring',at(0,base,cannon.pivot));
  // Low armored collar on the roof, then the bearing and a short wide neck.
  const eight=(y,r,k=.72)=>[[r*k*.6,-r],[r,-r*.45],[r,r*.45],[r*k*.6,r],[-r*k*.6,r],[-r,r*.45],[-r,-r*.45],[-r*k*.6,-r]].map(([x,z])=>at(x,y,z));
  facets(saddle,m.edge,[eight(-1.0,1.16),eight(-.64,1.0),eight(-.58,.92)]);
  cylinder(saddle,m.bearing,[0,u(-.5),0],u(.82),u(.16),'y',u(.82),48);
  cylinder(saddle,m.under,[0,u(-.35),0],u(.68),u(.18),'y',u(.62),40);
  const h=group(saddle,'Projectile cannon',[0,0,0],[0,c.turret==='turn'?-.59:0,0]);
  // Deck: a long flat sled from the gun mount to the back of the seat.
  facets(h,m.edge,half.map(x=>[[-2.3,-.16],[-2.2,-.26],[.5,-.3],[1.15,-.14],[1.15,-.04],[-2.3,-.06]].map(([z,y])=>at(x*(z<-1?.7:1),y,z))));
  for(const s of sides) {
    const rail=[[.6,.02,-.2],[.62,.3,-.8],[.56,.34,-2.0],[.5,.0,-2.26]];
    for(let i=1;i<rail.length;i++)bar(h,m.under,at(s*rail[i-1][0],rail[i-1][1],rail[i-1][2]),at(s*rail[i][0],rail[i][1],rail[i][2]),u(.06),u(.08),u(.015));
    box(h,m.under,at(s*.5,.14,.62),at(.24,.42,.95),u(.05));
  }
  house(h,m);
  const mount=group(h,'Cannon on trunnion',[0,28,u(cannon.trunnion)],[c.turret==='rise'?-.184:0,0,0]);
  cylinder(mount,m.bearing,[0,0,0],u(.25),u(.94),'x',u(.25),32);
  const gun=group(mount,'Mass driver');
  // Bare metal nearly all the way: jacket, thin tube, slotted muzzle.
  box(gun,m.under,at(0,0,-.1),at(.42,.42,1.0),u(.05));
  axial(gun,m.bearing,[[u(.3),u(.2)],[u(1.0),u(.2)],[u(1.04),u(.27)],[u(1.95),u(.25)],[u(2.0),u(.17)],[u(5.2),u(.115)],[u(5.24),u(.165)],[u(cannon.bore),u(.15)]],36);
  for(let i=0;i<5;i++)cylinder(gun,m.edge,[0,0,u(.42+i*.125)],u(.25),u(.055),'z',u(.25),32);
  cylinder(gun,m.recess,[0,0,u(cannon.bore)+.4],u(.08),1,'z',u(.08),20);
  for(let i=0;i<4;i++)box(group(gun,'Muzzle slot',[0,0,0],[0,0,(i+.5)*tau/4]),m.black,[0,u(.15),u(5.8)],at(.06,.03,.62),u(.008));
  cylinder(gun,m.under,at(.24,.26,.72),u(.06),u(.9),'z',u(.06),16);
  const seat=group(h,'Gunner seat',[0,-12,-175]);
  box(seat,m.under,[0,1,0],[65,11,73],2.21);
  box(seat,m.gun,[0,33,-36],[68,76,15],4.02,[-.073,0,0]);
  const {helmet}=controls(h,m,c,{position:[0,11,-171],scale:.20,lean:.274,grip:[149,185,331],knee:[124,-47,225],foot:[143,-322,187],toe:.085},[0,48,-80])||{};
  return {weapon:gun,head:helmet||h};
}
