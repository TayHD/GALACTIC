import {group,box,cylinder,surface,tube,sides,tau,mix,clamp} from '../model/geometry.js';
import {bar} from '../machines/hardware.js';
import {rivet,opening} from './chassis.js';
import {flightSeat} from './laatSystems.js';
import {passenger} from './passenger.js';

const pitch=Math.atan(.428);
const half=96/Math.cos(pitch);
export const ridge=z=>567.5-.428*z+.132*Math.max(0,z-676);
const path=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n));

function flightCrew(g,m) {
  const pilot=passenger(m,true);
  pilot.name='Flight crew';
  pilot.getObjectByName('Slung DC-15S').removeFromParent();
  pilot.scale.setScalar(.159);
  g.add(pilot);
  // Pilot respirator, feed hose and breast intake, at crew scale.
  const h=pilot.getObjectByName('Phase I helmet');
  box(h,m.gasket,[0,34,94],[53,51,27],2.2);
  box(h,m.edge,[0,34,108],[46,43,9],2.2);
  for(let j=-2;j<=2;j++)box(h,m.gun,[0,32+j*6,114],[34,4,6]);
  box(pilot,m.under,[0,231,105],[117,104,32],2.4);
  box(pilot,m.edge,[0,243,125],[96,66,14],2.11);
  for(const s of sides) {
    cylinder(h,m.under,[s*32,32,99],11,17,'x',11,12);
    tube(pilot,m.gasket,[[s*42,410,121],[s*85,357,133],[s*98,293,144],[s*47,256,136]],10,false,8);
    cylinder(pilot,m.under,[s*34,245,139],17,19,'z',17,10);
  }
}

function consolePanel(g,m) {
  const dash=group(g,'Flight instruments',[0,28,48],[-.25,0,0]);
  box(dash,m.under,[0,0,0],[62,26,14],2.5);
  box(dash,m.gun,[0,0,-7],[61,22,5],1.11);
  box(dash,m.window,[0,1,-10],[22,16,2],.9);
  box(dash,m.cyan,[0,4,-11],[19,1.7,1]);
  for(const s of sides) {
    box(dash,m.gun,[s*23,-13,-14],[8,6,23],1.17);
    for(let j=0;j<4;j++)box(dash,j===2?m.amber:m.cyan,[s*(15+j*3.6),-5,-10],[2,2,1]);
    for(let k=0;k<2;k++) {
      cylinder(dash,m.bearing,[s*(17+8*k),4,-10],3.47,2,'z',3.47,14);
      cylinder(dash,m.cyan,[s*(17+8*k),4,-11],2.64,1,'z',2.64,12);
    }
    tube(g,m.gasket,[[s*5,13,32],[s*16,14,30],[s*17,20,27],[s*15,25,27]],1.62,false,7);
  }
  bar(g,m.gun,[0,-22,35],[0,12,32],5,7,.7);
  cylinder(g,m.bearing,[0,13,32],3.4,17,'x',3.4,14);
}

function canopy(frame,m,c,front) {
  // True cutout in the skin, with an inner well and a hinged shell. The
  // two stations meet on a common plane at the sill between the seats.
  const w=43,d=88.5;
  const point=(x,z)=>[x,0,z];
  const edge=opening(frame,m.panel,point,-54,54,-half,half,w,d,64);
  surface(frame,m.stock,64,5,(u,v)=>{
    const [x,,z]=edge(u);
    return [x*(1+.095*v),-117*v,z*(1+.067*v)];
  },{wrap:true});
  box(frame,m.gun,[0,-116,0],[86,3,151],2);
  for(const [r,dy,mat] of [[4,1,m.oxide],[2,2,m.edge]]) {
    tube(frame,mat,path(64,t=>{const [x,,z]=edge(t);return [x,dy,z];}),r,false,7,1);
  }
  const hinge=group(frame,front?'Pilot canopy':'Gunner canopy',[0,0,-d]);
  const glass=group(hinge,'Canopy shell',[0,0,d]);
  // Close to the sill with a broad, low crown and a blunt bow.
  const arc=(a,b,h=0)=>{
    const f=Math.cos(b);
    return [(w+h)*Math.sin(a)*f,(46+h)*Math.sin(b),(d+h)*Math.cos(a)*f];
  };
  surface(glass,m.hood,56,20,(u,v)=>arc(u*tau,v*1.566),{wrap:true,caps:[false,true]});
  for(const angle of [.044,.105,.841]) {
    tube(glass,angle===.044?m.gun:m.oxide,path(56,t=>arc(t*tau,angle,.42)),
      angle===.841?1.38:2.62,false,7,1);
  }
  for(const a of [1.908,2.522,3.765,4.375]) {
    tube(glass,m.edge,path(20,t=>arc(a,1.55*t,1.15)),1.16,false,6,1);
  }
  for(const s of sides) {
    const lock=group(frame,'Canopy latch',[s*46,3,-12]);
    box(lock,m.bearing,[0,0,0],[7,3,19],.91);
    for(const z of [-6,6])rivet(lock,m,[0,2,z],1.46,'y');
  }
  cylinder(frame,m.bearing,[0,1,-d],3.6,41,'x',3.6,16);
  for(const x of [-11,11])cylinder(hinge,m.edge,[x,1,0],4.55,10,'x',4.55,16);
  const seat=group(frame,'Pilot station',[0,-55,9],[-pitch,0,0]);
  flightSeat(seat,m);
  consolePanel(seat,m);
  if(c.crew==='pair')flightCrew(seat,m);
}

export function cockpit(g,m,c) {
  for(const [z,front] of [[576,true],[384,false]]) {
    const frame=group(g,front?'Pilot well':'Gunner well',[0,ridge(z),z],[pitch,0,0]);
    canopy(frame,m,c,front);
  }
  for(const [a,b] of [[278,288],[672,775]]) {
    surface(g,m.panel,14,24,(u,v)=>{
      const z=mix(a,b,v);
      return [(2*u-1)*(54-39*clamp((z-672)/103)**2),ridge(z)+.42*Math.sin(Math.PI*u),z];
    });
  }
}
