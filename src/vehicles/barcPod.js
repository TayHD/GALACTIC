import {axial,bar,barrel,port,pivot,vent} from '../machines/hardware.js';
import {box,cylinder,group,panel,ring,sides,surface,tube} from '../model/geometry.js';
import {facing,formed} from '../machines/sheet.js';
import {chine,fasteners,rivet} from './chassis.js';
import {cloneCrew} from './cloneCrew.js';
import {riderScale} from './barcFrame.js';
import {platedShell,wornBand} from './barcPanels.js';

// The bike and the right-hand pod meet on a single longitudinal pin.
// The rear crossbar runs underneath the pilot's folding foot support.
function mounting(frame,m,closed) {
  const shaft=group(frame,'Sidecar coupling',[-184,closed?254:179,-87]);
  cylinder(shaft,m.pin,[0,0,0],13,327,'z');
  for(const [z,y] of [[-220,212],[46,233]]) {
    const offset=z+87;
    const level=shaft.position.y;
    bar(frame,m.bearing,[-34,closed?243:y,z],[-94,level-5,z],21,26,3.3);
    bar(frame,m.edge,[-79,level-2,z],[-178,level,z],18,27,3.7);
    bar(frame,m.under,[-61,level-12,z],[-178,level-10,z],16,25,2.26);
    for(const d of sides){
      cylinder(shaft,m.under,[0,0,offset+d*18],23,14,'z');
      ring(shaft,m.bearing,[0,0,offset+d*24],19,2.63,'z');
    }
  }
  bar(shaft,m.under,[20,-8,133],[20,-12,-133],13,14,1.5,[0,1,0]);
  for(const z of [-131,130])bar(shaft,m.bearing,[20,-10,z],[63,-9,z],10,17,1.26);
  const swing=group(shaft,'Sidecar hinge');
  for(const z of [-133,133]){
    cylinder(swing,m.under,[0,0,z],22,21,'z');
    const w=closed?-71:-48;
    bar(swing,m.skin,[0,0,z],[w,6,z],18,20,2.35);
    bar(swing,m.bearing,[1,1,z],[w+1,-5,z],14,13,1.18);
  }
  const pod=group(swing,'Sidecar',closed?[-140,-162,76]:[-136,-179,87]);
  if(closed)pod.scale.setScalar(.885);
  return pod;
}

