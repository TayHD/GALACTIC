import {Euler,Quaternion,Vector3} from 'three';
import {createMachine} from '../machines/index.js';
import {Binding,child,children,origin,chain} from './skin.js';
import {bindClaw,orientation,pinnedArm,reach} from './manipulator.js';
import {controls} from './pose.js';

const sides=[['Right','_r'],['Left','_l']];

export function magnaProfile(config) {
  const cape=config.mantle==='cloak';
  return {
    name:cape?'IG-100 · cape':'IG-100 linkage',build:rigMagna,
    poses:[['bind','Bind pose'],['step','Knee lift'],['aim','Raise staff'],['guard','Turn to guard']],
    hint:'Both claws follow one staff. '+(cape?'Four cape controls blend below the shoulder seam.':'The ankle and toe have separate hinges.')
  };
}

function body(rig,model,head) {
  const hip=child(model,'Pelvic carriage'),waist=child(model,'Abdominal drive');
  const pelvis=rig.add('pelvis','root',hip);
  rig.attach(hip,pelvis);
  const joints=[pelvis],points=[hip];
  for(const [i,ring] of children(waist,'Waist ring').entries()) {
    const link=rig.add('waist_0'+(i+1),joints.at(-1),ring);
    rig.attach(ring,link);
    joints.push(link);
    points.push(ring);
  }
  const axis=[0,797,-8],chest=rig.add('chest',joints.at(-1),axis);
  rig.attach(waist,chain([...joints,chest],[...points,axis]));
  rig.attach(child(model,'Thoracic cage'),chest);
  const neck=child(model,'IG-100 neck');
  rig.attach(neck,rig.add('neck',chest,neck));
  rig.attach(head,rig.add('head','neck',head,orientation(head)));
  const wrap=child(model,'Shoulder wrap and cape');
  if(!wrap)return;
  rig.attach(child(wrap,'Mantle'),chest);
  // The upper seam follows the yoke. Weight by height, so even the
  // outboard folds and narrow edging bend with the adjacent cloth.
  const controls=[chest],levels=[[0,783,0]];
  for(const [i,[y,z]] of [[784,-126],[598,-221],[405,-292],[227,-338]].entries()) {
    controls.push(rig.add('cape_0'+(i+1),controls.at(-1),[-97,y,z]));
    levels.push([0,y-73,0]);
  }
  rig.attach(child(wrap,'Cape'),chain(controls,levels));
}

function leg(rig,part,suffix) {
  const hip=child(part,'Hip bearing'),knee=child(part,'Knee bearing');
  const foot=child(part,'Walk pad'),toe=child(foot,'Toe tip');
  const upper=rig.add('hip'+suffix,'pelvis',hip);
  const lower=rig.add('knee'+suffix,upper,knee);
  const ankle=rig.add('ankle'+suffix,lower,foot,orientation(foot));
  rig.attach(hip,upper);
  rig.attach(child(part,'Upper leg'),upper);
  rig.attach(knee,lower);
  rig.attach(child(part,'Lower leg'),lower);
  rig.attach(foot,ankle);
  rig.attach(toe,rig.add('toe'+suffix,ankle,toe,orientation(toe)));
}

function check(rig,config,pose) {
  const {turn}=controls(rig);
  if(pose==='step') {
    turn('hip_l',[1,0,0],-36);
    turn('knee_l',[1,0,0],68);
    rig.bone('ankle_l').rotateX(-.53);
    rig.bone('toe_l').rotateX(.24);
  }
  if(pose==='aim'||pose==='guard') {
    const pivot=origin(rig.bone('grip_r')).lerp(origin(rig.bone('grip_l')),.5);
    const guard=pose==='guard';
    const angles=guard?[.03,-.06,.28]:[-.08,-.09,-.26];
    const q=new Quaternion().setFromEuler(new Euler(...angles));
    const shift=guard?new Vector3(-16,51,37):new Vector3(0,91,61);
    for(const [,suffix] of sides)reach(rig,suffix,pivot,q,shift,true);
  }
  if(pose!=='bind') {
    const sweep=pose==='guard'?19:pose==='step'?-7:-3;
    for(let i=1;i<=4;i++) {
      turn('waist_0'+i,[0,1,0],sweep/4);
      if(config.mantle==='cloak')rig.bone('cape_0'+i).rotateX(pose==='guard'?.132:.041);
    }
    turn('head',[0,1,0],pose==='guard'?14:-17);
  }
  rig.bones[0].updateMatrixWorld(true);
}

function rigMagna(config) {
  const subject=createMachine(config),{model,head,weapon}=subject;
  const rig=new Binding(model,magnaProfile(subject.config).name);
  body(rig,model,head);
  const claws=children(weapon,'Staff grip');
  // The shaft was built along +Y. The detached equipment and both
  // grip sockets use +X from the right hand towards the left hand.
  const axes=orientation(weapon).multiply(new Quaternion().setFromAxisAngle(new Vector3(0,0,1),Math.PI/2));
  for(const [i,[side,suffix]] of sides.entries()) {
    leg(rig,child(model,side+' leg'),suffix);
    const wrist=pinnedArm(rig,child(model,side+' arm'),suffix);
    bindClaw(rig,wrist,suffix,claws[i],axes);
  }
  rig.attach(weapon,'grip_r');
  rig.testPose=pose=>check(rig,subject.config,pose);
  return {...subject,rig};
}
