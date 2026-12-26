import {group,box,cylinder,ellipsoid,loft,panel,tube,sides,V} from '../model/geometry.js';
import {bar,port,pivot,linkage,shaft,barrel,tooling,metal} from './hardware.js';
import {core} from './commandBody.js';
import {tSensors,superSensors} from './commandHead.js';
import {legs} from './commandLeg.js';
import {handle} from './droidWeapons.js';
import {buildStaff} from './electrostaff.js';
import {joint} from './b1Limbs.js';

function digits(g,m,s,pointing) {
  // Palm extends along positive Z. Each finger has three separate links.
  const h=group(g,'Manipulator',[0,0,0]);
  const fist=pointing?m.under:m.edge;
  box(h,fist,[0,0,25],[24,56,51],2.09);
  box(h,m.under,[9*s,0,25],[12,43,37],1.7);
  box(h,m.edge,[14*s,0,26],[4,29,29],.84);
  cylinder(h,m.gun,[15*s,0,27],10,6,'x',10,8);
  for(let i=-1;i<=1;i++) {
    const y=19*i;
    const straight=pointing&&i===1;
    const pts=[[0,y,46],[s*(straight?1:-7),y,74],[s*(straight?2:pointing?-31:-20),y,straight?96:pointing?75:91],
      [s*(straight?3:pointing?-47:-34),y,straight?117:pointing?57:95]];
    for(let j=0;j<3;j++) {
      const end=pts[j+1],start=pts[j];
      const [joint,sz]=linkage(h,'Finger link',start,end,[0,1,0]);
      box(joint,fist,[0,sz*.52,0],[13-j,sz-2,16-2*j],1.32);
      cylinder(h,m.black,start,6.15,15.72,'y',6,12);
      cylinder(h,m.alloy,start,3.52,16.37,'y',3.52,10);
    }
  }
  const thumb=[[-s*6,20,15],[-s*26,26,28],[-s*36,20,44],[-s*34,12,59]];
  for(let j=0;j<3;j++) {
    ellipsoid(h,m.black,thumb[j],[8,8,8],undefined,12);
    bar(h,fist,thumb[j],thumb[j+1],14,13,1.42,[0,1,0]);
  }
  return h;
}
function issueWeapon(g,m,style,wrist) {
  const pistol=style==='pistol';
  const h=group(g,pistol?'Blaster pistol':'Shock staff',wrist,pistol?[.209,-.474,.052]:[.03,-.5,-.12]);
  const grip=group(h,'Grip',[0,0,32],[0,-Math.PI/2,0]);
  handle(grip,m,[0,0,0],1);
  if(pistol) {
    panel(grip,m.stock,[[-12,-45],[11,-45],[22,40],[-9,40]],21,1.72);
    box(grip,m.gun,[30,45,0],[151,37,39],2.03);
    box(grip,m.bearing,[40,69,0],[116,13,34],1.83);
    box(grip,m.black,[60,75,0],[105,6,19],1.15);
    for(const s of sides) {
      box(grip,m.metal,[18,45,s*19],[57,21,6],1.32);
      for(let j=0;j<3;j++)box(grip,m.recess,[62+j*11,45,s*20],[5,17,2],.72);
      cylinder(grip,m.black,[-23,46,s*20],6,3,'z',6,10);
    }
    tube(grip,m.bearing,[[5,-13,0],[39,-13,0],[49,-3,0],[49,32,0]],3.1);
    barrel(grip,m,[100,46,0],81,14,m.gun,1.17).rotation.y=Math.PI/2;
    cylinder(grip,m.gun,[78,76,0],8,78,'x',8,22);
    port(grip,m,[120,76,0],11,m.lens,'x',m.bearing);
  } else {
    const staff=buildStaff(grip,m,false);
    staff.scale.setScalar(.855);
    staff.position.set(1,-163,0);
    staff.rotation.set(.06,.1,-.261);
  }
  return h;
}

