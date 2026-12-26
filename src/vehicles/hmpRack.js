import {box,cylinder,group,panel,ring,sides} from '../model/geometry.js';
import {chassisScale} from '../model/exportScale.js';
import {rivet} from './chassis.js';
import {crewMaterials} from './droidCrew.js';
import {stowedB1,soleDrop} from './stowedB1.js';

// Provisional open cradle based on the ImageGen three-view design study.
// Each local +Z points away from the keel. The two banks face opposite
// directions and each cross pin stays parallel to the longitudinal rail.
const spacing=102;
const seatHeight=-173;

function carriage(g,m) {
  const slide=group(g,'Suspension rail');
  box(slide,m.under,[0,0,0],[602,20,38],2.1);
  box(slide,m.edge,[0,8,0],[586,10,33],1.8);
  for(const d of sides) {
    const socket=group(slide,'Docking shoe',[d*174,19,0]);
    box(socket,m.bearing,[0,4,0],[73,45,56],2.5);
    box(socket,m.black,[0,3,0],[79,16,60],2);
    box(socket,m.amber,[0,3,30],[11,3,2]);
    for(const x of [-33,33])rivet(socket,m,[x,3,30],1.7);
    box(slide,m.indigo,[d*294,0,0],[29,27,43],2.5);
    box(slide,m.edge,[d*280,0,21],[31,9,6],1.8);
    rivet(slide,m,[d*287,0,24],3);
    for(let j=0;j<4;j++) {
      const x=(j-1.5)*137;
      box(slide,m.skin,[x,0,d*19],[135,16,3],1);
      box(slide,m.under,[x,0,d*21],[94,5,2],.95);
      for(const i of sides)rivet(slide,m,[x+i*58,0,21*d],1.75);
    }
  }
  return slide;
}

function hanger(g,m,x) {
  const fixed=group(g,'Cradle mount',[x,-27,0]);
  for(const d of sides)box(fixed,m.bearing,[d*23,12,0],[9,33,21],1.9);
  cylinder(fixed,m.pin,[0,0,0],6,58,'x',6,16);
  const hook=group(fixed,'Cradle');
  // Keep the saddle, contact pads and passenger in the same calibrated
  // infantry frame. The cross pin stays fixed in vehicle coordinates.
  hook.scale.setScalar(chassisScale('b1'));
  cylinder(hook,m.under,[0,0,0],10,33,'x',10,18);
  box(hook,m.bearing,[0,-8,-1],[27,19,14],2);
  box(hook,m.black,[0,0,9],[15,9,4],1.15);
  box(hook,m.amber,[0,0,11],[9,4,2],.9);
  // Extrude the complete J section. Keep the blue side rails outside
  // the bearing pads. The folded feet rest on the two raised pads.
  const section=[
    [-6,-15],[3,-15],[3,-158],[5,-165],[11,-171],[18,-175],
    [88,-175],[95,-172],[99,-165],[100,-158],[106,-158],
    [108,-163],[106,-173],[101,-180],[92,-184],[16,-184],
    [6,-181],[-2,-174],[-6,-163]
  ].map(([z,y])=>[-z,y]);
  const support=group(hook,'Transit saddle');
  panel(support,m.edge,section,61,.95,[0,0,0],[0,Math.PI/2,0]);
  for(const d of sides) {
    panel(support,m.blue,section,6,.72,[d*34,0,0],[0,Math.PI/2,0]);
    for(const [z,y] of [[-1,-33],[-1,-94],[-1,-155],[103,-165],[90,-179]]) {
      rivet(support,m,[d*37,y,z],2,'x',m.bearing);
    }
    box(support,m.black,[d*18,seatHeight-1.5,63],[19,3,49],1);
    box(support,m.black,[d*12,-77,4.8],[12,24,5.05],1);
  }
  cylinder(support,m.bearing,[0,-48,-7],15,5,'z',15,24);
  cylinder(support,m.edge,[0,-48,-11],9,4,'z',9,12);
  ring(support,m.black,[0,-48,-10],11,1.13,'z',24);
  return hook;
}

export function hmpRack(frame,m,config,exportScale) {
  if(!config.bay||config.bay==='none')return;
  const crew=config.bay==='b1'?stowedB1(crewMaterials(config)):null;
  for(const s of sides) {
    const rack=group(frame,s<0?'Right transit rail':'Left transit rail',[s*149,-115,-91],[0,s*Math.PI/2,0]);
    carriage(rack,m);
    for(let i=0;i<6;i++) {
      const hook=hanger(rack,m,(i-2.5)*spacing);
      if(!crew)continue;
      const passenger=crew.clone();
      // Preserve the full-size infantry units when exporting the hull.
      passenger.scale.setScalar(1/exportScale);
      passenger.position.set(0,seatHeight+soleDrop/exportScale,28.63);
      hook.add(passenger);
    }
  }
}
