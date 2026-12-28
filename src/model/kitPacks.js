// Back equipment for the squad roles. The play camera looks down from thirty
// meters, so each load has its own outline from above before any detail:
// two round magazines for the heavy, and a fan of rockets crossed by the
// launcher for the anti-armor trooper. Local +Z points away from the back
// and local +X is the wearer's right.
import {Matrix4,Quaternion} from 'three';
import {group,box,panel,cylinder,ring,tube,loft,sides,tau,insetScrew,hose,V} from './geometry.js';
import {bar} from '../machines/hardware.js';
import {raised,groove,studs,latch,over} from './plates.js';
import {bacta,beacon,kitItem} from './kitItems.js';
import {rps6} from './specialWeapons.js';

export const kitLoads=['cells','rockets','stretcher','tools','signal','ammunition'];

// The plate that meets the vented backplate every trooper already wears, with a pad behind it and two hooks over
// the shoulder line.
function carrier(p,m,w,h) {
  const back=group(p,'Carrier frame');
  box(back,m.gasket,[0,0,-14],[w*.78,h*.84,18],5);
  panel(back,m.armor,[[-w*.5,-h*.38],[-w*.38,-h*.5],[w*.38,-h*.5],[w*.5,-h*.38],
    [w*.5,h*.34],[w*.42,h*.5],[-w*.42,h*.5],[-w*.5,h*.34]],14,2.4,[0,0,-2]);
  for(const s of sides) {
    for(const y of [-.3,.26])insetScrew(back,m,[s*w*.44,h*y,5.6],'z',3.6);
    const hook=group(back,'Shoulder hook',[s*w*.42,h*.5-4,-8]);
    tube(hook,m.gun,[[0,-18,2],[0,2,1],[0,9,-10],[0,8,-30],[0,-6,-46],[0,-42,-52]],5.2,false,8);
    box(hook,m.stock,[0,-12,4],[21,20,9],2);
    cylinder(hook,m.alloy,[0,-12,9.4],4.2,2.4,'z',3.7,14);
  }
  return back;
}

// Eight cells turn around a core between two end plates. The cells stay in
// view from the side and their contacts show in the top plate.
const reach=129;
function magazine(p,m,s,loose=false) {
  const drum=group(p,'Cell magazine',loose?[0,0,0]:[s*reach,0,31]);
  const r=73,half=95;
  cylinder(drum,m.gun,[0,0,0],25,half*2,'y',25,24);
  for(let i=0;i<8;i++) {
    const a=(i+.5)*tau/8,x=Math.sin(a)*48,z=Math.cos(a)*48;
    const cell=group(drum,'Power cell',[x,0,z]);
    cylinder(cell,m.stock,[0,0,0],17,half*2-8,'y',17,18);
    for(const y of [-41,41])cylinder(cell,m.bolt,[0,y,0],17.6,15,'y',17.6,18);
    for(const y of [-52,-30,30,52])cylinder(cell,m.graphite,[0,y,0],18,2.4,'y',18,18);
  }
  for(const end of sides) {
    const cap=group(drum,'End plate',[0,end*half,0],end<0?[Math.PI,0,0]:undefined);
    const rows=[[-21,r-3.4,r-3.4],[-19,r,r],[1,r,r],[5,r-1.4,r-1.4],[8.6,r-6.5,r-6.5],[9.6,r-9,r-9],[9.8,22,22]];
    const shell=loft(cap,m.armor,rows,null,48);
    const skin=over(shell,48);
    for(const row of [1.12,1.9])groove(cap,m,skin,t=>[t*tau,row],40,.9);
    studs(cap,m,skin,Array.from({length:8},(_,i)=>[(i+.5)*tau/8,1.5]),2.4,[.06,.2]);
    // Contacts and their dark wells, then the bayonet lock in the middle.
    for(let i=0;i<8;i++) {
      const a=(i+.5)*tau/8,x=Math.sin(a)*47,z=Math.cos(a)*47;
      cylinder(cap,m.recess,[x,9.9,z],14.4,1,'y',14.4,20);
      ring(cap,m.gun,[x,10.3,z],14,1.8,'y',20);
      cylinder(cap,m.bolt,[x,11,z],8.2,3.4,'y',7,14);
    }
    cylinder(cap,m.gun,[0,11,0],21,7,'y',18.6,28);
    ring(cap,m.alloy,[0,14.6,0],16.4,1.5,'y',28);
    for(let i=0;i<3;i++)box(cap,m.stock,[Math.sin(i*tau/3)*12,15.4,Math.cos(i*tau/3)*12],[9,3,5],.9,[0,i*tau/3,0]);
  }
  // Two guards and a girdle hold the end plates apart.
  for(const a of [.62,Math.PI-.62,Math.PI*.5]) {
    const post=group(drum,'Guard rail',[0,0,0],[0,s*a,0]);
    box(post,m.armor,[0,0,r-4],[17,half*2-30,9],2.6);
    for(const y of [-58,58]) {
      box(post,m.edging,[0,y,r+1.6],[13,17,3],1);
      cylinder(post,m.graphite,[0,y,r+3.6],2.5,1.8,'z',2.2,8);
    }
    tube(post,m.gasket,[[-6,-42,r+.9],[-6,42,r+.9]],.9,false,5,1);
    tube(post,m.gasket,[[6,-42,r+.9],[6,42,r+.9]],.9,false,5,1);
  }
  ring(drum,m.gun,[0,0,0],r-8,4.6,'y',48);
  // The arm that carries the drum on the frame.
  if(!loose)for(const y of [-52,52]) {
    const arm=group(drum,'Drum arm',[-s*68,y,-18]);
    box(arm,m.gun,[0,0,0],[58,19,17],2.4);
    box(arm,m.edging,[-s*4,0,9],[32,13,3],1);
    insetScrew(arm,m,[-s*12,0,11],'z',3);
  }
  return drum;
}

