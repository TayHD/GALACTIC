import {Quaternion} from 'three';
import {createMachine} from '../machines/index.js';
import {Binding,along,child,children,xyz} from './skin.js';
import {controls} from './pose.js';

const orientation=o=>o.getWorldQuaternion(new Quaternion());
const sides=[['Right','_r',-1],['Left','_l',1]];
const hasHand=part=>part!=='acm'&&part!=='ha';
const fingers=['index','middle','outer','thumb'];

export function superBattleDroidProfile(config) {
  const right=hasHand(config.weapon),left=hasHand(config.leftArm);
  const type=right?(left?'both hands':'right hand'):(left?'left hand':'gun arms');
  const poses=[['bind','Bind pose'],['step','Knee lift'],['target','Track target']];
  if(left||right)poses.push(['grip','Flex hands']);
  return {
    name:'B2 · '+type,build:rigSuperBattleDroid,poses,
    hint:'The sensors follow the chest. Each gun arm replaces the wrist and fingers on that side.'
  };
}

function leg(rig,part,suffix) {
  const hip=child(part,'Hip bearing'),knee=child(part,'Knee bearing'),foot=child(part,'Foot');
  const upper=rig.add('hip'+suffix,'pelvis',hip);
  const lower=rig.add('knee'+suffix,upper,knee);
  rig.attach(hip,upper);
  rig.attach(child(part,'Thigh housing'),upper);
  rig.attach(knee,lower);
  rig.attach(child(part,'Lower leg'),lower);
  rig.attach(foot,rig.add('ankle'+suffix,lower,foot,orientation(foot)));
}

function arm(rig,part,suffix) {
  const socket=child(part,'Shoulder bearing'),hinge=child(part,'Elbow bearing');
  const fore=child(part,'Weapon mount'),hand=child(fore,'Manipulator');
  const upper=rig.add('shoulder'+suffix,'chest',socket);
  const elbow=rig.add('elbow'+suffix,upper,hinge);
  // The bearing stays on the yoke and the shield turns with the arm.
  // Flexion takes place at the cross pin, while roll follows the long axis of the replaceable forearm.
  rig.attach(socket,'chest');
  rig.attach(child(part,'Upper arm'),upper);
  rig.attach(hinge,elbow);
  const roll=rig.add('forearm'+suffix,elbow,xyz(fore,0,31),orientation(fore));
  rig.attach(fore,roll);
  if(!hand)return;
  const wrist=rig.add('wrist'+suffix,roll,hand,orientation(hand));
  rig.attach(hand,wrist);
  const digits=[...children(hand,'Finger'),child(hand,'Thumb')];
  digits.forEach((digit,i)=>{
    const base=rig.add(fingers[i]+'_01'+suffix,wrist,digit,orientation(digit));
    const tip=child(digit,'Distal hinge');
    rig.attach(digit,base);
    rig.attach(tip,rig.add(fingers[i]+'_02'+suffix,base,tip,orientation(tip)));
  });
}

function check(rig,config,pose) {
  const {turn}=controls(rig);
  if(pose==='step') {
    turn('hip_l',[1,0,0],-33);
    turn('knee_l',[1,0,0],69);
    turn('ankle_l',[1,0,0],-36);
    turn('chest',[1,0,0],3);
  }
  for(const [,suffix,s] of sides) {
    const raised=s<0?config.posture!=='rest':config.posture==='salvo';
    if(pose==='target'&&(s<0||config.leftArm!=='hand'||raised)) {
      turn('shoulder'+suffix,[1,0,0],raised?-7:-46);
      turn('elbow'+suffix,[1,0,0],raised?-5:-43);
      if(!raised)rig.bone('forearm'+suffix).rotateY(s*1.31);
    } else if(pose==='grip'&&rig.lookup.has('wrist'+suffix)) {
      rig.bone('wrist'+suffix).rotateX(raised?.72:-.43);
      for(const digit of fingers) {
        const base=rig.bone(digit+'_01'+suffix),tip=rig.bone(digit+'_02'+suffix);
        if(digit==='thumb') {
          base.rotateZ(raised?-s*.32:s*.24);
          tip.rotateX(raised?-.25:.19);
        } else {
          base.rotateX(raised?.59:-.44);
          tip.rotateX(raised?.67:-.32);
        }
      }
    }
  }
  if(pose==='target')turn('chest',[0,1,0],-16);
  rig.bones[0].updateMatrixWorld(true);
}

function rigSuperBattleDroid(config) {
  const subject=createMachine(config);
  const {model,head}=subject;
  const rig=new Binding(model,superBattleDroidProfile(subject.config).name);
  const axle=child(model,'Pelvic axle');
  rig.attach(axle,rig.add('pelvis','root',axle));
  const chest=rig.add('chest','pelvis',[0,719,0]);
  rig.attach(child(model,'Arched breastplate'),chest);
  rig.attach(head,chest);
  rig.attach(child(model,'B2 ventral bellows'),along('pelvis',chest,[0,633,0],[0,786,0]));
  const pack=child(model,'Repulsor unit')||child(model,'Twin dorsal boosters');
  if(pack)rig.attach(pack,chest);
  for(const [side,suffix] of sides) {
    leg(rig,child(model,side+' leg'),suffix);
    arm(rig,child(model,side+' arm'),suffix);
  }
  rig.testPose=pose=>check(rig,subject.config,pose);
  return {...subject,rig};
}
