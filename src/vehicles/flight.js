import {group,box,cylinder,ellipsoid,ring,sides,tau,surface,through,signedPow} from '../model/geometry.js';
import {metal,tooling,bar} from '../machines/hardware.js';
import {republicFinish,rivet} from './chassis.js';
import {flightCrew,consolePanel} from './laatCockpit.js';
import {flightSeat,glazing} from './laatSystems.js';
import {seam} from './aero.js';

export function flightFinish(m) {
  republicFinish(tooling(m,0xdeddd3,0xb1b1a9,0x41434a,.243));
  m.olive=metal('Anti-glare paint',0x4d5f52,.578,.148,.85);
  m.deck=metal('Cockpit enamel',0x333739,.583,.28,.78);
  m.jet=metal('Ion exhaust',0xffba79,.151,.19,.017,0xf85739);
  m.jet.emissiveIntensity=2;
  glazing(m);
  m.hood.opacity=.62;
}

// Each station has its own tub, instruments, seat, hinge and shaped
// window. Stations describe longitudinal offset, width and rise from
// the sill. +Z is the pilot's forward direction in the local frame.
export function cockpit(parent,m,c,{label,at,rows,rear=false,bands=[],seat=[0,-39,-11],pilot=true,frame=m.trim}) {
  const g=group(parent,label,at,[0,rear?Math.PI:0,0]);
  const a=rows[0][0],b=rows.at(-1)[0],mid=(a+b)/2,length=b-a;
  const width=Math.max(...rows.map(row=>row[1]));
  box(g,m.stock,[0,-82,mid],[2*width,10,length],3.1);
  box(g,m.deck,[0,-32,a-3],[2*width,88,6],2.3);
  const bucket=group(g,'Fighter seat',seat);
  flightSeat(bucket,m);
  consolePanel(bucket,m);
  if(pilot&&c.crew!=='empty')flightCrew(bucket,m);
  for(const s of sides){
    box(g,m.deck,[s*(width-5),-40,mid],[8,86,length],1.96);
    bar(g,m.edge,[s*(width-1),0,a],[s*(width-1),0,b],7,7,1.51);
    box(g,m.under,[s*31,-26,-6],[11,27,86],2.03);
    for(let i=0;i<7;i++)box(g,i===3?m.cyan:m.bearing,[s*31,-11,i*8-27],[6,3,4],.62);
  }
  if(b>72)box(g,m.deck,[0,-32,b-26],[width*1.85,69,54],6.77);
  const hinge=[-width-9,2,a+length*.334];
  const pin=group(g,'Canopy hinge',hinge);
  const shell=group(pin,'Flight glass',hinge.map(n=>-n));
  const arch=(u,v,h=0)=>{
    const [z,w,y]=through(rows,v,.844);
    const angle=(u-.5)*Math.PI;
    return [(w+h)*signedPow(Math.sin(angle),.71),(y+h)*Math.cos(angle)**.681,z];
  };
  surface(shell,m.hood,32,38,(u,v)=>arch(u,v),{reverse:true});
  for(const [i,rad] of [[0,4],[1,3.6],...bands]) {
    seam(shell,m.bearing,t=>arch(t,i),rad,26);
    seam(shell,frame,t=>arch(t,i,rad*.473),rad*.819,26);
  }
  for(const s of [0,1]){
    seam(shell,m.under,t=>arch(s,t),3.26,36);
    seam(shell,m.edge,t=>arch(s===0?.01:.99,t,1),1.97,36);
  }
  for(const k of [0,1]){
    if((k?rows.at(-1):rows[0])[2]<5)continue;
    surface(k?shell:g,k?m.hood:m.deck,28,6,(u,v)=>{
      const [x,y,z]=arch(u,k);
      return [x,v*(y+1)-1,z+(k?0:-4)];
    },{reverse:k===0});
  }
  for(const sign of sides) {
    const z=sign*length*.166;
    cylinder(pin,m.bearing,[0,0,z],4.1,20,'z',4.1,20);
    cylinder(pin,m.edge,[0,0,z],5.12,11,'z',5.12,20);
    box(g,m.bearing,[hinge[0]+5,1,hinge[2]+z],[17,7,23],1.67);
    box(pin,frame,[6,1,z],[13,7,9],1.57);
  }
  return g;
}

// Standard socket and optional plain service dome. No unit insignia.
export function socket(g,m,at,loaded,r=28) {
  const h=group(g,'Droid well',at);h.scale.setScalar(r/28);
  cylinder(h,m.under,[0,-1,0],32,8);
  cylinder(h,m.black,[0,3,0],28,3);
  ring(h,m.edge,[0,3,0],30,2.7);
  for(let j=0;j<12;j++)rivet(h,m,[Math.sin(j*tau/12)*30,5,Math.cos(j*tau/12)*30],1.18,'y');
  if(!loaded)return;
  const dome=group(h,'Service dome',[0,5,0]);
  cylinder(dome,m.trim,[0,4,0],26,9);
  ellipsoid(dome,m.edge,[0,7,0],[25.8,23,25.8],null,32);
  ring(dome,m.under,[0,7,0],26,1.23);
  for(let i=0;i<9;i++){
    const panel=group(dome,'Dome insert',[0,0,0],[0,tau*i/9,0]);
    box(panel,m.bearing,[0,13,24],[8,6,3],.99,[-.27,0,0]);
  }
  cylinder(dome,m.under,[0,27,0],10,6);
  cylinder(dome,m.skin,[0,31,0],8,3);
  const lens=group(dome,'Optical head',[0,18,19],[-.48,0,0]);
  cylinder(lens,m.bearing,[0,0,3],8,9,'z');
  cylinder(lens,m.window,[0,0,8],6,3,'z');
  cylinder(lens,m.cyan,[9,0,4],1.9,3,'z',1.9,12);
}
