import {bar,port,strut,barrel,axial,pivot,linkage,rimmed} from './hardware.js';
import {jacket} from './blasters.js';
import {shoulderCenter} from './b2Body.js';
import {facets} from './sheet.js';
import {hull,casting,flank,seat,trace} from './shell.js';
import {box,sides,cylinder,ring,tube,loft,group,through,clamp,tau,signedPow,hose} from '../model/geometry.js';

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
  const contour=[[12,53,45,-6],[36,61,54,-8],[80,61,55,-9],[126,53,50,-7],[168,45,43,-4],[198,39,34,-2]];
  const cover=(a,t,d=0)=>{
    const [y,w,r,shift]=through(contour,t);
    const x=Math.sin(a),z=Math.cos(a);
    const cut=clamp(z*1.12)**2;
    const start=clamp(1-t*2);
    return [signedPow(x,.86)*(w+d),y+start*37*cut-(armed?56:39)*cut*clamp(t*2-1),shift+signedPow(z,.89)*(r+d)];
  };
  // Upper and lower shells close on a dark liner. They part along each side.
  const half=Math.PI;
  casting(h,m.under,cover,{a:[0,tau],y:[.03,.97],nu:52,nv:14,t:3,lift:-8});
  casting(h,m.skin,cover,{a:[v=>-1.30-.16*Math.sin(half*v),v=>1.30+.16*Math.sin(half*v)],y:[0,.90],nu:34,nv:26,t:9,bevel:2.6});
  casting(h,m.skin,cover,{a:[v=>1.38+.16*Math.sin(half*v),v=>tau-1.38-.16*Math.sin(half*v)],y:[.02,.90],nu:36,nv:26,t:9,bevel:2.6});
  casting(h,m.edge,cover,{a:[0,tau],y:[.92,1],nu:52,nv:2,t:12,bevel:2,lift:1.6});
  for(const s of sides) {
    // Raised rib on the lower shell, following the sleeve to the wrist.
    casting(h,m.edge,cover,{a:s>0?[v=>1.80+.1*Math.sin(half*v),2.18]:[tau-2.18,v=>tau-1.80-.1*Math.sin(half*v)],y:[.12,.82],nu:6,nv:18,t:5,bevel:2,lift:3.6});
    tube(h,m.under,trace(cover,t=>[s*(.86+.12*Math.sin(half*t)),.14+.72*t],.1,20),1.25);
    for(let i=0;i<4;i++) {
      const pin=seat(h,'Sleeve bolt',cover,s*1.15,.36+.09*i,0,.03,.02);
      cylinder(pin,m.under,[0,0,0],3.3,3,'z',3,12);
    }
    strut(h,m,[s*30,6,-26],[s*24,196,-20],7.4,.42,m.edge);
  }
  const vents=seat(h,'Cooling vent',cover,half,.44,.4,.03,.02);
  box(vents,m.recess,[0,0,0],[30,46,4],1.4);
  for(let i=0;i<5;i++)box(vents,m.edge,[0,-17+i*8.5,1.6],[28,3.4,4.4],.7,[.5,0,0]);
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
    // Breech cover, cooling fins, front clamp and the two power feeds.
    box(gun,m.skin,[0,17,24],[46,7,40],2.4);
    for(let i=0;i<5;i++)box(gun,m.under,[0,20.5,10+i*7],[34,3,3],.6);
    box(gun,m.edge,[0,0,80],[52,9,9],2);
    box(gun,m.bearing,[0,-12,72],[20,16,30],2.4);
    for(const s of sides) {
      for(let i=0;i<4;i++)cylinder(gun,m.edge,[s*13,0,88+i*5],12.4,2,'z',12.4,24);
      hose(gun,m.black,[[s*20,4,2],[s*24,12,-18],[s*27,6,-40],[s*26,-14,-58]],5,5,12);
      cylinder(gun,m.metal,[s*20,17,40],2.6,4,'y',2.6,6);
    }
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

// The shield turns with the arm. It is a dished cap about the shoulder pin,
// drawn down over the outside of the arm. `a` runs around the pin from the
// top toward the front and `r` runs from the hub out to the rim.
const shield=(s,len)=>(a,r,lift=0)=>{
  const low=Math.max(0,-Math.cos(a)),R=93*r+34*Math.pow(low,3)*Math.pow(r,3)+lift*Math.pow(r,3);
  const x=(-20+low*low*6)+(88-low*low*4)*Math.pow(Math.max(0,1-Math.pow(r,2.7)),.62)+lift*(1-Math.pow(r,3)*.7);
  return [s*x,len+R*Math.cos(a),R*.96*Math.sin(a)-3];
};
const sleeve=(s,len)=>hull([
  [26,31,33,33,s*5],[44,37,44,44,s*6],[78,40,50,50,s*8],[len-96,42,55,55,s*9],
  [len-50,40,56,56,s*8],[len-6,33,50,51,s*5],[len+30,26,40,41,s*3]],.72);

