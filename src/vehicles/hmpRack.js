import {box,cylinder,group,ring,sides,tube} from '../model/geometry.js';
import {chassisScale} from '../model/exportScale.js';
import {axial,bar} from '../machines/hardware.js';
import {rivet} from './chassis.js';
import {crewMaterials} from './droidCrew.js';
import {stowedB1,soleDrop} from './stowedB1.js';

// Aft-facing saddles. The rail still runs along local X, with station
// numbers increasing in opposite directions on the two sides.
const spacing=154;
const seatHeight=-173;

function carriage(g,m) {
  const slide=group(g,'Suspension rail');
  const beam=group(slide,'Tubular spar',[0,0,0],[0,Math.PI/2,0]);
  cylinder(beam,m.under,[0,0,0],32,862,'z',32,36);
  for(let i=-3;i<3;i++) {
    const x=(i+.5)*142;
    cylinder(beam,m.skin,[0,0,x],34,137,'z',34,36);
    ring(beam,m.edge,[0,0,x-66],33,2,'z',36);
    for(const s of sides) {
      box(beam,m.edge,[s*32,0,x],[5,12,121],1);
      for(const d of sides)rivet(beam,m,[s*35,0,x+d*54],2,'x');
    }
  }
  for(const s of sides) {
    const shoe=group(slide,'Docking shoe',[s*253,0,0]);
    box(shoe,m.bearing,[0,51,0],[68,56,52],2);
    box(shoe,m.indigo,[0,63,0],[75,18,57],1.71);
    box(shoe,m.amber,[0,57,30],[19,3,2]);
    for(const x of [-26,26])rivet(shoe,m,[x,63,29],2);
    cylinder(shoe,m.edge,[0,0,0],36,65,'x',36,32);
    for(const x of [-28,28])ring(shoe,m.under,[x,0,0],36,2,'x',32);
    const end=group(beam,'Rail stop',[0,0,s*424],[0,s<0?Math.PI:0,0]);
    axial(end,m.edge,[[-8,33],[-4,37],[8,36],[14,27],[16,17],[22,15]],32);
    ring(end,m.pin,[0,0,13],26,2.6,'z',32);
    cylinder(end,m.indigo,[0,0,23],11,3,'z',11,20);
  }
}

function guard(g,m) {
  // The round plate stays on the rail, ahead of the moving clamp.
  const plate=group(g,'Cradle plate',[0,-112,-21],[0,Math.PI,0]);
  axial(plate,m.edge,[[-8,33],[-6,74],[-2,82],[2,83],[5,77],[6,34]],42);
  cylinder(plate,m.skin,[0,0,6],73,2,'z',73,40);
  ring(plate,m.bearing,[0,0,7],70,1.29,'z',40);
  cylinder(plate,m.under,[0,0,9],36,6,'z',35,32);
  cylinder(plate,m.indigo,[0,0,12],31,3,'z',31,32);
  ring(plate,m.pin,[0,0,10],33,1.05,'z',32);
  for(let i=0;i<8;i++){
    const a=Math.PI*i/4;
    rivet(plate,m,[62*Math.cos(a),62*Math.sin(a),7.5],1.65);
  }
  for(const d of sides) {
    bar(g,m.bearing,[d*15,24,-22],[d*15,-52,-21],8,10,1);
    bar(g,m.edge,[d*20,0,0],[d*17,2,-22],7,7,1);
    box(g,m.under,[d*19,7,0],[8,25,17],1.46);
    rivet(g,m,[d*24,1,0],3.49,'x');
  }
}

function hanger(g,m,x,side) {
  const fixed=group(g,'Cradle mount',[x,-54,0],[0,side*Math.PI/2,0]);
  guard(fixed,m);
  cylinder(fixed,m.pin,[0,0,0],5.2,48,'x',5.2,20);
  const hook=group(fixed,'Cradle');
  // Keep the moving hanger and the contact pads in infantry coordinates.
  hook.scale.setScalar(chassisScale('b1'));
  axial(group(hook,'Cross sleeve',[0,0,0],[0,Math.PI/2,0]),m.under,
    [[-12,10],[12,10],[12,5.3],[-12,5.3],[-12,10]],20,null,false);
  const support=group(hook,'Transit saddle');
  box(support,m.bearing,[0,-13,0],[24,11,13],1.65);
  for(const d of sides) {
    const x=d*18;
    tube(support,m.edge,[[d*8,-12,0],[x,-20,0],[x,-43,0],[x,-133,0],[x,-166,0],
      [x,-177,7],[x,-180,22],[x,-180,61],[x,-179,77],[x,-177,86]],3.55,false,10);
    for(const y of [-42,-121,-155])cylinder(support,m.bearing,[x,y,0],4.82,10,'y',4.82,14);
    box(support,m.black,[x,seatHeight-1.5,63],[19,3,49],1);
    box(support,m.black,[d*12,-77,4.8],[12,24,5.05],1);
  }
  box(support,m.bearing,[0,-77,-.48],[43,19,6],1.26);
  box(support,m.blue,[0,-180,63],[46,8,55],1.82);
  for(const z of [14,54,79])cylinder(support,m.edge,[0,-180,z],3.51,52,'x',3.51,16);
  return hook;
}

export function hmpRack(frame,m,config,exportScale) {
  if(!config.bay||config.bay==='none')return;
  const crew=config.bay==='b1'?stowedB1(crewMaterials(config)):null;
  for(const s of sides) {
    const rack=group(frame,s<0?'Right transit rail':'Left transit rail',[s*167,-143,-152],[0,s*Math.PI/2,0]);
    carriage(rack,m);
    for(let i=0;i<6;i++) {
      const hook=hanger(rack,m,(i-2.5)*spacing,s);
      if(!crew)continue;
      const passenger=crew.clone();
      passenger.scale.setScalar(1/exportScale);
      passenger.position.set(0,seatHeight+soleDrop/exportScale,28.63);
      hook.add(passenger);
    }
  }
}