// Two magazines and the feed for the Z-6.
export function cellPack(p,m) {
  p.position.set(0,800,-139);
  carrier(p,m,142,212);
  const core=group(p,'Feed housing',[0,-3,34]);
  const rows=[[-101,31,20,0,0,.42],[-94,39,29,0,0,.4],[-60,43,35,0,0,.36],[44,43,37,0,0,.36],
    [80,41,32,0,-3,.38],[94,35,23,0,-8,.42],[98,27,15,0,-10,.5]];
  const shell=loft(core,m.armor,rows,null,56),skin=over(shell,56);
  for(const row of [2.16,3.2])groove(core,m,skin,t=>[(t*2-1)*1.7,row],22,.95);
  raised(core,m.armor,skin,[-.5,.5],[2.28,2.9],{height:2.6,nu:8,nv:5,bevel:.07,cut:.08});
  studs(core,m,skin,[[-.62,2.3],[.62,2.3],[-.62,2.95],[.62,2.95],[-.5,3.5],[.5,3.5]],2.4,[.04,.1]);
  for(const s of sides)latch(core,m,skin,s*1.5,2.6,{w:18,h:10,options:[.04,.1]});
  // Heat leaves by a louvered bay low on the housing.
  box(core,m.recess,[0,-61,36],[50,34,3],1.2);
  for(let i=0;i<4;i++)box(core,m.gun,[0,-73+i*8,38],[47,4.6,3.4],.9,[-.4,0,0]);
  const gauge=group(core,'Charge gauge',[0,12,41]);
  box(gauge,m.gun,[0,0,0],[30,13,5],1.4);
  for(let i=0;i<4;i++)box(gauge,i<3?m.bolt:m.recess,[-9+i*6,0,2.8],[4,8,1.2],.4);
  tube(core,m.gun,[[-24,92,-4],[-24,112,-4],[-17,120,-4],[17,120,-4],[24,112,-4],[24,92,-4]],4.6,false,8).userData.relief=null;
  cylinder(core,m.stock,[0,120,-4],6.6,27,'x',6.6,16);
  for(const s of sides) {
    magazine(p,m,s);
    // A manifold joins both magazines above the housing.
    const pipe=tube(p,m.metal,[[s*36,72,38],[s*50,98,34],[s*76,119,30],[s*108,121,31],[s*reach,119,31]],6.4,false,10);
    pipe.userData.relief=null;
    cylinder(p,m.gun,[s*reach,115,31],12,12,'y',9,18);
    cylinder(p,m.gun,[s*37,72,38],10,14,'x',10,16);
  }
  // The armored feed leaves the right magazine, turns under the pack and
  // parks its coupling on the frame, clear of the arm.
  hose(p,m.stock,[[reach,-101,31],[reach+2,-136,31],[108,-164,31],[66,-166,30],[38,-142,31],[28,-112,31]],11.5,7,14).userData.relief=null;
  cylinder(p,m.gun,[reach,-108,31],16,12,'y',16,20);
  cylinder(p,m.bolt,[reach,-116,31],13.6,5,'y',13.6,20);
  const plug=group(p,'Feed coupling',[28,-112,31],[0,0,-.42]);
  cylinder(plug,m.gun,[0,0,0],15,17,'y',15,20);
  ring(plug,m.alloy,[0,-6,0],14.6,1.6,'y',20);
  for(const s of sides)box(plug,m.stock,[s*15,0,0],[5,14,9],1.2);
  // A second sleeve for one spare barrel cluster ring and tools, low left.
  const kit=group(p,'Tool roll',[-46,-122,18]);
  cylinder(kit,m.duck,[0,0,0],17,74,'x',17,24);
  for(const x of [-23,23]) {
    ring(kit,m.canvas,[x,0,0],17.4,2.2,'x',24);
    box(kit,m.gun,[x,0,18.5],[9,12,4],1);
  }
}

