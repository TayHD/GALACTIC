import {Euler} from 'three';
import {V,group,box,panel,loft,ring,tube,cylinder,ellipsoid,surface,sides,tau} from '../model/geometry.js';
import {axial,bar,barrel,mast as aerial,pivot,port,vent} from '../machines/hardware.js';
import {fasteners,flange,rivet} from './chassis.js';
import {domeRibs} from './turboDress.js';

// A sleeved tube with a stepped flash hider and an open bore.
function heavyBarrel(g,m,x,len,r,name='Main barrel'){
  const h=group(g,name,[x,0,0]);
  axial(h,m.gun,[[0,r*1.42],[len*.2,r*1.42],[len*.22,r*1.05],[len*.83,r*.86],[len*.84,r*1.3],[len*.985,r*1.36],[len,r*1.2]],28);
  for(let i=0;i<4;i++)ring(h,m.bearing,[0,0,len*(.05+i*.045)],r*1.42,r*.13,'z',28);
  cylinder(h,m.bearing,[0,0,len*.52],r*1.12,len*.03,'z',r*1.12,24);
  for(const s of sides)box(h,m.black,[s*r*1.29,0,len*.91],[r*.25,r*.72,len*.075]);
  cylinder(h,m.recess,[0,0,len+.7],r*.76,2,'z',r*.76,24);
  ring(h,m.scorch,[0,0,len+1],r*.96,r*.19,'z',24);
  return h;
}

// The roof gun has a low open yoke and a round blast shield. It is scaled
// up from the studies because this is the weapon the player reads first.
export function mainTurret(g,m,{battery,condition}){
  const wreck=condition==='wreck';
  const base=group(g,'Turret ring',[0,790,42]);
  cylinder(base,m.edge,[0,4,0],107,10,'y',103,56);
  cylinder(base,m.black,[0,11,0],91,7,'y',91,48);
  for(let i=0;i<18;i++)rivet(base,m,[Math.sin(i*tau/18)*99,10,Math.cos(i*tau/18)*99],3,'y');
  const turret=group(base,'Main turret',wreck?[31,7,-23]:[0,14,0],
    wreck?[.17,-.83,-.21]:[0,battery==='sweep'?.96:0,0]);
  cylinder(turret,m.bearing,[0,3,0],87,9,'y',84,52);
  loft(turret,m.skin,[[7,79,86,0,-8,.52],[25,77,84,0,-8,.52],[43,61,70,0,-14,.5]],null,48);
  box(turret,m.edge,[0,45,-20],[88,4,72],1.4);
  vent(turret,m,[0,48,-39],63,27,4,[-Math.PI/2,0,0]);
  for(const s of sides){
    // Trunnion cheeks and the ammunition feed on the outside.
    const cheek=group(turret,'Yoke cheek',[s*55,57,10],[0,Math.PI/2,0]);
    panel(cheek,m.skin,[[-47,-29],[43,-29],[29,34],[13,49],[-15,49],[-37,20]],14,2);
    panel(cheek,m.edge,[[-29,-19],[27,-19],[17,17],[-18,17]],4,1.1,[0,0,s*9]);
    flange(cheek,m,[-7,28,s*8],17,8,s>0?'z':'-z',m.bearing,6);
    box(turret,m.under,[s*77,37,-23],[27,39,58],2);
    box(turret,m.edge,[s*78,58,-23],[29,5,62],1.4);
    fasteners(turret,m,[s*92,29,-45],[s*92,29,1],3,2.7,'x');
  }
  const gun=group(turret,'Main cannon',[0,85,14],[wreck?.21:battery==='rise'?-.42:0,0,0]);
  pivot(gun,m,[0,0,0],20,91,m.bearing,0);
  box(gun,m.under,[0,0,-7],[86,43,83],2.4);
  box(gun,m.skin,[0,19,-14],[80,11,87],2.4);
  box(gun,m.gun,[0,-2,-55],[62,29,23],2);
  // Dished shield. Its red rim is the same accent as the hull stripe.
  axial(gun,m.skin,[[32,65],[38,66],[43,59],[45,49]],48);
  ring(gun,m.panel,[0,0,42],57,2.2,'z',48);
  cylinder(gun,m.under,[0,0,45],43,4,'z',40,40);
  for(let i=0;i<8;i++)rivet(gun,m,[Math.sin((i+.5)*tau/8)*50,Math.cos((i+.5)*tau/8)*50,45],2.7);
  for(const s of sides)if(!(wreck&&s<0))heavyBarrel(gun,m,s*23,214,12.5).position.z=41;
  if(wreck){
    const stub=group(gun,'Main barrel',[-23,0,41]);
    cylinder(stub,m.char,[0,0,31],17,62,'z',13,14);
  }
  box(gun,m.under,[0,38,-3],[25,27,48],2);
  port(gun,m,[0,41,22],9,m.lens,'z',m.edge);
  return gun;
}

