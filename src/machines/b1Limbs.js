import {group,box,cylinder,ring,loft,tube,sides,ellipsoid,surface,through,panel,V} from '../model/geometry.js';
import {linkage,pivot,bar,strut,shaft} from './hardware.js';

function foot(g,m,p,yaw,pitch=0) {
  const h=group(g,'Pedal',p,[pitch,yaw,0]);
  const profile=[[43,-56],[40,-24],[28,8],[13,19],[-8,19],[-34,4],[-54,-20],[-97,-27],[-122,-35],[-125,-56],[-21,-56],[-13,-49],[13,-49],[18,-56]];
  panel(h,m.skin,profile,47,2.31,[0,0,0],[0,Math.PI/2,0],
    (x,y,z)=>[x,y,z*(1+Math.max(0,(-x-48)/80)*.224)]);
  box(h,m.under,[0,-59,73],[58,6,107],1.4);
  box(h,m.under,[0,-59,-31.5],[49,6,27],1.47);
  box(h,m.edge,[0,-34.7,106],[45,4.3,39],2,[.254,0,0]);
  for(const s of sides) {
    tube(h,m.under,[[s*18,-56,127],[s*18,-41,126],[s*16,-31,101],[s*14,-26,61]],.88);
    panel(h,m.edge,[[39,-50],[36,-23],[16,4],[-10,9],[-21,-9],[-6,-37],[16,-40],[23,-50]],2,1.31,[s*24,0,0],[0,Math.PI/2,0]);
  }
  pivot(h,m,[0,0,0],22.7,57,m.skin,1);
}

export function b1Legs(g,m,stance=null) {
  for(const s of sides) {
    const h=group(g,s<0?'Right leg':'Left leg');
    const hip=[s*70,559,-10];
    const knee=stance?stance.knee(s):[s*99,308,42+s*39];
    const ankle=stance?stance.ankle(s):[s*121,62,-41+s*67];
    const yaw=stance?.yaw??.154;
    const [thigh,height]=linkage(h,'Upper leg',knee,hip);
    pivot(h,m,hip,34.9,47,m.skin,0);
    loft(thigh,m.skin,[[51,16,16,0,-4,.37],[69,22,20,0,1,.41],[122,23,26,0,0,.49],[153,25,30,0,-2,.52],[height-55,22,28,0,-2,.63],[height-14,21,22,0,-3,.71]],null,24);
    loft(thigh,m.skin,[[97,22,30,0,-1,.34],[105,24,32,0,0,.37],[height-92,24,34,0,0,.36],[height-64,23,31,0,0,.47],[height-45,21,28,0,0,.56]],null,24);
    box(thigh,m.under,[0,100,23],[38,5,15],1);
    box(thigh,m.edge,[0,162,34],[19,71,5],1.8,[-.024,0,0]);
    box(thigh,m.skin,[0,169,36],[15,51,5],1.8);
    for(const side of sides) {
      bar(thigh,m.edge,[side*19,92,-12],[side*19,height-38,-12],8,19,1.47);
      box(thigh,m.under,[side*23,149,-10],[1.9,68,4.13],.65);
    }
    strut(thigh,m,[0,-1,5],[0,83,2],15,.32,m.edge);
    tube(thigh,m.under,[[0,0,-18],[0,51,-19],[0,87,-19]],6);
    // Tall triangular calf casting with a lighter exposed piston.
    const [shin,l]=linkage(h,'Lower leg',ankle,knee);
    loft(shin,m.skin,[[0,13,15,0,0,.57],[27,14,17,0,0,.45],[l-114,18,26,0,-6,.53],[l-72,20,34,0,-10,.48],[l-64,20,33,0,-9,.38],[l-28,17,21,0,-1,.47],[l-4,16,16]],null,24);
    panel(shin,m.edge,[[12,18],[14,l-34],[23,l-69],[16,28]],17,1.1,[0,0,1],[0,-Math.PI/2,0]);
    for(const side of sides) {
      panel(shin,m.edge,[[10,40],[28,l-72],[25,l-69],[10,l-70],[3,49]],4.6,1.18,[14*side,0,0],[0,Math.PI/2,0]);
      bar(shin,m.skin,[side*20,l-69,4],[side*12,23,4],6.5,16,1.58);
    }
    strut(shin,m,[0,l-83,-38],[0,34,-18],6.51,.66,m.under);
    box(shin,m.under,[0,l-61,21],[29,5,4],.65);
    pivot(h,m,knee,26.3,47.4,m.skin,0);
    foot(h,m,ankle,yaw*s,stance?.pitch);
  }
}

