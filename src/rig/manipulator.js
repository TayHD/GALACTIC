import {Quaternion,Vector3} from 'three';
import {joint} from '../machines/b1Limbs.js';
import {child,children,origin} from './skin.js';
import {controls} from './pose.js';

export const orientation=o=>o.getWorldQuaternion(new Quaternion());

// The BX and IG-100 have spherical shoulder bearings and separate
// elbow pins. Use the pin frame for the elbow and the shaft for the wrist.
export function pinnedArm(rig,part,suffix) {
  const ball=child(part,'Shoulder bearing');
  const fore=child(part,'Forearm'),end=child(part,'Wrist bearing');
  const upper=rig.add('shoulder'+suffix,'chest',ball);
  const pivot=child(fore,'Hinge');
  const lower=rig.add('elbow'+suffix,upper,pivot,orientation(pivot));
  const wrist=rig.add('wrist'+suffix,lower,end,orientation(fore));
  rig.attach(ball,upper);
  rig.attach(child(part,'Upper arm'),upper);
  rig.attach(fore,lower);
  rig.attach(end,wrist);
  return wrist;
}

// Orient each grip in equipment axes. An open hand can have its own
// center in the palm, away from the wrist bearing.
export function bindClaw(rig,wrist,suffix,claw,axes,center=claw) {
  const grip=rig.add('grip'+suffix,wrist,center,axes);
  rig.attach(claw,grip);
  for(const [i,digit] of children(claw,'Finger').entries()) {
    const name=['index','middle','outer','thumb'][i];
    const joint=rig.add(name+'_01'+suffix,grip,digit,orientation(digit));
    const tip=child(digit,'Tip');
    rig.attach(digit,joint);
    rig.attach(tip,rig.add(name+'_02'+suffix,joint,tip,orientation(digit)));
  }
}

// Use the current elbow as the pole so neither link flips between the
// display and test poses. The two claws can have different orientations.
// Transform both wrists with one rigid displacement of the held object.
export function reach(rig,suffix,pivot,rotation,translation,hinged=false) {
  const shoulder='shoulder'+suffix,elbow='elbow'+suffix,wrist='wrist'+suffix;
  const a=origin(rig.bone(shoulder)),b=origin(rig.bone(elbow)),c=origin(rig.bone(wrist));
  const target=c.clone().sub(pivot).applyQuaternion(rotation).add(pivot).add(translation);
  const q=orientation(rig.bone(wrist)).premultiply(rotation);
  const upper=b.distanceTo(a),lower=b.distanceTo(c);
  const distance=target.distanceTo(a);
  if(distance>=upper+lower||distance<=Math.abs(upper-lower))throw Error('Out of reach '+wrist);
  const point=new Vector3(...joint(a.toArray(),target.toArray(),upper,lower,b.sub(a).toArray()));
  const {aim,turn}=controls(rig);
  aim(shoulder,elbow,point.clone().sub(a).toArray());
  const direction=target.sub(point);
  if(hinged) {
    // Roll the shoulder to put the pin in the new bend plane, then
    // the elbow only has to turn about its local X axis.
    const axis=point.clone().sub(a).normalize();
    const normal=v=>axis.clone().cross(v).normalize();
    const from=normal(origin(rig.bone(wrist)).sub(point)),to=normal(direction);
    const angle=Math.atan2(axis.dot(from.clone().cross(to)),from.dot(to));
    turn(shoulder,axis.toArray(),angle*180/Math.PI);
  }
  aim(elbow,wrist,direction.toArray());
  const hand=rig.bone(wrist);
  hand.quaternion.copy(orientation(hand.parent).invert().multiply(q));
  hand.updateMatrixWorld(true);
}
