import {bar,port,strut,barrel,axial,pivot,linkage} from './hardware.js';
import {jacket} from './blasters.js';
import {shoulderCenter} from './b2Body.js';
import {facets} from './sheet.js';
import {box,sides,cylinder,ring,tube,loft,group,ellipsoid,panel,through,surface,clamp,tau,signedPow} from '../model/geometry.js';

// A turned face with a proud rim and a sunken hub. The large open bearings
// separate the links of the arm and leg on every study.
export function rimmed(h,m,x,r) {
  const s=Math.sign(x);
  cylinder(h,m.under,[x,0,0],r*.93,3,'x',r*.93,36);
  ring(h,m.edge,[x+s*1.4,0,0],r*.83,r*.105,'x',36);
  cylinder(h,m.black,[x+s*1.6,0,0],r*.7,1.4,'x',r*.7,32);
  cylinder(h,m.bearing,[x+s*2.6,0,0],r*.5,3.6,'x',r*.42,28);
  cylinder(h,m.edge,[x+s*4.6,0,0],r*.2,2,'x',r*.17,18);
}

// Eight-sided link. Rows are [length, half width, half depth, shift Z].
const link=rows=>rows.map(([y,w,d,z=0])=>[[-w*.62,y,z+d],[w*.62,y,z+d],[w,y,z+d*.56],
  [w,y,z-d*.56],[w*.62,y,z-d],[-w*.62,y,z-d],[-w,y,z-d*.56],[-w,y,z+d*.56]]);

// The gun frame runs from the elbow (+Y) to the fist. Local +Z is the
// dorsal surface, even when the arm is brought up into the firing pose.
// The finger joints keep their spacing. The castings around them are wider.
function fingers(h,m,folded,side) {
  const hand=group(h,'Manipulator',[0,203,-8],[folded?-1.03:-.13,0,0]);
  pivot(hand,m,[0,0,0],23,70,m.bearing,0);
  // Palm block, with a thick heel below and a stepped guard on the back.
  facets(hand,m.edge,link([[-9,28,17],[2,38,24,-1],[22,45,28,-2],[43,46,26,-1],[52,41,18]]));
  facets(hand,m.skin,link([[1,31,5,23],[10,40,7.5,26],[34,43,8,27],[45,38,5,23]]));
  for(const x of [-23,0,23])box(hand,m.under,[x*1.12,41,31],[3,14,4],.8);
  box(hand,m.under,[0,24,-29],[60,26,6],2.2);
  for(const x of [-22,0,22]) {
    const joint=group(hand,'Finger',[x,51,0],[folded?-.947:-.51,0,x*.002]);
    const off=Math.sign(x)*5.5;
    const part=group(joint,'Finger casting',[off,0,0]);
    cylinder(part,m.under,[0,0,0],13.4,24,'x',13.4,18);
    facets(part,m.edge,link([[4,10.6,12],[11,12,15.4,1],[25,11.4,14,1],[33,9.8,11]]));
    facets(part,m.skin,link([[7,7.4,3,15],[11,9,4,17],[24,8.6,4,15.6],[30,6.6,3,13]]));
    const tip=group(joint,'Distal hinge',[0,34,0],[folded?-1.19:-.89,0,0]);
    const end=group(tip,'Finger casting',[off,0,0]);
    cylinder(end,m.bearing,[0,0,0],11.4,22,'x',11.4,18);
    facets(end,m.edge,link([[4,9.8,11],[12,10.4,12.6],[24,8.8,10],[31,5.6,6]]));
    facets(end,m.under,link([[8,7.4,3,-10],[22,6.6,3,-9]]));
  }
  const thumb=group(hand,'Thumb',[side*27,13,-16],[-.92,0,-side*.29]);
  pivot(thumb,m,[0,0,0],14,27,m.bearing,0);
  facets(thumb,m.edge,link([[3,11,12],[12,13.4,15],[27,11,12]]));
  const tip=group(thumb,'Distal hinge',[0,29,0],[.52,0,side*.67]);
  cylinder(tip,m.bearing,[0,0,0],11,24,'x');
  facets(tip,m.skin,link([[3,10.4,11],[12,11.4,12],[25,6.6,7]]));
}