function arms(g,m,s,sup,spec) {
  const h=group(g,s<0?'Right arm':'Left arm');
  const side=s===-1;
  const armed=side&&spec.weapon!=='none';
  const aim=!side&&spec.posture==='point';
  const elbowHigh=armed||aim;
  const a=[s*(sup?194:125),sup?885:916,sup?-1:-8];
  const wrist=aim?[sup?326:263,sup?913:943,sup?336:325]:armed?
    spec.weapon==='staff'?[-275,698,130]:[-247,sup?738:777,269]:
    [s*(sup?208:173),sup?520:560,sup?46:32];
  const elbow=joint(a,wrist,sup?158:166,sup?216:207,[s*(sup?.48:.73),elbowHigh?-1.52:-.79,-1.14]);
  const axis=V(...a).sub(V(...elbow)).cross(V(...wrist).sub(V(...elbow))).normalize().multiplyScalar(s);
  const [upper,L]=linkage(h,'Upper arm',a,elbow);
  const [lower,N]=linkage(h,'Forearm',elbow,wrist,axis.toArray());
  const cap=group(h,'Shoulder bearing',a);
  pivot(cap,m,[0,0,0],sup?26:30,sup?36:24,m.bearing,1);
  pivot(lower,m,[0,0,0],sup?24:21,sup?42:33,m.under,2).rotation.y=-Math.PI/2;
  if(sup) {
    loft(upper,m.skin,[[-25,7,17,0,1,.77],[-19,20,30,0,0,.82],[-6,26,36],[14,29,38],[49,26,34],[92,19,26],
      [L-37,15,20],[L-22,12,18]],null,32);
    box(upper,m.edge,[0,70,-28],[17,62,6],1.7,[.132,0,0]);
    cylinder(upper,m.black,[0,L-33,0],15,59);
    cylinder(lower,m.black,[0,87,0],15,149);
    loft(lower,m.skin,[[28,19,19,0,0,.41],[33,23,24,0,0,.5],[65,20,22,0,0,.4],
      [N-48,17,18,0,0,.394],[N-27,18,18,0,0,.37]],null,24);
    box(lower,m.edge,[0,64,-19],[16,52,9],1.59,[.087,0,0]);
    shaft(lower,m.under,[0,N-45,0],[0,N,0],13);
  } else {
    cylinder(upper,m.under,[0,L*.5,0],12,L-25);
    loft(upper,m.skin,[[27,14,18,0,0,.33],[41,17,19,0,1,.39],[L-31,11,14,0,0,.41]],null,20);
    box(upper,m.edge,[0,L*.5,15],[11,L*.53,5],1);
    cylinder(lower,m.black,[0,N*.5,0],14,N-24);
    loft(lower,m.edge,[[21,28,29,0,-1,.79],[31,30,29,0,-1,.83],[N-39,36,39,0,0,.72],
      [N-32,38,40,0,0,.78],[N-25,35,37,0,0,.78]],null,32);
    cylinder(lower,m.under,[0,N-26,0],36,9);
    for(const d of sides)cylinder(lower,m.alloy,[d*27,47,0],12,7,'x',12,24);
  }
  ellipsoid(group(h,'Wrist bearing',wrist),m.black,[0,0,0],[18,18,18],undefined,20);
  if(armed)return issueWeapon(h,m,spec.weapon,wrist);
  const fingers=digits(h,m,s,aim);
  fingers.position.set(...wrist);
  if(aim)fingers.rotation.set(-.074,.43,0);
  else fingers.rotation.set(1.318,0,s*.062);
  return fingers;
}

export function tactical(g,m,spec) {
  const sup=spec.machine==='superTac';
  if(sup)tooling(m,0xd7d6c8,0x8c9079,0x3e454d,.363);
  else tooling(m,0xe0ccac,0x797478,0x544c47,.36);
  m.opticGlow.emissiveIntensity=4.8;
  m.led=metal('Speech light',0xd4f1ff,.22,.19,0,0x60c6ff);
  m.glint=metal('Optical core',0xffe3ae,.22,.32,0,0xffbb42);
  m.glint.emissiveIntensity=3.15;
  core(g,m,sup);
  const head=sup?superSensors(g,m):tSensors(g,m);
  const weapon=arms(g,m,-1,sup,spec);
  arms(g,m,1,sup,spec);
  for(const s of sides)legs(g,m,s,sup);
  return {head,weapon};
}