// Domes for the cabin gunners. The cannon rises in a slot in the crown.
export function cupola(g,m,p,{battery,condition},aft=false){
  const broken=condition!=='ready'&&aft,wreck=condition==='wreck';
  const base=group(g,aft?'Reverse cupola':'Forward cupola',p,[0,aft?Math.PI:0,0]);
  const r=aft?92:82;
  cylinder(base,m.edge,[0,-9,0],r+15,44,'y',r+8,48);
  cylinder(base,m.bearing,[0,14,0],r+3,8,'y',r+1,48);
  for(let i=0;i<12;i++)rivet(base,m,[Math.sin(i*tau/12)*(r+8),13,Math.cos(i*tau/12)*(r+8)],2.7,'y');
  const yaw=battery==='sweep'?(aft?.66:-.62):0;
  const dome=group(base,'Laser mount',[0,18,0],[0,wreck?-.7:yaw,0]);
  loft(dome,m.skin,[[0,r],[12,r],[r*.34,r*.93],[r*.52,r*.81],[r*.68,r*.61],[r*.78,r*.38],[r*.81,r*.13]],null,48);
  ring(dome,m.under,[0,13,0],r*1.003,2.1,'y',48);
  domeRibs(dome,m,r);
  // Slot cheeks and hood follow the crown, with the dark well between.
  const arch=(x,o)=>(u)=>{const a=u*1.18;return [x,Math.sin(a)*(r*.81+o)+4,Math.cos(a)*(r*.96+o)];};
  surface(dome,m.black,1,12,(u,v)=>arch((u-.5)*48,1.8)(v));
  for(const s of sides){
    tube(dome,m.edge,[0,.25,.5,.75,1].map(u=>arch(s*26,1)(u)),3.7,false,6,3);
    box(dome,m.under,[s*r*.87,r*.22,-r*.27],[17,21,33],1.6);
    box(dome,m.window,[s*r*.83,r*.25,r*.4],[13,12,25],1.3,[0,-s*.45,0]);
  }
  const gun=group(dome,'Laser cannon',[0,r*.36,r*.35],[wreck?.16:battery==='rise'?-.38:0,0,0]);
  cylinder(gun,m.bearing,[0,0,0],27,45,'x',27,28);
  box(gun,m.gun,[0,0,33],[41,29,45],2);
  const len=aft?168:131,size=aft?10.5:8;
  for(const s of sides){
    if(broken&&s>0){
      cylinder(gun,m.char,[s*13,0,79],size*1.2,46,'z',size*.9,12);
      continue;
    }
    barrel(gun,m,[s*13,0,49],len,size,m.gun,1.25);
  }
  if(!wreck){
    cylinder(dome,m.edge,[0,r*.82,-r*.12],19,4,'y',17,24);
    port(dome,m,[-r*.44,r*.66,-r*.12],6,m.lens,'z',m.under);
  }
  return gun;
}

// Ball mounts over the troop doors cover both flanks while boarding.
export function flankGun(side,m,{battery,condition}){
  const h=group(side,'Side turret',[238,672,-14],[0,Math.PI/2,0]);
  flange(h,m,[0,0,1],76,12,'z',m.edge,10);
  cylinder(h,m.black,[0,0,8],58,7,'z',56,40);
  const yaw=group(h,'Ball mount',[0,0,9],[0,battery==='sweep'?-.45:0,0]);
  const ball=group(yaw,'Turret ball',[0,0,0],[battery==='rise'?-.28:condition==='wreck'?.34:0,0,0]);
  ellipsoid(ball,m.skin,[0,0,0],[53,53,39],null,28);
  box(ball,m.under,[0,0,33],[55,24,18],2);
  box(ball,m.edge,[0,16,33],[60,5,24],1.4);
  for(const s of sides)barrel(ball,m,[s*15,0,38],93,7.6,m.gun,1.25);
  port(ball,m,[0,31,29],6,m.lens,'z',m.under);
  return h;
}

