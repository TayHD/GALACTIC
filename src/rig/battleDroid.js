import {Euler,Quaternion,Vector3} from 'three';
import {createMachine} from '../machines/index.js';
import {joint} from '../machines/b1Limbs.js';
import {Binding,child,children,origin} from './skin.js';
import {controls} from './pose.js';

const orientation=o=>o.getWorldQuaternion(new Quaternion());
const sides=[['Right','_r'],['Left','_l']];

export function battleDroidProfile(config) {
  const observer=config.weapon==='binocs';
  return {
    name:'B1 linkage',build:rigBattleDroid,
    poses:[['bind','Bind pose'],['step','Knee lift'],['aim',observer?'Look left':'Raise weapon'],['release','Open claw']],
    hint:'Rigid hinges and finger links · The carried equipment follows the right grip. Check the left grip after retargeting.'
  };
}

function leg(rig,part,suffix) {
  const [hip,knee]=children(part,'Hinge');
  const foot=child(part,'Pedal');
  const upper=rig.add('hip'+suffix,'pelvis',hip);
  const lower=rig.add('knee'+suffix,upper,knee);
  const pedal=rig.add('ankle'+suffix,lower,foot,orientation(foot));
  rig.attach(hip,upper);
  rig.attach(child(part,'Upper leg'),upper);
  rig.attach(knee,lower);
  rig.attach(child(part,'Lower leg'),lower);
  rig.attach(foot,pedal);
}

function arm(rig,part,claw,suffix,weapon) {
  const shoulder=child(part,'Hinge');
  const fore=child(part,'Forked forearm');
  const [elbow,wrist]=children(fore,'Hinge');
  const upper=rig.add('shoulder'+suffix,'chest',shoulder);
  const lower=rig.add('elbow'+suffix,upper,elbow,orientation(elbow));
  const hand=rig.add('wrist'+suffix,lower,wrist,orientation(wrist));
  // A grip uses equipment axes, so a separate GLB can be located at
  // that socket without any additional hand-roll correction.
  const grip=rig.add('grip'+suffix,hand,claw,orientation(weapon));
  rig.attach(shoulder,upper);
  rig.attach(child(part,'Upper arm'),upper);
  rig.attach(fore,lower);
  rig.attach(wrist,hand);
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
function reach(rig,suffix,pivot,rotation,translation) {
  const shoulder='shoulder'+suffix,elbow='elbow'+suffix,wrist='wrist'+suffix;
  const a=origin(rig.bone(shoulder)),b=origin(rig.bone(elbow)),c=origin(rig.bone(wrist));
  const target=c.clone().sub(pivot).applyQuaternion(rotation).add(pivot).add(translation);
  const q=orientation(rig.bone(wrist)).premultiply(rotation);
  const upper=b.distanceTo(a),lower=b.distanceTo(c);
  const distance=target.distanceTo(a);
  if(distance>=upper+lower||distance<=Math.abs(upper-lower))throw Error('Out of reach '+wrist);
  const point=new Vector3(...joint(a.toArray(),target.toArray(),upper,lower,b.sub(a).toArray()));
  const {aim}=controls(rig);
  aim(shoulder,elbow,point.clone().sub(a).toArray());
  aim(elbow,wrist,target.sub(point).toArray());
  const hand=rig.bone(wrist);
  hand.quaternion.copy(orientation(hand.parent).invert().multiply(q));
  hand.updateMatrixWorld(true);
}

function check(rig,config,pose) {
  const observer=config.weapon==='binocs',rocket=config.weapon==='e60r';
  const {turn}=controls(rig);
  if(pose==='step') {
    turn('hip_l',[1,0,0],-34);
    turn('knee_l',[1,0,0],69);
    turn('ankle_l',[1,0,0],-32);
    turn('chest',[1,0,0],4);
    if(!observer)turn('head',[0,1,0],-18);
  } else if(pose==='aim') {
    const pivot=origin(rig.bone(observer?'head':'grip_r'));
    const q=new Quaternion().setFromEuler(observer?new Euler(0,.28,0):
      rocket?new Euler(-.08,0,0):new Euler(-.08,-.17,.21));
    const lift=observer?new Vector3():rocket?new Vector3(-12,33,8):new Vector3(1,105,27);
    if(observer)rig.bone('head').quaternion.premultiply(q);
    else turn('head',[0,1,0],rocket?-8:19);
    for(const [,suffix] of sides)reach(rig,suffix,pivot,q,lift);
  } else if(pose==='release') {
    const offset=observer?new Vector3(94,-46,-5):rocket?new Vector3(59,-79,-4):new Vector3(42,-68,-16);
    reach(rig,'_l',origin(rig.bone('wrist_l')),new Quaternion(),offset);
    const axis=observer?[0,0,1]:rocket?[0,1,0]:[1,0,0];
    for(const name of ['index','middle','outer','thumb']) {
      const sign=(name==='thumb'?-1:1)*(observer?-1:1);
      rig.bone(name+'_01_l').rotateOnAxis(new Vector3(...axis),sign*.34);
      rig.bone(name+'_02_l').rotateOnAxis(new Vector3(...axis),sign*.63);
    }
  }
  rig.bones[0].updateMatrixWorld(true);
}

function rigBattleDroid(config) {
  const subject=createMachine(config);
  const {model,head,weapon}=subject;
  const rig=new Binding(model,battleDroidProfile(config).name);
  const torso=child(model,'B1 torso'),hips=child(torso,'Hip carriage');
  const waist=child(torso,'Waist linkage'),neck=child(model,'Cervical actuator');
  rig.attach(hips,rig.add('pelvis','root',child(hips,'Hinge')));
  rig.attach(waist,rig.add('chest','pelvis',child(waist,'Waist bearing')));
  rig.attach(child(waist,'Keel'),'pelvis');
  rig.attach(child(torso,'Chest casting'),'chest');
  rig.attach(neck,rig.add('neck','chest',neck));
  rig.attach(head,rig.add('head','neck',head));
  for(const item of ['Dorsal receiver','Rifle carrier']) {
    const fitting=child(model,item);
    if(fitting)rig.attach(fitting,'chest');
  }
  const hands=weapon.children.filter(o=>['Manipulator','Support claw','Observer claw'].includes(o.name));
  for(const [i,[side,suffix]] of sides.entries()) {
    leg(rig,child(model,side+' leg'),suffix);
    arm(rig,child(model,side+' arm'),hands[i],suffix,weapon);
  }
  rig.attach(weapon,'grip_r');
  rig.testPose=pose=>check(rig,config,pose);
  return {...subject,rig};
}
