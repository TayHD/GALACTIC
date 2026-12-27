import {group,box,cylinder,panel,ring,tube,sides} from '../model/geometry.js';
import {bar,linkage,pivot,strut} from '../machines/hardware.js';
import {chine,rivet,flange} from './chassis.js';

// The upper link rotates on the hip shaft. The other two lengths are
// fixed by the broadside model at rest. Intersect the two pin circles
// behind the ankle to keep the same link lengths when a foot advances.
export function reconChain(step=0,lift=0) {
  const a=step*.077;
  const hip=[0,640,0];
  const top=[0,640-70*Math.cos(a)+246*Math.sin(a),-246*Math.cos(a)-70*Math.sin(a)];
  const ankle=[0,68+lift,-245+step*86];
  const upper=Math.hypot(271,138),lower=Math.hypot(231,139);
  const dy=ankle[1]-top[1],dz=ankle[2]-top[2];
  const d=Math.hypot(dy,dz);
  const line=(upper*upper-lower*lower+d*d)/(2*d);
  const rise=Math.sqrt(upper*upper-line*line);
  const knee=[0,top[1]+(dy*line-dz*rise)/d,top[2]+(dz*line+dy*rise)/d];
  return [hip,top,knee,ankle];
}

function hub(g,m,p,r,w) {
  const h=group(g,'Outboard cap',p);
  pivot(h,m,[0,0,0],r,w,m.edge,0);
  for(const d of sides) {
    cylinder(h,m.under,[d*w*.378,0,0],1.02*r,9,'x',r,40);
    cylinder(h,m.bearing,[d*w*.509,0,0],.851*r,5,'x',.838*r,38);
    ring(h,m.black,[d*(w*.5+3),0,0],r*.64,1.71,'x');
  }
  cylinder(h,m.skin,[w*.5+4,0,0],r*.59,7,'x',r*.48,32);
  flange(h,m,[w*.5+8,0,0],r*.379,4.83,'x',m.bearing,6);
}

// The heel plate carries the two short claws. The central, serrated
// blade is a separate rocker on the forward pin, clear of both pads.
function foot(g,m,at) {
  const shoe=group(g,'Pedal',at);
  const h=group(shoe,'Heel',[0,-68,0]);
  chine(h,m.under,[[-38,0,4,43,29,7,8],[-10,0,3,63,42,15,7],
    [65,0,3,47,50,13,5],[104,0,4,41,45,12,6],[136,0,6,28,27,9,5]]);
  box(h,m.black,[0,3,39],[67,6,130],2.1);
  pivot(h,m,[0,68,0],26,67,m.bearing,1);
  for(const d of sides){
    const spur=group(h,'Outer toe',[d*61,0,59],[0,d*.056,0]);
    chine(spur,m.bearing,[[-48,0,2,35,15,6,8],[-5,0,0,51,31,13,8],[64,0,0,36,33,9,6],
      [142,0,1,31,29,7,5],[178,0,5,21,23,5,4]]);
    chine(spur,m.edge,[[-38,0,18,38,14,5,6],[14,0,21,54,29,7,6],
      [61,0,21,38,32,6,5],[145,0,17,34,28,6,5],[177,0,16,25,21,3,3]]);
    for(let j=0;j<7;j++)box(spur,m.black,[0,4,8+21*j],[55-j,8,13],2);
    bar(h,m.under,[d*16,31,26],[d*59,33,81],27,31,3);
    const brace=group(h,'Heel fork',[d*23,0,0]);
    panel(brace,m.skin,[[-10,83],[17,72],[39,36],[-16,38],[-22,62]],12,2,[0,0,0],[0,Math.PI/2,0]);
    bar(h,m.bearing,[d*21,63,0],[d*21,73,102],18,21,2.5);
    bar(h,m.edge,[d*21,73,102],[d*21,42,187],19,45,3);
    bar(h,m.skin,[d*31,73,102],[d*31,42,187],5,26,1.6);
    rivet(spur,m,[0,36.4,102],4,'y');
    for(const z of [23,57,132])rivet(spur,m,[d*28,21,z],3.1,'x');
  }
  pivot(h,m,[0,71,101],23,67,m.bearing,1);
  pivot(h,m,[0,42,187],19.7,69,m.bearing,1);
  const toe=group(h,'Middle toe',[0,42,187]);
  const lip=[[0,-5],[1,11],[33,28],[53,29],[132,-32],[111,-36],[75,-13],[48,-4]];
  panel(toe,m.skin,lip.map(([z,y])=>[-z,y]),30,1.9,[0,0,0],[0,Math.PI/2,0]);
  bar(toe,m.edge,[0,29,50],[0,-29,129],29,5.2,1.13,[0,1,0]);
  for(let j=0;j<6;j++) {
    const z=45+11*j;
    const y=21-.72*(z-50);
    bar(toe,m.black,[0,y,z],[0,y-21,z+7],34,7,1.1,[0,0,1]);
  }
  for(const d of sides)rivet(toe,m,[d*16,14,35],3.62,'x');
}

