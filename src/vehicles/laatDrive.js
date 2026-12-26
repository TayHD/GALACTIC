import {group,box,panel,cylinder,ring,tube,ellipsoid,surface,sides,tau,mix} from '../model/geometry.js';
import {axial,bar,vent} from '../machines/hardware.js';
import {rampStation} from './laatBay.js';
import {rivet,fasteners,flange} from './chassis.js';

// Launcher drums, exposed heat exchanger and tapered forward tube.
// Longitudinal profiles use a common axis to keep the bore concentric.
export function launcher(g,m) {
  const fair=group(g,'Launch pod',[157,622,-257]);
  const body=[[-342,58],[-328,62],[-101,61],[-72,65],[124,65],[147,62],[165,61]];
  axial(fair,m.skin,body,56);
  const shroud=(mat,a,b,r,s=r)=>axial(fair,mat,[[a,r],[b,s]],56,null,false);
  const collar=(mat,z,r,w=2)=>ring(fair,mat,[0,0,z],r,w,'z',48);
  // Expose the ribbed cylinder through the outer housing on the inboard
  // and outboard sides. Insulation enters the upper cowl between them.
  shroud(m.bearing,-333,-140,62,61.5);
  for(let j=0;j<14;j++) {
    const z=-324+j*13;
    shroud(m.edge,z,z+5,65.6,66.2);
    shroud(m.under,z-2,z,62,65.6);
    shroud(m.under,z+5,z+7,66.2,62);
  }
  for(const s of sides) {
    surface(fair,m.skin,16,5,(u,v)=>{
      const a=(u-.5)*(1.54+.2*v);
      return [Math.sin(a)*68.4,s*Math.cos(a)*68.4,-338+207*v];
    });
    for(const k of sides) {
      bar(fair,m.edge,[k*47,s*48,-333],[k*53,s*45,-134],7.34,7.34,1.05);
      bar(fair,m.bearing,[k*42,s*54,-331],[k*48,s*50,-131],3,3,.68);
    }
    box(fair,m.bearing,[s*67,0,-87],[4,17,63],1.8);
    box(fair,m.trim,[s*69,0,-87],[3,10,54],1.27);
  }
  axial(fair,m.edge,[[-392,52],[-377,61],[-366,64],[-352,65],[-335,65],[-330,62]],56);
  shroud(m.panel,-379,-343,63,66.7);
  shroud(m.panel,-138,-70,66.4,67);
  shroud(m.trim,-57,-33,67,67);
  shroud(m.edge,-31,58,66.9,67);
  shroud(m.panel,64,149,66.5,64.5);
  for(const z of [-332,-141,-72,-34,61,145])collar(m.bearing,z,65);
  for(const z of [-348,-122,-78,-52,69,130])collar(m.trim,z,66.6,1.14);
  const taper=[[147,63],[161,62],[208,53],[291,42],[373,33],[457,24],[477,22]];
  axial(fair,m.trim,taper,56,null,false);
  // Separate red crown. Its lower edge tracks the axis along the taper.
  for(let i=1;i<taper.length;i++) {
    const [a,r]=taper[i-1],[b,s]=taper[i];
    surface(fair,m.panel,30,2,(u,v)=>{
      const t=(u-.5)*Math.PI*.994;
      return [Math.sin(t)*(mix(r,s,v)+.9),Math.cos(t)*(mix(r,s,v)+.9),mix(a,b,v)];
    });
  }
  for(const [z,r] of taper.slice(1))collar(m.under,z,r+.55,1.06);
  for(const [z,r] of [[170,61],[211,54],[291,42],[451,25]]) {
    for(let j=0;j<14;j++) {
      const a=tau*j/14;
      rivet(fair,m,[(r+.46)*Math.sin(a),(r+.46)*Math.cos(a),z],1.6,'z');
    }
  }
  const muzzle=group(fair,'Launcher muzzle',[0,0,571]);
  axial(muzzle,m.bearing,[[-101,23],[-94,24],[-83,20],[-31,16],[-9,15],[0,14],[1,10],[-8,10],[-39,11]],36,null,false);
  cylinder(muzzle,m.black,[0,0,-37],13,5,'z',13,20);
  for(const z of [-91,-85,-21,-16,-11])ring(muzzle,m.pin,[0,0,z],z<-28?21:15,1.34,'z',32);
  ring(muzzle,m.black,[0,0,0],12,1.77,'z',36);

  const rear=group(fair,'Back cap',[0,0,-389],[0,Math.PI,0]);
  axial(rear,m.under,[[-12,56],[1,58],[10,55],[17,49],[20,40]],44);
  ring(rear,m.trim,[0,0,11],52,3,'z',42);
  cylinder(rear,m.black,[0,0,19],43,10,'z',43,36);
  axial(rear,m.edge,[[21,41],[29,37],[41,30],[41,26],[32,25],[28,19]],36);
  cylinder(rear,m.gun,[0,0,38],26,6,'z',25,32);
  ring(rear,m.bearing,[0,0,41],24,2.34,'z',32);
  for(let j=-2;j<=2;j++)box(rear,m.edge,[0,j*7,43],[40-3*j*j,3,5],.84);
  for(let j=0;j<16;j++)rivet(rear,m,[Math.sin(tau*j/16)*46,Math.cos(tau*j/16)*46,16],2.5);
  // Bracket and fairing at the wing root carry the launcher. The six
  // lugs through the outer plate are also visible from above.
  const rack=group(g,'Drum shoe',[140,556,-294]);
  box(rack,m.oxide,[0,0,0],[99,58,455],2.44);
  box(rack,m.edge,[18,5,12],[92,33,413],2.34);
  for(let j=0;j<6;j++)box(rack,m.trim,[54,5,-163+j*69],[23,34,38],1.66);
}

