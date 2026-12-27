import {group,box,panel,cylinder,ring,tube,ellipsoid,surface,sides,tau,mix} from '../model/geometry.js';
import {axial,bar,vent} from '../machines/hardware.js';
import {rivet,fasteners,flange} from './chassis.js';

// Launcher drums, exposed heat exchanger and tapered forward tube.
// Longitudinal profiles use a common axis to keep the bore concentric.
export function launcher(g,m) {
  const fair=group(g,'Launch pod',[138,546,-217]);
  fair.scale.set(.755,.755,1.02);
  const body=[[-342,58],[-328,62],[-101,61],[-72,65],[124,65],[147,62],[165,61]];
  axial(fair,m.skin,body,56);
  const shroud=(mat,a,b,r,s=r)=>axial(fair,mat,[[a,r],[b,s]],56,null,false);
  const collar=(mat,z,r,w=2)=>ring(fair,mat,[0,0,z],r,w,'z',48);
  // Five broad cooling drums with deep gaps. Each has a rolled lip. The
  // return pipes stay low on the case so the top remains open.
  shroud(m.black,-333,-140,61.2,61.2);
  for(let j=0;j<5;j++) {
    const z=-329+j*38,mat=j===2?m.panel:j%2?m.exchanger:m.edge;
    axial(fair,mat,[[z,61],[z+2,66.4],[z+5,67.8],[z+25,67.8],[z+28,66.4],[z+30,61]],56,null,false);
    shroud(m.bearing,z+31,z+36,62.8,62.8);
  }
  surface(fair,m.skin,16,5,(u,v)=>{
    const a=(u-.5)*(1.54+.2*v);
    return [Math.sin(a)*68.4,-Math.cos(a)*68.4,-338+207*v];
  });
  for(const s of sides) {
    bar(fair,m.edge,[s*47,-48,-333],[s*53,-45,-134],7.34,7.34,1.05);
    bar(fair,m.bearing,[s*42,-54,-331],[s*48,-50,-131],3,3,.68);
    box(fair,m.bearing,[s*67,0,-87],[4,17,63],1.8);
    box(fair,m.trim,[s*69,0,-87],[3,10,54],1.27);
  }
  axial(fair,m.edge,[[-392,52],[-377,61],[-366,64],[-352,65],[-335,65],[-330,62]],56);
  shroud(m.panel,-379,-343,63,66.7);
  shroud(m.panel,-138,-70,66.4,67);
  shroud(m.skin,-68,-33,67,67);
  shroud(m.skin,-31,58,66.9,67);
  shroud(m.panel,64,149,66.5,64.5);
  shroud(m.trim,150,158,64.3,64.1);
  for(const z of [-332,-141,-72,-34,61,145])collar(m.bearing,z,65);
  for(const z of [-348,-122,-78,-52,69,130])collar(m.trim,z,66.6,1.14);
  const taper=[[147,63],[161,62],[197,57],[265,47],[337,38],[394,30],[410,28]];
  axial(fair,m.trim,taper,56,null,false);
  // Separate red crown. Its lower edge tracks the axis along the taper.
  for(let i=1;i<taper.length;i++) {
    const [a,r]=taper[i-1],[b,s]=taper[i];
    surface(fair,m.panel,30,2,(u,v)=>{
      const t=(u-.5)*Math.PI*.994;
      return [Math.sin(t)*(mix(r,s,v)+.9),Math.cos(t)*(mix(r,s,v)+.9),mix(a,b,v)];
    },{reverse:true});
  }
  // One lapped joint halfway along the cone and one behind the muzzle.
  for(const [z,r] of [[265,47.6],[394,30.4]])axial(fair,m.edge,[[z-5,r+1],[z-3,r+2.4],[z+3,r+1.7],[z+5,r]],48,null,false);
  for(const [z,r] of [[172,61]]) {
    for(let j=0;j<14;j++) {
      const a=tau*j/14;
      rivet(fair,m,[(r+.46)*Math.sin(a),(r+.46)*Math.cos(a),z],1.6,'z');
    }
  }
  const muzzle=group(fair,'Launcher muzzle',[0,0,507]);
  muzzle.scale.set(1.235,1.235,1.04);
  axial(muzzle,m.bearing,[[-101,23],[-94,24],[-83,20],[-31,16],[-9,15],[0,14],[1,10],[-8,10],[-39,11]],36,null,false);
  cylinder(muzzle,m.black,[0,0,-37],13,5,'z',13,20);
  for(const z of [-91,-85,-21,-16,-11])ring(muzzle,m.pin,[0,0,z],z<-28?21:15,1.34,'z',32);
  ring(muzzle,m.black,[0,0,0],12,1.77,'z',36);

  const rear=group(fair,'Back cap',[0,0,-389],[0,Math.PI,0]);
  axial(rear,m.under,[[-12,56],[1,58],[10,55],[17,49],[20,40]],44);
  ring(rear,m.trim,[0,0,11],52,3,'z',42);
  cylinder(rear,m.black,[0,0,19],43,10,'z',43,36);
  axial(rear,m.edge,[[21,44],[27,41],[30,35],[33,31],[31,27]],36);
  ellipsoid(rear,m.exchanger,[0,0,25],[32,32,20],null,32);
  ring(rear,m.bearing,[0,0,32],30,2.34,'z',32);
  // One slotted collar at the outlet, six radial clamps over the cap.
  for(let j=0;j<6;j++) {
    const strake=group(muzzle,'Bore guide',[0,0,0],[0,0,tau*j/6]);
    bar(strake,m.black,[0,20,-82],[0,15,-10],5.5,3.5,.74);
    bar(strake,m.gun,[0,22,-82],[0,17,-69],5.8,4.4,.65);
    const clamp=group(rear,'Drum latch',[0,0,0],[0,0,tau*j/6]);
    bar(clamp,m.trim,[0,54,11],[0,30,32],5,5,.95);
    bar(clamp,m.bearing,[0,56,-19],[0,55,10],7,5,1.08);
    for(const x of [-7,7])rivet(clamp,m,[x,46,17],2.2);
  }
  // Bracket and fairing at the wing root carry the launcher. The six
  // lugs through the outer plate are also visible from above.
  const rack=group(g,'Drum shoe',[134,477,-283]);
  rack.scale.set(.94,1.39,.88);
  const shoe=[[-44,-25],[-53,-16],[-53,16],[-36,30],[32,30],[49,15],[49,-24]];
  panel(rack,m.panel,shoe,411,2.29);
  for(const s of sides) {
    panel(rack,m.oxide,shoe,5,1.91,[0,0,s*209]);
    panel(rack,m.skin,shoe.map(([x,y])=>[x*.934,y*.867]),4,1.47,[0,0,s*215]);
    box(rack,m.under,[8,-3,s*218],[57,23,5],1.45);
    for(const y of [-10,-3,4])box(rack,m.edge,[9,y,s*221],[52,4,4],1.02);
  }
  box(rack,m.edge,[18,5,12],[92,33,413],2.34);
  for(let j=0;j<6;j++)box(rack,m.trim,[54,5,-163+j*69],[23,34,38],1.66);
}