// A stretcher rolled around its two poles, wider than the shoulders.
function stretcher(p,m) {
  const roll=group(p,'Stretcher roll',[0,133,31]);
  const half=226,r=44;
  // Cloth slackens between the straps and winds up at each end.
  loft(roll,m.insulated,[[-half,r-7],[-half+3,r-2],[-half+14,r],[-165,r+1.6],[-122,r-3],[-70,r+1.4],[-30,r+.4],
    [0,r+1.8],[34,r+.2],[70,r+1.4],[122,r-3],[167,r+1.4],[half-14,r],[half-3,r-2],[half,r-7]].map(([x,q])=>[x,q,q]),
    ([x,y,z],...rest)=>[x,y,z],40).rotation.z=-Math.PI/2;
  for(const s of sides) {
    for(const q of [35,26,17.5,9.5])ring(roll,m.duck,[s*(half+.6),0,0],q,1.5,'x',30);
    for(const x of [122]) {
      ring(roll,m.duck,[s*x,0,0],r-1.4,3.1,'x',36);
      for(const d of [-7,7])ring(roll,m.duck,[s*x+d,0,0],r-1.4,2.6,'x',36);
      const buckle=group(roll,'Roll buckle',[s*x,12,r+1],[-.32,0,0]);
      box(buckle,m.gun,[0,0,0],[25,19,6],1.8);
      box(buckle,m.alloy,[0,0,3.4],[15,8,2],.7);
    }
    // Pole ends with rubber hand grips.
    for(const [y,z] of [[9,9],[-9,-9]]) {
      cylinder(roll,m.metal,[s*(half+12),y,z],6,30,'x',6,14);
      cylinder(roll,m.stock,[s*(half+36),y,z],8.4,34,'x',8.4,16);
      for(let i=0;i<4;i++)cylinder(roll,m.graphite,[s*(half+25+i*7.6),y,z],9.2,3,'x',9.2,16);
      cylinder(roll,m.alloy,[s*(half+54),y,z],7,3,'x',6,14);
    }
    const bracket=group(p,'Roll bracket',[s*52,100,6]);
    panel(bracket,m.gun,[[-22,-24],[14,-24],[34,-9],[52,-9],[58,4],[50,10],[38,-1],[-22,-3]],15,1.8,[0,0,0],[0,-Math.PI/2,0]);
    insetScrew(bracket,m,[0,-15,16],'z',3);
  }
}

function bactaCell(p,m,s) {
  const cell=group(p,'Bacta cylinder',[s*98,-12,30]);
  cylinder(cell,bacta(m),[0,-6,0],23,92,'y',23,32);
  for(const [low,high,turn] of [[41,84,1],[-82,-52,-1]]) {
    const c=(low+high)/2,h=(high-low)/2;
    loft(cell,m.armor,[[c-h,24,24],[c-h+3,28,28],[c+h-7,28,28],[c+h,22,22]].map(([y,a,b])=>[y,a,b]),null,36);
    for(const y of [low+5,high-11])ring(cell,m.gasket,[0,y,0],28,.9,'y',36);
    if(turn>0)for(let i=0;i<3;i++)for(let k=0;k<5;k++) {
      const a=s*(Math.PI*.5+(k-2)*.5);
      box(cell,m.recess,[Math.sin(a)*27.6,52+i*7,Math.cos(a)*27.6],[11,3,2],.6,[0,a,0]);
    }
  }
  for(let i=0;i<3;i++) {
    const a=i*tau/3+.5;
    box(cell,m.armor,[Math.sin(a)*25,-6,Math.cos(a)*25],[7,96,4],1.2,[0,a,0]);
  }
  cylinder(cell,m.gun,[0,88,0],16,9,'y',13,24);
  cylinder(cell,m.alloy,[0,95,0],7,7,'y',6,16);
  const pipe=tube(cell,m.stock,[[0,96,0],[-s*6,111,4],[-s*28,112,10],[-s*46,96,14]],4.6,false,8);
  pipe.userData.relief=null;
  for(const y of [-58,38]) {
    box(cell,m.gun,[-s*28,y,-12],[34,13,16],2);
    ring(cell,m.gun,[0,y,0],26.4,3,'y',36);
  }
}