// A closed U section around the seat. The inner walls turn back down to
// the footwell. Keep a full-thickness floor under the narrow lower chine.
function tub(g,m,closed) {
  const rows=[[-322,51,163,275],[-290,76,136,313],[-245,89,110,334],
    [-228,95,105,317],[-206,96,103,271],[-180,96,102,242],[-147,96,102,233],
    [-76,96,102,231],[1,96,103,236],[47,96,105,248],[72,93,109,259],
    [110,86,113,257],[133,77,125,241],[151,54,141,224]];
  const stations=rows.map(([z,w,b,top])=>{
    const t=closed?257:top;
    const h=(t-b)*.46;
    const wall=[[w*.55,b],[w*.73,b+3],[w*.87,b+12],[w*.956,b+28],[w-1,b+h],
      [w,t-31],[w-1,t-13],[w-3,t-5],[w-6,t-1],[w-10,t],[w-13,t-2],[w-15,t-6],
      [w-16,t-14],[w-17,b+41],[w-20,b+32],[w-25,b+26],[w*.584,b+23]];
    return [[0,b],...wall,[0,b+23],...wall.slice().reverse().map(([x,y])=>[-x,y])]
      .map(([x,y])=>[x,y,z]);
  });
  const hull=surface(g,m.skin,36,rows.length-1,(u,v,i,j)=>stations[j][i],{wrap:true});
  hull.name='Sidecar sill';
  // Its corners are measured by number, so no pass may divide it.
  hull.userData.whole=true;
  const over=m.plain?0:1.5;
  platedShell(group(g,'Tub plates'),m,hull,36,[-8,-5,-3,3,5,8],[0,2,6,9,13],{dense:6});
  for(const d of sides) {
    facing(g,m.bearing,hull,36,0,13,u=>d*u*3.5,1+over,6);
    facing(g,m.panel,hull,36,2,12,(u,v)=>d*(5.2+.42*u-.67*v),1+over,4);
    facing(g,m.trim,hull,36,1,12,u=>d*(8+u*3),.88,6);
    facing(g,m.under,hull,36,1,12,u=>d*(12+u*5),.72,10);
    for(const z of [-171,-88,-21,103]){
      const w=z===103?86:96;
      rivet(g,m,[w*d,219,z],2.18,'x');
    }
    port(g,m,[94*d,153,22],14,m.under,d===1?'x':'-x');
  }
  const deck=group(g,'Sidecar floor');
  box(deck,m.under,[0,119,-34],[119,15,317],5.2);
  for(const d of sides){
    box(deck,m.bearing,[d*47,125,45],[56,9,129],2.31);
    for(let i=0;i<7;i++)box(deck,m.black,[d*47,130,i*15+6],[51,4,8],1);
  }
  const rear=group(g,'Stern shell');
  const shroud=axial(rear,m.skin,[[-424,6,10,0,307],[-404,30,53,0,305,.91],
    [-352,54,95,0,297,.842],[-315,69,122,0,286,.81],[-273,83,139,0,274,.71],
    [-247,89,146,0,264,.726],[-225,84,135,0,257,.684]],64,
    ([x,z,y],{j,c})=>[x,z-(j>3?Math.max(-c,0)*41:0),y]);
  const lines=[2,14,26,38,50,62],at=platedShell(group(rear,'Shroud plates'),m,shroud,64,lines,[2,3.9,5.98],{hatches:closed?[]:[[1,0],[3,0]]});
  if(m.plain)facing(rear,m.panel,shroud,64,4,5,u=>14+u*36,1.03,36).rotateX(Math.PI/2);
  else for(let i=1;i<4;i++)wornBand(rear,m.panel,at,[lines[i],lines[i+1],4.05,4.95],{seed:i+21});
  facing(rear,m.under,shroud,64,0,2,u=>u*64,1.16,64).rotateX(Math.PI/2);
  vent(rear,m,[0,294,-412],48,56,8,[0,Math.PI,0]);
  for(const d of sides) {
    tube(rear,m.bearing,[[d*44,203,-363],[d*62,199,-331],[d*82,185,-271],[d*93,172,-223]],5);
    box(rear,m.under,[d*52,207,-333],[26,32,21],4.33);
    port(rear,m,[d*52,209,-345],9.9,m.hot,'-z');
  }
}

function vane(g,m,closed) {
  const out=group(g,'Outrigger',[-85,closed?274:232,closed?-243:-271]);
  bar(out,m.bearing,[32,0,0],[-46,0,0],24,36,2.1);
  pivot(out,m,[-39,0,0],17,39,m.edge,2);
  const h=group(out,'Outboard vane',[-66,0,0],[closed?.295:.14,0,0]);
  const profile=closed?[[-108,-23],[-94,22],[-55,37],[9,41],[74,28],[95,18],[96,-28],[28,-35],[-79,-33]]:
    [[-128,-33],[-108,15],[-82,29],[-35,39],
    [11,43],[94,36],[132,25],[141,13],[124,9],[-62,-16]];
  const plate=(mat,outline,offset,w)=>formed(h,mat,outline,w,
    (x,y,z)=>[x,y,z+offset+.00141*x*x+.0033*y*y],undefined,[0,-Math.PI/2,0],8);
  plate(m.under,profile,-3,11);
  plate(m.skin,profile,3,9);
  plate(m.panel,profile.map(([x,y])=>[x*.955,9+(y-9)*.78]),8,2);
  plate(m.trim,profile.map(([x,y])=>[x*.924,12+(y-9)*.65]),9.19,1.68);
  for(const z of [-23,4,29])rivet(h,m,[-11,0,z],2.47,'x');
}

