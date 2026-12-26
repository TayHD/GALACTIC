import {group,box,panel,cylinder,ring,tube,sides,insetScrew} from './geometry.js';

// Short M5 with a full cheek rest, fixed-height optical tube and forward
// drum. The flared grip is integral to the lower frame.
export function westar(g,m) {
  const butt=group(g,'M5 stock');
  panel(butt,m.stock,[[-219,-40],[-211,-22],[-209,6],[-200,40],[-104,40],
    [-103,-19],[-165,-20],[-183,-35],[-195,-40]],32,2.2);
  box(butt,m.gun,[-112,11,0],[14,62,36],2.2);
  box(butt,m.metal,[-100,26,0],[33,8,18],1.3);
  cylinder(butt,m.metal,[-95,-17,0],5,38,'x');
  const body=group(g,'M5 frame');
  panel(body,m.gun,[[-89,28],[50,28],[62,34],[94,34],[106,23],
    [106,-23],[90,-29],[78,-52],[31,-55],[15,-28],[-87,-25]],30,1.86);
  box(body,m.graphite,[-76,2,0],[38,59,34],1.8);
  tube(body,m.graphite,[[-7,-25,0],[-8,-36,0],[-12,-43,0]],3.6,true);
  tube(body,m.metal,[[-23,-26,1],[-18,-33,1],[-16,-37,1]],1.78);
  panel(body,m.stock,[[-46,-20],[-17,-20],[-14,-32],[-23,-83],[-17,-91],
    [-21,-98],[-53,-93],[-56,-88],[-44,-45]],25,1.43);
  panel(body,m.gun,[[-54,-88],[-19,-92],[-17,-98],[-52,-95]],26,1.03);
  for(const s of sides) {
    const side=group(body,'M5 bolt plate');side.scale.z=s;
    panel(side,m.gun,[[-206,9],[-198,38],[-119,38],[-122,-6],[-137,-14],
      [-163,-14],[-167,-9],[-187,-9]],2,.75,[0,0,18]);
    tube(side,m.metal,[[-207,7,19],[-178,-7,19],[-164,-8,19]],.75);
    box(side,m.graphite,[-177,13,19],[54,2,1],.45);
    for(let i=0;i<5;i++) {
      box(side,m.recess,[-88+6*i,15,18],[3,22,2],1.22);
      box(side,m.metal,[-86+6*i,15,18],[.9,21,1.2],.38);
    }
    box(side,m.stock,[-46,-1,17],[13,17,3],.96);
    box(side,m.metal,[-46,0,19],[8,12,2],.51);
    tube(side,m.metal,[[-36,3,16.84],[6,3,16.84],[16,6,16.84]],.68);
    box(side,m.graphite,[51,0,17],[41,4,3],.55);
    box(side,m.metal,[58,1,18.6],[21,1.75,1.3],.38);
    panel(side,m.stock,[[-39,27],[31,27],[49,35],[84,35],[89,30],[70,10],
      [51,10],[48,14],[10,14],[3,8],[-26,8]],4.3,1,[0,0,18.5]);
    panel(side,m.recess,[[45,21],[57,30],[79,30],[70,21]],2,.46,[0,0,21]);
    for(let j=0;j<3;j++)box(side,m.metal,[-28+j*7,20,21],[3,13,2],.6,[0,0,.44]);
    for(let j=0;j<3;j++)box(side,m.metal,[95,3+j*6.7,16],[8,2,2],.39);
    for(const [x,y] of [[-21,-13],[7,-7],[32,-10],[95,-17]]) {
      cylinder(side,m.graphite,[x,y,18],5,4,'z');
      insetScrew(side,m,[x,y,20.1],'z',3.6);
    }
    panel(side,m.gun,[[-53,-86],[-43,-43],[-42,-29],[-29,-20],[-19,-30],[-23,-89]],1.3,.74,[0,0,14.5]);
    for(let i=0;i<6;i++)box(side,m.graphite,[-34-i*1.7,-41-i*7.5,15.67],[13,2,1.4],.35,[0,0,.19]);
    for(let i=0;i<3;i++)box(side,m.metal,[76+i*5,-14-i*4,18],[2.4,9,2.3],.34,[0,0,-.5]);
  }
  const drum=group(g,'M5 drum',[45,-43,0]);
  cylinder(drum,m.gun,[0,0,0],34,56,'z');
  cylinder(drum,m.stock,[0,0,0],35,41,'z');
  for(const s of sides) {
    const cap=group(drum,'Circular cover');cap.scale.z=s;
    cylinder(cap,m.metal,[0,0,28],32,3,'z');
    cylinder(cap,m.stock,[0,0,30],29,4,'z');
    ring(cap,m.metal,[0,0,32],27,1.3,'z');
    cylinder(cap,m.gun,[0,0,32],26,2,'z');
    box(cap,m.graphite,[0,0,34],[44,19,5],2.24,[0,0,.53]);
    box(cap,m.metal,[0,0,36.6],[30,1.6,1.3],.5,[0,0,.53]);
  }
  const b=group(g,'M5 muzzle shroud',[103,6,0]);
  cylinder(b,m.stock,[9,0,0],21,20,'x',15);
  cylinder(b,m.alloy,[19,0,0],10.1,31,'x');
  cylinder(b,m.graphite,[31,0,0],16,9,'x');
  cylinder(b,m.gun,[65,0,0],18,65,'x');
  cylinder(b,m.metal,[97,0,0],17.6,4,'x',14.6);
  cylinder(b,m.graphite,[100,0,0],12.4,5,'x',10);
  cylinder(b,m.recess,[102,0,0],8.6,2,'x');
  ring(b,m.alloy,[103,0,0],7.4,.8,'x');
  for(let j=0;j<4;j++){
    const relief=group(b,'Shroud relief',[0,0,0],[j*Math.PI/2,0,0]);
    box(relief,m.recess,[66,0,17],[45,11,3],1.5);
    for(const s of sides)tube(relief,m.metal,[[43,s*3,18],[45,s*6,17],[86,s*6,17],[89,s*3,18]],.86);
    box(relief,m.graphite,[66,0,18.44],[35,6.5,1.3],.6);
  }
  const sight=group(g,'M5 optic',[12,56,0]);
  cylinder(sight,m.gun,[0,0,0],9,180,'x');
  cylinder(sight,m.graphite,[0,0,0],11,67,'x');
  for(const s of sides) {
    const tube=group(sight,'Sight barrel');tube.scale.x=s;
    cylinder(tube,m.gun,[66,0,0],9,43,'x',12.7);
    cylinder(tube,m.stock,[88,0,0],12.76,13,'x');
    cylinder(tube,m.metal,[94.8,0,0],12,1.72,'x');
    cylinder(tube,m.tinted,[96,0,0],10.66,1.64,'x');
    for(const x of [28,39,80])cylinder(tube,m.metal,[x,0,0],x===80?12.87:11.7,3,'x');
    panel(tube,m.gun,[[0,-9],[13,-9],[20,-27],[-6,-27]],13,1,[-24,-1,0]);
  }
  cylinder(sight,m.graphite,[0,0,0],11,27,'z');
  for(const s of sides)insetScrew(sight,m,[0,0,s*14],'z',6);
  box(sight,m.gun,[0,11,0],[19,7,19],1.8);
  g.userData.grip=[-34,-44,0];
}