// Field medic: a pale bar across the shoulders over two lit cylinders.
export function medicPack(p,m) {
  p.position.set(0,800,-139);
  carrier(p,m,146,206);
  const box1=group(p,'Medical case',[0,-10,38]);
  const rows=[[-92,46,25,0,0,.36],[-85,54,34,0,0,.33],[-30,58,39,0,0,.3],[40,60,39,0,0,.3],[78,58,34,0,-2,.32],[88,50,24,0,-5,.36]];
  const shell=loft(box1,m.armor,rows,null,64),skin=over(shell,64);
  // The lid closes over the case, tied by two latches.
  groove(box1,m,skin,t=>[(t*2-1)*1.75,2.72],26,1);
  raised(box1,m.armor,skin,[-.62,.62],[2.84,3.8],{height:2.4,nu:8,nv:5,bevel:.05,cut:.07});
  studs(box1,m,skin,[[-.72,2.9],[.72,2.9],[-.72,3.75],[.72,3.75]],2.4,[.04,.1]);
  for(const s of sides)latch(box1,m,skin,s*.42,2.72,{w:12,h:22,options:[.04,.1]});
  tube(box1,m.gun,[[-21,24,41],[-21,33,49],[-14,36,51],[14,36,51],[21,33,49],[21,24,41]],4.2,false,8).userData.relief=null;
  // Four injectors in a rack, contents in view.
  box(box1,m.recess,[0,-45,33],[84,62,16],2);
  for(const y of [-72,-20])box(box1,m.gun,[0,y,40],[84,7,11],1.6);
  for(let i=0;i<4;i++)kitItem(box1,m,'injector',[-30+i*20,-45,42]).scale.setScalar(.72);
  for(const s of sides)bactaCell(p,m,s);
  for(const s of sides) {
    kitItem(p,m,'smoke',[s*52,-128,22],[0,0,s*Math.PI/2]);
    box(p,m.duck,[s*52,-112,22],[9,24,33],1.6);
  }
  stretcher(p,m);
}

// The work arm folds over the left shoulder, clear of the helmet.
function workArm(p,m) {
  const arm=group(p,'Work arm');
  const joints=[[-58,96,26],[-112,214,44],[-196,268,-62],[-200,226,-176]];
  const base=group(arm,'Arm turntable',joints[0]);
  cylinder(base,m.gun,[0,0,0],27,14,'y',25,28);
  cylinder(base,m.armor,[0,10,0],22,12,'y',19,28);
  ring(base,m.gasket,[0,5,0],24,1.2,'y',28);
  for(let i=0;i<2;i++) {
    const a=joints[i],b=joints[i+1],v=V(...b).sub(V(...a)),n=v.clone().normalize();
    const at=t=>V(...a).addScaledVector(v,t).toArray();
    const limb=i?19:23;
    bar(arm,m.armor,at(.1),at(.9),limb,limb+5,3.4);
    bar(arm,m.gun,at(.3),at(.7),limb+3.4,limb*.5,1.4);
    // A ram along the outside, on its own pins.
    const off=V(-1,0,0).addScaledVector(n,n.x).normalize().multiplyScalar(limb*.5+9);
    const c=t=>V(...at(t)).add(off).toArray();
    tube(arm,m.metal,[c(.14),c(.5)],6,false,12).userData.relief=null;
    tube(arm,m.alloy,[c(.5),c(.86)],3.6,false,10).userData.relief=null;
    for(const t of [.14,.86])box(arm,m.gun,V(...at(t)).add(off.clone().multiplyScalar(.6)).toArray(),[17,13,13],2);
  }
  for(const j of [1,2]) {
    const knuckle=group(arm,'Arm joint',joints[j]);
    cylinder(knuckle,m.gun,[0,0,0],20,31,'x',20,28);
    for(const s of sides) {
      cylinder(knuckle,m.armor,[s*17,0,0],16,5,'x',14,24);
      insetScrew(knuckle,m,[s*20.4,0,0],'x',5.6);
    }
  }
  bar(arm,m.gun,joints[2],joints[3],15,17,2.4);
  // Twin lamps and a camera on the wrist.
  const head=group(arm,'Work lamp',joints[3],[Math.PI-.42,0,0]);
  box(head,m.armor,[0,0,6],[76,36,34],5);
  box(head,m.gun,[0,20,2],[50,7,24],2);
  for(const s of sides) {
    cylinder(head,m.gun,[s*20,0,24],15.6,8,'z',16.6,26);
    cylinder(head,m.opticGlow,[s*20,0,28.4],12.6,2,'z',12,24);
    ring(head,m.alloy,[s*20,0,29],13.6,1.4,'z',26);
    for(const y of [-12,12])cylinder(head,m.graphite,[s*35,y,23.6],2.3,1.8,'z',2,8);
  }
  tube(arm,m.stock,[[-42,92,44],[-78,150,62],[-118,208,72],[-164,256,30],[-188,282,-50],[-198,260,-140],[-200,232,-164]],4.4,false,9).userData.relief=null;
}

