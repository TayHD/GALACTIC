import {group,box,cylinder,surface,tube,sides,tau,mix,clamp,through} from '../model/geometry.js';
import {bar} from '../machines/hardware.js';
import {rivet,opening} from './chassis.js';
import {flightSeat} from './laatSystems.js';
import {passenger} from './passenger.js';
import {lap} from './lapped.js';

// Both wells lie on one inclined deck. Its apron rolls down to meet the
// forepeak immediately in front of the windscreen.
const pitch=Math.atan(.379);
const half=103/Math.cos(pitch);
export const ridge=z=>500-.379*z-.009*Math.max(0,z-673)**2;
export const apronWidth=z=>49*Math.sqrt(1-clamp((z-673)/13)**2);
const path=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n));

export function flightCrew(g,m) {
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

export function consolePanel(g,m) {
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
  const w=43,d=97;
  const point=(x,z)=>[x,0,z];
  const edge=opening(frame,m.panel,point,-49,49,-half,half,w,d,64,true);
  surface(frame,m.stock,64,5,(u,v)=>{
    const [x,,z]=edge(u);
    return [x*(1+.095*v),-117*v,z*(1+.067*v)];
  },{wrap:true});
  box(frame,m.gun,[0,-116,0],[89,3,178],2);
  // A rounded coaming flows up from the shoulder. It is widest at the
  // base and sweeps up at the forward end to meet the windscreen.
  const rise=13;
  const neckline=(a,t)=>{
    const c=Math.cos(a),s=Math.sin(a);
    const [width,length,y]=through([[56,106,-10],[57,106,-3],[56,106,3],
      [54,106,8],[50,104,rise-2],[48,102,rise]],t);
    return [width*s,y+(c*8+2)*t*t,length*c];
  };
  surface(frame,m.panel,72,24,(u,v)=>neckline(u*tau,v),{wrap:true});
  surface(frame,m.oxide,72,6,(u,v)=>{
    const [x,y,z]=neckline(u*tau,1);
    const [a,,b]=edge(u);
    return [mix(x,a,v),mix(y,-4,v),mix(z,b,v)];
  },{wrap:true});
  for(const [r,t,mat] of [[1.32,.46,m.oxide],[2.62,.9,m.panel],[1.33,1,m.bearing]]) {
    tube(frame,mat,path(72,a=>neckline(a*tau,t)),r,false,7,1);
  }
  const hinge=group(frame,front?'Pilot canopy':'Gunner canopy',[0,rise-6,-102]);
  const glass=group(hinge,'Canopy shell',[0,6,102]);
  // An elliptical arch across the width, lifted at the forward rim.
  const arc=(a,b,h=0)=>{
    const f=Math.cos(b);
    return [(48+h)*Math.sin(a)*f,2+(47+h)*Math.sin(b)+8*Math.cos(a)*f,(102+h)*Math.cos(a)*f];
  };
  surface(glass,m.hood,64,24,(u,v)=>arc(u*tau,v*1.565),{wrap:true,caps:[false,true]});
  for(const [ang,mate,r] of [[.025,m.gasket,2.2],[.098,m.oxide,2.67],[.152,m.panel,1.32]]) {
    tube(glass,mate,path(64,t=>arc(t*tau,ang,.8)),r,false,7,1);
  }
  for(const z of [-.651,.336]) {
    const f=Math.sqrt(1-z*z);
    const point=(t,h)=>[(48+h)*Math.sin(t)*f,2+(47+h)*Math.cos(t)*f+8*z,102*z];
    tube(glass,m.oxide,path(32,t=>point((t-.5)*Math.PI,1)),3.6,false,7,1);
    tube(glass,m.panel,path(32,t=>point((t-.5)*Math.PI,3.2)),2.5,false,7,1);
  }
  // Solid end caps above the water seal and a narrow roof rib.
  for(const q of [0,.5]) {
    surface(glass,m.panel,20,17,(u,v)=>arc((q+(u-.5)*.158)*tau,v*(.671-.41*(u-.5)**2),1.07));
  }
  tube(glass,m.oxide,path(38,t=>[0,2+47.8*Math.sin(t*Math.PI)+8*Math.cos(t*Math.PI),102*Math.cos(t*Math.PI)]),2.9,false,7,1);
  // Bolted armor segments stand around the coaming, clear of the hood.
  for(let i=0;i<8;i++) {
    const a=(i+.5)/8;
    lap(frame,i%4===0||i%4===3?m.oxide:m.panel,(u,v,d)=>{
      const [x,y,z]=neckline(u*tau,v),c=Math.cos(u*tau),s=Math.sin(u*tau);
      return [x+s*d*.8,y+d*.6,z+c*d*.8];
    },[a-.06,a+.06,.42,.8],{lift:2.6,gap:1,n:7,m:4});
  }
  for(const s of sides) {
    const lock=group(frame,'Canopy latch',[s*56,4,-12],[0,0,-s*.58]);
    box(lock,m.bearing,[0,0,0],[7,4,19],.91);
    for(const z of [-6,6])rivet(lock,m,[0,2,z],1.46,'y');
  }
  cylinder(frame,m.bearing,[0,8,-102],3.6,41,'x',3.6,16);
  for(const x of [-11,11])cylinder(hinge,m.edge,[x,1,0],4.55,10,'x',4.55,16);
  const seat=group(frame,'Pilot station',[0,-46,7],[-pitch,0,0]);
  flightSeat(seat,m);
  consolePanel(seat,m);
  if(c.crew==='pair')flightCrew(seat,m);
}

export function cockpit(g,m,c) {
  for(const [z,front] of [[570,true],[364,false]]) {
    const frame=group(g,front?'Pilot well':'Gunner well',[0,ridge(z),z],[pitch,0,0]);
    canopy(frame,m,c,front);
  }
  for(const [a,b] of [[246,261],[673,686]]) {
    surface(g,m.panel,14,24,(u,v)=>{
      const z=mix(a,b,v);
      return [(2*u-1)*apronWidth(z),ridge(z)+.42*Math.sin(Math.PI*u),z];
    },{reverse:true});
  }
}