function gauntlet(h,m,module,folded,side) {
  const armed=!!module;
  loft(h,m.bearing,[[4,32,25],[52,38,31],[127,38,31],[177,34,30],[199,30,22]],null,40);
  // The sleeve is broad at the elbow and draws in to the wrist. Extra depth
  // hangs below the bore so the wrist blaster keeps its seat and axis.
  const contour=[[12,51,42,-6],[36,57.5,50,-8],[80,56.5,51,-9],[126,50,47,-7],[168,43,41,-4],[198,38,33,-2]];
  const cover=(a,t,d=0)=>{
    const [y,w,r,shift]=through(contour,t);
    const x=Math.sin(a),z=Math.cos(a);
    const cut=clamp(z*1.12)**2;
    const start=clamp(1-t*2);
    return [signedPow(x,.86)*(w+d),y+start*37*cut-(armed?56:39)*cut*clamp(t*2-1),shift+signedPow(z,.89)*(r+d)];
  };
  surface(h,m.skin,52,24,(u,v)=>cover(tau*u,v),{wrap:true});
  for(const t of [0,1]) {
    surface(h,m.edge,52,3,(u,v)=>cover(tau*u,t,-v*13),{wrap:true,reverse:t===0});
    tube(h,m.edge,Array.from({length:49},(_,i)=>cover(i*tau/48,t)),1.61);
  }
  for(const s of sides) {
    tube(h,m.under,Array.from({length:12},(_,i)=>cover(s*1.49,i/11,.15)),1.13);
    // Raised outer rib, following the sleeve from elbow to wrist.
    surface(h,m.edge,4,14,(u,v)=>cover(s*(1.86+.3*u),.1+.76*v,3.4*Math.sin(Math.PI*u)**.4*Math.sin(Math.PI*v)**.25),{reverse:s<0});
    for(let i=0;i<4;i++) {
      const p=cover(s*1.17,.38+.07*i,0);
      cylinder(h,m.under,p,3.63,3,'x',3.63,12);
    }
  }
  if(module==='triple'||module==='quad') {
    const quad=module==='quad';
    const gun=group(h,quad?'Four-port wrist blaster':'Triple wrist blaster',[0,66,47],[-Math.PI/2,0,0]);
    box(gun,m.edge,[0,0,58],[74,35,124],6);
    box(gun,m.skin,[0,-2,64],[77,32,112],5);
    box(gun,m.under,[0,0,116],[75,33,15],3.54);
    box(gun,m.black,[0,0,124],[69,26,6],2.24);
    const r=quad?7:9;
    for(const x of quad?[-24,-8,8,24]:[-21,0,21]){
      cylinder(gun,m.bearing,[x,0,119],r+.5,21,'z');
      port(gun,m,[x,0,130],r,quad?m.hot:m.recess,'z',m.metal);
      for(let k=0;k<3;k++)box(gun,m.under,[x,-17,61+13*k],[quad?12:16,4,5],.76);
    }
    box(gun,m.gun,[0,-16,21],[63,19,35],2.08);
    box(gun,m.edge,[0,-24,24],[49,5,14],1.22);
  } else if(!armed) {
    strut(h,m,[0,32,28],[0,186,28],14.2,.29,m.under);
    box(h,m.edge,[0,155,39],[22,39,9],2.12);
  } else {
    const gun=group(h,'Paired wrist blasters',[0,76,46],[-Math.PI/2,0,0]);
    box(gun,m.bearing,[0,4,29],[53,24,60],2.47);
    box(gun,m.edge,[0,0,27],[56,22,51],2.4);
    for(const s of sides) {
      cylinder(gun,m.black,[s*13,0,75],10,93,'z');
      cylinder(gun,m.bearing,[s*13,0,59],11.5,25,'z');
      cylinder(gun,m.under,[s*13,0,95],9.2,50,'z');
      port(gun,m,[s*13,0,122],9.8,m.recess,'z',m.metal);
      for(let i=0;i<3;i++)ring(gun,m.metal,[s*13,0,62+i*3],11.1,.85,'z',22);
    }
    box(gun,m.under,[0,-10,31],[45,6,48],1.39);
    box(gun,m.bearing,[0,-14,31],[11,3,36],1.18);
  }
  fingers(h,m,folded,side);
}

