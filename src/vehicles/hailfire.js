import {box,cylinder,group,panel,ring,loft,tube,sides,ellipsoid} from '../model/geometry.js';
import {port,bar,metal,tooling,strut} from '../machines/hardware.js';
import {facing} from '../machines/sheet.js';
import {rivet,fasteners} from './chassis.js';
import {wheel} from './hailfireDrive.js';
import {battery,blaster} from './hailfireArms.js';

function bridge(g,m) {
  const h=group(g,'Suspension arm');
  for(const s of sides) {
    const z=s*101;
    const tab=group(h,'Saddle joint',[346,234,z],[0,0,-.244]);
    cylinder(tab,m.bearing,[0,0,0],29,27,'x',29,32);
    cylinder(tab,m.edge,[-12,0,0],23,11,'x',23,32);
    const shell=group(h,'Lift beam',[0,0,z]);
    shell.scale.z=s;
    bar(shell,m.black,[75,343,-44],[348,231,0],57,38,3.7);
    bar(shell,m.skin,[78,358,-39],[345,243,0],51,33,2.22);
    bar(shell,m.verde,[78,347,-24],[343,237,15],26,7,1.41);
    bar(shell,m.edge,[80,345,-18],[333,241,20],8,6,1.1);
    strut(shell,m,[81,367,-44],[338,267,-6],10,.55,m.under);
    tube(shell,m.black,[[85,307,-42],[116,291,-28],[252,233,0],[340,219,7]],5.1);
    const shroud=group(shell,'Armor return',[118,341,-15],[0,-.12,-.404]);
    panel(shroud,m.edge,[[-39,31],[35,25],[42,-23],[-33,-14]],46,2.5);
    panel(shroud,m.under,[[-32,25],[28,20],[32,-16],[-26,-10]],6,1.92,[0,0,24]);
    for(const x of [-23,21])rivet(shroud,m,[x,8,28],3.2);
  }
  box(h,m.under,[337,231,0],[23,36,249],3.6,[0,0,-.244]);
  box(h,m.bearing,[97,343,0],[62,60,122],4.1,[0,0,-.365]);
  for(const z of [-50,50])bar(h,m.under,[96,308,z],[167,296,1.54*z],18,22,1.67);
}

// The triangular sight opening rises into the leading edge of the hood.
// All the inset strips follow the deformed surface, including at the brow.
function hood(g,m) {
  const h=group(g,'Ocular hood',[0,381,0]);
  const dome=loft(h,m.skin,[[31,98,147],[35,104,156],[46,105,157],[58,102,152],[88,94,141],
    [118,81,119],[139,69,98],[156,51,75],[166,33,49],[170,17,23],[171,2,4]],
    ([x,y,z],{c,j})=>{
      const cut=Math.max(0,1-Math.abs(x)/52);
      return [x,y+Math.max(0,c)*Math.pow(cut,.8)*Math.max(0,68-12*j),z-18*cut*cut*Math.max(0,c)];
    },80);
  const segment=(mat,a,b,d)=>facing(h,mat,dome,80,0,9,u=>a+u*(b-a),d,Math.ceil(b-a)*3);
  segment(m.verde,-8,8,1.66);
  segment(m.under,-2.5,2.5,2.28);
  segment(m.edge,-1.88,1.88,3.1);
  segment(m.under,36,44,1.81);
  segment(m.skin,36.7,43.3,2.7);
  const socket=group(h,'Eye socket',[0,74,150]);
  panel(socket,m.under,[[-41,-22],[0,26],[41,-22]],89,2.35,[0,0,-49]);
  panel(socket,m.black,[[-45,-25],[0,30],[45,-25]],13,2.2);
  port(socket,m,[0,0,9],21,m.oxide,'z',m.bearing);
  ellipsoid(socket,m.signal,[0,0,16.5],[12,12,4.5],undefined,28);
  ring(socket,m.black,[0,0,16],13.22,1.2,'z',24);
  for(const s of sides) {
    const edge=group(h,'Visor return');
    edge.scale.x=s;
    tube(edge,m.under,[[0,105,154],[11,98,156],[21,86,159],[42,54,153],[54,41,139]],5.19,false,14);
    tube(edge,m.verde,[[0,109,154],[13,101,157],[25,85,159],[43,57,152],[54,45,139]],3.52,false,12);
    const inset=group(edge,'Auxiliary optic',[26,120,117],[-.632,.14,0]);
    cylinder(inset,m.under,[0,0,-6],6.4,13,'z',6,24);
    port(inset,m,[0,0,0],5.3,m.hot,'z',m.bearing);
    const chin=group(edge,'Chin prong',[0,0,134],[0,.266,0]);
    panel(chin,m.skin,[[33,30],[69,43],[77,14],[38,-38],[33,-38]],45,2.15);
    panel(chin,m.edge,[[35,28],[66,39],[73,16],[38,-33],[35,-33]],5,1.68,[0,0,23]);
    panel(chin,m.under,[[40,24],[63,32],[67,19],[40,-16]],4,1.27,[0,0,27]);
    for(const y of [10,18])box(chin,m.alloy,[51,y,30],[13,3,4],.82,[0,0,.238]);
    for(let i=9;i<=15;i++) {
      const a=s===1?i:-i-1;
      facing(h,m.oxide,dome,80,3,8,u=>a+u*.99,1.96,3);
      facing(h,m.ventRed,dome,80,3,8,u=>a+.06+u*.76,(u,v)=>2.71+4*u*Math.sin(v*Math.PI),3);
    }
    segment(m.under,s>0?21:-22,s>0?22:-21,1.73);
    facing(h,m.verde,dome,80,1,8,(u,v)=>s*(18+v*.39)+u*.44,2.15,2);
    for(let i=0;i<3;i++)facing(h,m.under,dome,80,2,8,u=>s*(28+i*.84)+u*.31,1.66,2);
  }
  return h;
}

