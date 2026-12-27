import {group,box,cylinder,ellipsoid,loft,sides,V} from '../model/geometry.js';
import {pivot,linkage,shaft,tooling,metal} from './hardware.js';
import {core} from './commandBody.js';
import {tSensors,superSensors} from './commandHead.js';
import {legs} from './commandLeg.js';
import {equippedHand,freeHand} from './commandHand.js';
import {joint} from './b1Limbs.js';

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
    shaft(lower,m.under,[0,N-45,0],[0,N-10,0],13);
  } else {
    cylinder(upper,m.under,[0,L*.5,0],12,L-25);
    loft(upper,m.skin,[[27,14,18,0,0,.33],[41,17,19,0,1,.39],[L-31,11,14,0,0,.41]],null,20);
    box(upper,m.edge,[0,L*.5,15],[11,L*.53,5],1);
    cylinder(lower,m.black,[0,N*.5,0],14,N-24);
    loft(lower,m.edge,[[21,28,29,0,-1,.79],[31,30,29,0,-1,.83],[N-49,36,39,0,0,.72],
      [N-42,38,40,0,0,.78],[N-35,35,37,0,0,.78]],null,32);
    cylinder(lower,m.under,[0,N-36,0],36,9);
    for(const d of sides)cylinder(lower,m.alloy,[d*27,47,0],12,7,'x',12,24);
  }
  ellipsoid(group(h,'Wrist bearing',wrist),m.black,[0,0,0],[18,18,18],undefined,20);
  if(armed)return equippedHand(h,m,wrist,spec);
  freeHand(h,m,s,wrist,aim);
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
