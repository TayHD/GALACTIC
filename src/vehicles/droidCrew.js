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

// Keep each knuckle in a plane normal to the handgrip. The wrist
// attachment uses the same frame as the palm and the handle sleeve.
export function graspBar(g,m,s,wrist,rotation) {
  const h=group(g,'Hand',wrist);
  h.quaternion.copy(rotation);
  box(h,m.skin,[0,0,14],[39,18,35],2);
  box(h,m.edge,[0,9,16],[31,6,27],1.4);
  function finger(x,angles) {
    const d=group(h,'Claw',[x,-17,43]);
    let last;
    for(const a of angles) {
      const p=[0,17.06*Math.cos(a),17.06*Math.sin(a)];
      if(last)bar(d,m.skin,last,p,10.9,11,1.34,[1,0,0]);
      cylinder(d,m.under,p,5.26,11.7,'x',5.26,12);
      last=p;
    }
  }
  for(const x of [-13,0,13])finger(x,[-.77,-.064,.632,1.33,2.02,2.75]);
  bar(h,m.skin,[-s*9,0,10],[-s*21,-9,28],12,12,1.67,[1,0,0]);
  finger(-s*21,[-1.1,-1.83,-2.55,-3.26]);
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
    b1Arm(captain,m,s,wrist,[s,-.62,-.26],false,[111,868,-7]);
    curledHand(captain,m,s,wrist,[.16,s*.43,0]);
  }
  return captain;
}