// Replace the hand at the elbow. Both modules share one trunnion but
// have different cross sections, lengths and aperture arrangements.
function heavyCannon(h,m,rocket) {
  const c=group(h,rocket?'Arm launcher':'Heavy arm cannon',[0,0,0],[-Math.PI/2,0,0]);
  const radius=rocket?32:42;
  axial(c,m.bearing,[[-8,24,25],[8,31,31],[36,radius-3,radius-2],[73,radius-4,radius-4]],36);
  for(const side of sides) {
    bar(c,m.edge,[side*25,0,4],[side*(radius-4),0,63],10,26,2.2);
    cylinder(c,m.under,[side*(radius-1),0,42],8,6,'x');
    cylinder(c,m.metal,[side*(radius+2),0,42],4,3,'x',4,6);
  }
  if(rocket) {
    axial(c,m.skin,[[23,30,27],[48,39,37],[70,40,38],[107,38,36],[141,32,34],[151,30,32]],42);
    for(const s of sides) {
      bar(c,m.edge,[s*36,-4,53],[s*32,-4,139],9,15,1.7);
      box(c,m.under,[s*34,1,114],[7,5,34],1.2);
    }
    const tube=group(c,'Launch tube');
    cylinder(tube,m.black,[0,0,199],22,127,'z',22,40);
    const guard=group(tube,'Launcher sleeve',[0,0,0],[0,-Math.PI/2,0]);
    jacket(guard,{...m,gun:m.edge},134,252,30.5,6,8);
    for(const z of [135,143,248,256])ring(tube,m.under,[0,0,z],30,2.4,'z',40);
    axial(tube,m.bearing,[[254,30],[262,31],[267,29],[272,25],[290,24],[294,21]],42);
    ring(tube,m.edge,[0,0,289],23.4,1.1,'z');
    port(tube,m,[0,0,294],21,m.black,'z',m.bearing);
    return;
  }
  axial(c,m.skin,[[21,34,37],[53,45,47],[110,46,49],[167,43,48],[203,40,44],[212,38,42]],40);
  for(let i=0;i<4;i++) {
    const shroud=group(c,'Heat shroud',[0,0,0],[0,0,i*Math.PI/2]);
    box(shroud,m.edge,[0,44,133],[22,12,135],2.3);
    box(shroud,m.bearing,[0,49,135],[15,4,102],1.8);
    for(let j=0;j<7;j++)box(shroud,m.under,[0,51,96+j*13],[12,2,4],.66);
  }
  cylinder(c,m.under,[0,0,213],42,15,'z');
  const main=group(c,'Cannon muzzle',[0,-9,210]);
  axial(main,m.bearing,[[0,32],[18,36],[71,34],[78,30],[88,30],[94,25],[147,24],[152,24]],44);
  for(const z of [19,33,70,87])ring(main,m.edge,[0,0,z],z<75?35:30,2,'z',40);
  for(const s of sides)box(main,m.edge,[s*32,0,50],[8,17,56],1.8);
  cylinder(main,m.under,[0,0,126],25.6,53,'z');
  port(main,m,[0,0,153],25,m.recess,'z',m.edge);
  barrel(c,m,[0,34,215],92,10,m.edge,1.03);
}

