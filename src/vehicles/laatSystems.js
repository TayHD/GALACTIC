import {group,box,panel,cylinder,ring,tube,ellipsoid,surface,sides,tau} from '../model/geometry.js';
import {axial,bar,shaft,metal} from '../machines/hardware.js';
import {rivet,flange} from './chassis.js';

// Use a separate film and lens for the canopies and beam stations. The
// open cage can be inspected through the glass from either side.
export function glazing(m) {
  for(const mat of [m.skin,m.edge,m.olive,m.panel,m.trim])mat.userData.enamel=true;
  for(const [key,name,shade,opacity] of [
    ['shield','Quartz glass',0x8294a3,.174],['hood','Smoke glass',0x375567,.518]
  ]) {
    const pane=m[key]=metal(name,shade,.135,.365,.013);
    pane.transparent=true;
    pane.depthWrite=false;
    pane.opacity=opacity;
  }
  m.coating=metal('Emitter lens',0x243939,.115,.426,.014,0x042114);
  m.cyan=metal('Flight instruments',0x2e818c,.243,.127,.054,0x4095af);
}

export function flightSeat(g,m) {
  const chair=group(g,'Bucket seat');
  box(chair,m.under,[0,-10,1],[53,11,50],2.26);
  box(chair,m.stock,[0,-6,3],[49,9,48],2.5);
  box(chair,m.under,[0,27,-20],[47,75,11],2.5,[-.098,0,0]);
  box(chair,m.stock,[0,26,-14],[43,66,9],2.5,[-.1,0,0]);
  box(chair,m.under,[0,71,-24],[29,24,11],2.37);
  box(chair,m.stock,[0,71,-20],[26,19,8],2.25);
  for(const s of sides) {
    bar(chair,m.bearing,[22*s,-9,0],[22*s,61,-26],3.6,4,.9);
    cylinder(chair,m.pin,[23*s,7,1],4,8,'x',4,12);
    shaft(chair,m.gasket,[s*16,49,-14],[s*16,59,-18],3);
    box(chair,m.deck,[s*16,-52,32],[13,3,20],1.23);
  }
}

function trackingUnit(carrier,m,wing) {
  const focus=group(carrier,'Focusing array',[0,0,0],[0,Math.PI/2,0]);
  axial(focus,m.bearing,[[-83,23],[-64,24],[-55,12],[-41,7],[-39,5]],24);
  cylinder(focus,m.under,[0,0,-72],26,6,'z',25,24);
  for(const a of [0,Math.PI*.5]) {
    const link=group(focus,'Fork',[0,0,0],[0,0,a]);
    for(const s of sides)bar(link,m.edge,[s*8,0,-71],[s*45,0,-58],4,5,1);
  }
  if(wing) {
    // Remotely controlled wing mount with an exposed coupling.
    cylinder(focus,m.bearing,[0,0,0],10,140,'z',10,20);
    axial(focus,m.bearing,[[-46,14],[-40,26],[-31,26],[-22,18],[18,18],[35,10]],24);
    for(const z of [-14,-9,-4,1,6,11])cylinder(focus,m.under,[0,0,z],21,2,'z',21,16);
    for(const s of sides) {
      bar(focus,m.black,[0,0,-46],[0,67*s,3],9,11,1);
      box(focus,m.gun,[0,s*66,5],[27,12,19],1.5);
    }
  } else {
    const seat=group(carrier,'Observer seat',[-16,-25,0],[0,Math.PI/2,0]);
    flightSeat(seat,m);
    for(const s of sides) {
      shaft(seat,m.under,[s*21,-15,0],[s*12,-42,-10],3);
      tube(seat,m.pin,[[s*22,0,13],[s*26,21,44],[s*22,28,52]],2,false,6);
      box(seat,m.bearing,[s*24,24,41],[8,17,12],1.18,[.3,0,0]);
      cylinder(seat,m.gasket,[s*17,28,39],2,12,'x',2,10);
    }
    box(seat,m.bearing,[0,18,60],[32,23,9],1.14);
    box(seat,m.cyan,[0,20,54],[20,12,3],.47);
  }
  axial(focus,m.under,[[52,10],[57,14],[73,21],[78,26],[82,28],[90,28],[92,24]],36);
  for(const [r,z,t,mat] of [[26,89,3,m.edge],[22,93,2,m.black],[19,96,1.6,m.pin]])ring(focus,mat,[0,0,z],r,t,'z',36);
  cylinder(focus,m.bearing,[0,0,93],21,6,'z',21,28);
  ellipsoid(focus,m.coating,[0,0,95],[17,17,5],null,24);
  for(let j=0;j<8;j++)rivet(focus,m,[Math.cos(j*tau/8)*23,Math.sin(j*tau/8)*23,92],1.68);
}