// Combat engineer: square charges at the left, a round bottle at the right
// and the lamp arm above. Nothing about the outline is symmetric.
export function engineerPack(p,m) {
  p.position.set(0,800,-139);
  carrier(p,m,150,206);
  const chest=group(p,'Tool chest',[4,-14,36]);
  const rows=[[-86,44,23,0,0,.3],[-80,51,32,0,0,.26],[70,51,34,0,0,.24],[80,46,28,0,-2,.27],[84,38,20,0,-4,.3]];
  const shell=loft(chest,m.armor,rows,null,64),skin=over(shell,64);
  for(const row of [1.24,1.52,1.8])groove(chest,m,skin,t=>[(t*2-1)*1.5,row],24,.95);
  for(const row of [1.1,1.38,1.66])box(chest,m.gun,[-14,-80+(row-1)*150,35],[36,7,6],2);
  studs(chest,m,skin,[[-.8,1.12],[.8,1.12],[-.8,1.4],[.8,1.4],[-.8,1.68],[.8,1.68]],2.4,[.04,.1]);
  latch(chest,m,skin,1.52,1.6,{w:18,h:10,options:[.04,.1]});
  kitItem(chest,m,'slicer',[-4,42,38]);
  for(const y of [12,66])box(chest,m.duck,[-4,y,43],[66,8,5],1.4);
  // Two charges stand on their own shelf outside the left shoulder blade.
  for(const y of [48,-46]) {
    const shelf=group(p,'Charge shelf',[-108,y,22],[0,-.16,0]);
    box(shelf,m.gun,[10,0,-8],[92,20,9],2);
    box(shelf,m.gun,[4,-46,14],[84,6,40],1.8);
    kitItem(shelf,m,'detpack',[-2,0,-2],[Math.PI/2,0,0]);
    box(shelf,m.duck,[-2,0,37],[13,92,3],1);
    box(shelf,m.alloy,[-2,-40,39],[17,10,4],1.2);
  }
  // Cutting gas, with the regulator on top and the line to the tool.
  const bottle=group(p,'Gas bottle',[108,-6,32]);
  const wall=loft(bottle,m.armor,[[-98,18,18],[-95,26,26],[-84,34,34],[62,34,34],[78,30,30],[90,20,20],[96,13,13]],null,40),round=over(wall,40);
  for(const row of [2.14,2.86])groove(bottle,m,round,t=>[t*tau,row],32,.95);
  for(const y of [-58,38]) {
    ring(bottle,m.gun,[0,y,0],34,3.6,'y',40);
    box(bottle,m.gun,[-38,y,-10],[32,13,16],2);
    box(bottle,m.alloy,[0,y,37],[17,11,5],1.4);
  }
  box(bottle,m.bolt,[0,-10,34],[22,36,3],1);
  cylinder(bottle,m.metal,[0,101,0],11,12,'y',9,18);
  box(bottle,m.gun,[0,112,0],[24,13,20],2.4);
  cylinder(bottle,m.gun,[0,112,17],13,8,'z',13,24);
  cylinder(bottle,m.edging,[0,112,21.4],10.4,1.4,'z',10.4,22);
  cylinder(bottle,m.red,[17,112,0],10,6,'x',10,20);
  hose(p,m.stock,[[96,108,34],[74,122,46],[50,104,58],[56,40,76],[58,-40,78],[52,-92,70],[36,-116,52]],6.4,5.4,10).userData.relief=null;
  kitItem(p,m,'cutter',[-14,-124,34],[0,0,Math.PI/2]);
  for(const x of [-44,20])box(p,m.gun,[x,-118,18],[13,28,34],2.2);
  workArm(p,m);
}

