import {box,cylinder,group,loft,panel,ring,sides,tau,tube} from '../model/geometry.js';
import {bar,pivot,shaft} from '../machines/hardware.js';
import {chine,flange,rivet} from './chassis.js';

// The broadside supplies link lengths. Link angles below are measured
// from downward toward +Z. The ankle is the last pin above the pad.
const rear=[Math.hypot(141,39),Math.hypot(45,47)];
const front=[Math.hypot(16,46),Math.hypot(87,34),Math.hypot(35,34)];
const rad=Math.PI/180;
const small=.68;
const apHip=[88.5,248,-213.5];
const center=[0,193,-56];

function solve(down,forward,a,b,sign) {
  const len=Math.hypot(down,forward);
  const angle=Math.atan2(forward,down);
  const bend=Math.acos((len*len+a*a-b*b)/(2*len*a));
  const first=angle+sign*bend;
  return [first,Math.atan2(forward-a*Math.sin(first),down-a*Math.cos(first))];
}

export function rearPose(step=0,rise=0) {
  return [...solve(186-rise,86+step,rear[0],rear[1],-1),0];
}

function forwardPose() {
  const a=-33.5*rad;
  const down=center[1]-62*small-front[0]*Math.cos(a);
  const forward=-2-center[2]-front[0]*Math.sin(a);
  return [a,...solve(down,forward,front[1],front[2],1),0];
}

// Lift the heel, swing the foot between the two large pads, then turn
// its sole up under the hull. Rotating directly between the endpoints
// sends the pad below ground during the first half of the motion.
const down=forwardPose();
const fold=[
  down,[-55*rad,down[1],down[2],0],
  [-65,55,-42,-58].map(x=>rad*x),
  [-65,38,-83,-92].map(x=>rad*x),
  [-69,10,-111,-147].map(x=>rad*x),
  [Math.atan2(-46,16),Math.atan2(-34,87),Math.atan2(-34,-35),-Math.PI]
];

export function bracePose(t) {
  const k=t*(fold.length-1),i=Math.min(Math.floor(k),fold.length-2);
  return fold[i].map((angle,j)=>angle+(fold[i+1][j]-angle)*(k-i));
}

// The U casting surrounds the ankle. It leaves a clear slot down the
// middle for the lower link to rotate into when the small foot inverts.
function pad(ankle,m,brace) {
  const h=group(ankle,brace?'Brace shoe':'Main shoe',[0,-62,0]);
  loft(h,m.bearing,[[0,51],[1,55],[4,56],[9,55],[13,52]],null,56);
  loft(h,m.skin,[[6,54],[8,55],[21,48],[24,46],[26,43],[28,36],[29,29],[37,26],[38,25]],null,56);
  ring(h,m.edge,[0,23,0],46.4,1.4,undefined,52);
  ring(h,m.under,[0,27,0],37,1.39,undefined,52);
  ring(h,m.black,[0,7,0],54.6,1.14,undefined,52);
  cylinder(h,m.bearing,[0,38,0],22,4);
  ring(h,m.black,[0,38,0],22,1.35);
  for(let i=0;i<8;i++) {
    if(brace&&i===4)continue; // clearance for the spar in the stowed pocket
    const toe=group(h,'Ground cleat',[0,0,0],[0,tau*i/8,0]);
    const reach=i%2?75:63;
    chine(toe,m.under,[[43,0,1,12,9,2,2],[reach-5,0,0,4.3,8,1,1],[reach,0,.35,3.5,8,.7,.6]]);
    chine(toe,m.skin,[[46,0,5,14,9,2,2],[61,0,2,7,8,2,1],[reach+1,0,1,4,7,1,1]]);
    box(toe,m.black,[0,.5,reach-6],[13,1,9],.35);
    box(toe,m.under,[0,15,50],[11,4,4],.63,[-.41,0,0]);
    rivet(toe,m,[0,18,51],1.44);
    rivet(toe,m,[0,29,31],1.41,'y');
    for(let j=0;j<3;j++)box(toe,m.edge,[0,.34,18+j*10],[12,.57,5],.18);
  }
  for(const s of sides){
    const cheek=group(h,'Heel fork',[s*10,62,0],[0,Math.PI/2,0]);
    const frame=[[-21,-19],[-20,-4],[-16,5],[-9,11],[0,13],[9,11],[16,5],
      [20,-4],[21,-19],[13,-19],[12,-8],[7,-3],[-7,-3],[-12,-8],[-13,-19]];
    panel(cheek,m.under,frame,4,.86);
    panel(cheek,m.skin,frame.map(([x,y])=>[x*.97,y*.94]),3,.6,[0,0,s*2.2]);
    for(const z of [-16,16])shaft(h,m.pin,[s*10,34,z],[s*10,48,z],3.3);
  }
  pivot(h,m,[0,62,0],10,27,m.edge,1);
}

