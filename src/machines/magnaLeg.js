import {box,cylinder,group,loft,panel,ring,sides,surface,tube} from '../model/geometry.js';
import {bar,linkage,pivot,shaft,strut} from './hardware.js';

// The ankle axle is well above the walking surface. The solid wedge
// behind the front hinge carries the weight on the rear pad.
function foot(g,m,ankle,s) {
  const shoe=group(g,'Walk pad',ankle,[0,s*.123,0]);
  const pin=group(shoe,'Ankle axle');
  pivot(pin,m,[0,0,0],18,52,m.bearing,2);
  const sole=group(shoe,'Heel pad');
  box(sole,m.under,[0,-151,16],[66,8,118],1.5);
  box(sole,m.bearing,[0,-150,78],[61,8,34],1);
  loft(sole,m.skin,[[-148,35,70,0,24,.38],[-138,37,71,0,24,.36],
    [-99,34,71,0,24,.39],[-80,31,57,0,24,.52],[-62,28,37,0,24,.48],
    [-39,26,24,0,18,.48],[-24,24,17,0,15,.5]],null,28);
  bar(sole,m.edge,[0,-15,14],[0,-99,96],51,14,2.4);
  for(const d of sides) {
    const side=group(sole,'Heel brace',[d*27,0,0]);
    panel(side,m.skin,[[26,-127],[26,-102],[16,-20],[7,0],[-4,0],[-6,-16],
      [-17,-85],[-10,-127]],7,1.2,null,[0,Math.PI/2,0]);
    tube(sole,m.edge,[[d*29,-35,24],[d*32,-69,57],[d*33,-95,88],[d*31,-113,98]],2.1);
    shaft(sole,m.pin,[d*21,-7,-13],[d*22,-99,-35],4.61);
    shaft(sole,m.bearing,[d*21,-37,-20],[d*22,-92,-33],7.7);
    cylinder(side,m.edge,[d*3,0,0],14,5,'x',14,24);
  }
  const toe=group(shoe,'Toe tip',[0,-125,103]);
  cylinder(toe,m.bearing,[0,0,0],13,59,'x');
  loft(toe,m.skin,[[-24,33,38,0,37,.5],[-17,35,38,0,37,.46],
    [-9,34,34,0,34,.48],[9,30,23,0,20,.52],[23,24,9,0,8,.7]],null,36);
  box(toe,m.under,[0,-26,36],[62,8,69],1.2);
  for(const d of sides) {
    cylinder(toe,m.edge,[d*31,0,0],9,6,'x',9,24);
    ring(toe,m.under,[d*34,0,0],6,1.4,'x',16);
  }
}

export function magnaLeg(g,m,s) {
  const h=group(g,s<0?'Right leg':'Left leg');
  const hip=[s*76,636,-12],knee=[s*136,374,40+s*21],ankle=[s*148,155,-23+s*41];
  pivot(group(h,'Hip bearing',hip),m,[0,0,0],39,43,m.bearing,1);
  const [thigh,l]=linkage(h,'Upper leg',knee,hip);
  shaft(thigh,m.under,[0,23,0],[0,l-22,0],18,18);
  // The two cast thigh sections leave the cylinder visible at midspan.
  loft(thigh,m.skin,[[32,19,29],[54,21,48],[l-153,24,53],[l-121,23,49],[l-105,16,39]],
    ([x,y,z],{j,c})=>[x,y+(j>=3?-36:9)*Math.abs(c),z],38);
  loft(thigh,m.skin,[[l-137,15,22],[l-108,22,34],[l-65,27,43],[l-16,29,51],
    [l+12,27,48],[l+35,21,37],[l+47,12,22]],
    ([x,y,z],{j,c})=>{
      // Relieve the inside rim where it passes the pelvic wing.
      const rim=-11+.24*(y-l),offset=s*x+(j<2?6:2)-rim;
      const lateral=rim+.5*(offset+Math.hypot(offset,3));
      return [s*lateral,y+(j<=1?22:-7)*(1-Math.abs(c)),z];
    },38);
  for(const d of sides) {
    strut(thigh,m,[s*12,l-73,d*27],[s*9,50,d*24],7,.56,m.bearing);
    tube(thigh,m.edge,[[s*15,62,d*27],[s*21,103,d*26],[s*23,l-105,d*25]],1.5);
  }
  const brace=group(thigh,'Lateral linkage',[s*24,l-39,0]);
  cylinder(brace,m.edge,[0,0,0],19,12,'x');
  cylinder(brace,m.under,[s*7,0,0],13,3,'x');
  bar(brace,m.edge,[s*4,-3,-2],[s*3,-84,-11],14,11,1.83);
  const crown=group(thigh,'Knee guard');
  for(const d of sides)bar(crown,m.bearing,[d*19,24,7],[d*19,46,48],6,10,1.15);
  const profile=(u,v)=>{
    const a=u*2-1;
    const x=a*(17+8*Math.sin(Math.PI*v));
    const y=5+v*92+v**4*23*Math.abs(a);
    return [x,y,59-.027*x*x-.137*Math.abs(y-17)];
  };
  surface(crown,m.skin,24,17,profile);
  const line=t=>Array.from({length:18},(_,i)=>profile(t,i/17));
  for(const u of [0,1])tube(crown,m.edge,line(u),1.78);
  tube(crown,m.under,Array.from({length:25},(_,i)=>profile(i/24,1)),1.75);
  bar(crown,m.under,[0,19,50],[0,90,42],19,8,1.42);
  for(const side of sides)cylinder(crown,m.bearing,[side*13,27,53],2.86,4,'z',2.86,12);
  const bearing=group(h,'Knee bearing',knee);
  pivot(bearing,m,[0,0,0],31,58,m.under,2);
  for(const d of sides) {
    cylinder(bearing,m.edge,[d*30,0,0],27,6,'x',26,28);
    cylinder(bearing,m.bearing,[d*33,0,0],20,4,'x',20,28);
    ring(bearing,m.under,[d*34.7,0,0],18,1.32,'x',24);
  }
  const [shin,d]=linkage(h,'Lower leg',ankle,knee);
  cylinder(shin,m.black,[0,d*.5,0],14,d-32);
  loft(shin,m.skin,[[17,16,26],[37,18,29],[108,27,35],[d-78,29,39],[d-49,26,39],[d-35,21,32]],
    ([x,y,z],{j,c})=>[x,y+(j>3?-15:6)*c,z],32);
  strut(shin,m,[0,d-44,-31],[0,19,-21],8,.37,m.bearing);
  for(const side of sides) {
    shaft(shin,m.bearing,[side*18,22,-5],[side*20,d-20,-12],5,6);
    bar(shin,m.edge,[side*21,d-69,-7],[side*22,d-21,4],6,17,1.4);
    tube(shin,m.edge,[[side*14,25,16],[side*22,109,21],[side*21,d-64,25],[side*15,d-43,29]],1.48);
  }
  foot(h,m,ankle,s);
}