// Squad leader: a ring antenna stands behind the left shoulder, taller than
// the helmet, with a whip aerial on the other side.
// `folded` lays the ring over the radio and bends the whip down, for a cabin
// seat and the jump out. Everything then stays below the helmet's crown.
export function signalPack(p,m,folded=false) {
  p.position.set(0,800,-139);
  carrier(p,m,150,206);
  const radio=group(p,'Field radio',[0,12,38]);
  const rows=[[-62,62,26,0,0,.24],[-56,69,35,0,0,.2],[62,69,37,0,0,.2],[72,64,32,0,-2,.22],[77,54,22,0,-5,.26]];
  const shell=loft(radio,m.armor,rows,null,72),skin=over(shell,72);
  for(const row of [1.14,1.86])groove(radio,m,skin,t=>[(t*2-1)*1.55,row],28,.95);
  studs(radio,m,skin,[[-.98,1.24],[.98,1.24],[-.98,1.78],[.98,1.78]],2.4,[.04,.1]);
  for(const s of sides)latch(radio,m,skin,s*1.54,1.5,{w:18,h:10,options:[.04,.1]});
  // Control panel: screen, keys, three tuning heads and a handset.
  box(radio,m.gun,[-12,4,36],[84,70,6],2.4);
  box(radio,m.recess,[-24,20,39.4],[48,26,2],1);
  box(radio,m.aqua,[-24,20,40.2],[42,20,1.4],.5);
  for(let i=0;i<4;i++)for(let j=0;j<3;j++)box(radio,m.edging,[-42+i*12,-2-j*9,39.6],[8.6,6,2.6],.9);
  for(let j=0;j<3;j++) {
    cylinder(radio,m.stock,[17,24-j*20,41],7.4,8,'z',6.6,18);
    ring(radio,m.alloy,[17,24-j*20,39.4],8.6,1,'z',20);
  }
  const handset=group(radio,'Handset',[51,-2,44]);
  box(handset,m.stock,[0,0,0],[17,66,12],3.4);
  for(const y of sides)cylinder(handset,m.stock,[0,y*30,5],12,12,'z',12,20);
  for(const y of sides)cylinder(handset,m.graphite,[0,y*30,11.6],9,2,'z',9,18);
  hose(radio,m.stock,[[51,-38,44],[52,-58,50],[38,-70,48],[16,-60,43],[8,-42,41]],3.6,4.4,8).userData.relief=null;
  for(let i=0;i<5;i++)box(radio,m.recess,[-34+i*17,-49,34.6],[11,8,4],1);
  tube(radio,m.gun,[[-26,74,2],[-26,90,2],[-19,97,2],[19,97,2],[26,90,2],[26,74,2]],4.6,false,8).userData.relief=null;
  // The ring stands on a stout mast so that it stays visible from afar.
  const mast=group(p,'Ring antenna',[-126,-60,36]);
  cylinder(mast,m.gun,[0,8,0],19,60,'y',19,26);
  for(const y of [-14,30])ring(mast,m.alloy,[0,y,0],19,1.6,'y',28);
  const stages=folded?[[34,142,13,m.armor],[142,160,10,m.metal]]:[[34,150,13,m.armor],[150,262,10,m.metal],[262,352,7.6,m.alloy]];
  for(const [low,high,r,mat] of stages) {
    cylinder(mast,mat,[0,(low+high)/2,0],r,high-low,'y',r,22);
    cylinder(mast,m.gun,[0,high,0],r+3.4,11,'y',r+1.6,22);
  }
  for(const y of [-10,44]) {
    box(mast,m.gun,[42,y,-14],[74,15,17],2);
    ring(mast,m.gun,[0,y,0],17,4.2,'y',28);
  }
  const halo=folded?group(mast,'Split ring',[108,74,82],[Math.PI/2,0,0]):group(mast,'Split ring',[0,366,0],[.22,0,.1]);
  if(folded) {
    // The top stage swings back on an elbow and carries the ring flat.
    cylinder(mast,m.gun,[0,160,0],14,30,'x',14,20);
    bar(mast,m.metal,[0,160,0],[24,150,64],13,15,2);
    bar(mast,m.metal,[24,150,64],[100,82,72],11,13,2);
    cylinder(mast,m.gun,[24,150,64],10,18,'z',10,16);
  }
  const arc=(a,b,r)=>Array.from({length:25},(_,i)=>{
    const t=a+(b-a)*i/24;
    return [Math.sin(t)*r,0,Math.cos(t)*r];
  });
  for(let i=0;i<3;i++) {
    const a=i*tau/3+.13,b=a+tau/3-.26;
    tube(halo,m.armor,arc(a,b,96),9.6,false,10,1).userData.relief=null;
    tube(halo,m.gun,arc(a+.05,b-.05,84),4,false,8,1).userData.relief=null;
    for(const t of [a,b]) {
      const end=group(halo,'Ring clamp',[Math.sin(t)*95,0,Math.cos(t)*95],[0,t,0]);
      box(end,m.gun,[0,0,-3],[15,23,27],2.4);
    }
    const t=(a+b)/2;
    bar(halo,m.gun,[Math.sin(t)*10,-5,Math.cos(t)*10],[Math.sin(t)*88,0,Math.cos(t)*88],8,9,1.6);
  }
  cylinder(halo,m.gun,[0,-4,0],17,18,'y',15,24);
  loft(halo,m.armor,[[4,17,17],[8,17,17],[16,11,11],[19,4,4]],null,24);
  cylinder(halo,m.light,[0,21,0],4,6,'y',3,14);
  tube(p,m.stock,[[-40,66,20],[-72,96,40],[-104,66,50],[-118,20,52]],4,false,9).userData.relief=null;
  // Whip aerial on a sprung foot.
  const whip=group(p,'Whip aerial',[66,96,20],[0,0,-.13]);
  cylinder(whip,m.gun,[0,0,0],11,22,'y',9,20);
  for(let i=0;i<5;i++)ring(whip,m.alloy,[0,15+i*5,0],6,2,'y',18);
  const bend=folded?[[0,36,0],[-8,56,0],[-34,64,-2],[-84,50,-6],[-150,34,-8]]:[[0,36,0],[1,100,0],[4,165,-2],[11,226,-6]];
  tube(whip,m.stock,bend,4.4,false,8).userData.relief=null;
  const end=bend.at(-1);
  cylinder(whip,m.bolt,[end[0]-(folded?3:0),end[1]+(folded?0:3),end[2]],6,9,folded?'x':'y',5,14);
  // The beacon rides upright at the right, ready to be planted.
  const stowed=group(p,'Stowed beacon',[104,-112,28]);
  beacon(stowed,m,true);
  for(const y of [48,138]) {
    box(p,m.gun,[80,-112+y,14],[30,14,20],2);
    ring(p,m.duck,[104,-112+y,28],27,3,'y',32);
  }
  const pouch=group(p,'Optics case',[-10,-88,34]);
  box(pouch,m.duck,[0,0,0],[104,54,54],8);
  box(pouch,m.duck,[0,18,3],[108,24,56],6);
  for(const x of [-28,28]) {
    box(pouch,m.canvas,[x,2,30],[10,40,4],1);
    box(pouch,m.gun,[x,2,33],[14,10,4],1.2);
  }
}

