import {group,sides,V} from '../model/geometry.js';
import {chassisScale} from '../model/exportScale.js';
import {b1Head} from '../machines/b1Head.js';
import {b1Arm,b1Legs,joint} from '../machines/b1Limbs.js';
import {trunk,backpack} from '../machines/b1.js';
import {crewMaterials,graspBar} from './droidCrew.js';
import {pedalPitch,pedalCenter,gripAxis,gripCenter} from './stapControls.js';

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
    graspBar(h,m,s,wrist,rotation);
  }
  return b1Head(h,m,{machine:'b1',optic:'none'},[0,1035,61],.064,.409);
}
