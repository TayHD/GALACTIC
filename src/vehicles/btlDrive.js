import {group,box,cylinder,ring,tau,sides} from '../model/geometry.js';
import {axial,bar,shaft} from '../machines/hardware.js';
import {rivet,fasteners} from './chassis.js';
import {skin,seam,panelLine,bayHull} from './aero.js';

// Unlike an open-frame Y-wing, each drive lives inside a continuous
// armored sleeve. The forward collector and aft shroud are separate
// turned parts, with exposed machinery between the painted shells.
function collector(g,m) {
  const h=group(g,'Collector',[0,0,128]);
  axial(h,m.panel,[[-58,38.4],[-43,38.4],[-35,37.9],[-27,36.3],[-20,33.7],
    [-13,29.2],[-7,23.1],[-2.6,15.9],[-.69,9.1],[0,3.4]],64);
  ring(h,m.edge,[0,0,-51],38.1,1.27,'z',56);
  axial(h,m.trim,[[-35,38.46],[-31,37.8],[-30,37.51]],56,null,false);
  ring(h,m.oxide,[0,0,-29.8],37.16,.58,'z',56);
  cylinder(h,m.edge,[0,0,-.16],7.6,.91,'z',7.25,28);
  cylinder(h,m.panel,[0,0,.17],6.04,.78,'z',6,28);
  ring(h,m.oxide,[0,0,.47],5.83,.44,'z',28);
  axial(h,m.under,[[-101,37],[-83,38.2],[-69,38.2],[-56,37.4]],52);
  for(const z of [-88,-82,-75,-69,-64,-58])ring(h,m.bearing,[0,0,z],38.2,1.02,'z',52);
  for(let j=0;j<24;j++){
    const p=group(h,'Collector flute',[0,0,0],[0,0,j*tau/24]);
    bar(p,m.black,[0,38,-80],[0,37.7,-57],1.21,1.42,.36,[0,1,0]);
    if(j%3===0) {
      box(p,m.edge,[0,37.5,-64],[9,4,38],1.34);
      box(p,m.bearing,[0,40,-52],[7,3,14],.92);
      bar(p,m.pin,[0,40,-59],[0,40,-81],3.25,2.27,.7,[0,1,0]);
      for(const z of [-48,-72])rivet(p,m,[0,42,z],1.16,'y');
    }
  }
}

function exhaust(g,m,c){
  const aft=group(g,'Bomber nozzle',[0,0,-474],[0,Math.PI,0]);
  axial(aft,m.bearing,[[-99,40],[-47,40],[-32,39],[-6,32],[-1,31],[0,29],
    [-1,27],[-8,26],[-56,25]],60,null,false);
  axial(aft,m.edge,[[-99,42],[-48,42],[-39,41],[-37,39]],56,null,false);
  for(const [z,r] of [[-98,42],[-85,42],[-39,41],[-33,39],[-8,33],[-1,30]])ring(aft,m.under,[0,0,z],r,1.07,'z',56);
  for(let j=0;j<32;j++){
    const cover=group(aft,'Cooling leaf',[0,0,0],[0,0,tau*j/32]);
    box(cover,m.skin,[0,42,-67],[7.19,2.61,47],.76);
    if(j%4===0) {
      bar(cover,m.under,[0,39,-34],[0,33,-4],6.7,4,.88,[0,1,0]);
      bar(cover,m.bearing,[0,40,-31],[0,33,-5],3.93,4.82,.66,[0,1,0]);
      rivet(cover,m,[0,42,-28],1.23,'y');
    }
    bar(cover,m.under,[0,24,-48],[0,26,-12],1.55,1.34,.39,[0,1,0]);
  }
  cylinder(aft,m.black,[0,0,-53],27,7,'z');
  const lit=c.drive==='active'?m.jet:m.under;
  ring(aft,lit,[0,0,-38],19,2.36,'z',44);
  cylinder(aft,lit,[0,0,-47],15,4,'z');
  ring(aft,m.edge,[0,0,-12],25.3,.91,'z',48);
  for(const a of [0,Math.PI/2]){
    const spoke=group(aft,'Thrust grid',[0,0,-6],[0,0,a]);
    box(spoke,m.under,[0,0,0],[2.19,57,6.7],.78);
    box(spoke,m.edge,[0,0,3],[1.66,56,1.31],.35);
  }
  cylinder(aft,m.bearing,[0,0,-6],3.93,9,'z');
}
function casing(g,m) {
  const rows=[[-389,40,-40,40,1],[-351,41,-41,41,1],[-302,41,-41,41,1],
    [-270,41,-41,41,1],[-212,41,-41,41,1],[-161,41,-41,41,1],
    [-96,41,-41,41,1],[-38,41,-41,41,1],[23,41,-41,41,1],[46,40,-40,40,1]];
  bayHull(g,m,m.skin,rows,2,5,[[-13,13]],()=>-14);
  const p=(a,z,d=0)=>[(41+d)*Math.sin(a),(41+d)*Math.cos(a),z];
  for(const z of [-348,-314,-186,-131,-76,-14,22,43]) {
    const end=z< -161&&z> -302?2.77:Math.PI;
    seam(g,m.edge,t=>p((2*t-1)*end,z,.56),.716,56);
  }
  for(let k=0;k<4;k++){
    const a=tau*k/4;
    const rail=group(g,'Drive armor',[0,0,0],[0,0,a+Math.PI/4]);
    box(rail,m.bearing,[0,40.4,-162],[7.7,5.22,432],1.59);
    box(rail,m.panel,[0,42.4,-156],[5.23,4.11,418],1.12);
    for(const z of [-329,-248,-166,-84,-2,34]) {
      box(rail,m.trim,[0,43.5,z],[6.13,3.16,7.23],.86);
      rivet(rail,m,[0,45,z],.96,'y');
    }
    if(k===2)continue;
    // Narrow bands interrupt the length without coloring the whole pod.
    const section=(u,v,d)=>p(a+(u-.5)*1.26,-305+v*84,d*.94);
    skin(g,m.panel,section,22,13,true);
    for(const v of [0,1])seam(g,m.oxide,t=>section(t,v,1.18),.61,24);
    panelLine(g,m,p,a-.307,a+.307,-172,-108,1.08,.642);
    panelLine(g,m,p,a-.286,a+.323,-76,-16,1.16,.715);
  }
  for(const s of sides){
    const access=group(g,'Forward service manifold',[0,0,0],[0,0,s*.358]);
    box(access,m.under,[0,40.6,-19],[10.7,4.38,68],1.11);
    box(access,m.edge,[0,43,-11],[8.77,2.85,42],.717);
    for(const j of sides)shaft(access,m.pin,[j*2.02,44,-46],[j*2.02,44,-11],1.06);
    for(const z of [-42,-12,9,21]) {
      box(access,m.bearing,[0,43.7,z],[11,3.44,5.71],.94);
      for(const q of sides)rivet(access,m,[q*3.47,45.8,z],.84,'y');
    }
    fasteners(access,m,[0,42,-112],[0,42,-204],8,.96,'y');
  }
}
export function bomberEngine(g,m,c) {
  const drive=group(g,'Bomber drive',[162.5,0,0]);
  casing(drive,m);
  collector(drive,m);
  exhaust(drive,m,c);
}
