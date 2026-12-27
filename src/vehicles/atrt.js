import {box,group,panel,cylinder,ring,sides,tube} from '../model/geometry.js';
import {displayScale} from '../model/vehicleScale.js';
import {axial,bar,metal,pivot,tooling} from '../machines/hardware.js';
import {rivet,fasteners,chine,republicFinish,flange} from './chassis.js';
import {scoutLeg} from './reconLeg.js';
import {reconCockpit} from './reconCab.js';

function instrumentCover(g,m) {
  const hood=group(g,'Instrument cover',[0,941,212],[-.899,0,0]);
  box(hood,m.skin,[0,0,0],[88,257,15],3.31);
  box(hood,m.edge,[0,14,9],[68,203,9],1.87);
  box(hood,m.trim,[0,22,15],[61,178,6],2.26);
  box(hood,m.panel,[0,22,18.16],[44,160,2],.79);
  for(const d of sides) {
    bar(hood,m.edge,[d*42,123,0],[d*42,-114,0],4,19,1.03);
    fasteners(hood,m,[d*36,-108,9],[d*36,104,9],6,2.42);
    bar(hood,m.under,[d*39,119,-8],[d*46,75,-41],12,18,1.72);
  }
  // True opening under the lamp leaves room for the vertical gun post.
  const face=group(g,'Instrument face',[0,755,287],[.226,0,0]);
  const edge=[[-44,109],[44,109],[48,-103],[28,-103],[28,-38],[25,-23],[17,-11],
    [9,-7],[-9,-7],[-17,-11],[-25,-23],[-28,-38],[-28,-103],[-48,-103]];
  panel(face,m.skin,edge,17,2.24);
  for(const d of sides) {
    box(face,m.under,[d*36,-45,9],[2,107,3],.74);
    box(face,m.edge,[d*38,-46,11],[6,106,2],.78);
    fasteners(face,m,[d*39,-89,12],[d*39,-14,12],3,2.04);
  }
  box(face,m.edge,[0,59,11],[78,85,6],1.68);
  box(face,m.under,[0,57,15],[61,81,4],1.76);
  box(face,m.skin,[0,72,18],[56,47,5],.88);
  for(const d of sides)box(face,m.black,[d*19,72,20],[4,35,3],.94);
  const lamp=group(face,'Scout lamp',[0,44,21]);
  box(lamp,m.black,[0,0,0],[62,27,9],2);
  box(lamp,m.lamp,[0,0,5],[54,18,4],1.71);
  for(let i=-2;i<3;i++)box(lamp,m.edge,[i*10,0,7],[.8,17,1],.28);
}

function shield(g,m,s) {
  const wall=group(g,'Leg deflector');
  wall.scale.x=s;
  const cheek=[[-76,742],[7,824],[-108,1002],[-130,1003],[-291,863],
    [-266,751],[-192,727],[-156,730]];
  panel(wall,m.skin,cheek,13,2.51,[38,0,0],[0,Math.PI/2,0]);
  panel(wall,m.edge,[[-94,765],[-32,834],[-98,881],[-149,876],[-204,820],[-187,777]],
    6,2,[47,0,0],[0,Math.PI/2,0]);
  flange(wall,m,[50,808,121],28,9,'x',m.edge,7);
  const slot=group(wall,'Side emitter',[48,872,63],[.838,0,0]);
  box(slot,m.under,[0,0,0],[12,69,23],5);
  box(slot,m.black,[7,0,0],[5,61,17],2);
  box(slot,m.amber,[10,0,0],[3.2,43,7],1.27);
  for(const d of sides)rivet(slot,m,[9,d*29,0],2.25,'x');
  const wing=group(wall,'Wing',[47,0,296],[0,1.052,0]);
  const shape=[[0,831],[17,850],[170,882],[171,832],[104,766],[96,710],[29,658],[4,668]];
  panel(wing,m.under,shape,9.3,2.32);
  panel(wing,m.skin,shape.map(([x,y])=>[x*.986+1,y*.987+10]),6,2.06,[0,0,6]);
  panel(wing,m.panel,[[12,810],[14,835],[157,865],[156,839],[100,783],[76,721],[50,700],[50,763]],
    1.2,.53,[0,0,11]);
  panel(wing,m.edge,[[10,727],[14,686],[81,725],[80,759]],2.2,1.12,[0,0,11.5]);
  for(const [x,y] of [[13,827],[154,857],[149,832],[86,727],[16,696]])rivet(wing,m,[x,y,13],2.97);
  bar(wall,m.under,[41,762,184],[97,800,212],19,23,2.15);
  bar(wall,m.bearing,[38,831,104],[119,842,153],17,21,1.97);
  tube(wall,m.black,[[28,777,150],[37,735,170],[27,696,184],[15,687,238]],3.56);
}