function link(g,m,key,p,q,r) {
  const carrier=group(g,key,p);
  const [h,l]=linkage(carrier,'Arm',[0,0,0],q.map((v,i)=>v-p[i]),[1,0,0]);
  const cheek=[[-r*.79,8],[-r,39],[-r*.63,71],[-r*.64,l-59],[-r,l-27],
    [-r*.71,l-3],[r*.76,l-3],[r,l-30],[r*.61,l-62],[r*.631,60],[r,29],[r*.72,12]];
  panel(h,m.bearing,cheek,1.36*r,2.6);
  for(const d of sides){
    const side=group(h,'Cheek plate');
    side.scale.z=d;
    panel(side,m.skin,cheek.map(([x,y])=>[x*.947,y]),.3*r,2.24,[0,0,r*.726]);
    panel(side,m.under,[[-.462*r,52],[-.443*r,l-34],[.448*r,l-39],[.442*r,45]],3,1.3,[0,0,r*.919]);
    panel(side,m.edge,[[-.32*r,61],[-.341*r,l-49],[.341*r,l-57],[.337*r,51]],4,1.3,[0,0,r*.981]);
    for(const y of [49,l-45])rivet(side,m,[0,y,1.053*r],3);
  }
  strut(h,m,[r*.777,29,0],[r*.713,l-31,0],r*.306,.53,m.edge);
  tube(h,m.black,[[-r*.45,31,0],[-r*.833,65,0],[-r*.809,l-66,0],[-r*.511,l-36,0]],3.16);
  return carrier;
}

function shin(g,m,p,q){
  const carrier=group(g,'Pastern',p);
  const [h,l]=linkage(carrier,'Slotted link',[0,0,0],q.map((v,i)=>v-p[i]),[1,0,0]);
  // The recessed slot in the lower casting is open all the way through.
  const top=[[-44,5],[33,4],[33,64],[21,125],[-21,125],[-42,57]];
  panel(h,m.skin,top,45,3.04);
  panel(h,m.edge,[[-23,l-58],[20,l-58],[24,l-17],[16,l],[-18,l],[-24,l-13]],41,2.31);
  for(const d of sides) {
    box(h,m.edge,[d*15.6,l*.607,0],[13,l*.393,41],2.13);
    bar(h,m.under,[d*10,106,0],[d*10,l-55,0],4.2,41,1.05);
    for(const y of [71,106,l-36])rivet(h,m,[0,y,d*22.4],3.9);
  }
  return carrier;
}

export function scoutLeg(g,m,s,advance) {
  const h=group(g,'Limb bank',[s*167,0,0]);
  h.scale.x=s;
  const [a,b,c,d]=reconChain(advance);
  const shoulder=link(h,m,'Upper cantilever',a,b,37);
  const leg=link(h,m,'Lower strut',b,c,28);
  const lower=shin(h,m,c,d);
  // Clock the bolts with the casting so an aligned bind and an aligned
  // pose from the staggered bind produce identical surfaces on each pin.
  const level=reconChain(),pins=[a,b,c,d];
  const angle=(chain,i)=>Math.atan2(chain[i+1][2]-chain[i][2],chain[i+1][1]-chain[i][1]);
  const axle=(link,i)=>group(link,'Axle',[0,0,0],[angle(pins,i)-angle(level,i),0,0]);
  const hip=axle(shoulder,0);
  hub(hip,m,[0,0,0],50,62);
  hub(axle(leg,1),m,[0,0,0],51,58);
  hub(axle(lower,2),m,[0,0,0],46,56);
  // The colored witness band belongs to the outer hip cap only.
  cylinder(hip,m.under,[16,0,0],51.3,9,'x',51.3,40);
  cylinder(hip,m.panel,[16,0,0],51.6,6,'x',51.6,40);
  const detail=group(leg.getObjectByName('Arm'),'Knee guide');
  bar(detail,m.under,[15,47,23],[14,164,19],13,20,2.9);
  strut(detail,m,[17,52,32],[14,161,30],7,.47,m.bearing);
  foot(h,m,d);
}