// Solve the two links from the wrist attachment and an elbow pole.
// Changing weapon or vehicle only changes the wrist mounts.
export function joint(a,b,l1,l2,pole) {
  const start=V(...a),dir=V(...b).sub(start);
  const d=dir.length();
  dir.normalize();
  const bend=V(...pole);
  bend.addScaledVector(dir,-bend.dot(dir)).normalize();
  const x=(d*d+l1*l1-l2*l2)/(2*d);
  const y=Math.sqrt(Math.max(0,l1*l1-x*x));
  return start.addScaledVector(dir,x).addScaledVector(bend,y).toArray();
}

function wristUnit(fore,m,length) {
  const h=group(fore,'Rocket droid wrist tool',[0,length-82,22]);
  box(h,m.under,[0,-9,-8],[42,91,19],3.41);
  box(h,m.skin,[0,3,6],[62,101,23],3.11);
  for(const d of sides) {
    const p=group(h,'Canister',[14*d,-17,19]);
    loft(p,m.edge,[[-75,5],[-68,12],[-57,13],[16,13],[31,10],[37,7]],null,21);
    cylinder(p,m.skin,[0,14,0],14,42);
    cylinder(p,m.bearing,[0,-32,0],14,31);
    ring(p,m.alloy,[0,-47,0],13,1.8,'y',19);
    cylinder(p,m.under,[0,41,0],7.2,36);
    cylinder(p,m.edge,[0,72,0],4.6,38);
    cylinder(p,m.pin,[0,96,0],5.8,19,'y',1.2);
  }
  for(const y of [-64,12])box(h,m.edge,[0,y,14],[63,9,38],2.43);
  tube(h,m.under,[[23,-41,24],[31,11,26],[36,44,18],[24,61,4],[16,71,-14]],3.23);
}
export function b1Arm(g,m,s,wrist,pole=[s*.79,-1,-.45],tool=false,shoulders=[133,814,-7]) {
  const h=group(g,s<0?'Right arm':'Left arm');
  const [x,y,z]=shoulders;
  const a=[s*x,y,z];
  const b=joint(a,wrist,218,187,pole);
  const [arm,l]=linkage(h,'Upper arm',b,a);
  pivot(h,m,a,40.5,50,m.skin,0);
  loft(arm,m.edge,[[0,16,17],[l-98,17,17],[l-70,19,19],[l-10,20,22]],null,24);
  for(const side of sides) {
    box(arm,m.skin,[side*17,l-76,0],[11,l*.59,29],1.8);
    box(arm,m.under,[side*22,l-94,0],[2.1,27,12],.84);
    bar(arm,m.skin,[side*16,16,0],[side*18,113,0],7,15,1.7);
  }
  const guard=group(arm,'Shoulder cap',[0,l,0]);
  panel(guard,m.skin,[[-33,21],[-17,37],[9,37],[30,25],[38,7],[35,-19],[21,-41],[15,-91],[-16,-91],[-23,-44],[-37,-18],[-38,4]],5,2.31,[s*25,0,0],[0,s*Math.PI/2,0]);
  cylinder(guard,m.skin,[s*29,0,0],32.7,4,'x');
  for(const z of [-16,16]) {
    strut(arm,m,[0,28,z],[0,l-58,z],8.12,.49,m.edge);
    for(let i=0;i<5;i++) cylinder(arm,m.edge,[0,137+6*i,z],10,4.5,'y',10,18);
  }
  const [fore,length]=linkage(h,'Forked forearm',b,wrist,[s,0,0]);
  for(const side of sides) {
    bar(fore,m.skin,[side*17,0,0],[side*13,length,0],16,21,1.64);
    bar(fore,m.edge,[side*13.55,17,-8],[side*11,length-6,-8],6,6,.67);
  }
  box(fore,m.skin,[0,33,0],[47,36,25],2.17);
  box(fore,m.under,[0,30,13],[25,11,3],1.2);
  box(fore,m.skin,[0,length-11,0],[41,27,25],2.21);
  cylinder(fore,m.under,[0,length*.49,0],4,length*.817);
  cylinder(fore,m.pin,[0,length*.55,0],4.64,length*.43);
  if(tool) wristUnit(fore,m,length);
  const j=pivot(fore,m,[0,0,0],24.5,41,m.skin,1);
  j.rotation.y=-Math.PI/2;
  const k=pivot(fore,m,[0,length,0],15.2,33,m.edge,1);
  k.rotation.y=-Math.PI/2;
  return h;
}
