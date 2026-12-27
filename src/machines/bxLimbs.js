import {group,sides,cylinder,ellipsoid,loft,tube,box,panel,ring,clamp,V} from '../model/geometry.js';
import {linkage,pivot,bar,strut,shaft} from './hardware.js';
import {joint} from './b1Limbs.js';

function foot(g,m,p,yaw) {
  const shoe=group(g,'Pedal',p,[0,yaw,0]);
  const profile=[[51,-46],[49,-29],[28,-10],[12,-4],[-18,-10],[-46,-24],[-91,-33],[-117,-44],[-119,-51],[-81,-51],[-72,-46],[-9,-45],[4,-51],[51,-51]];
  panel(shoe,m.skin,profile,41,1.47,null,[0,Math.PI/2,0],(x,y,z)=>[x,y,z*(1+clamp((-x-38)/71)*.31)]);
  panel(shoe,m.edge,[[16,-23],[27,-15],[13,6],[3,12],[-13,6],[-43,-22],[-27,-31]],45,1.6,null,[0,Math.PI/2,0]);
  box(shoe,m.under,[0,-53,96],[53,4,43],.6);
  box(shoe,m.under,[0,-53,-29],[43,4,42],.6);
  box(shoe,m.black,[0,-47,34],[38,6,84],1);
  for(const s of sides) {
    tube(shoe,m.under,[[s*14,-28,54],[s*17,-31,68],[s*19,-36,92],[s*21,-44,116]],1.04);
    box(shoe,m.edge,[s*20,-30,-17],[7,22,25],1.2,[0,0,-s*.15]);
  }
  pivot(shoe,m,[0,0,0],13,46,m.copper,2);
}

export function bxLeg(g,m,s) {
  const h=group(g,s<0?'Right leg':'Left leg');
  const hip=[s*62,593,-8],knee=[s*86,318,28+s*21],heel=[s*104,55,-31+s*43];
  for(const [name,p,r,w] of [['Hip',hip,26,54],['Knee',knee,21,25]]) {
    const bearing=group(h,name+' bearing',p);
    pivot(bearing,m,[0,0,0],r,w,m.edge,0);
    for(const d of sides)cylinder(bearing,m.copper,[d*(w+3)*.5,0,0],r*.88,4,'x',r*.88,32);
    cylinder(bearing,m.bearing,[s*(w+7)*.5,0,0],r*.59,2,'x',r*.59,26);
  }
  const [upper,l]=linkage(h,'Femoral housing',knee,hip);
  strut(upper,m,[0,l-4,0],[0,15,0],17,.34,m.under);
  loft(upper,m.skin,[[24,13,22],[36,15,24],[105,17,31],[175,22,41],[l-56,26,47],
    [l-21,28,48],[l+4,25,39],[l+24,21,27],[l+39,12,14]],
    ([x,y,z],{v,c})=>[x+s*clamp((v-.32)*2)*6,y-clamp((v-.68)*4)*Math.abs(c)*7,z],34);
  for(const d of sides) {
    bar(upper,m.edge,[d*11,14,0],[d*14,43,0],6,25,1.28);
    tube(upper,m.edge,[[d*13,38,1],[d*17,121,2],[d*22,172,5],[d*25+s*5,l-40,9]],1.8);
  }
  strut(upper,m,[0,l-65,-37],[0,28,-19],6,.57,m.bearing);
  const [lower,L]=linkage(h,'Shin rail',heel,knee);
  cylinder(lower,m.bearing,[0,(L-8)*.5,0],10,L-20);
  loft(lower,m.skin,[[21,16,22,0,-1,.54],[34,15,19],[83,16,23],[L-108,27,35,0,-7,.63],
    [L-91,29,39,0,-9,.6],[L-80,27,35,0,-6,.67],[L-42,15,27],[L-24,12,18]],null,16);
  panel(lower,m.edge,[[-10,25],[-24,L-95],[-7,L-44],[0,L-35],[6,L-44],[24,L-95],[11,25]],
    4,1,null,null,(x,y,z)=>[x,y,z+22+9*(1-Math.abs(y-(L-95))/(L-95))-.022*x*x]);
  for(const d of sides) {
    bar(lower,m.edge,[d*11,L-43,0],[d*10,L-10,0],7,22,1.2);
    tube(lower,m.under,[[d*14,25,-8],[d*17,100,-12],[d*24,L-95,-24],[d*10,L-41,-16]],.95);
  }
  strut(lower,m,[0,L-68,-31],[0,21,-17],6,.5,m.black);
  ring(lower,m.edge,[0,15,0],12,2);
  foot(h,m,heel,s*.13);
}