function nose(g,m) {
  // The rear section is hollow. It straddles both knees, with a solid
  // front plate ahead of the toes and a domed deck for the swivel.
  const cab=group(g,'Armored footwell');
  axial(cab,m.under,[[111,73,6,0,129,.65],[127,76,32,0,151,.673],
    [147,61,47,0,177,.88],[165,49,26,0,178,.76]],44);
  const shell=axial(cab,m.skin,[[24,63,13,0,252,.832],[41,81,19,0,251,.748],
    [87,89,34,0,237,.658],[126,82,55,0,207,.679],[144,72,58,0,190,.76],
    [162,57,47,0,185,.821],[178,32,31,0,180,.863],[187,6,11,0,178]],64);
  const over=m.plain?0:1.3;
  platedShell(group(cab,'Footwell plates'),m,shell,64,[2,16,32,48,62],[0,1.6,4,6.9]);
  facing(cab,m.trim,shell,64,3,4,u=>16+32*u,1.33+over,32).rotateX(Math.PI/2);
  for(const d of sides){
    facing(cab,m.panel,shell,64,3,7,(u,v)=>d*(13+u*1.62+1.52*v),1.2+over,4).rotateX(Math.PI/2);
    bar(cab,m.under,[d*76,219,46],[d*71,201,129],10,22,3);
    box(cab,m.under,[d*66,249,73],[14,16,91],4.2);
    fasteners(cab,m,[d*66,257,39],[d*66,257,106],5,2,'y');
  }
  return cab;
}

function station(g,m,c) {
  const seat=group(g,'Gunner saddle',[0,240,-172]);
  box(seat,m.bearing,[0,-59,4],[119,117,128],17);
  box(seat,m.under,[0,-9,6],[141,33,138],13);
  chine(seat,m.black,[[-49,0,1,24,61,6,5],[-13,0,2,24,64,6,6],
    [16,0,2,24,54,5,4],[30,0,2,21,40,4,5],[53,0,1,13,35,5,4],[65,0,1,12,31,4,3]]);
  const rack=group(seat,'Gunner rest',[0,8,-52],[-.211,0,0]);
  box(rack,m.under,[0,74,0],[146,175,19],9);
  for(let j=0;j<4;j++)box(rack,m.black,[0,26+36*j,12],[125-6*j,36,16],7);
  for(const d of sides) {
    bar(rack,m.edge,[d*66,8,1],[d*57,148,0],7,27,2.18);
    box(seat,m.bearing,[d*68,-8,22],[10,26,83],4.8);
  }
  const profile={position:[0,295,-166],scale:riderScale,lean:.064,grip:[135,218,272],
    knee:[117,-26,235],foot:[91,-318,404],toe:.021,rake:-.11,seat:true,
    helmet:c.crew==='empty'?'p2':c.crew};
  if(c.car==='gunner')cloneCrew(g,c,profile);
  const [x,y,z]=profile.grip.map((v,i)=>v*riderScale+profile.position[i]);
  cylinder(g,m.under,[0,264,73],42,23);
  cylinder(g,m.edge,[0,274,73],35,13);
  ring(g,m.bearing,[0,281,73],28,3.1);
  const yaw=group(g,'Sidecar turret',[0,283,73]);
  cylinder(yaw,m.bearing,[0,4,0],25,26);
  bar(yaw,m.under,[0,6,0],[0,y-302,z-21],29,34,3);
  bar(yaw,m.edge,[0,8,14],[0,y-306,z-12],18,21,2.21);
  pivot(yaw,m,[0,y-305,z-20],17,75,m.edge,2);
  const gun=group(yaw,'Sidecar repeater',[0,y-305,z-20]);
  box(gun,m.under,[0,21,21],[60,51,129],5);
  box(gun,m.bearing,[0,27,41],[54,41,100],3.8);
  box(gun,m.gun,[0,49,31],[44,9,94],2.1);
  box(gun,m.window,[0,27,-43],[43,31,11],3.1);
  for(const s of sides) {
    box(gun,m.bearing,[s*31,26,52],[9,32,61],2.8);
    box(gun,m.panel,[s*35,34,50],[4,17,52],1.7);
    for(let j=0;j<4;j++)box(gun,m.under,[s*35,16,24+12*j],[4,9,5],1.3);
    const grip=group(gun,'Repeater grip',[s*x,22,-53]);grip.scale.x=s;
    bar(grip,m.bearing,[-43,-5,24],[-44,0,0],13,12,1.31);
    cylinder(grip,m.bearing,[-23,0,0],5.2,49,'x');
    cylinder(grip,m.black,[0,0,0],5.17,39,'x');
    cylinder(grip,m.edge,[21,0,0],6.47,6,'x');
    for(const step of [-15,-9,-3,3,9,15])ring(grip,m.under,[step,0,0],5.05,.96,'x',20);
  }
  cylinder(gun,m.bearing,[0,24,103],18,54,'z');
  for(const k of [85,97,109,121])ring(gun,m.under,[0,24,k],18,2.5,'z');
  const shot=group(gun,'Repeater barrel',[0,24,108]);
  barrel(shot,m,[0,0,0],171,9.33,m.bearing,1.28);
  return gun;
}