function gun(g,m,c) {
  const twin=c.turret==='twin';
  cylinder(g,m.bearing,[0,702,261],22,102);
  cylinder(g,m.edge,[0,713,261],24,49);
  for(const y of [675,684,734,742])ring(g,m.black,[0,y,261],23,2.69);
  const base=group(g,'Gun turntable',[0,653,261]);
  cylinder(base,m.under,[0,0,0],25.1,22);
  cylinder(base,m.bearing,[0,-22,0],18,43);
  const h=group(base,'Chin gun',[0,-45,0],[c.aim==='down'?.243:-.019,0,0]);
  const width=twin?68:44;
  pivot(h,m,[0,0,0],27,width+15,m.edge,2);
  box(h,m.bearing,[0,-7,-37],[width,29,147],5.46);
  box(h,m.under,[0,-3,-103],[width+3,36,47],3.91);
  for(let j=0;j<5;j++)box(h,m.edge,[0,-4,-119+j*9],[width+6,31,3],.83);
  for(const k of twin?sides:[0]) {
    const rail=group(h,'Cannon cradle',[k*18,0,0]);
    cylinder(rail,m.under,[0,0,35],14,34,'z');
    for(const z of [24,33,42,51,60])ring(rail,m.bearing,[0,0,z],13.64,2.25,'z');
    const fin=[[-43,-12],[-99,-11],[-156,-22],[-138,-28],[32,-27],[45,-14]];
    panel(rail,m.skin,fin,17,1.65,[0,0,0],[0,Math.PI/2,0]);
    bar(rail,m.edge,[0,-27,-21],[0,-27,135],11,4,1.02,[0,1,0]);
    const b=group(rail,'Gun tube',[0,0,34]);
    const end=twin?255:305;
    const lip=twin?[[end-22,6.91],[end-4,6.91],[end,6.08],[end,4.27],[end-15,4.12]]:
      [[end-22,5.38],[end,3.38],[end,2.44],[end-15,2.36]];
    axial(b,m.bearing,[[0,12],[26,12],[36,9.7],[52,8.9],[143,7.4],[end-52,6.27],...lip],26,null,false);
    cylinder(b,m.black,[0,0,end-10],twin?4.32:2.8,6,'z');
    if(twin)ring(b,m.alloy,[0,0,end-6],6.73,1.06,'z',24);
    cylinder(b,m.edge,[0,0,105],9.25,55,'z',8.46);
    for(const z of [43,65,70,77,84,132,151,191,end-53])ring(b,m.under,[0,0,z],
      z<85?9.22:z<153?7.71:6.61,.964,'z',20);
  }
  return h;
}

export function atrt(root,m,c) {
  republicFinish(tooling(m,0xb3b5ad,0x81847f,0x3c4040,.369));
  m.lamp=metal('Amber headlight',0xffeaa8,.211,.154,.09,0xffda7d);
  m.lamp.emissiveIntensity=2.05;
  m.monitor=metal('Instrument display',0x5fc581,.242,.07,.04,0x37954b);
  // The 1.85 m rider is .611 times the unscaled mannequin.
  displayScale(root,1.85/(1125*.611));
  const g=group(root,'AT-RT');
  const head=reconCockpit(g,m,c)?.helmet;
  const prow=group(g,'Prow');
  chine(prow,m.under,[[25,0,755,860,34,8,7],[86,0,748,953,32,12,8],
    [138,0,737,986,43,14,7],[232,0,733,903,38,13,7],[293,0,749,856,39,13,8]]);
  instrumentCover(prow,m);
  for(const s of sides) {
    shield(prow,m,s);
    scoutLeg(g,m,s,c.stance==='stride'?s:0);
  }
  return {head:head||prow,weapon:gun(prow,m,c)};
}
