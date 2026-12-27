import {box,group,cylinder,panel,ring,sides,tube} from '../model/geometry.js';
import {bar,mast,strut,vent,axial} from '../machines/hardware.js';
import {chine,rivet,fasteners,flange} from './chassis.js';
import {controls} from './cloneCrew.js';

function seat(g,m) {
  const h=group(g,'Straddle seat',[0,849,-107]);
  chine(h,m.under,[[-83,0,-48,10,43,6,8],[-60,0,-29,15,47,4,12],
    [2,0,-20,3,42,5,7],[55,0,-33,-3,38,4,7],[87,0,-15,-4,34,4,4]]);
  chine(h,m.black,[[-66,0,2,19,37,4,4],[-32,0,-4,9,43,4,4],[28,0,-15,6,40,4,4],[82,0,-12,1,32,4,4]]);
  for(const s of sides){
    bar(h,m.edge,[s*39,-20,54],[s*49,-4,-73],7,13,1.68);
    bar(h,m.edge,[s*46,-3,-65],[s*46,81,-101],13,26,2.13);
    bar(h,m.under,[s*43,1,-66],[s*43,64,-90],16,24,2);
    rivet(h,m,[s*54,21,-78],3.27,'x');
  }
  box(h,m.under,[0,35,-84],[82,85,21],4.3,[-.399,0,0]);
  box(h,m.black,[0,38,-69],[76,67,14],4.6,[-.399,0,0]);
  // Raised rack with two whip antennas and rear marker lamps.
  box(h,m.edge,[0,79,-111],[116,15,95],3.1);
  box(h,m.under,[0,86,-104],[87,9,65],2.1);
  box(h,m.skin,[0,92,-99],[58,11,37],2.72);
  for(const d of sides) {
    box(h,m.under,[d*49,86,-147],[14,8,19],1.77);
    box(h,m.hot,[d*49,91,-148],[9,6,14],1.83);
    mast(h,m,[d*9,95,-98-d*9],d<0?242:153,1.76,m.under);
  }
  bar(h,m.edge,[-9,116,-89],[9,116,-107],4.34,5,1.03);
}

function storage(g,m,c) {
  const f=group(g,'Engine housing');
  chine(f,m.under,[[-275,0,733,766,38,8,7],[-251,0,708,779,52,12,17],
    [-181,0,698,839,58,10,18],[-103,0,703,837,51,5,13],[-45,0,751,811,37,9,7]]);
  chine(f,m.skin,[[-271,0,723,768,43,6,8],[-245,0,699,771,56,13,14],
    [-165,0,699,771,59,9,17],[-109,0,714,764,53,7,11]]);
  vent(f,m,[0,745,-274],69,32,6,[0,Math.PI,0],m.bearing);
  for(const s of sides){
    const side=group(f,'Auxiliary equipment',[s*70,807,-185]);side.scale.x=s;
    box(side,m.black,[0,-21,0],[52,62,116],11);
    box(side,m.under,[0,-3,0],[55,56,102],7);
    for(let j=0;j<8;j++)bar(side,m.bearing,[-25,-105,-53+14*j],[-8,-46,-53+14*j],9,6,2.06);
    for(const z of [-39,33])bar(side,m.edge,[-15,29,z],[21,29,z],8,9,1.42);
    if(c.stowage==='canisters') {
      for(let i=-1;i<=1;i++){
        const can=group(side,'Canister',[13,11,i*36]);
        cylinder(can,m.under,[0,23,0],15.1,89);
        cylinder(can,m.alloy,[0,68,0],12,7);
        ring(can,m.edge,[0,53,0],15.37,2.14);
        ring(can,m.panel,[0,31,0],15.2,2.36);
      }
      box(side,m.bearing,[29,25,0],[6,16,111],2.9);
    } else {
      for(const y of [3,-22]) {
        cylinder(side,m.under,[13,y,0],15,117,'z',15,28);
        cylinder(side,m.black,[13,y,-59],10,3,'z');
      }
      box(side,m.bearing,[19,-11,0],[28,58,101],10.81);
      for(const z of [-39,39])box(side,m.under,[19,-11,z],[32,62,9],3.26);
      for(let i=0;i<7;i++)box(side,m.edge,[33,-13,-24+i*8],[3,37,4],1.27);
      axial(side,m.bearing,[[-57,9],[-54,10.6],[51,10.6],[54,9]],20).position.set(16,21,0);
      for(const z of [-42,42])ring(side,m.skin,[16,21,z],10.41,1.9,'z');
    }
  }
}