function upperArm(h,m,s,shoulder,elbow) {
  const [arm,len]=linkage(h,'Upper arm',elbow,shoulder);
  const cap=pivot(h,m,shoulder,45,37,m.under,0);
  cap.name='Shoulder bearing';
  for(const x of [-15,-4,7])cylinder(cap,m.edge,[s*x,0,0],48,5,'x',48,44);
  const bell=group(arm,'Shoulder shield'),dish=shield(s,len);
  cylinder(bell,m.black,[s*40,len,-3],50,6,'x',50,36);
  casting(bell,m.under,dish,{a:[0,Math.PI*2],y:[.40,.97],nu:40,nv:8,t:4,lift:-8,inside:true});
  for(const [from,to] of [[.022,Math.PI-.022],[Math.PI+.022,Math.PI*2-.022]])
    casting(bell,m.skin,dish,{a:[from,to],y:[.50,1],nu:32,nv:16,t:9,bevel:2.6});
  casting(bell,m.edge,dish,{a:[0,Math.PI*2],y:[.34,.475],nu:48,nv:3,t:9,bevel:2,lift:1});
  // Hub on the shoulder pin, seen through the opening in the shield.
  const hub=group(bell,'Shoulder hub',[s*50,len,-3]);
  cylinder(hub,m.bearing,[0,0,0],30,14,'x',29,36);
  cylinder(hub,m.edge,[s*8,0,0],19,5,'x',17,32);
  cylinder(hub,m.under,[s*11,0,0],8,4,'x',7,20);
  for(let i=0;i<8;i++){const a=i*Math.PI/4;cylinder(hub,m.metal,[s*8,24.5*Math.cos(a),24.5*Math.sin(a)],2.5,3,'x',2.5,6);}
  for(const a of [.55,1.3,Math.PI*2-.55,Math.PI*2-1.3]) {
    const pin=seat(bell,'Shield bolt',dish,a,.84,0,.03,.01);
    cylinder(pin,m.under,[0,0,0],3.5,3,'z',3.2,14);
  }
  // Arm: a dark spine, two deep slabs and an open channel between them.
  const form=sleeve(s,len),pin=Math.PI/2;
  strut(arm,m,[0,12,0],[0,len-17,0],15,.5,m.under);
  loft(arm,m.bearing,[[24,22,22,s*4],[60,30,36,s*5],[len-60,32,44,s*5],[len,24,38,s*2]],null,26);
  for(const z of [0,1]) {
    const range=z?flank(s,v=>pin+.52-.10*v,Math.PI+.62):flank(s,-.62,v=>pin-.52+.10*v);
    casting(arm,m.skin,form,{a:range,y:[a=>34+8*Math.abs(Math.sin(a)),len-20],nu:20,nv:20,t:8,bevel:2.4});
    casting(arm,m.edge,form,{a:z?flank(s,pin+.60,Math.PI+.45):flank(s,-.45,pin-.60),y:[50,88],nu:14,nv:5,t:5,bevel:1.8,lift:3.4});
    const at=z?Math.PI+.02:.02,q=seat(arm,'Cooling vent',form,s*at,len*.50,.5);
    box(q,m.recess,[0,0,0],[27,40,4],1.2);
    for(let i=0;i<5;i++)box(q,m.edge,[0,-15+i*7.5,1.5],[25,3,4],.6,[-.5,0,0]);
  }
  const face=group(arm,'Actuator channel',[s*38,0,0]);
  box(face,m.under,[0,len*.42,0],[6,len*.52,38],2);
  strut(face,m,[s*4,28,0],[s*4,len-70,0],9.4,.42,m.edge);
  hose(face,m.black,[[s*3,26,13],[s*7,70,15],[s*6,120,13],[s*2,len-60,13]],4,5,10);
  hose(face,m.black,[[s*3,26,-13],[s*7,70,-15],[s*6,120,-13],[s*2,len-60,-13]],4,5,10);
  for(const y of [.30,.56])box(face,m.edge,[s*5,len*y,0],[9,9,42],2);
  // Rams on the body side drive the elbow.
  for(const z of sides)strut(arm,m,[-s*25,24,z*15],[-s*29,len-66,z*18],9,.44,m.edge);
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
  for(const side of sides) {
    rimmed(hinge,m,side*39,43);
    for(let i=0;i<6;i++){const a=(i+.5)*Math.PI/3;cylinder(hinge,m.metal,[side*40.8,26*Math.cos(a),26*Math.sin(a)],2.4,2.8,'x',2.4,6);}
  }
  for(const x of [-16,16])ring(hinge,m.under,[x,0,0],42.6,1.7,'x',44);
  if(module==='acm'||module==='ha')heavyCannon(fore,m,module==='ha');
  else gauntlet(fore,m,module,raised,s);
  return fore;
}