export function tail(parent,m) {
  const spine=group(parent,'Aft heat exchanger');
  // Two large recessed grilles, clear of the hinges at the top of the ramp.
  axial(spine,m.edge,[[-700,105,30,0,356,.41],[-685,112,76,0,409,.51],
    [-638,116,112,0,446,.47],[-549,121,134,0,467,.517],[-389,114,137,0,472,.53],
    [-123,113,117,0,481,.48],[30,97,69,0,484,.61],[189,74,37,0,452,.64]],48);
  const ventBank=group(spine,'Radiator bank',[0,499,-657],[.527,0,0]);
  for(const s of sides) {
    const bank=group(ventBank,'Heat sink',[53*s,0,0],[0,Math.PI,0]);
    box(bank,m.edge,[0,0,0],[100,237,27],2.47);
    box(bank,m.bearing,[0,21,13],[90,181,16],2.34);
    box(bank,m.black,[0,21,21],[78,167,3],1.32);
    for(let j=-4;j<=4;j++) {
      box(bank,m.gun,[0,21+18*j,27],[72,13,16],1.57,[-.287,0,0]);
      box(bank,m.edge,[0,17+18*j,34],[71,3,5],.99);
    }
    for(const k of sides) {
      box(bank,m.skin,[k*44,22,21],[5,177,10],1.25);
      fasteners(bank,m,[44*k,-55,26],[44*k,98,26],7,1.83,'z');
    }
    for(const k of sides)flange(bank,m,[k*19,-91,14],15,8,'z',m.gun,6);
    for(const k of sides)bar(bank,m.pin,[k*19,-107,19],[k*19,-77,19],3.7,4,.5);
  }
  const jamb=group(spine,'Tail socket',[0,351,-698],[0,Math.PI,0]);
  panel(jamb,m.edge,[[-99,-21],[-103,34],[-82,51],[82,51],[103,34],[99,-21]],16,2.45);
  box(jamb,m.bearing,[0,7,12],[119,62,11],2.46);
  box(jamb,m.skin,[0,7,19],[110,57,7],2.29);
  cylinder(jamb,m.under,[0,8,23],26,11,'z',23,30);
  ring(jamb,m.gun,[0,8,27],22,3.42,'z',32);
  for(const s of sides)for(const y of [-12,25])rivet(jamb,m,[49*s,y,24],2.66);
  const pivot=group(jamb,'Tail traverse',[0,8,26]);
  const gun=group(pivot,'Tail cannon');
  ellipsoid(gun,m.bearing,[0,0,0],[20,20,20],null,26);
  axial(gun,m.edge,[[15,12],[19,10],[30,8],[39,7],[46,5]],24);
  cylinder(gun,m.under,[0,0,78],3.15,73,'z',3.15,16);
  for(const z of [49,63,69,91,109])cylinder(gun,m.pin,[0,0,z],4.15,3,'z',4.15,14);
  axial(gun,m.black,[[112,3.6],[123,4.6],[123,3],[119,3]],14,null,false);

  const deck=group(spine,'Dorsal cowling',[0,601,-367],[.043,0,0]);
  box(deck,m.skin,[0,0,0],[181,20,403],2.5);
  box(deck,m.bearing,[0,12,0],[127,7,302],1.44);
  box(deck,m.panel,[0,16,0],[113,5,287],1.28);
  for(const s of sides) {
    box(deck,m.oxide,[s*76,9,21],[8,6,304],1.3);
    for(const z of [-118,-49,40,108])rivet(deck,m,[s*76,13,z],2.56,'y');
  }
  for(const z of [93,-95]) {
    box(deck,m.oxide,[0,19,z],[88,4,62],1.26);
    for(let j=-2;j<=2;j++)box(deck,m.bearing,[0,22,z+j*10],[78,4,5],1.16);
  }
}

export function keel(parent,m) {
  // Recessed underside service panels between the two landing skids.
  const bottom=group(parent,'Keel lining',[0,28.5,rampStation],[Math.PI/2,0,0]);
  const underside=[[-110,0],[-140,52],[-143,453],[-134,730],[-116,842],
    [116,842],[134,730],[143,453],[140,52],[110,0]];
  panel(bottom,m.under,underside,13,2.5);
  panel(bottom,m.edge,underside.map(([x,y])=>[x*.968,y*.993+5]),14,1.93,[0,0,3.2]);
  for(let j=0;j<5;j++) {
    const x=45*(j-2);
    box(bottom,m.under,[x,413,12],[44,548,7],1.44);
    box(bottom,m.skin,[x,413,16],[37,543,7],1.67);
    for(const y of [217,369,485,638])box(bottom,m.under,[x,y,19],[36,4,3],1.12);
    for(const y of [153,311,460,669])rivet(bottom,m,[x-9,y,21],2.27);
  }
  for(const s of sides) {
    const side=group(bottom,'Skid');side.scale.x=s;
    bar(side,m.bearing,[122,64,11],[122,699,14],14,16,2.22);
    bar(side,m.pin,[122,83,20],[122,676,23],3.8,4,.8);
    for(const y of [93,707]) {
      box(side,m.gun,[76,y,12],[77,55,10],2.16);
      box(side,m.edge,[76,y,16],[70,47,9],2.08);
      for(let j=0;j<5;j++)box(side,m.under,[52+12*j,y,21],[6,31,4],1);
    }
    flange(side,m,[62,768,11],48,12,'z',m.under);
    cylinder(side,m.skin,[62,768,22],30,9,'z',30,24);
  }
  for(const y of [95,758])vent(bottom,m,[0,y,19],43,88,7,undefined,m.bearing);
}
