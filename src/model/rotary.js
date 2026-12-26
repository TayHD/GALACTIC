import {group,box,panel,cylinder,ring,tube,sides,insetScrew,tau} from './geometry.js';

function sleeve(g,m,x0,x1,r,r2=r) {
  cylinder(g,m,[(x0+x1)*.5,0,0],r,x1-x0,'x',r2,40);
}

function casing(g,m) {
  const motor=group(g,'Rear drive housing');
  sleeve(motor,m.metal,-16,38,16,24);
  sleeve(motor,m.gun,19,147,37,42);
  sleeve(motor,m.stock,25,137,39.4,43);
  for(let i=0;i<7;i++) {
    sleeve(motor,m.bolt,40+i*12,49+i*12,40.8+i*.32);
    sleeve(motor,m.graphite,49+i*12,52+i*12,41+i*.32);
  }
  for(const x of [23,133,147])sleeve(motor,m.gun,x-4,x+4,44);
  // Side cheeks cover the lower part of the ribbed ochre insert.
  for(const s of sides) {
    const side=group(motor,'Skid');
    side.scale.z=s;
    panel(side,m.stock,[[19,5],[145,8],[151,-16],[122,-36],[37,-36],[19,-21]],6,1.4,[0,0,36]);
    panel(side,m.gun,[[130,-20],[147,-15],[147,-49],[15,-49],[-20,-41],
      [-44,-33],[-38,-22],[21,-39],[115,-39]],7,1.2,[0,0,31]);
    for(const x of [21,106,132]) insetScrew(side,m,[x,-43,36],'z',3.3);
    box(side,m.metal,[71,-13,40],[63,7,3],.74);
  }
  box(motor,m.gun,[60,-44,0],[8,8,64],1.3);
  box(motor,m.gun,[26,-42,0],[7,7,64],.83);
  box(motor,m.metal,[101,-44,0],[7,7,64],.83);
  const grip=group(g,'Rear grip',[-32,5,0],[0,0,.55]);
  cylinder(grip,m.stock,[0,0,0],11.7,67,'y');
  for(let j=-4;j<=4;j++)cylinder(grip,m.graphite,[0,5.7*j,0],12.17,2);
  for(const i of sides)box(grip,m.gun,[0,i*34,0],[27,9,52],1.7);
  box(grip,m.metal,[5,40,0],[11,4,41],.71);
  for(const s of sides) {
    box(grip,m.gun,[1,0,s*24],[9,73,6],1.52);
    cylinder(grip,m.bolt,[0,-34,s*30],4.1,7,'z');
    insetScrew(grip,m,[0,31,s*28],'z',3);
  }
}

function bridge(g,m) {
  const bracket=group(g,'Transverse grip',[151,80,0]);
  for(const s of sides) {
    const side=group(bracket,'Bridge upright');
    side.scale.z=s;
    panel(side,m.gun,[[-12,-12],[-10,0],[-5,8],[6,8],[12,-2],[7,-25],
      [7,-106],[15,-116],[6,-128],[-13,-128],[-17,-116],[-7,-106],[-7,-30]],9,1.33,[0,0,50]);
    box(side,m.metal,[0,-63,55],[6,73,3],.8);
    cylinder(side,m.gun,[0,0,50],12,17,'z');
    cylinder(side,m.bolt,[0,0,59],6.2,3,'z');
    insetScrew(side,m,[0,-113,56],'z',5.7);
  }
  cylinder(bracket,m.stock,[0,0,0],10.7,97,'z');
  for(let j=-6;j<=6;j++)ring(bracket,m.graphite,[0,0,j*6],10.65,1.2,'z',20);
  const bell=group(g,'Perforated shroud');
  sleeve(bell,m.gun,154,264,39,44);
  for(let j=0;j<12;j++) {
    const face=group(bell,'Vent row',[0,0,0],[tau*j/12,0,0]);
    for(let i=0;i<4;i++) {
      const x=174+23*i,z=39+(x-154)/22;
      cylinder(face,m.metal,[x,0,z-.4],7,1.3,'z',7,16);
      cylinder(face,m.recess,[x,0,z+.38],5.38,1.3,'z',5.38,16);
    }
  }
  box(bell,m.gun,[207,38,0],[93,14,18],1.3);
  for(const s of sides) {
    box(bell,m.graphite,[216,-10,42*s],[56,29,8],1.72);
    box(bell,m.metal,[216,-10,46*s],[44,20,2],.95);
    for(const x of [198,234])insetScrew(bell,m,[x,-10,s*48],'z',2.3);
  }
  for(const x of [159,263,275,301]) {
    sleeve(bell,m.gun,x-6,x+6,x===159?44:52);
    ring(bell,m.metal,[x+6,0,0],x===159?42:49,1.52,'x');
  }
}

function cluster(g,m) {
  const rotor=group(g,'Rotary cluster',[302,0,0]);
  sleeve(rotor,m.gun,0,202,25);
  for(let i=0;i<14;i++)sleeve(rotor,m.bolt,3+14*i,12+14*i,26.7);
  for(let i=0;i<6;i++) {
    const a=tau*(i+.5)/6;
    const barrel=group(rotor,'Emitter',[0,37*Math.sin(a),37*Math.cos(a)]);
    sleeve(barrel,m.metal,-6,256,9.2);
    for(const [x,w,r] of [[4,19,12],[22,4,11.5],[191,9,11.9],[214,10,12.8],[237,19,11.6]]) {
      sleeve(barrel,m.gun,x,x+w,r);
    }
    ring(barrel,m.metal,[253,0,0],11.67,1.3,'x',18);
    sleeve(barrel,m.recess,256,257,8.35);
    ring(barrel,m.graphite,[257,0,0],6,1.18,'x',20);
  }
  sleeve(rotor,m.gun,200,215,51.5);
  for(const x of [201,214])ring(rotor,m.metal,[x,0,0],50.7,1.9,'x');
  sleeve(rotor,m.graphite,215,218,19.2);
  sleeve(rotor,m.bolt,218,221,13.4);
  sleeve(rotor,m.stock,221,222,9.4);
  const top=group(g,'Bridge rail');
  box(top,m.gun,[387,49,0],[265,14,23],1.8);
  for(const x of [306,500])panel(top,m.stock,[[x-22,52],[x-17,68],[x+5,68],[x+20,52]],16,1.54);
  box(top,m.graphite,[405,56,0],[148,3,11],.82);
  for(const s of sides)tube(top,m.metal,[[283,47,s*16],[300,50,s*13],[482,50,s*13],[510,44,s*15]],2);
}

export function rotary(root,m) {
  const weapon=group(root,'Z-6 rotary cannon',[-92,653,180],[0,-.13,-.2]);
  weapon.userData.grip=[-32,5,0];
  weapon.userData.support=[151,80,0];
  casing(weapon,m);
  bridge(weapon,m);
  cluster(weapon,m);
  return weapon;
}
