import {Euler,Quaternion,Vector3} from 'three';
import {createMachine} from '../machines/index.js';
import {Binding,child,children,origin,xyz,chain} from './skin.js';
import {bindClaw,reach,orientation} from './manipulator.js';
import {controls} from './pose.js';

const sides=[['Right','_r'],['Left','_l']];

export function commandoProfile(config) {
  const guard=config.offhand==='shield',blade=config.weapon==='blade';
  return {
    name:'BX linkage',build:rigCommando,
    poses:[['bind','Bind pose'],['step','Knee lift'],['aim',blade?'Blade ready':'Raise weapon'],
      guard?['guard','Raise shield']:['release',blade?'Flex claw':'Open claw']],
    hint:guard?'The guard follows the left grip. The right wrist aims independently.':
      'Six waist pivots carry the chest. The weapon is bound to the right grip.'
  };
}

function axialRig(rig,model,head) {
  const hips=child(model,'Hip carriage'),waist=child(model,'Waist linkage');
  const pelvis=rig.add('pelvis','root',[0,593,-8]);
  rig.attach(hips,pelvis);
  const pivots=[pelvis],points=[[0,633,0]];
  for(const [i,plate] of children(waist,'Waist plate').entries()) {
    const joint=rig.add('waist_0'+(i+1),pivots.at(-1),plate);
    rig.attach(plate,joint);
    pivots.push(joint);
    points.push(plate);
  }
  // Only the spindle blends. Each of the six overlapping external
  // castings remains rigid while the chest turns above it.
  const chest=rig.add('chest',pivots.at(-1),[0,839,0]);
  rig.attach(waist,chain([...pivots,chest],[...points,[0,839,0]]));
  rig.attach(child(model,'BX chest'),chest);
  const neck=child(model,'Cervical joint');
  rig.attach(neck,rig.add('neck',chest,neck));
  rig.attach(head,rig.add('head','neck',head,orientation(head)));
}

function leg(rig,part,suffix) {
  const hip=child(part,'Hip bearing'),knee=child(part,'Knee bearing');
  const pedal=child(part,'Pedal');
  const upper=rig.add('hip'+suffix,'pelvis',hip);
  const lower=rig.add('knee'+suffix,upper,knee);
  rig.attach(hip,upper);
  rig.attach(child(part,'Femoral housing'),upper);
  rig.attach(knee,lower);
  rig.attach(child(part,'Shin rail'),lower);
  rig.attach(pedal,rig.add('ankle'+suffix,lower,pedal,orientation(pedal)));
}

function arm(rig,part,suffix,carrier,claw) {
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
  if(carrier)bindClaw(rig,wrist,suffix,claw,carrier);
  else {
    const free=child(end,'Claw');
    bindClaw(rig,wrist,suffix,free,free,xyz(free,0,-28,0));
  }
}

function check(rig,config,pose) {
  const blade=config.weapon==='blade',guard=config.offhand==='shield';
  const {turn}=controls(rig);
  function twist(degrees) {
    for(let i=1;i<=6;i++)turn('waist_0'+i,[0,1,0],degrees/6);
  }
  if(pose==='step') {
    const side=guard?'_r':'_l';
    turn('hip'+side,[1,0,0],-37);
    turn('knee'+side,[1,0,0],72);
    turn('ankle'+side,[1,0,0],-35);
    twist(guard?6:-8);
    turn('head',[0,1,0],guard?-21:23);
  } else if(pose==='aim') {
    const pivot=origin(rig.bone('grip_r'));
    const angles=blade?[-.064,.067,.39]:guard?[-.1,-.06,.03]:[-.04,-.08,.19];
    const shift=blade?[-27,82,19]:guard?[2,61,15]:[0,91,25];
    const q=new Quaternion().setFromEuler(new Euler(...angles));
    const lift=new Vector3(...shift);
    reach(rig,'_r',pivot,q,lift,true);
    if(!guard&&!blade)reach(rig,'_l',pivot,q,lift,true);
    turn('head',[0,1,0],guard?-12:17);
  } else if(pose==='guard') {
    reach(rig,'_l',origin(rig.bone('grip_l')),
      new Quaternion().setFromEuler(new Euler(-.08,-.31,.1)),new Vector3(-25,113,36),true);
    turn('neck',[0,1,0],-13);
  } else if(pose==='release') {
    const offset=blade?[25,44,34]:[56,-63,3];
    reach(rig,'_l',origin(rig.bone('wrist_l')),new Quaternion(),new Vector3(...offset),true);
    for(const name of ['index','middle','outer','thumb']) {
      const sign=name==='thumb'?-1:1;
      const axis=blade?'rotateZ':'rotateX';
      rig.bone(name+'_01_l')[axis](sign*(blade?-.29:.34));
      rig.bone(name+'_02_l')[axis](sign*(blade?-.41:.63));
    }
  }
  rig.bones[0].updateMatrixWorld(true);
}

function rigCommando(config) {
  const subject=createMachine(config);
  const {model,head,weapon}=subject;
  const rig=new Binding(model,commandoProfile(config).name);
  axialRig(rig,model,head);
  const shield=child(model,'Deflector shield');
  for(const [side,suffix] of sides) {
    leg(rig,child(model,side+' leg'),suffix);
    const right=suffix==='_r';
    const carrier=right?weapon:shield??(subject.config.weapon==='blade'?null:weapon);
    const claw=carrier&&child(carrier,right||shield?'Manipulator':'Support claw');
    arm(rig,child(model,side+' arm'),suffix,carrier,claw);
  }
  rig.attach(weapon,'grip_r');
  if(shield)rig.attach(shield,'grip_l');
  rig.testPose=pose=>check(rig,subject.config,pose);
  return {...subject,rig};
}