// Rifleman: two square ammunition packs, close to the body. The long rifle
// makes the rest of the outline.
export function ammunitionPack(p,m) {
  p.position.set(0,800,-139);
  carrier(p,m,150,206);
  for(const y of [-104,4]) {
    kitItem(p,m,'ammoPack',[0,y,60]);
    const tray=group(p,'Pack tray',[0,y-4,58]);
    box(tray,m.gun,[0,0,-2],[150,8,98],2);
    panel(tray,m.gun,[[0,0],[48,0],[0,-26]],8,1.4,[-52,-4,-52],[0,-Math.PI/2,0]);
    panel(tray,m.gun,[[0,0],[48,0],[0,-26]],8,1.4,[52,-4,-52],[0,-Math.PI/2,0]);
    for(const s of sides) {
      box(tray,m.duck,[s*42,50,51],[11,94,3],1);
      box(tray,m.alloy,[s*42,36,53.4],[17,12,4],1.3);
    }
  }
  for(const s of sides) {
    box(p,m.armor,[s*70,-2,16],[13,196,17],3);
    for(const y of [-80,-10,62])cylinder(p,m.graphite,[s*70,y,25],2.8,2,'z',2.4,8);
  }
  // A bedroll under the frame, no wider than the belt.
  const roll=group(p,'Ground sheet',[0,-134,34]);
  loft(roll,m.duck,[[-76,17,17],[-73,22,22],[-40,24,24],[0,23,23],[40,24,24],[73,22,22],[76,17,17]],null,30).rotation.z=-Math.PI/2;
  for(const s of sides) {
    ring(roll,m.canvas,[s*42,0,0],23.4,2.4,'x',30);
    box(roll,m.gun,[s*42,3,24.6],[13,14,4],1.2);
    for(const q of [15,8])ring(roll,m.canvas,[s*76.4,0,0],q,1.2,'x',24);
  }
}

function rocket(parent,m) {
  const r=group(parent,'RPS-6 rocket');
  cylinder(r,m.armor,[0,0,0],17.5,150,'y',17.5,24);
  for(const y of [45,56])cylinder(r,m.graphite,[0,y,0],18,3,'y',18,24);
  cylinder(r,m.bolt,[0,68,0],18.2,8,'y',18.2,24);
  loft(r,m.stock,[[72,18,18],[76,21.4,21.4],[92,21.4,21.4],[110,18,18],[126,11.6,11.6],[134,6.4,6.4],[137,3,3]],null,24);
  ring(r,m.alloy,[0,77,0],20.8,1.3,'y',24);
  cylinder(r,m.bolt,[0,139,0],3.4,8,'y',2.4,12);
  for(let i=0;i<4;i++) {
    const fin=group(r,'Fin',[0,0,0],[0,(i+.5)*tau/4,0]);
    box(fin,m.gun,[0,34,19.4],[2.6,18,6],.7);
  }
  return r;
}

// Loads for a reloading hand, about the point where the palm closes. The
// rocket points along +X like the bore. The magazine hangs from its handle.
export const kitRounds={
  rocket(g,m) {
    const round=rocket(group(g,'Loose round',[0,0,0],[0,0,-Math.PI/2]),m);
    round.position.y=-18;
  },
  magazine(g,m) {
    const drum=magazine(group(g,'Loose magazine',[0,-142,0]),m,1,true);
    const bail=group(drum,'Magazine handle',[0,142,0]);
    tube(bail,m.gun,[[-40,-40,0],[-40,-14,0],[-31,-2,0],[31,-2,0],[40,-14,0],[40,-40,0]],6,false,10).userData.relief=null;
    cylinder(bail,m.stock,[0,-2,0],9.6,50,'x',9.6,18);
    for(let i=-2;i<=2;i++)cylinder(bail,m.graphite,[i*9.6,-2,0],10.6,3,'x',10.6,18);
    for(const s of sides)box(bail,m.gun,[s*40,-34,0],[15,13,19],2);
  }
};

// The launcher crosses the back from the right hip to the left shoulder, open
// end forward past the helmet. It leaves the body at both ends, so its length
// shows from every side. The slope stays well under the camera's 45 degrees,
// or the tube would shrink to a ring for a man facing the player. `bore` and `up` are its axes in the pack frame. The
// game takes the same transform when the weapon is slung.
export const slungLauncher={position:[76,17,111],bore:[-.72,.55,-.42],up:[.55,.72,0],center:-184,
  // Turned nearly upright and level with the back for a seat in a cabin.
  cabin:{position:[4,-52,92],bore:[-.2,.98,0]}};
export function slungTurn(bore=slungLauncher.bore) {
  const x=V(...bore).normalize(),y=V(...slungLauncher.up);
  y.addScaledVector(x,-x.dot(y)).normalize();
  return new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(x,y,x.clone().cross(y)));
}
const slungFrame=(p,name)=>{
  const frame=group(p,name,slungLauncher.position);
  frame.quaternion.copy(slungTurn());
  return frame;
};
export function sling(p,m,config={}) {
  const frame=slungFrame(p,'Slung launcher');
  const weapon=rps6(frame,m,config);
  weapon.position.set(-slungLauncher.center,0,0);
  weapon.rotation.set(0,0,0);
  return frame;
}