export function tail(parent,m) {
  const spine=group(parent,'Aft heat exchanger');
  // Sloping stern with the gun socket below two banks of cooling vanes.
  // Stop the cowl short of the feed rollers between the launch tubes.
  axial(spine,m.skin,[[-628,87,13,0,385,.37],[-607,97,52,0,372,.33],
    [-565,98,86,0,390,.36],[-489,98,105,0,433,.39],[-394,98,104,0,439,.47],
    [-343,97,76,0,436,.38],[-208,93,77,0,426,.36],[-123,88,81,0,437,.39]],48);
  const ventBank=group(spine,'Radiator bank',[0,452,-566],[.724,0,0]);
  ventBank.scale.set(.745,.728,.727);
  for(const s of sides) {
    const bank=group(ventBank,'Heat sink',[52*s,0,0],[0,Math.PI,0]);
    box(bank,m.edge,[0,0,0],[100,237,27],2.47);
    box(bank,m.bearing,[0,21,13],[90,181,16],2.34);
    box(bank,m.black,[0,21,21],[78,167,3],1.32);
    for(let j=-4;j<=4;j++) {
      box(bank,m.gun,[0,21+18*j,27],[72,13,16],1.57,[-.287,0,0]);
      box(bank,m.trim,[0,17+18*j,34],[71,3,5],.99);
    }
    for(const k of sides) {
      box(bank,m.skin,[k*44,22,23],[7,178,16],1.25);
      box(bank,m.trim,[0,21+k*89,23],[87,7,16],1.25);
      fasteners(bank,m,[44*k,-55,26],[44*k,98,26],7,1.83,'z');
    }
    cylinder(bank,m.under,[s*47,0,19],6,212,'y',6,16);
    for(const y of [-82,-42,23,92])cylinder(bank,m.edge,[s*47,y,19],7,9,'y',7,14);
    for(const k of sides)flange(bank,m,[k*19,-91,14],15,8,'z',m.gun,6);
    for(const k of sides)bar(bank,m.pin,[k*19,-107,19],[k*19,-77,19],3.7,4,.5);
  }
  const jamb=group(spine,'Tail socket',[0,330,-605],[0,Math.PI,0]);
  panel(jamb,m.edge,[[-77,-25],[-81,32],[-67,47],[67,47],[81,32],[77,-25]],16,2.45);
  box(jamb,m.bearing,[0,7,12],[119,62,11],2.46);
  box(jamb,m.skin,[0,7,19],[110,57,7],2.29);
  cylinder(jamb,m.under,[0,8,23],26,11,'z',23,30);
  ring(jamb,m.gun,[0,8,27],22,3.42,'z',32);
  for(const s of sides) {
    for(const y of [-12,25])rivet(jamb,m,[49*s,y,24],2.66);
    box(jamb,m.under,[67*s,8,11],[14,56,7],1.3);
    for(const y of [-8,9,26])cylinder(jamb,m.pin,[s*67,y,15],5,5,'z',5,12);
    for(const k of [-1,0,1]) {
      const x=s*(53+11*k);
      bar(jamb,m.edge,[x,37,20],[x,74,8],6,5,1);
    }
  }
  box(jamb,m.bearing,[0,45,10],[42,16,24],1.29);
  vent(jamb,m,[0,45,22],37,12,4,undefined,m.gun);
  const pivot=group(jamb,'Tail traverse',[0,8,26]);
  const gun=group(pivot,'Tail cannon',[0,0,0],[.514,0,0]);
  ellipsoid(gun,m.bearing,[0,0,0],[20,20,20],null,26);
  axial(gun,m.edge,[[15,12],[19,10],[30,8],[39,7],[46,5]],24);
  cylinder(gun,m.under,[0,0,109],2.62,132,'z',3.15,16);
  for(const z of [49,63,69,127,170])cylinder(gun,m.pin,[0,0,z],4.15,3,'z',4.15,14);
  axial(gun,m.black,[[172,3.4],[184,4.2],[184,3],[180,3]],14,null,false);

  feed(spine,m);
}

