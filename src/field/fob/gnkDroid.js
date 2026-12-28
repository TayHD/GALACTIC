import {group,sides} from '../../model/geometry.js';
import {metal} from '../../machines/hardware.js';
import {hinge,slide} from '../hardware.js';
import {fobFinish,kit,weather} from './kit.js';
import {gonk,gonkFoot,gonkSleeve} from './gnkStation.js';

// The GNK of the supply station on its own two feet. Plain worn white with
// grey bands. Its legs have no knee, so each foot is drawn up into the
// bellows for the swing, and the hull rocks over the foot that carries it.
const hip=[118,262],reach=211,half=75,stance=.6,clear=24;

// One stride. `phase` runs from 0 to 1, left foot first. Angles in degrees,
// lengths in millimeters. The carrying foot stays level and does not slide if
// the droid moves `stride` along +Z in one cycle.
export const stride=2*half/stance;
export function gait(phase) {
  const low=reach-Math.sqrt(reach*reach-half*half);
  const bob=-low-3*(1-Math.cos(phase*4*Math.PI))/2;
  const leg=side=>{
    const u=((phase+(side>0?0:.5))%1+1)%1,s=Math.max(0,(u-stance)/(1-stance)),e=s*s*(3-2*s);
    const z=u<stance?half*(1-2*u/stance):half*(2*e-1);
    const turn=-Math.asin(z/reach);
    const lift=reach*Math.cos(turn)-(reach+bob)+clear*Math.sin(Math.PI*s)**2;
    return {hip:turn*180/Math.PI,lift,foot:-turn*180/Math.PI};
  };
  // Over the left foot in the middle of its stance, then over the right.
  return {bob,roll:-2.6*Math.cos(2*Math.PI*(phase-stance/2)),left:leg(1),right:leg(-1)};
}

const poses=['stand','step','pass','other'];
const phases={step:.05,pass:.3,other:.55};
const rest={bob:0,roll:0,left:{hip:0,lift:0,foot:0},right:{hip:0,lift:0,foot:0}};
const at=read=>Object.fromEntries(poses.map(key=>[key,read(phases[key]===undefined?rest:gait(phases[key]))]));

// Folded rubber between two clamps, turned as one piece.
function bellows(leg,k) {
  const {m}=k,rows=[[-198,60]];
  for(let i=0;i<9;i++)rows.push([-194+i*20,66],[-188+i*20,79],[-182+i*20,79],[-176+i*20,66]);
  k.turned(leg,m.seal,[...rows,[-8,60]],44);
  for(const y of [-196,-12]) {
    k.hoop(leg,m.frame,y,60,24,16,40);
    for(let i=0;i<6;i++)k.cyl(leg,m.edge,[85*Math.sin(i*Math.PI/3+.3),y,85*Math.cos(i*Math.PI/3+.3)],5,12,'y',5,10);
  }
}

// The station hides the back of its droid. This one is seen from all sides.
function backAndFlanks(g,k) {
  const {m}=k,back=group(g,'Droid back',[0,880,-291],[.12,Math.PI,0]);
  k.fine(2,()=>{
    k.box(back,m.edge,[0,10,0],[300,250,14],4);
    k.box(back,m.dark,[0,44,8],[250,130,8]);
    for(const x of [-70,70])k.cyl(back,m.edge,[x,-72,10],32,18,'z',28,16);
  });
  k.fine(1,()=>{
    for(let i=0;i<(k.lod?3:5);i++)k.box(back,m.cover,[0,(k.lod?90:96)-i*(k.lod?46:26),14],[238,k.lod?20:12,12],0,[.5,0,0]);
    for(const x of [-70,70])k.cyl(back,m.dark,[x,-72,20],19,4,'z',19,14);
  });
  k.fine(0,()=>{
    for(const x of sides)for(const y of [-104,124])k.screw(back,[x*136,y,8],7,y);
    // Bolts along both rails of the band, on all four sides.
    for(const y of [624,672])for(let q=0;q<4;q++) {
      const face=group(g,'Band bolts',[0,y,0],[0,q*Math.PI/2,0]),deep=q%2?305:345,wide=q%2?290:250;
      for(let i=0;i<6;i++)k.cyl(face,m.dark,[(i/2.5-1)*wide,0,deep],6,5,'z',5,10);
    }
  });
  for(const s of sides) {
    const side=group(g,'Droid lower flank',[s*248,440,0],[0,s*Math.PI/2,0]);
    side.rotation.order='YXZ';side.rotation.x=.16;
    k.fine(2,()=>k.box(side,m.edge,[0,10,2],[250,190,12],4));
    k.fine(1,()=>{for(const x of [-60,60])k.box(side,m.cover,[x,10,9],[100,150,8],k.lod?0:3);});
    k.fine(0,()=>{for(const x of [-112,112])for(const y of [-72,92])k.screw(side,[x,y,9],6,x);});
  }
}

export function gnkDroid(g,m,c) {
  fobFinish(m,'work');
  m.brick=metal('Grey steel band',0x7b8084,.58,.3,1);
  m.brick.userData.matter='cast';
  const k=kit(m,{detail:c.detail}),now=read=>at(read)[c.pose??'stand'];
  const body=slide(g,'Droid carriage',[0,0,0],'body','y',now(p=>p.bob),at(p=>p.bob));
  const hull=hinge(body,'Droid hull',[0,hip[1],0],'hull','z',now(p=>p.roll),at(p=>p.roll));
  const casting=group(hull,'Droid casting',[0,-hip[1],0]);
  gonk(casting,k);
  // The viewing head belongs to the station and to no known droid.
  casting.getObjectByName('Droid scope').removeFromParent();
  backAndFlanks(casting,k);
  for(const s of sides) {
    const mark=s>0?'l':'r',of=read=>p=>read(s>0?p.left:p.right),hinged=(parent,name,p,key,read)=>
      hinge(parent,name,p,key+'_'+mark,'x',now(of(read)),at(of(read)));
    const leg=hinged(body,'Droid leg',[s*hip[0],hip[1],0],'leg',p=>p.hip);
    if(k.lod)gonkSleeve(leg,k);else bellows(leg,k);
    const ram=slide(leg,'Droid ram',[0,-reach,0],'lift_'+mark,'y',now(of(p=>p.lift)),at(of(p=>p.lift)));
    k.cyl(ram,m.edge,[0,70,0],58,130,'y',58,18);
    const foot=hinged(ram,'Droid foot',[0,0,0],'foot',p=>p.foot);
    gonkFoot(foot,k);
    k.fine(0,()=>{
      for(const x of sides)k.cyl(foot,m.dark,[x*99,-6,-40],15,8,'x',13,18);
      for(const x of [-60,0,60])k.cyl(foot,m.edge,[x,-8,107],9,56,'x',9,14);
    });
  }
  weather(g,m);
}