// The closed study only shows the outside. Model a removable load of
// three latched transit cases under a side-opening armored cover.
function cargo(h,m) {
  const hoodBack=group(h,'Rear cowl');
  const crown=axial(hoodBack,m.skin,[[-386,19,34,0,349],[-354,41,68,0,371,.839],
    [-323,53,79,0,384,.948],[-301,57,85,0,389,.978],[-284,63,89,0,388,.936],
    [-260,74,84,0,376,.735],[-243,81,76,0,356,.701],[-224,82,62,0,332,.623]],
    64,([x,z,y],{c,j})=>[x,z-(j>3?0:Math.max(0,-c)*19),y]);
  const over=m.plain?0:1.3;
  platedShell(group(hoodBack,'Cowl plates'),m,crown,64,[2,16,32,48,62],[0,2,4.5,7]);
  facing(hoodBack,m.under,crown,64,2,5,u=>28.8+6.4*u,1.24+over,10).rotateX(Math.PI/2);
  vent(hoodBack,m,[0,477,-296],24,28,5,[-1.412,0,0]);
  const bins=group(h,'Cargo rack');
  box(bins,m.under,[0,183,-48],[143,101,301],9.3);
  box(bins,m.bearing,[0,232,-48],[148,9,307],2.13);
  for(const z of [-146,-48,50]) {
    const item=group(bins,'Transit case',[0,238,z]);
    box(item,m.edge,[0,21,0],[138,44,92],5.42);
    box(item,m.under,[0,44,0],[136,11,92],3.3);
    box(item,m.skin,[0,54,0],[137,15,92],4.6);
    for(const d of sides){
      box(item,m.bearing,[d*48,35,0],[9,63,93],1.84);
      box(item,m.under,[d*48,62,1],[11,9,54],1.13);
      box(item,m.pin,[d*48,66,-4],[7,6,19],1.23);
      box(item,m.warning,[d*48,67,16],[7,4,6],1.1);
      for(const k of sides)rivet(item,m,[d*59,61,k*35],2.12,'y');
      for(let j=0;j<3;j++)box(item,m.trim,[d*28,63,-18+17*j],[8,4,9],1.36);
    }
    box(item,m.under,[0,62,0],[34,5,18],1.81);
    box(item,m.bearing,[0,65,0],[27,3,11],1.81);
  }
  axial(h,m.skin,[[73,83,71,0,185,.542],[119,84,74,0,185,.493],
    [143,75,70,0,188,.496],[155,46,64,0,193,.536],[157,35,54,0,195,.54]],48);
  bar(h,m.under,[0,153,-182],[0,146,97],141,47,11,[0,1,0]);
  const coupling=group(h,'Cover hinge',[-101,271,-38]);
  cylinder(coupling,m.pin,[0,0,0],6.7,271,'z');
  for(const z of [-117,-18,117]) {
    cylinder(coupling,m.bearing,[0,0,z],10.5,24,'z');
    box(coupling,m.bearing,[10,-15,z],[17,36,23],2.36);
    rivet(coupling,m,[2,-20,z],2.67,'x');
  }
  const lid=group(coupling,'Cargo hatch');
  for(const z of [-87,39]) {
    cylinder(lid,m.edge,[0,0,z],12,27,'z');
    box(lid,m.edge,[12,9,z],[24,25,26],2.32,[0,0,-.28]);
  }
  const hood=group(lid,'Pod cover',[101,-271,38]);
  const rows=[[-218,71,373],[-208,82,388],[-174,88,410],[-131,89,420],
    [-83,89,422],[-51,89,419],[6,89,407],[42,89,404],[71,88,387],
    [99,85,370],[118,83,344],[135,79,335],[147,71,308],[153,57,286],[155,41,267]];
  // Rounded shoulders over a flat sealing face. The return surface on
  // the inside follows the entire outer loft instead of a solid plug.
  const seal=group(h,'Hatch seal');
  for(const d of sides)bar(seal,m.black,[d*86,257,-202],[d*86,257,103],7,4,1,[0,1,0]);
  const rail=(i,j,n)=>{
    const [z,w,top]=rows[j];
    const a=i*Math.PI/32;
    const x=Math.cos(a),y=Math.sin(a);
    return [(w-n)*Math.sign(x)*Math.abs(x)**.547,258.5+(top-258.5-n)*y**.68,z];
  };
  const edge=surface(hood,m.skin,32,rows.length-1,(u,v,i,j)=>rail(i,j,0));
  surface(hood,m.under,32,rows.length-1,(u,v,i,j)=>rail(i,j,6),{reverse:true});
  for(const d of sides){
    surface(hood,m.bearing,1,rows.length-1,(u,v,i,j)=>rail(d===1?0:32,j,6*i),{reverse:d===1});
  }
  for(const j of [0,rows.length-1]){
    const shape=Array.from({length:33},(_,i)=>rail(i,j,0).slice(0,2));
    panel(hood,m.under,shape,3.8,.51,[0,0,rows[j][0]]);
  }
  // Surface has 33 samples per station, including both end points.
  platedShell(group(hood,'Cover plates'),m,edge,33,[0,10,22,32],[0,4,8,11,14],{hatches:[[0,1],[2,1]]});
  facing(hood,m.panel,edge,33,1,3,u=>u*32,1+over,32);
  for(const d of sides)facing(hood,m.panel,edge,33,3,12,
    (u,v)=>16+d*(1+u*(4.2-1.4*v)),1.18+over,10);
  port(hood,m,[0,421,-83],16,m.under,'y',m.edge);
  for(const z of [-156,21]) {
    box(hood,m.bearing,[90,270,z],[11,33,22],2.36);
    box(hood,m.edge,[96,266,z],[6,19,16],1.56);
    rivet(hood,m,[99,267,z],3.33,'x');
  }
  for(const d of sides) {
    const base=group(h,'Cargo mount',[d*117,141,-89]);base.scale.x=d;
    bar(base,m.bearing,[-44,53,61],[0,0,32],16,22,2.31);
    bar(base,m.skin,[-38,38,-27],[0,0,16],14,19,2.03);
    cylinder(base,m.under,[0,0,0],14,131,'z');
    axial(base,m.bearing,[[-103,3],[-77,9],[-38,15],[41,17],[63,14]],26);
    for(const z of [-19,1,39,56])ring(base,m.black,[0,0,z],15,2.5,'z');
    const gun=group(base,'Cargo barrel',[0,0,36]);
    barrel(gun,m,[0,0,0],179,8,m.gun,1.28);
    bar(base,m.bearing,[0,-19,18],[0,-19,118],13,16,1.66);
    cylinder(base,m.black,[0,-23,89],7.5,112,'z');
  }
  return hood;
}

export function sidecar(frame,m,c) {
  const closed=c.car==='closed';
  const h=mounting(frame,m,closed);
  tub(h,m,closed);
  vane(h,m,closed);
  if(closed)return cargo(h,m);
  nose(h,m);
  return station(h,m,c);
}