function feed(spine,m) {
  const deck=group(spine,'Dorsal cowling',[0,526,-314]);
  // Two rolled hoods expose the guide rings and the tips of the
  // centerline magazine between the launchers.
  box(deck,m.under,[0,5,0],[185,16,157],2.2);
  for(const s of sides) {
    const hood=group(deck,'Feed hood',[0,0,s*145],[0,s<0?Math.PI:0,0]);
    axial(hood,m.skin,[[-77,81,19,0,3,.66],[-66,89,24,0,2,.56],
      [-23,95,27,0,1,.49],[43,94,21,0,0,.47],[70,89,14,0,-4,.61]],42);
    box(hood,m.under,[0,25,-19],[102,5,53],2.22);
    box(hood,m.edge,[0,28,-18],[96,4,47],1.86);
    for(const x of [-41,41])for(const z of [-32,-3])rivet(hood,m,[x,30,z],1.84,'y');
    for(let j=-2;j<=2;j++)box(hood,m.bearing,[0,30,-18+j*8],[65,2.6,4],1);
    for(const k of sides) {
      const x=58*k;
      box(hood,m.bearing,[x,23,-12],[7,6,35],1.5);
      box(hood,m.trim,[x,25,-11],[5,5,15],1.42);
      bar(hood,m.edge,[x,21,2],[x,13,61],6,8,.9);
    }
    const rail=group(deck,'Feed roller',[s*79,14,0]);
    cylinder(rail,m.gun,[0,0,0],18,150,'z',18,22);
    for(const z of [-53,-40,38,51])ring(rail,m.pin,[0,0,z],19,3.3,'z',24);
    for(const y of [-5,5])bar(rail,m.exchanger,[s*9,18,y-53],[s*9,18,y+50],9,6,.8);
  }
  for(const s of sides) {
    const spindle=group(deck,'Cartridge guide',[31*s,15,0]);
    cylinder(spindle,m.bearing,[0,0,0],22,145,'z',22,24);
    for(const z of [-47,34])ring(spindle,m.gun,[0,0,z],22,4.4,'z',24);
    box(spindle,m.under,[0,19,-9],[19,12,67],2.24);
    box(spindle,m.exchanger,[0,24,-8],[11,6,59],1.96);
    ellipsoid(spindle,m.pin,[0,20,27],[10,11,14],null,18);
    for(const q of sides)bar(spindle,m.edge,[17*q,8,-56],[17*q,17,22],6,7,1.24);
  }
}