function openHand(h,m) {
  const hand=group(h,'Claw',[0,0,0],[.023,.35,.21]);
  box(hand,m.skin,[0,-24,3],[23,31,48],2.3);
  for(let j=-1;j<2;j++) {
    const digit=group(hand,'Finger',[0,-39,j*16]);
    box(digit,m.edge,[-3,-15,0],[14,31,12],2,[0,0,-.24]);
    ellipsoid(digit,m.copper,[-6,-29,0],[7,6,6],null,12);
    box(group(digit,'Tip',[-6,-29,0]),m.skin,[-7,-10,0],[14,22,12],2.18,[0,0,-.62]);
  }
  const thumb=group(hand,'Finger',[-9,-13,19]);
  box(thumb,m.copper,[-4,-7,0],[14,19,12],1.9,[0,0,-.62]);
  box(group(thumb,'Tip',[-9,-14,0]),m.edge,[-4,-7,0],[14,18,12],1.9,[0,0,-.62]);
}

export function bxArm(g,m,s,wrist,open=false) {
  const a=[s*113,905,-9];
  const b=joint(a,wrist,188,154,[s*.46,-1,-.31]);
  const h=group(g,s<0?'Right arm':'Left arm');
  const shoulder=group(h,'Shoulder bearing',a);
  ellipsoid(shoulder,m.bearing,[0,0,0],[22,23,23]);
  const [upper,l]=linkage(h,'Upper arm',b,a);
  cylinder(upper,m.under,[0,l/2+7,0],11,l-14);
  loft(upper,m.skin,[[18,11,11],[51,16,19],[108,21,27],[l-33,24,33],
    [l-13,22,31],[l+6,21,30],[l+19,16,21],[l+27,8,12]],
    ([x,y,z],{j,c})=>[x+s*clamp(j*.16)*5,y+(j<2?11*Math.abs(c):j>4?-9*Math.abs(c):0),z],32);
  const exposed=group(upper,'Exposed actuator',[s*17,97,6],[0,0,-s*.076]);
  ellipsoid(exposed,m.under,[0,0,0],[14,51,19]);
  ellipsoid(exposed,m.copper,[s*2,0,1],[14,46,16]);
  strut(upper,m,[-s*13,l-37,0],[-s*12,24,0],5,.5,m.bearing);
  // Seat the elbow pin perpendicular to both links, even when the
  // two hands approach the rifle from different directions.
  const offset=p=>V(...p).sub(V(...b));
  const axis=offset(a).cross(offset(wrist)).normalize().multiplyScalar(s);
  const [fore,L]=linkage(h,'Forearm',b,wrist,axis.toArray());
  pivot(fore,m,[0,0,0],21,33,m.edge,0).rotation.y=Math.PI/2;
  cylinder(fore,m.copper,[0,0,18],15,4,'z');
  loft(fore,m.edge,[[13,12,12],[28,12,15],[51,19,18],[77,16,16],[L-26,12,13],[L-16,9,9],[L-11,6,6]],null,26);
  ellipsoid(fore,m.under,[0,64,12],[18,46,8]);
  ellipsoid(fore,m.copper,[0,64,14],[15,43,8]);
  for(const d of sides)shaft(fore,m.skin,[d*17,42,9],[d*11,L-27,7],3.78,2.7);
  strut(fore,m,[0,36,-13],[0,L-22,-8],6,.5,m.bearing);
  const end=group(h,'Wrist bearing',wrist);
  ellipsoid(end,m.copper,[0,0,0],[14,14,14]);
  if(open)openHand(end,m);
  return end;
}
