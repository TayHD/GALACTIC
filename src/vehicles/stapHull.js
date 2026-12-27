import {box,cylinder,group,loft,panel,ring,tau,sides,tube,V} from '../model/geometry.js';
import {axial,bar,pivot,port,linkage} from '../machines/hardware.js';
import {facing,formed} from '../machines/sheet.js';
import {rivet} from './chassis.js';
import {pedalPitch,pedalCenter} from './stapControls.js';

function fin(g,m) {
  const h=group(g,'Ventral keel');
  // Horizontal sections from the bottom skeg to the peak above
  // the nacelles. The trailing rail steps in below the footrest.
  const rows=[
    [108,13,-84,-46],[122,15,-81,-35],[219,17,-56,29],[265,19,-50,48],[353,22,-45,76],
    [374,22,-45,85],[392,22,-65,74],[426,24,-64,65],[447,24,-60,70],[471,25,-58,116],
    [504,26,-57,127],[582,32,-57,144],[633,44,-55,153],[677,58,-56,164],[691,49,-54,165],
    [739,36,-55,164],[781,47,-39,160],[796,71,29,159],[816,56,48,152],[834,40,68,147],
    [893,17,92,124],[922,7,99,115],[925,4,103,112]
  ];
  const keel=loft(h,m.skin,rows.map(([y,w,b,f])=>[y,w,(f-b)/2,0,(b+f)/2,.76]),
    ([x,y,z],{c})=>[x*(1-.185*Math.max(c,0)),y,z],48);
  facing(h,m.edge,keel,48,0,21,(u,v)=>(u-.5)*(2.9+1.3*v),1.25,7);
  facing(h,m.under,keel,48,1,14,u=>24+(u-.5)*7.4,1.3,11);
  for(const s of sides) {
    const half=group(h,'Keel reinforcement');
    half.scale.x=s;
    for(const j of [10,16])facing(h,m.under,keel,48,1,13,u=>s*j+u*.39,1.12,3);
    facing(h,m.edge,keel,48,13,21,(u,v)=>s*(8+v*1.5)+u*1.1,1.26,4);
    panel(half,m.verde,[[67,114],[60,242],[51,277],[36,280],[-42,351],[-65,361],
      [-45,271],[-23,217],[54,119]],5,1.1,[13,0,0],[0,Math.PI/2,0]);
    bar(half,m.edge,[13,135,-42],[17,222,18],3.5,7,.71);
    for(const [y,z] of [[138,-49],[210,-9],[335,48]])rivet(half,m,[17,y,z],2.7,'x');
  }
  cylinder(h,m.under,[0,164,-68],19,144,'y',21,32);
  cylinder(h,m.skin,[0,166,-69],18,145,'y',21.5,32);
  for(const y of [104,221,232])ring(h,m.bearing,[0,y,-69],y<110?18:20,1.8);
  box(h,m.under,[0,565,-56],[41,122,14],2.8);
  for(let j=0;j<10;j++)box(h,m.bearing,[0,526+j*9,-64],[33,4,5],.82);
  return h;
}

