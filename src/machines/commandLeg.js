import {group,loft,box,panel,cylinder,sides,tube} from '../model/geometry.js';
import {pivot,linkage,shaft,bar} from './hardware.js';

function tLeg(thigh,shin,shoe,m,s,l,n) {
  // A thin fork runs down the back of the thigh and straddles the knee.
  loft(thigh,m.edge,[[19,12,15,0,-2,.4],[41,15,23,0,-5,.36],[85,22,29,0,-3,.34],
    [l-53,25,32,0,-3,.38],[l-11,22,25,0,-2,.48]],null,28);
  box(thigh,m.skin,[s*22,l-130,0],[6,139,51],1.63);
  for(const d of sides) {
    bar(thigh,m.skin,[d*17,92,21],[d*20,l-56,23],6,9,1.2);
    shaft(thigh,m.pin,[d*13,35,-19],[d*16,124,-23],4.2);
    shaft(thigh,m.under,[d*13,64,-21],[d*16,137,-23],6);
  }
  const top=group(thigh,'Hip fairing',[0,l,0]);
  panel(top,m.skin,[[-43,14],[-33,43],[-12,58],[15,57],[38,38],[42,8],[27,29],[6,33],[-18,30],[-34,7]],
    47,1.5,[s*9,0,0],[0,Math.PI/2,0]);
  for(const d of sides)shaft(shin,m.bearing,[d*10,3,0],[d*10,n-18,0],7.7);
  loft(shin,m.under,[[9,37,47,0,-6,.44],[18,40,53,0,-6,.38]],null,24);
  const shape=[[17,39,55,0,-6,.4],[26,37,53,0,-6,.38],[56,29,46,0,-7,.48],
    [135,19,31,0,-7,.46],[191,18,28,0,-3,.4],[n-43,22,32,0,2,.34],
    [n-18,22,29,0,2,.43],[n+8,15,14,0,26,.48]];
  loft(shin,m.skin,shape,([x,y,z],{j,c})=>[x,y+(j===0?-14:j===7?12:0)*c,z],32);
  panel(shin,m.edge,[[4,136],[24,159],[44,174],[46,218],[35,n-36],[5,n-37]],39,2.5,
    [0,0,0],[0,Math.PI/2,0]);
  bar(shin,m.edge,[0,18,47],[0,138,24],9,5,1.3);
  bar(shin,m.bearing,[0,n-58,28],[0,n-17,34],22,4,1.7);
  pivot(shoe,m,[0,0,0],18,51,m.bearing,2);
  for(const d of sides) {
    const toe=group(shoe,d===1?'Toe':'Heel',[0,0,0],[0,d===1?0:Math.PI,0]);
    const z=d>0?106:68;
    panel(toe,m.edge,[[4,0],[-23,-3],[4-z,-34],[-z,-41],[-24,-41],[6,-19]],d>0?33:44,1.7,
      [0,0,0],[0,Math.PI/2,0]);
    box(toe,m.under,[0,-44.5,(z+19)/2],[d>0?36:44,5,z-19],1.13);
    panel(shoe,m.skin,[[22,-42],[14,-15],[0,-7],[-16,-19],[-28,-42]],10,1.3,[d*25,0,0],[0,Math.PI/2,0]);
    box(shoe,m.under,[d*25,-45,4],[15,4,43],.9);
  }
}

