import {box,cylinder,group,panel,ring,sides,tube,V} from '../model/geometry.js';
import {axial,bar,metal,pivot,strut,tooling,vent} from '../machines/hardware.js';
import {facing} from '../machines/sheet.js';
import {chine,fasteners,rivet} from './chassis.js';
import {cowlPitch,gripAxis,gripCenter} from './stapControls.js';
import {platform} from './stapHull.js';
import {pilot} from './stapPilot.js';

function grips(g,m) {
  for(const s of sides) {
    const h=group(g,'Handlebar',gripCenter(s));
    h.quaternion.copy(gripAxis(s));
    cylinder(h,m.bearing,[0,0,0],8.3,76,'x',8.3,24);
    cylinder(h,m.black,[0,0,0],8.9,60,'x',8.9,32);
    cylinder(h,m.edge,[s*38,0,0],13.5,8,'x',13.5,24);
    cylinder(h,m.under,[-s*35,0,0],14,11,'x',14,24);
    box(h,m.skin,[-s*39,0,0],[14,29,28],2.48);
    rivet(h,m,[s*43,0,0],6,'x');
    const elbow=V(-s*40,0,0).applyQuaternion(h.quaternion).add(h.position);
    bar(g,m.skin,[s*89,987,-145],elbow.toArray(),23,22,2.4,[0,1,0]);
    bar(g,m.edge,[s*95,989,-162],elbow.clone().add(V(0,8,0)).toArray(),24,9,1.46,[0,1,0]);
    tube(g,m.black,[[s*79,969,-136],[s*109,957,-176],[s*132,986,-263],elbow.toArray()],4.16);
  }
}

function column(g,m) {
  const h=group(g,'Steering head');
  const anchor=[0,806,38],end=[0,978,-123];
  pivot(h,m,anchor,29,86,m.bearing,2);
  bar(h,m.black,anchor,end,56,42,3.9);
  for(const s of sides) {
    bar(h,m.under,[s*31,807,41],[s*33,978,-121],12,47,2.51);
    bar(h,m.edge,[s*36,822,42],[s*35,966,-94],6,13,1.16);
    strut(h,m,[s*19,783,18],[s*24,948,-138],13,.455,m.bearing);
    tube(h,m.black,[[s*31,769,-7],[s*41,839,-75],[s*43,900,-127],[s*31,953,-151]],4.5);
    const side=group(h,'Steering link',[s*38,884,-32],[0,Math.PI/2,0]);
    panel(side,m.verde,[[-54,-69],[73,58],[72,78],[-70,-57]],4,1.32);
    fasteners(side,m,[-49,-56,s*2],[61,54,s*2],3,2.5);
  }
  pivot(h,m,end,49,155,m.under,2);
  for(const s of sides) {
    cylinder(h,m.bearing,[s*79,978,-123],31,13,'x',31,32);
    bar(h,m.under,[s*77,980,-123],[s*94,986,-155],25,27,2.35);
  }
  grips(h,m);
  return h;
}

function gun(g,m,s) {
  const h=group(g,'Twin blaster',[s*89,98,106]);
  axial(h,m.gun,[[-57,11],[-45,22],[21,22],[30,23],[157,23],[163,19],[246,19],
    [254,12],[337,12],[351,16],[372,14],[373,9],[341,8],[341,1]],32,null,false);
  cylinder(h,m.skin,[0,0,84],25.8,134,'z',25.3,36);
  for(const z of [41,149])ring(h,m.under,[0,0,z],24.8,1.9,'z',32);
  for(let j=0;j<8;j++) {
    const z=168+j*9.6;
    cylinder(h,m.bearing,[0,0,z],21.15,6.8,'z',20.4,28);
    ring(h,m.edge,[0,0,z-1.6],20.4,1.26,'z',28);
  }
  ring(h,m.under,[0,0,254],13.2,2.25,'z',28);
  for(const z of [322,338])ring(h,m.bearing,[0,0,z],12.5,1.4,'z',24);
  cylinder(h,m.black,[0,0,348],8.6,2,'z',8.6,28);
  axial(h,m.bearing,[[358,15.46],[360,17.32],[367,17.32],[370,15.75],[370,13.21]],28,null,false);
  for(let j=0;j<4;j++) {
    const vane=group(h,'Muzzle guard',[0,0,0],[0,0,Math.PI*j/2]);
    panel(vane,m.skin,[[356,13],[370,19],[395,19],[471,10],[473,6],[399,9],[392,12],[378,12]],
      6,1.23,[0,0,0],[0,-Math.PI/2,0]);
  }
  axial(h,m.bearing,[[465,6],[466,10],[473,10],[474,9],[474,6],[465,6]],24,null,false);
}

// The hood, both tubes and the ventral box turn together around
// the transverse pin. The control grips stay on the fixed column.
function guns(g,m,c) {
  const h=group(g,'Blaster cowl',[0,978,-123],[cowlPitch(c.bearing),0,0]);
  // The bearing saddle sweeps over the exposed upper arc of the pin.
  const arc=r=>Array.from({length:23},(_,i)=>{
    const angle=(i-11)*.079;
    return [r*Math.sin(angle),r*Math.cos(angle)];
  });
  panel(h,m.bearing,[...arc(56),...arc(49.55).reverse()],93,.2,[0,0,0],[0,Math.PI/2,0]);
  chine(h,m.under,[[-130,0,50,76,42,7,8],[-48,0,50,118,75,14,19],
    [71,0,51,115,75,14,17],[158,0,49,112,45,11,15],[256,0,38,105,35,8,9],[295,0,43,82,26,7,7]]);
  const hood=axial(h,m.skin,[[-163,30,8,0,65,.61],[-130,56,16,0,76,.71],[-79,84,31,0,98,.79],
    [-10,120,45,0,109,.81],[74,126,54,0,104,.72],[148,115,47,0,102,.74],
    [197,87,44,0,96,.73],[230,54,34,0,88,.71],[247,38,26,0,86,.64]],64);
  const trim=group(h,'Cowl trim',[0,0,0],[Math.PI/2,0,0]);
  facing(trim,m.verde,hood,64,0,8,u=>31.6+u*.8,1.41,3);
  for(const s of sides) {
    facing(trim,m.under,hood,64,1,8,(u,v)=>32+s*(6.1-2.7*v)+u*.44,1.52,3);
    facing(trim,m.edge,hood,64,2,8,(u,v)=>32+s*(10-4.1*v)+u*.85,1.2,3);
    for(let j=0;j<4;j++)facing(trim,m.under,hood,64,2,3,
      (u,v)=>32+s*(9.9+j*.92+v*1.8)+u*.48,1.36,3);
    gun(h,m,s);
  }
  vent(h,m,[0,61,295],38,29,5,[0,0,0],m.black);
  return h;
}

export function stap(g,m,c) {
  tooling(m,0x996844,0xc09565,0x574337,.433);
  m.globe=metal('Repulsor glow',0xebb367,.283,.193,.15,0xd38c29);
  m.verde=metal('Oxidized shell',0x66503d,.458,.52,1.18);
  platform(g,m,c);
  const steering=column(g,m);
  const weapon=guns(steering,m,c);
  const head=c.crew==='empty'?weapon:pilot(g,c);
  return {head,weapon};
}