function upperArm(h,m,s,shoulder,elbow) {
  const [arm,len]=linkage(h,'Upper arm',elbow,shoulder);
  const cap=pivot(h,m,shoulder,48,37,m.under,0);
  cap.name='Shoulder bearing';
  const bell=group(cap,'Shoulder shield');
  bell.scale.x=s;
  // A heavy convex shield wraps the front, back and crown of the joint,
  // with the bearing disk visible through the central recess.
  const shield=[
    [-90,21,21,9],[-73,24,42,14],[-42,23,58,24],[-6,21,65,28],
    [30,17,62,27],[54,12,48,22],[70,8,29,15],[75,5,11,7]
  ];
  loft(bell,m.skin,shield.map(([y,x,w,d])=>[y,d,w,x,-4,.8]),
    ([x,y,z],{j,c})=>[x,y+((j<3)?Math.abs(c)*20:0),z],42);
  cylinder(cap,m.under,[s*46,0,0],41,9,'x');
  ring(cap,m.skin,[s*50,0,0],38.5,3.1,'x');
  ellipsoid(cap,m.bearing,[s*49,0,0],[8,35,35]);
  cylinder(cap,m.edge,[s*18,0,0],45,9,'x');
  // Shift the casting outboard. The inner face still clears the yoke.
  const out=s*5;
  strut(arm,m,[0,12,0],[0,len-17,0],15,.5,m.under);
  loft(arm,m.skin,[[33,20,27,out,-2,.62],[41,25,36,out,-2,.62],[62,28,41,out,-2,.64],[len-104,30,44,out,-1,.68],
      [len-72,32,49,out,0,.74],[len-40,32,53,out,0,.82],[len-8,29,55,s*3,0],[len+24,26,47,s*3,0],[len+42,19,31,s*2,0],[len+49,12,12,s*2,0]],
    ([x,y,z],{j,s:side})=>[x,y+(j<2?Math.abs(side)*9:0),z],44);
  // Open channel down the outer face, with the actuator seated in it.
  const face=group(arm,'Actuator channel',[s*33.5,0,0]);
  box(face,m.under,[0,len*.42,0],[7,len*.46,36],2.2);
  strut(face,m,[s*4,30,0],[s*4,len-64,0],8.6,.42,m.edge);
  for(const z of [-1,1]) {
    box(face,m.edge,[s*2,len*.42,z*20],[8,len*.5,6],1.7);
    box(arm,m.under,[out,len*.47,z*46.5],[24,40,3],1.1);
    for(let i=0;i<3;i++)box(arm,m.edge,[out,len*.47-11+i*11,z*47.6],[18,5,3],.8);
  }
}

export function b2Arm(g,m,s,config) {
  const raised=s<0?config.posture!=='rest':config.posture==='salvo';
  const module=s<0?config.weapon:config.leftArm==='hand'?null:config.leftArm;
  const h=group(g,s<0?'Right arm':'Left arm');
  const shoulder=shoulderCenter(s);
  // Keep the shoulder-to-elbow casting the same length in every stance.
  const outward=raised?16:21,advance=raised?200:18;
  const elbow=[shoulder[0]+s*outward,shoulder[1]-Math.sqrt(235**2-advance**2-outward**2),shoulder[2]+advance];
  upperArm(h,m,s,shoulder,elbow);
  const aim=raised?[s*187,883,422]:[s*228,540,63];
  const [fore]=linkage(h,'Weapon mount',elbow,aim,raised?[0,1,0]:[s*.951,0,.23]);
  const hinge=pivot(h,m,elbow,43,74,m.edge,0);
  hinge.name='Elbow bearing';
  for(const side of sides)rimmed(hinge,m,side*39,43);
  if(module==='acm'||module==='ha')heavyCannon(fore,m,module==='ha');
  else gauntlet(fore,m,module,raised,s);
  return fore;
}