function bearing(h,m,r,w,drive=false) {
  const f=group(h,drive?'Hip casing':'Knee bearing');
  cylinder(f,m.under,[0,0,0],r,w,'x',r,48);
  for(const d of sides) {
    const cap=group(f,'Hub cover');cap.scale.x=d;
    const x=w/2;
    ring(cap,m.bearing,[x-1,0,0],r*.965,r*.059,'x',48);
    cylinder(cap,m.skin,[x,0,0],r*.934,3.23,'x',r*.965,48);
    cylinder(cap,m.under,[x+1.7,0,0],r*.762,1.3,'x',r*.764,44);
    ring(cap,m.black,[x+2.1,0,0],r*.651,1.44,'x',44);
    cylinder(cap,m.edge,[x+2.8,0,0],r*.626,2.5,'x',r*.61,44);
    if(drive) {
      const diagonal=group(cap,'Drive key',[x+4,0,0],[-.646,0,0]);
      box(diagonal,m.under,[0,0,0],[1.4,1.23*r,8.54],.53);
      for(const n of sides)box(diagonal,m.trim,[1.1,0,4.8*n],[1.76,1.25*r,2.05],.54);
    }else flange(cap,m,[x+4,0,0],r*.342,2.3,'x',m.skin,6);
    for(let i=0;i<8;i++){
      const a=tau*i/8;
      rivet(cap,m,[x+1.82,r*.832*Math.sin(a),r*.832*Math.cos(a)],r*.031,'x');
    }
  }
}

// The arms are separate stampings fore and aft. Dark return faces and
// raised ribs reveal the gap through the tapered truss from either side.
function link(h,m,len,r0,r1,w,depth,split=true) {
  const a=r0*.55,b=len-r1*.54;
  for(const s of sides){
    const p=group(h,'Leg spar');
    p.scale.z=s;
    const web=group(p,'Tapered web',[0,0,0],[0,Math.PI/2,0]);
    const outline=[[w,-a],[w*1.62,-a-5],[w*.944,-b+3],[w*.686,-b],
      [w*.164,-b],[w*.278,-a-len*.142],[w*.364,-a]];
    panel(web,m.bearing,outline,depth,.52);
    panel(web,m.skin,outline.map(([x,y])=>[x*1.011,y]),depth+.9,.47);
    for(const d of sides){
      const x=d*(depth*.5+1.1);
      bar(p,m.trim,[x,-a-1,w*.461],[x,-b+2,w*.305],1.26,2.12,.38,[0,0,1]);
      bar(p,m.edge,[x,-a-8,w*1.519],[x,-b+4,w*.78],1.07,1.55,.29,[0,0,1]);
      for(const t of [.26,.74])rivet(p,m,[x,-a-(b-a)*t,w*.66],.82,'x');
    }
  }
  if(split){
    shaft(h,m.bearing,[0,-a,0],[0,-b,0],2.59);
    for(const t of [.23,.71])cylinder(h,m.black,[0,-a-(b-a)*t,0],3.44,5.71);
  }
}

function assemble(g,origin,angles,lengths,labels) {
  let parent=g;
  return angles.map((theta,i)=>{
    const pos=i?[0,-lengths[i-1],0]:origin;
    const delta=(i?angles[i-1]:0)-theta;
    parent=group(parent,labels[i],pos,[delta,0,0]);
    return parent;
  });
}

function main(g,m,s,step){
  const leg=group(g,'Rear leg');
  leg.scale.x=s;
  for(const [a,b,w] of [
    [[49,212,-103],[69,244,-211],18],[[47,225,-107],[68,262,-204],14],
    [[49,221,-146],[67,230,-212],12]]){
    bar(leg,m.under,a,b,w,w*.938,1.34,[0,1,0]);
    bar(leg,m.edge,[a[0]+6,a[1]+3,a[2]],[b[0]+6,b[1]+3,b[2]],w*.72,w*.595,1.27,[0,1,0]);
  }
  tube(leg,m.black,[[46,213,-138],[59,199,-171],[68,207,-193],[68,235,-209]],3.4);
  cylinder(leg,m.under,[70,248,-213.5],31,21,'x',31,44);
  const [hip,knee,ankle]=assemble(leg,apHip,rearPose(s*step),rear,['Rear hip','Rear knee','Rear heel']);
  bearing(hip,m,37.6,15,true);
  link(hip,m,rear[0],38,26,19,8.2);
  bearing(knee,m,25.4,11.5);
  link(knee,m,rear[1],25,11,11,5.7,false);
  pad(ankle,m,false);
}

export function podLegs(g,m,c) {
  for(const s of sides)main(g,m,s,c.stance==='staggered'?10.5:0);
  const brace=group(g,'Forward stabilizer');
  bar(brace,m.bearing,[0,219,-67],center,36,41,2);
  const angles=bracePose(c.support==='stowed'?1:0);
  const [hip,elbow,knee,heel]=assemble(brace,center,angles,front,
    ['Brace hip','Brace elbow','Brace knee','Brace heel']);
  bearing(hip,m,17.61,29);
  bar(hip,m.bearing,[0,-8,0],[0,-front[0],0],24,20,2.76);
  for(const s of sides)bar(hip,m.edge,[s*12,-9,0],[s*12,8-front[0],0],4.72,21,1.01);
  bearing(elbow,m,16.5,19);
  link(elbow,m,front[1],16,20,11.5,7.52);
  bearing(knee,m,20.54,15.2);
  link(knee,m,front[2],20.5,8,8,4.38,false);
  heel.scale.setScalar(small);
  pad(heel,m,true);
}
