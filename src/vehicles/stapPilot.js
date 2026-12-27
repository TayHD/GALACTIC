import {group,box,cylinder,sides,V} from '../model/geometry.js';
import {chassisScale} from '../model/exportScale.js';
import {bar} from '../machines/hardware.js';
import {b1Head} from '../machines/b1Head.js';
import {b1Arm,b1Legs,joint} from '../machines/b1Limbs.js';
import {trunk,backpack} from '../machines/b1.js';
import {crewMaterials} from './droidCrew.js';
import {pedalPitch,pedalCenter,gripAxis,gripCenter} from './stapControls.js';

// Keep each knuckle in a plane normal to the handgrip. The wrist
// attachment uses the same frame as the palm and the handle sleeve.
function grasp(g,m,s,wrist,rotation) {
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

export function pilot(g,c) {
  const scale=chassisScale('b1')/chassisScale('stap');
  const h=group(g,'STAP pilot',[0,872-559*scale,-454+10*scale]);
  h.scale.setScalar(scale);
  const m=crewMaterials(c);
  const local=p=>V(...p).sub(h.position).divideScalar(scale);
  const ankle=s=>local(pedalCenter(s)).add(V(0,62.22,-40.75).applyAxisAngle(V(1,0,0),pedalPitch)).toArray();
  const hip=s=>[s*70,559,-10];
  const knee=s=>joint(hip(s),ankle(s),257,278,[s*.31,0,1]);
  b1Legs(h,m,{ankle,knee,yaw:0,pitch:pedalPitch});
  trunk(h,m,true);
  if(c.crew==='pack')backpack(h,m,{machine:'b1',pack:'receiver'});
  for(const s of sides) {
    const rotation=gripAxis(s);
    const wrist=local(gripCenter(s)).add(V(0,17,-43).applyQuaternion(rotation)).toArray();
    b1Arm(h,m,s,wrist,[s*.66,-.64,-.94],false,[112,868,-7]);
    grasp(h,m,s,wrist,rotation);
  }
  return b1Head(h,m,{machine:'b1',optic:'none'},[0,1035,61],.064,.409);
}
