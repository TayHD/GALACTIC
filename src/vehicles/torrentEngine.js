import {group,box,cylinder,ring,tau,sides} from '../model/geometry.js';
import {bar,axial} from '../machines/hardware.js';
import {rivet,fasteners} from './chassis.js';
import {seam,skin,panelLine} from './aero.js';

// A common compressor face scaled to the smaller keel engine. The three
// fixed spokes sit in front of the fan, with a rolled inner return.
function inlet(g,m) {
  const h=group(g,'Torrent intake');
  axial(h,m.skin,[[-118,44],[-88,46],[-58,45],[-54,44],[-25,43.6],
    [-9,44.8],[-4,44],[0,41],[0,37]],56,null,false);
  axial(h,m.under,[[0,37],[-3,36],[-32,33],[-40,32]],56,null,false);
  for(const [z,r] of [[-102,46],[-87,46],[-56,45],[-11,45],[-2,42]])ring(h,m.edge,[0,0,z],r,1.21,'z',48);
  ring(h,m.bearing,[0,0,-1.3],37,1.38,'z',48);
  cylinder(h,m.black,[0,0,-42],37,6,'z');
  const rotor=group(h,'Turbine',[0,0,-37]);
  for(let i=0;i<26;i++){
    const vane=group(rotor,'Compressor vane',[0,0,0],[0,0,tau*i/26]);
    box(vane,m.bearing,[0,21,2],[4.24,25,3.8],.54,[0,.53,-.14]);
  }
  axial(rotor,m.bearing,[[-6,15],[3,14],[9,10],[12,5]],28);
  ring(rotor,m.alloy,[0,0,8],10,1.04,'z',24);
  for(let j=0;j<3;j++){
    const spoke=group(h,'Intake strut',[0,0,-13],[0,0,tau*j/3+.202]);
    bar(spoke,m.edge,[0,0,0],[0,37,4],4.8,9.2,.89);
    bar(spoke,m.bearing,[0,5,5],[0,34,8],1.9,2.28,.34);
    box(spoke,m.edge,[0,35,4],[8,6,13],1.2);
    rivet(spoke,m,[0,35,10],1.28);
  }
  cylinder(h,m.edge,[0,0,-13],7,12,'z',7,24);
  cylinder(h,m.bearing,[0,0,-6],4.12,3,'z',4.12,20);
  rivet(h,m,[0,0,-5],2.25,'z',m.under);
  for(let j=0;j<12;j++) {
    const p=group(h,'Inlet seam',[0,0,0],[0,0,tau*(j+.5)/12]);
    bar(p,m.bearing,[0,44,-48],[0,44,-15],1.23,1.4,.31,[0,1,0]);
    rivet(p,m,[0,44.2,-51],1.24,'y');
  }
}

function exhaust(g,m,c,z,r,l) {
  const aft=group(g,'Torrent exhaust',[0,0,z],[0,Math.PI,0]);
  axial(aft,m.bearing,[[-l,r],[-l+16,r],[-l+26,r*.98],[-25,r*.558],[-9,r*.51],
    [-1,r*.48],[0,r*.41],[-3,r*.35],[-44,r*.32]],52,null,false);
  ring(aft,m.black,[0,0,-3],r*.468,r*.048,'z',44);
  cylinder(aft,m.black,[0,0,-43],r*.366,6,'z');
  const material=c.drive==='active'?m.jet:m.under;
  ring(aft,material,[0,0,-21],r*.29,r*.037,'z',40);
  cylinder(aft,material,[0,0,-32],r*.254,4,'z');
  for(let j=0;j<18;j++) {
    const fin=group(aft,'Nozzle petal',[0,0,0],[0,0,tau*j/18]);
    bar(fin,j%3?m.bearing:m.under,[0,r*.986,-l+15],[0,r*.508,-11],r*.14,r*.069,.51,[0,1,0]);
    rivet(fin,m,[0,r,-l+22],r*.039,'y');
    if(j%3===0)bar(fin,m.edge,[0,r*1.031,-l+13],[0,r*.828,-l*.638],r*.083,r*.056,.43,[0,1,0]);
  }
  for(const dz of [3,8,17])ring(aft,m.edge,[0,0,-l+dz],r,1.57,'z',42);
}