function stLeg(thigh,shin,shoe,m,s,l,n) {
  // The curved lateral plate carries the upper link outside the pelvic
  // forks. A narrow rod stays visible through the opening at the knee.
  const x=t=>s*15*Math.sin(Math.PI*t);
  loft(thigh,m.under,[[15,20,24],[58,22,29],[l-49,21,27],[l-20,15,17]],null,28);
  const plate=group(thigh,'Outer thigh plate');
  loft(plate,m.skin,[[21,22,32,0,-4,.45],[42,24,35,0,1,.42],[91,27,38,0,6,.5],
    [l-67,21,43,0,4,.47],[l-31,17,46,0,-1,.49],[l-12,16,39,0,-3,.5],[l+27,10,29],[l+45,5,12]],
    ([a,y,z],{v})=>[a+x(v)+s*11,y,z],32);
  const path=panel(plate,m.edge,[[-30,58],[-44,117],[-31,l-35],[-4,l+19],[38,l-45],
    [44,l-100],[28,66],[-9,38]],9,1.37,[s*31,0,0],[0,s*Math.PI/2,0],
    (a,y,z)=>[a,y,z+13*Math.sin(Math.PI*(y-13)/l)]);
  path.name='Thigh relief';
  for(const d of sides) {
    shaft(thigh,m.pin,[s*2,8,18*d],[s*15,98,25*d],6);
    bar(thigh,m.edge,[s*10,41,27*d],[s*17,117,31*d],12,12,2);
    cylinder(thigh,m.bearing,[s*23,53,d*19],5,13,'x');
    shaft(shin,m.black,[d*13,13,0],[d*14,n-6,0],10);
  }
  loft(shin,m.edge,[[25,31,40,0,-1,.54],[41,32,46,0,-1,.46],[78,25,35,0,0,.53],
    [126,19,28,0,3,.57],[n-88,19,30,0,0,.52],[n-61,26,36,0,-1,.46],[n-41,28,38,0,-1,.45]],null,28);
  loft(shin,m.skin,[[25,28,17,0,27,.6],[41,22,12,0,36,.43],[101,13,8,0,23,.57],
    [n-79,12,6,0,25,.6],[n-40,23,8,0,34,.46]],null,24);
  box(shin,m.bearing,[0,n-42,0],[51,13,63],2.04);
  for(const d of sides) {
    bar(shin,m.skin,[d*18,n-57,-2],[d*20,n-19,2],12,43,1.4);
    tube(shin,m.under,[[d*25,39,-15],[d*18,134,-19],[d*23,n-46,-21]],2.85);
  }
  pivot(shoe,m,[0,0,0],24,59,m.bearing,1);
  panel(shoe,m.edge,[[35,-116],[34,-54],[17,-12],[2,14],[-23,-2],[-44,-73],[-65,-97],
    [-70,-109],[-37,-109],[0,-83],[13,-116]],48,1.93,[0,0,0],[0,Math.PI/2,0]);
  box(shoe,m.under,[0,-118,-17],[56,8,43],1.72);
  const toe=group(shoe,'Toe',[0,-86,48]);
  pivot(toe,m,[0,0,0],16,63,m.bearing,1);
  loft(toe,m.skin,[[-31,31,47,0,36,.47],[-19,31,49,0,36,.44],[0,29,45,0,32,.5],
    [13,25,30,0,18,.58],[16,18,14,0,4,.62]],null,34);
  box(toe,m.under,[0,-32,42],[62,8,82],1.57);
  box(toe,m.edge,[0,-19,85],[45,6,3],.89);
}

export function legs(g,m,s,sup) {
  const h=group(g,s<0?'Right locomotor':'Left locomotor');
  const hip=[s*(sup?118:69),sup?603:634,0];
  const knee=[s*(sup?102:70),sup?391:334,45-s*24];
  const ankle=[s*(sup?101:71),sup?122:47,-13-s*42];
  const foot=group(h,'Pedal',ankle,[0,.072*s+.017,0]);
  pivot(group(h,'Hip bearing',hip),m,[0,0,0],sup?27:34,sup?36:38,m.under,1);
  pivot(group(h,'Knee bearing',knee),m,[0,0,0],sup?28:22,sup?58:46,m.bearing,2);
  const [thigh,l]=linkage(h,'Femur',knee,hip);
  const [shin,n]=linkage(h,'Lower leg',ankle,knee);
  (sup?stLeg:tLeg)(thigh,shin,foot,m,s,l,n);
}