function footrest(g,m,s) {
  const h=group(g,'Footrest');
  h.scale.x=s;
  formed(h,m.skin,[[0,-78],[139,-141],[191,-127],[228,-84],[223,-70],[38,38],[0,40]],
    14,(x,z,y)=>[x,z,y*(1-.54*x/228)+13*(1-x/228)],[0,471,0],[Math.PI/2,0,0],5);
  bar(h,m.edge,[16,458,35],[221,470,-72],8,10,1.55,[0,1,0]);
  bar(h,m.under,[5,436,-63],[156,453,-126],23,21,2.33,[0,1,0]);
  bar(h,m.edge,[44,453,-20],[181,463,-93],14,12,1.49,[0,1,0]);
  tube(h,m.black,[[13,442,-56],[37,432,-79],[119,436,-117],[143,452,-123]],4.6);
  for(let j=0;j<5;j++)rivet(h,m,[52+31*j,468+1.13*j,14-17.8*j],2.9,'y');

  const pad=group(h,'Accelerator',pedalCenter(1),[pedalPitch,0,0]);
  box(pad,m.bearing,[0,-12,0],[62,17,165],3.42);
  box(pad,m.black,[0,-4,0],[55,6,159],2.31);
  for(let j=-4;j<=4;j++)box(pad,m.gun,[0,-1.6,j*17],[53,3.2,9],1.11);
  box(pad,m.edge,[0,1,83],[62,21,7],1.88);
  box(pad,m.under,[0,-9,-82],[61,16,8],2.1);
  const toe=V(0,-29,37).applyEuler(pad.rotation).add(pad.position).toArray();
  const axle=V(0,-25,-4).applyEuler(pad.rotation).add(pad.position).toArray();
  pivot(pad,m,[0,-25,-4],12,59.2,m.under,2).name='Pedal axle';
  pivot(pad,m,[0,-29,37],9.74,44,m.bearing,1);
  const base=[149,444,-116],pin=[149,433,-158];
  pivot(h,m,base,14,82,m.bearing,1);
  for(const d of sides) {
    const x=149+36*d;
    bar(h,m.under,[x,base[1],base[2]],[x,axle[1],axle[2]],8,16,1.6,[0,1,0]);
    cylinder(h,m.edge,[x,axle[1],axle[2]],9.7,8.5,'x',9.7,24);
    rivet(h,m,[x+4*d,axle[1],axle[2]],3.23,'x');
  }
  bar(h,m.under,base,[149,433,-152],32,10,1.73,[0,1,0]);
  pivot(h,m,pin,9,34,m.bearing,1);
  const [sleeve]=linkage(h,'Pedal cylinder',pin,toe);
  const [rod]=linkage(h,'Pedal rod',toe,pin);
  loft(sleeve,m.under,[[9.25,5.7],[10,8.3],[38,8.3],[40,9.5],[46,9.5],[46,5.5],[9.25,5.7]],null,24,false);
  ring(sleeve,m.bearing,[0,43,0],9.3,1.4,'y',24);
  cylinder(rod,m.pin,[0,28,0],4.3,36,'y',4.3,20);
}

function turbine(g,m,s,on) {
  const h=group(g,'Repulsor turbine',[s*94.5,752,11],[.127,0,0]);
  // The front lip narrows around the exposed vanes. The rear plug
  // remains hollow up to the fixed diffuser.
  axial(h,m.skin,[[-72,41],[-92,43],[-98,51],[-98,57],[-94,63],[-78,65],[14,61],
    [53,58],[87,57],[94,53],[94,49],[92,48],[64,48],[46,49],[28,49.5],[28,38]],56,null,false);
  for(const [z,r] of [[-82,64],[-60,63],[22,60],[78,57]])ring(h,m.under,[0,0,z],r,2.13,'z',48);
  cylinder(h,m.black,[0,0,-61],48,11,'z',48,40);
  port(h,m,[0,0,-74],33,on?m.amber:m.black,'-z',m.bearing);
  for(let j=0;j<6;j++) {
    const vane=group(h,'Exhaust guide',[0,0,-78],[0,0,j*tau/6]);
    bar(vane,m.bearing,[0,31,0],[0,46,-9],4,12,1.08);
  }
  cylinder(h,m.black,[0,0,26],51,10,'z',51,48);
  cylinder(h,on?m.globe:m.under,[0,0,32],41,4,'z',41,44);
  const rotor=group(h,'Turbine rotor',[0,0,62]);
  cylinder(rotor,m.bearing,[0,0,-6],13,43,'z',17,32);
  for(let i=0;i<14;i++) {
    const blade=group(rotor,'Impeller blade',[0,0,0],[0,0,i*tau/14]);
    panel(blade,m.bearing,[[-3,13],[0,45],[12,44],[3,14]],4,.73,[0,0,0],[.086,.502,0]);
  }
  ring(rotor,m.brass,[0,0,1],44.6,1.65,'z',44);
  axial(rotor,m.under,[[12,14],[21,19],[23,19],[29,14],[31,11]],32);
  port(rotor,m,[0,0,32],11,on?m.amber:m.black,'z',m.brass);
  ring(h,m.edge,[0,0,95],52,3.16,'z',48);
  for(let j=0;j<4;j++) {
    const vane=group(h,'Intake brace',[0,0,0],[0,0,tau*j/4]);
    panel(vane,m.edge,[[-44,54],[-45,62],[26,67],[83,62],[103,53],[103,31],[95,31],[91,49]],
      5,1.37,[0,0,0],[0,-Math.PI/2,0]);
    rivet(vane,m,[0,64,36],3.32,'y');
  }
}

export function platform(g,m,c) {
  fin(g,m);
  for(const s of sides) {
    footrest(g,m,s);
    turbine(g,m,s,c.drive==='on');
  }
}