export function keel(parent,m) {
  // Recessed underside service panels between the two landing skids.
  const bottom=group(parent,'Keel lining',[0,28.5,-176],[Math.PI/2,0,0]);
  const underside=[[-110,0],[-140,52],[-139,264],[-132,375],[-115,439],
    [115,439],[132,375],[139,264],[140,52],[110,0]];
  panel(bottom,m.under,underside,13,2.5);
  panel(bottom,m.edge,underside.map(([x,y])=>[x*.968,y*.993+5]),14,1.93,[0,0,3.2]);
  for(let j=0;j<5;j++) {
    const x=45*(j-2);
    box(bottom,m.under,[x,222,12],[44,268,7],1.44);
    box(bottom,m.skin,[x,222,16],[37,263,7],1.67);
    for(const y of [130,210,282,347])box(bottom,m.under,[x,y,19],[36,4,3],1.12);
    for(const y of [99,196,259,320])rivet(bottom,m,[x-9,y,21],2.27);
  }
  for(const s of sides) {
    const side=group(bottom,'Skid');side.scale.x=s;
    bar(side,m.bearing,[122,44,11],[122,361,14],14,16,2.22);
    bar(side,m.pin,[122,66,20],[122,346,23],3.8,4,.8);
    box(side,m.gun,[76,56,12],[77,55,10],2.16);
    box(side,m.edge,[76,56,16],[70,47,9],2.08);
    for(let j=0;j<5;j++)box(side,m.under,[52+12*j,56,21],[6,31,4],1);
    flange(side,m,[62,389,11],48,12,'z',m.under);
    cylinder(side,m.skin,[62,389,22],30,9,'z',30,24);
  }
  for(const y of [58,394])vent(bottom,m,[0,y,19],43,88,7,undefined,m.bearing);
}