// A band follows the curvature of the glass and ends in metal lips.
// In particular the two straps around the sphere are broad, not rods.
function strap(h,m,r,width,arc=1,begin=0,mat=m.trim) {
  const pt=(t,d,raised=0)=>{
    const a=(begin+t*arc)*tau;
    const radius=Math.sqrt(r*r-d*d)+raised;
    return [Math.sin(a)*radius,d,Math.cos(a)*radius];
  };
  surface(h,mat,40,4,(u,v)=>pt(u,(v-.5)*width));
  for(const s of sides) {
    surface(h,m.bearing,40,2,(u,v)=>pt(u,s*.5*width,-2.8*v));
    tube(h,m.under,Array.from({length:33},(_,j)=>pt(j/32,s*.48*width)),.91,false,5,1);
  }
}

export function beam(g,m,at,wing=false) {
  const turret=group(g,wing?'Wing turret':'Side turret',at);
  const pivot=group(turret,'Beam elevation');
  // Local boresight +X, altitude about Z. Larger manned ball on the stub.
  const ball=group(pivot,'Ball frame');
  ball.scale.setScalar(wing?.788:.954);
  ellipsoid(ball,m.shield,[0,0,0],[76,76,76],null,40);
  strap(ball,m,78,wing?11:13);
  ring(ball,m.edge,[0,-14,0],76.6,2.9,'y',44);
  for(const rot of [0,Math.PI/2]) {
    const cradle=group(ball,'Vertical arch',[0,0,0],[0,rot,Math.PI/2]);
    strap(cradle,m,77.8,wing?8:rot?14:11);
  }
  for(const s of sides) {
    const rib=group(ball,'Stiffening rib',[0,0,0],[0,0,s*.894]);
    strap(rib,m,77,5,.5,.25,m.edge);
    cylinder(ball,m.edge,[0,s*77,0],16,4,'y',16,24);
    cylinder(ball,m.bearing,[0,s*79,0],10,5,'y',9,20);
    for(const k of sides) {
      box(ball,m.under,[39*s,1,k*66],[14,9,6],1,[0,s*k*.52,0]);
      box(ball,m.trim,[39*s,1,k*68],[11,7,4],.62,[0,s*k*.52,0]);
    }
  }
  for(const s of sides) {
    cylinder(ball,m.edge,[0,0,s*76],13,7,'z',13,18);
    cylinder(ball,m.under,[0,0,s*80],8,4,'z',7,16);
    rivet(ball,m,[0,0,s*82],4.3,'z',m.pin);
  }
  if(!wing) {
    // Reinforced brow above the observer's sight, with two safety bars.
    const brow=group(ball,'Sight hood',[0,0,0],[-Math.PI/2,0,0]);
    strap(brow,m,79.4,29,.203,.008,m.skin);
    for(const a of [.081,.103])strap(brow,m,80.2,21,.011,a,m.warning);
  }
  trackingUnit(ball,m,wing);
  return turret;
}

export function outrigger(g,m) {
  // A low dogleg yoke sweeps forward from the door jamb. Its vertical
  // trunnion and the smaller horizontal journal meet below the equator.
  const cradle=group(g,'Side mount',[127,89,248]);
  cylinder(cradle,m.under,[0,-18,0],19,64,'y',19,22);
  const beamArm=[[1,14],[70,14],[96,-11],[96,-73],[80,-73],[80,-17],[64,-3],[1,-3]];
  panel(cradle,m.edge,beamArm,10,1.6,[0,0,0],[-Math.PI/2,0,0]);
  for(const x of [85,91])shaft(cradle,m.pin,[x,5,17],[x,5,67],1.75,1.75,12);
  for(const z of [-10,-5,0,5]) {
    bar(cradle,m.bearing,[9,5.2,z],[65,5.2,z],2.6,2.6,.47);
  }
  cylinder(cradle,m.under,[88,8,76],12.7,31,'y',12.7,18);
  cylinder(cradle,m.trim,[88,24,76],10.5,5,'y',10.5,18);
  flange(cradle,m,[101,14,76],16,11,'x',m.bearing,6);
  cylinder(cradle,m.bearing,[114,14,76],9,26,'x',10,18);
  beam(cradle,m,[187,14,76]);
}