export function rocketPack(p,m,config={}) {
  p.position.set(0,800,-139);
  carrier(p,m,150,206);
  const body=group(p,'Fire control case',[-36,-24,14]);
  const rows=[[-74,30,15,0,0,.4],[-68,37,22,0,0,.38],[-30,39,25,0,0,.36],[46,39,25,0,0,.36],[66,36,20,0,-2,.4],[72,28,13,0,-3,.5]];
  const shell=loft(body,m.armor,rows,null,48),skin=over(shell,48);
  for(const row of [1.9,3.2])groove(body,m,skin,t=>[(t*2-1)*1.7,row],20,.95);
  studs(body,m,skin,[[-.8,1.6],[.8,1.6],[-.8,3.4],[.8,3.4]],2.4,[.04,.1]);
  latch(body,m,skin,1.5,2.5,{w:18,h:10,options:[.04,.1]});
  // Quiver: three open sleeves fanned over the right shoulder.
  const quiver=group(p,'Rocket quiver',[44,-78,16]);
  for(const [i,x] of [74,28,-18].entries()) {
    const tubeGroup=group(quiver,'Rocket sleeve',[x*.62,0,0],[0,0,[-.5,-.25,0][i]]);
    const sleeve=[[0,17,17],[4,22.6,22.6],[18,23.4,23.4],[22,22.4,22.4],[128,22.4,22.4],[132,24.4,24.4],[146,24.4,24.4],[149,22.8,22.8],[149,19,19],[120,18.6,18.6]];
    const wall=loft(tubeGroup,m.armor,sleeve,null,32,false),on=over(wall,32);
    for(const row of [3.1,3.9])groove(tubeGroup,m,on,t=>[t*tau,row],26,.9);
    studs(tubeGroup,m,on,Array.from({length:6},(_,k)=>[(k+.5)*tau/6,5.5]),2,[.08,.1]);
    // A window shows whether the sleeve is loaded.
    raised(tubeGroup,m.gun,on,[-.42,.42],[3.24,3.42],{height:1.6,nu:5,nv:3,bevel:.12,cut:.1});
    cylinder(tubeGroup,m.gun,[0,-3,0],15,8,'y',18,20);
    const round=rocket(tubeGroup,m);
    round.position.y=86;
    box(tubeGroup,m.gasket,[0,138,24],[13,18,6],1.6);
    box(tubeGroup,m.alloy,[0,138,27.4],[8,9,2],.7);
  }
  // Two straps and a rail tie the fan together.
  for(const [y,w] of [[30,118],[96,170]]) {
    const rail=group(quiver,'Quiver rail',[26+(y>50?14:0),y,-20]);
    box(rail,m.gun,[0,0,0],[w,13,8],2);
    for(const x of [-w*.42,w*.42])insetScrew(rail,m,[x,0,4.6],'z',2.8);
  }
  // Two open jaws carry the launcher clear of the quiver.
  const cradle=slungFrame(p,'Launcher cradle');
  for(const [x,r] of [[-60,28],[110,37]]) {
    const jaw=group(cradle,'Launcher jaw',[x,0,0]);
    const arc=Array.from({length:13},(_,i)=>{
      const a=Math.PI*.98+i/12*Math.PI*1.04;
      return [0,Math.cos(a)*(r+4),Math.sin(a)*(r+4)];
    });
    for(const s of sides)tube(jaw,m.gun,arc.map(([,y,z])=>[s*6,y,z]),4.2,false,8,2).userData.relief=null;
    box(jaw,m.stock,[0,0,-r-5],[25,r*1.25,9],2.2);
    for(const s of sides) {
      box(jaw,m.edging,[0,s*(r+5),1],[23,9,16],1.8);
      cylinder(jaw,m.alloy,[0,s*(r+5),10],3.6,2.6,'z',3.1,12);
    }
    // The upper jaw stands on the frame. The lower one hangs outside it, so
    // its arm runs back to the bottom edge, under the sleeves.
    const base=group(p,'Cradle foot',x>0?[-50,84,5]:[54,-97,5]);
    cradle.updateWorldMatrix(true,true);
    p.updateWorldMatrix(true,false);
    const from=p.worldToLocal(jaw.localToWorld(V(0,0,-r-8))).toArray();
    bar(p,m.gun,from,base.position.toArray(),17,19,2);
    box(base,m.edging,[0,0,2],[36,x>0?36:24,8],2.2);
    for(const s of sides)for(const t of sides)cylinder(base,m.graphite,[s*13,t*(x>0?13:7),6.4],2.6,2,'z',2.2,8);
  }
  if(config.weapon!=='rps6'&&config.stow!==false)sling(p,m,config);
}

