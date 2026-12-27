import {group,box,cylinder,ring,surface,loft,sides,tau,mix} from '../model/geometry.js';
import {axial,bar} from '../machines/hardware.js';
import {flightSeat} from './laatSystems.js';
import {flightCrew,consolePanel} from './laatCockpit.js';
import {rivet,opening} from './chassis.js';
import {socket} from './flight.js';
import {seam} from './aero.js';

function bucket(parent,m,c,p) {
  const seat=group(parent,'Bomber station',p);
  seat.scale.setScalar(.4);
  flightSeat(seat,m);
  consolePanel(seat,m);
  if(c.crew!=='empty')flightCrew(seat,m);
}

// Faceted windscreen. Each row is a station on the long plan, with
// separate sill and roof widths. The canopy carries both side frames.
const hoodRows=[
  [135,9.4,8.58,18.5,20],[174,22.6,11,20,40],[207,26,12.5,22,46],[225,26,12.4,23,48.9]
];
function glass(g,m,rows) {
  const profile=([u,w,f,b,t])=>[[-w,b,500-u],[-f,t,500-u],[f,t,500-u],[w,b,500-u]];
  const line=(a,b,t)=>a.map((x,j)=>mix(x,b[j],t));
  const strake=(a,b,r)=>{
    bar(g,m.under,a,b,r*1.44,r*1.49,r*.31);
    bar(g,m.bearing,a.map((x,i)=>x+(i===1?.37:0)),b.map((x,i)=>x+(i===1?.37:0)),r,r*1.42,r*.29);
  };
  for(let i=0;i<rows.length;i++) {
    const p=profile(rows[i]),q=rows[i+1]&&profile(rows[i+1]);
    for(let k=0;k<3;k++){
      strake(p[k],p[k+1],1.42);
      if(!q)continue;
      surface(g,m.hood,5,8,(u,v)=>line(line(p[k],p[k+1],u),line(q[k],q[k+1],u),v));
    }
    if(q)for(let j=0;j<4;j++)strake(p[j],q[j],1.31);
    for(const j of [1,2])rivet(g,m,p[j],1.15,'y',m.edge);
  }
}

function turret(g,m,c) {
  const top=group(g,'Turret bearing',[0,50.5,250]);
  loft(top,m.under,[[-4,22],[0,22],[0,18.21],[-8,18.21]],null,48,false);
  ring(top,m.bearing,[0,0,0],21.1,1.39);
  const aim=c.turret==='track';
  const port=group(top,'Bubble traverse',[0,0,0],[0,aim?1.184:0,0]);
  loft(port,m.edge,[[-1,20.6],[1.71,20.6],[1.71,18.28],[-1,18.28]],null,48,false);
  ring(port,m.under,[0,1.8,0],19.65,1.06);
  const bubble=group(port,'Turret blister',[0,1.3,0]);
  surface(bubble,m.hood,48,18,(u,v)=>{
    const a=u*tau,b=v*1.552;
    return [19.68*Math.cos(b)*Math.sin(a),18.5*Math.sin(b),19.68*Math.cos(b)*Math.cos(a)];
  },{wrap:true,caps:[false,true]});
  const arc=group(port,'Blister guns',[0,1.65,0],[aim?-.342:-.038,0,0]);
  for(const s of sides){
    const barrel=group(arc,'Light cannon',[s*10.4,2,13.1]);
    axial(barrel,m.bearing,[[1,2.2],[3,2.6],[9,2.6],[11,2.3],[14,1.61],[25,1.29],[31,1.16]],20);
    for(const z of [7,10,13,27])ring(barrel,m.under,[0,0,z],z<11?2.74:z<24?1.81:1.42,.37,'z',16);
    cylinder(barrel,m.recess,[0,0,31.1],.91,.56,'z',.91,14);
    box(barrel,m.edge,[0,-1.4,6.8],[4.64,2.16,7],.51);
  }
  // Gunner remains with the traversing cradle when the barrels elevate.
  bucket(port,m,c,[0,-27,-3]);
  for(const s of sides){
    bar(port,m.deck,[s*16,-32,0],[s*17,-2,4],4,4,.79);
    box(port,m.gun,[s*16,-6,7],[5,6,14],.86);
  }
}

export function bomberCabin(g,m,c) {
  const cabin=group(g,'Bomber cockpit');
  box(cabin,m.deck,[0,-20.66,299.5],[33,1,46],.36,[-.096,0,0]);
  for(const s of sides){
    bar(cabin,m.deck,[s*10,17,364],[s*25,20,323],4,5,.71);
    bar(cabin,m.bearing,[s*25,20,323],[s*26,22,272],4,4,.91);
    box(cabin,m.deck,[s*21,4,298],[8,31,49],2.11);
    bar(cabin,m.under,[s*17,16,319],[s*17,18,288],4,6,1.03);
    for(let j=0;j<8;j++)box(cabin,j%4?m.bearing:m.cyan,[s*17,20,296+2.38*j],[2,1,1.22]);
  }
  bucket(cabin,m,c,[0,2.38,300]);
  const pin=group(cabin,'Canopy hinge',[-29,23,306]);
  const windows=group(pin,'Windshield',[29,-23,-306]);
  glass(windows,m,hoodRows);
  for(const z of [-21,6]){
    cylinder(pin,m.edge,[0,0,z],2.73,12,'z',2.73,20);
    box(cabin,m.under,[-28,21,306+z],[6,4,16],.72);
    box(pin,m.bearing,[2,.72,z],[7,3,5],.44);
  }
  // Upper shell surrounds the turret and meets a separate aft light.
  opening(g,m.deck,(x,z)=>[x,49,250-z],-21,21,-25,25,18.46,18.46,48);
  for(const s of sides) {
    surface(g,m.deck,4,8,(u,v)=>[s*mix(26,21,u),mix(21,49,u),225+50*v],{reverse:s<0});
    surface(g,m.deck,12,4,(u,v)=>[mix(-26+5*v,26-5*v,u),mix(22,49,v),250+s*25],{reverse:s<0});
  }
  glass(g,m,[[275,23,13,25,49],[291,22,12,26,41],[319,16,11,27,28]]);
  for(const s of sides) {
    bar(g,m.edge,[s*25,23,277],[s*23,24,222],3,3,.64);
    for(const z of [235,243,251,259])rivet(g,m,[s*25.6,29,z],.97,'x',m.edge);
  }
  turret(g,m,c);
  const cap=group(g,'Socket collar',[0,26.8,140]);
  cylinder(cap,m.edge,[0,0,0],19.7,3);
  seam(cap,m.under,t=>[19.6*Math.cos(t*tau),1.75,19.6*Math.sin(t*tau)],.814,38);
  socket(cap,m,[0,.81,0],c.dome==='seated',10.4);
  return cabin;
}