// An open lower frame leaves room for boots on either side of the
// center keel. Put the shock absorber behind the rider's heel.
function chassis(g,m) {
  const h=group(g,'Walker frame');
  cylinder(h,m.under,[0,640,0],59,231,'x',59,40);
  cylinder(h,m.bearing,[0,640,0],41,303,'x');
  chine(h,m.under,[[-115,0,754,822,36,8,13],[-73,0,695,837,43,17,16],
    [0,0,635,839,46,12,17],[65,0,711,856,39,11,9],[109,0,725,912,41,14,14]]);
  for(const s of sides) {
    const side=group(h,'Seat frame');side.scale.x=s;
    for(const x of [57,86,112])ring(side,m.bearing,[x,640,0],58,3.5,'x');
    cylinder(side,m.edge,[123,640,0],45,19,'x',49,40);
    ring(side,m.black,[129,640,0],48,2.02,'x');
    cylinder(side,m.edge,[63,769,-63],44,45,'x',37,36);
    flange(side,m,[85,769,-63],27,11,'x',m.bearing,7);
    panel(side,m.skin,[[126,795],[98,832],[3,846],[-8,807],[15,716],[63,719],[96,746]],12,2,[41,0,0],[0,Math.PI/2,0]);
    bar(side,m.under,[71,767,-70],[94,636,-14],32,34,2.45);
    strut(side,m,[92,765,-74],[93,644,-110],11.2,.42,m.edge);
    bar(side,m.bearing,[88,636,-119],[87,641,-29],25,29,2.1);
    cylinder(side,m.under,[88,640,-109],21,37,'x');
    const pedal=group(side,'Footrest',[99,699,24]);
    box(pedal,m.under,[0,0,0],[86,12,134],3.1);
    for(let j=0;j<7;j++)box(pedal,m.bearing,[0,7,-56+18*j],[78,3,10],1.66);
    bar(pedal,m.edge,[-66,41,-14],[-35,0,-14],16,23,2.28);
    bar(pedal,m.bearing,[-64,-20,46],[-17,0,46],19,28,2.19);
    panel(pedal,m.edge,[[-63,-16],[-47,35],[-13,48],[12,-6]],6,1.88,[42,0,0],[0,Math.PI/2,0]);
    panel(pedal,m.under,[[-49,-6],[-37,28],[-19,30],[-9,-3]],4,1.22,[47,0,0],[0,Math.PI/2,0]);
    fasteners(pedal,m,[51,1,18],[51,4,44],2,2.6,'x');
  }
}

function panelStack(g,m) {
  const h=group(g,'Control panel',[0,930,80],[.614,0,0]);
  box(h,m.under,[0,-10,0],[88,191,31],6);
  box(h,m.black,[0,26,-18],[95,78,14],5);
  box(h,m.window,[0,29,-26],[91,68,6],2.41);
  for(let j=-2;j<=2;j++){
    box(h,m.monitor,[17*j,8,-30],[14,11,2],.91);
    for(let k=0;k<5;k++)box(h,m.monitor,[17*j,28+6*k,-30],[10-Math.abs(j-k),2.38,2],.45);
  }
  box(h,m.black,[0,-59,-17],[72,77,8],2);
  ring(h,m.monitor,[0,-42,-22],11,1.34,'z',21);
  box(h,m.monitor,[0,-42,-23],[2.12,14,2],.48);
  for(let j=0;j<3;j++)box(h,m.bearing,[0,-68-j*11,-22],[58,7,4],1);
  for(const s of sides) {
    cylinder(h,m.edge,[s*52,56,2],19,12,'x');
    cylinder(h,m.black,[s*60,56,2],10,7,'x');
    tube(h,m.bearing,[[s*43,0,-13],[s*51,2,-53],[s*59,2,-54]],4.41);
  }
}
export function reconCockpit(g,m,c) {
  const h=group(g,'Open cockpit');
  chassis(h,m);
  seat(h,m);
  storage(h,m,c);
  panelStack(h,m);
  return controls(h,m,c,{position:[0,903,-108],scale:.611,lean:.225,grip:[177,156,259],
    knee:[151,-63,237],foot:[162,-319.6,205],toe:.065},[0,985,111]);
}