// Three rockets a side on a slide that clears the hull before turning.
function podFace(lid,m,burst){
  panel(lid,m.skin,[[-74,-61],[74,-61],[74,46],[59,61],[-74,61]],10,1.7);
  panel(lid,burst?m.char:m.edge,[[-53,-41],[53,-41],[53,28],[41,41],[-53,41]],4,1.3,[0,0,7]);
  for(const x of [-38,-11,16])box(lid,m.under,[x,18,10],[14,9,4],1);
  panel(lid,m.panel,[[-53,-35],[53,-35],[53,-24],[-53,-24]],3,.8,[0,0,10]);
}
export const podTravel=104,podYaw=.26;
export function missilePod(side,m,open,condition,outside=podFace){
  const h=group(side,'Missile pod',[245+(open?podTravel:0),650,309],[0,open?-podYaw:0,0]);
  const burst=condition==='wreck';
  const lid=group(h,'Pod armor',[0,0,0],[0,Math.PI/2,0]);
  outside(lid,m,burst);
  box(h,m.under,[-50,0,-3],[84,111,133],2);
  for(const s of sides)box(h,m.bearing,[-88,s*39,0],[127,9,17],1.5);
  for(const y of [-33,0,33])for(const x of [-28,-66]){
    cylinder(h,m.black,[x,y,64],14.5,9,'z',14.5,20);
    ring(h,m.bearing,[x,y,68],14.5,2.4,'z',24);
    if(!burst)cylinder(h,m.edge,[x,y,68],10,9,'z',3,16);
  }
  return h;
}

// Three telescoping stages. The hull above the bow bay stores the slides.
export const mastTravel=[132,126];
export function mast(g,m,{scope,condition}){
  const h=group(g,'Observation mast',[-121,790,352]);
  cylinder(h,m.edge,[0,5,0],49,14,'y',45,36);
  flange(h,m,[0,12,0],37,12,'y',m.bearing,8);
  cylinder(h,m.under,[0,31,0],25,41,'y',23,28);
  ring(h,m.bearing,[0,51,0],23,3,'y',28);
  const up=scope==='raised',ready=condition==='ready';
  let stage=h;
  for(let i=0;i<2;i++){
    const length=[138,133][i],r=[17,12][i];
    // Local Y is the top of this stage while everything is stowed.
    const tilt=new Euler(...(ready?[0,0,0]:condition==='wreck'?[i?1.02:-.12,0,i?.56:.2]:[i?.16:0,0,i?.47:0]));
    // A blow bends the mast at the joint, so turn about its lower end.
    const foot=(i?0:53)+(up?mastTravel[i]:0)-length;
    const top=V(0,length,0).applyEuler(tilt).add(V(0,foot,0));
    stage=group(stage,'Mast stage '+(i+1),top.toArray(),[tilt.x,tilt.y,tilt.z]);
    cylinder(stage,i?m.pin:m.bearing,[0,-length/2,0],r,length,'y',r,24);
    ring(stage,m.under,[0,-3,0],r+1,3.1,'y',24);
    box(stage,m.gun,[0,-length/2,-r-1.5],[7,length-7,4]);
    for(let j=0;j<11;j++)box(stage,m.gun,[0,-9-j*(length-15)/11,-r-5],[8,4,5]);
  }
  const eye=group(stage,'Survey array',[0,5,0],[0,.21,0]);
  if(condition==='wreck'){
    box(eye,m.char,[0,9,0],[52,29,44],2);
    return h;
  }
  cylinder(eye,m.bearing,[0,2,0],21,12,'y',21,28);
  box(eye,m.skin,[0,30,0],[95,43,73],2.4);
  box(eye,m.edge,[0,54,-3],[83,6,61],2);
  box(eye,m.under,[0,8,0],[73,7,58],1.6);
  box(eye,m.gun,[0,31,37],[81,27,5],1.6);
  for(const s of sides){
    port(eye,m,[s*23,31,42],12,m.lens,'z',m.edge);
    bar(eye,m.edge,[s*43,47,29],[s*43,47,52],5,4,1);
  }
  box(eye,m.edge,[0,49,46],[88,4,19],1.2);
  // Receiver dish on the back, as on both dressed game studies.
  const dish=group(eye,'Relay dish',[36,69,-15],[-.28,2.5,0]);
  axial(dish,m.edge,[[0,8],[4,18],[10,29],[13,33]],28,null,[true,false]);
  bar(dish,m.gun,[0,0,3],[0,0,27],3,3,.5);
  cylinder(dish,m.bearing,[0,0,28],5,5,'z',3,12);
  aerial(eye,m,[-35,56,-22],78,1.8,m.edge);
  return h;
}
