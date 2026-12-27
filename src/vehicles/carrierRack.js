import {box,cylinder,group,panel,ring,sides} from '../model/geometry.js';
import {axial,bar} from '../machines/hardware.js';
import {chassisScale} from '../model/exportScale.js';
import {fasteners} from './chassis.js';
import {storey,transportRack} from './transportRack.js';

function boss(g,m,s) {
  const h=group(g,'Rack end',[0,291,s*447],[0,s<0?Math.PI:0,0]);
  const hub=group(h,'Slotted hub');
  axial(hub,m.plate,[[-19,78],[-13,88],[8,90],[17,83],[24,65],[26,57]],48);
  cylinder(h,m.bearing,[0,0,26],62,4,'z',62,44);
  ring(h,m.pin,[0,0,26],61,1.9,'z',40);
  box(h,m.black,[0,0,29],[110,12,4],1);
  for(const d of sides) {
    for(const y of [-20,20])fasteners(h,m,[d*13,y,28],[d*45,y,28],3,2.12);
    bar(h,m.plate,[d*61,-42,3],[d*119,-86,4],15,16,.85);
    bar(h,m.bearing,[d*52,-53,-9],[d*90,-96,-8],11,13,.62);
    bar(h,m.plate,[d*53,40,-1],[d*129,108,-1],14,13,.8);
    fasteners(h,m,[d*88,72,6],[d*121,102,6],3,1.8);
    box(h,m.bearing,[d*91,-99,-15],[35,12,34],1.21);
  }
  bar(h,m.under,[0,-66,-16],[0,-111,-16],49,23,1.16);
}

function guard(g,m,s) {
  const axle=group(g,'Guard hinge',[s*169,212,0]);
  cylinder(axle,m.bearing,[0,0,0],7.7,883,'z',7.7,20);
  const h=group(axle,'Rack guard',[-s*43,-7,0]);
  h.scale.x=s;
  box(h,m.plate,[41,26,0],[21,11,869],1.36);
  box(h,m.bearing,[46,83,0],[21,117,864]);
  box(h,m.plate,[45,147,0],[23,13,868],.82);
  box(h,m.pin,[50,154,0],[8,4,868]);
  for(let j=0;j<=12;j++) {
    const z=j*72-432;
    const rib=group(h,'Guard rib',[0,0,z]);
    panel(rib,m.plate,[[36,7],[50,7],[55,25],[60,65],[62,112],[59,150],
      [52,195],[36,231],[9,252],[6,253.03],[6,138],[17,128],[17,169],[42,169],
      [47,121],[41,55],[32,27]],10,.62);
    cylinder(rib,m.black,[43,7,0],10,16,'z',10,16);
    bar(rib,m.plate,[12,239,0],[42,173,0],8,9,0);
    bar(rib,m.bearing,[11,160,0],[31,33,0],7,8,0);
    bar(rib,m.plate,[-19,115,0],[15,155,0],10,10,0);
    bar(rib,m.bearing,[-18,115,0],[20,96,0],9,8,0);
    bar(rib,m.plate,[11,156,0],[53,156,0],10,11,0);
    box(rib,m.plate,[61,91,0],[8,127,11],.86);
    if(j===12)continue;
    for(const y of [55,112]) {
      const pad=group(rib,'Guard insert',[57,y,36],[0,Math.PI/2,0]);
      panel(pad,m.insert,[[-28,-16],[-19,-22],[24,-22],[28,14],[22,20],[-25,20]],3,.8);
      for(const r of [-17,17])box(pad,m.under,[0,r,2.37],[37,1,1]);
    }
  }
}

function platform(g,m,c) {
  const scale=chassisScale('b1')/chassisScale('carrier');
  const rack=transportRack(g,m,c,[0,207+storey*scale,0],8,2,{spacing:104/scale,inset:53/scale});
  // A lifting spine in the open channel ties the two shelves together.
  const spine=group(rack,'Lift platform');
  spine.scale.setScalar(1/scale);
  const height=storey*scale;
  for(const s of sides) {
    box(spine,m.plate,[s*48,height,0],[18,7,830]);
    box(spine,m.bearing,[s*97,height,0],[8,9,830]);
    for(const z of [-260,260]) {
      const socket=group(g,'Lift cylinder',[s*25,179,z]);
      axial(group(socket,'Sleeve',[0,0,0],[-Math.PI/2,0,0]),m.bearing,
        [[0,19],[12,19],[14,15],[86,15],[88,18],[96,18],[96,10.5],[0,10.5],[0,19]],24,null,false);
      cylinder(spine,m.pin,[s*25,height-83,z],10,154,'y',10,24);
      box(spine,m.plate,[s*25,height-4,z],[45,13,27],.93);
    }
  }
  for(let i=-4;i<=4;i++){
    const z=i*102;
    box(spine,m.bearing,[0,0,z],[24,2*height,16]);
    for(const y of [-height,0,height])box(spine,m.plate,[0,y,z],[103,6,12]);
    for(const s of sides) {
      box(spine,m.under,[s*79,-height-5,z],[60,8,16]);
      box(spine,m.bearing,[s*85,0,z],[13,height*2,14]);
      box(spine,m.plate,[s*73,height,z],[55,6,13]);
      bar(spine,m.bearing,[s*20,height,z],[s*51,0,z],8,10,0);
    }
  }
}

export function carrierRack(g,m,c) {
  const h=group(g,'Carrier cage',[0,0,-240]);
  for(const s of sides) {
    boss(h,m,s);
    guard(h,m,s);
    for(let j=0;j<12;j++) {
      const z=j*72-396;
      const collar=group(h,'Hinge bearing',[169*s,212,z]);
      axial(collar,m.bearing,[[-11,12],[11,12],[11,8.2],[-11,8.2],[-11,12]],24,null,false);
      bar(h,m.plate,[s*168,202,z],[s*155,180,z],13,18,1.09);
    }
  }
  platform(h,m,c);
  return h;
}