function outer(g,m,c) {
  axial(g,m.skin,[[-438,37],[-417,41],[-395,45],[-344,45],[-330,46],[-137,46],[-106,45]],56);
  axial(g,m.bearing,[[-250,47],[-231,48],[-225,49],[-200,49],[-179,48],[-161,46]],48);
  for(const z of [-416,-397,-344,-329,-272,-236,-219,-187,-162,-128,-113]) {
    const r=z< -410?41:z<=-397?45:z> -236&&z< -184?49:46;
    ring(g,z===-219?m.bearing:m.edge,[0,0,z],r,1.84,'z',52);
  }
  const p=(u,v,d=0)=>[(46+d)*Math.cos(u),(46+d)*Math.sin(u),v];
  for(const j of [0,1,2,3]) {
    const a=j*Math.PI*.5-.395;
    // Foil pivots occupy the two outer quadrants.
    skin(g,m.trim,(u,v,d)=>p(a+u*.716,-267+v*133,d*4.28),12,17);
    for(const b of [a+.08,a+.63])fasteners(g,m,p(b,-259,4.9),p(b,-144,4.9),4,1.23,'z');
    const mount=group(g,'Heat shield',[0,0,-200],[0,0,a+1.12]);
    box(mount,m.under,[47,0,0],[4,28,78],1.42);
    box(mount,m.warning,[50,0,0],[4,24,47],1.24);
    box(mount,m.edge,[52,0,0],[1.25,22,2.4],.37);
    for(let k=0;k<4;k++)box(mount,m.bearing,[49,0,-32+k*2.3],[2,24,1.41]);
  }
  for(const a of [-1.525,2.67]) {
    skin(g,m.panel,(u,v,d)=>p(a+u*.784,-386+v*112,1.49*d),11,11);
    panelLine(g,m,p,a+.113,a+.612,-372,-292,2.17,.87);
  }
  // A smooth strip across the inboard brake band remains visible in
  // both poses. Keep red to the rotating outer flanks of the nacelle.
  skin(g,m.panel,(u,v,d)=>p(.654+.586*u,-239+v*116,6.3*d),12,14);
  for(let j=0;j<8;j++){
    const a=tau*(j+.5)/8;
    seam(g,m.under,t=>p(a,-381+98*t,.93),.82,12);
  }
  exhaust(g,m,c,-628,38,194);
}

function central(g,m,c) {
  axial(g,m.skin,[[-169,39],[-141,46],[-120,46],[-112,45]],44);
  axial(g,m.bearing,[[-252,36],[-195,39],[-177,42],[-156,41]],44);
  for(const z of [-243,-229,-208,-195,-181,-174,-164,-147,-126])ring(g,m.edge,[0,0,z],z< -189?38:42,2,'z',36);
  for(let j=0;j<10;j++){
    const p=group(g,'Thrust rib',[0,0,0],[0,0,tau*j/10]);
    bar(p,m.edge,[0,34,-232],[0,43,-168],7,5,1.28,[0,1,0]);
    bar(p,m.bearing,[0,47,-127],[0,46,-88],3,2.3,.47,[0,1,0]);

  }
  // The third motor has a short cylindrical outlet. The
  // two wing units carry long conical thrust bells.
  for(const s of sides) {
    const panel=group(g,'Ventral radiator');panel.scale.x=s;
    box(panel,m.under,[44,0,-115],[3,19,46],1.24);
    box(panel,m.warning,[46,0,-115],[3,16,43],1.29);
    for(const d of sides){
      const edge=group(panel,'Fairing split');edge.scale.y=d;
      for(const [a,b,c,d] of [[-55,5,-84,24],[-84,24,-136,24],[-136,24,-162,9]]){
        bar(edge,m.under,[44-b*.177,b,a],[44-d*.177,d,c],3.5,2.89,.72);
      }
    }
  }
  const aft=group(g,'Keel nozzle',[0,0,-353],[0,Math.PI,0]);
  axial(aft,m.bearing,[[-119,36],[-113,38],[-92,38],[-79,36],[-9,35],[-2,32],
    [0,28],[0,18],[-4,16],[-38,15]],42,null,false);
  cylinder(aft,m.black,[0,0,-38],21,4,'z');
  for(const [z,r] of [[-115,36],[-96,38],[-76,37],[-14,35],[-2,31],[0,18]])ring(aft,m.under,[0,0,z],r,1.43,'z',36);
  const glow=c.drive==='active'?m.jet:m.under;
  ring(aft,glow,[0,0,-12],13,1.18,'z',28);
  for(let k=0;k<16;k++){
    const petal=group(aft,'Keel vane',[0,0,0],[0,0,k*tau/16]);
    box(petal,m.bearing,[0,35,-45],[8,3.41,62],1.42);
    if(k%4===0)rivet(petal,m,[0,26,-.21],2,'z',m.cyan);
  }
}
export function torrentEngine(parent,m,c,small=false) {
  const g=group(parent,small?'Ventral drive':'Main drive',small?[0,-344,-69]:[0,0,0]);
  if(small)g.scale.setScalar(.809);
  inlet(g,m);
  if(small)central(g,m,c);
  else outer(g,m,c);
  return g;
}