function hull(g,m) {
  const h=group(g,'Droid core');
  h.scale.z=.876;
  loft(h,m.under,[[214,24],[223,41],[245,48],[283,68,78],[305,79,91],[315,87,97],
    [350,90,102],[382,96,133],[410,103,147],[425,101,146],[433,94,125]],null,64);
  cylinder(h,m.bearing,[0,241,0],43,25,'y',48,40);
  ring(h,m.black,[0,248,0],46,3.1);
  loft(h,m.skin,[[274,62,73],[281,73,85],[293,82,93],[302,82,93],[305,77,89]],null,56);
  loft(h,m.bearing,[[353,86,111],[365,94,130],[383,103,145],[413,105,151],[422,103,147]],null,64);
  loft(h,m.skin,[[382,102,142],[390,106,151],[417,106,152],[428,99,145]],null,64);
  for(const s of sides){
    const vent=group(h,s>0?'Intake':'Rear radiator',[0,337,0]);
    vent.scale.z=s;
    box(vent,m.black,[0,-4,98],[118,64,29],5.12);
    for(let j=-7;j<=7;j++)box(vent,m.bearing,[j*7.4,-4,112],[4.6,54,12],1.18);
    box(vent,m.under,[0,31,123],[86,11,20],1.25);
    fasteners(vent,m,[-35,31,133],[35,31,133],4,2);
    box(vent,m.under,[0,59,146],[78,35,14],2.71);
    for(let j=0;j<4;j++)box(vent,m.black,[0,48+j*7.3,154],[63,4.1,4],.91);
  }
  return hood(h,m);
}

export function hailfire(g,m,c) {
  tooling(m,0x998069,0xc3aa8d,0x504440,.494);
  m.verde=metal('Heat-treated plate',0x635d59,.397,.54,1.16);
  m.signal=metal('Signal glass',0x731415,.152,.27,.053,0xb30703);
  m.oxide=metal('Oxide backing',0x703b2f,.52,.4,.89);
  m.ventRed=metal('Vent slat',0x9a4638,.429,.45,1.03);
  m.rubber=metal('Traction pad',0x765448,.568,.227,1.32);
  m.warhead=metal('Warhead',0xb6ab97,.362,.582,1.091);
  const head=hull(g,m);
  blaster(g,m,c);
  let weapon;
  for(const s of sides) {
    const side=group(g,s===1?'Port wheel':'Starboard wheel');
    side.scale.x=s;
    wheel(side,m);
    bridge(side,m);
    weapon=battery(side,m,c);
  }
  return {head,weapon};
}
