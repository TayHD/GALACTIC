import {group,box,cylinder,ellipsoid,sides} from '../model/geometry.js';
import {makeMaterials} from '../model/materials.js';
import {tooling,bar} from '../machines/hardware.js';
import {b1Arm,b1Legs} from '../machines/b1Limbs.js';
import {b1Head} from '../machines/b1Head.js';
import {trunk} from '../machines/b1.js';

// Crew shares the infantry geometry. Material names must remain distinct
// when the vehicle is batched for display or baked to a GLB.
export function crewMaterials(config) {
  const m=tooling(makeMaterials(config));
  for(const mat of Object.values(m))mat.name='Crew '+mat.name;
  return m;
}
export function curledHand(g,m,s,wrist,rot=[0,0,0]) {
  const h=group(g,'Hand',wrist,rot);
  box(h,m.skin,[0,0,17],[39,18,37],2);
  box(h,m.edge,[0,9,16],[31,6,28],1.4);
  for(const i of [-1,0,1]) {
    const digit=group(h,'Claw',[i*14,0,32],[0,i*.088,0]);
    bar(digit,m.skin,[0,0,0],[0,-3,17],11,11,1.5,[0,1,0]);
    bar(digit,m.skin,[0,-3,17],[0,-22,25],10,10,1.5);
    bar(digit,m.edge,[0,-22,25],[0,-29,13],9,10,1.3);
    for(const [y,z] of [[-2,16],[-21,24]])cylinder(digit,m.under,[0,y,z],4.1,12,'x',4.1,10);
  }
  bar(h,m.under,[-s*9,-3,13],[-s*24,-18,15],13,11,1.76);
  bar(h,m.skin,[-s*24,-18,15],[-s*24,-27,30],11,12,1.7);
  return h;
}
export function b1Commander(g,config,scale=.31) {
  const captain=group(g,'B1 commander',[0,-668*scale,-1]);
  captain.scale.setScalar(scale);
  const m=crewMaterials(config);
  b1Head(captain,m,{machine:'b1',optic:'aerial'},[0,1034,12],.21,.329);
  trunk(captain,m,true);
  for(const s of sides) {
    const wrist=[s*174,766.6,192];
    b1Arm(captain,m,s,wrist,[s*1,-.62,-.26],false,[111,868,-7]);
    curledHand(captain,m,s,wrist,[.16,s*.43,0]);
  }
  return captain;
}
