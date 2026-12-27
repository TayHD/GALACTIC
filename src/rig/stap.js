import {Quaternion,Vector3} from 'three';
import {createMachine} from '../machines/index.js';
import {joint} from '../machines/b1Limbs.js';
import {cowlPitch} from '../vehicles/stapControls.js';
import {Binding,child,children,origin} from './skin.js';
import {orientation} from './manipulator.js';
import {controls} from './pose.js';

export function stapProfile(config) {
  const mounted=config.crew!=='empty';
  const poses=[
    ['bind','Bind pose'],['aim',config.bearing==='up'?'Level guns':'Raise guns'],
    ['press','Press pedals'],['spin','Spin rotors'],['bank','Bank right']
  ];
  if(mounted)poses.push(['scan','Pilot scan']);
  return {name:mounted?'STAP · B1':'STAP',build:rigSTAP,poses,
    hint:'The guns turn above the fixed grips. Each pedal has a separate pivot, hydraulic cylinder and sliding rod.'};
}

// Follow the pressure plate with the whole foot. Keep both leg lengths
// fixed and use the current knee as the pole for the new bend plane.
function follow(rig,suffix,pivot,delta) {
  const hip='hip'+suffix,knee='knee'+suffix,ankle='ankle'+suffix;
  const a=origin(rig.bone(hip)),b=origin(rig.bone(knee)),c=origin(rig.bone(ankle));
  const upper=a.distanceTo(b),lower=b.distanceTo(c);
  const target=c.sub(pivot).applyQuaternion(delta).add(pivot);
  if(target.distanceTo(a)>=upper+lower)throw Error('Pedal out of reach');
  const next=new Vector3(...joint(a.toArray(),target.toArray(),upper,lower,b.sub(a).toArray()));
  const foot=rig.bone(ankle),q=orientation(foot).premultiply(delta);
  const {aim}=controls(rig);
  aim(hip,knee,next.clone().sub(a).toArray());
  aim(knee,ankle,target.sub(next).toArray());
  foot.quaternion.copy(orientation(foot.parent).invert().multiply(q));
  foot.updateMatrixWorld(true);
}

function pointAt(bone,target) {
  const axis=target.sub(origin(bone)).normalize();
  const q=new Quaternion().setFromUnitVectors(new Vector3(0,1,0),axis);
  bone.quaternion.copy(orientation(bone.parent).invert().multiply(q));
  bone.updateMatrixWorld(true);
}

function press(rig,side,angle,mounted) {
  const plate=rig.bone('pedal'+side),rod=rig.bone('rod'+side),tube=rig.bone('cylinder'+side);
  const delta=new Quaternion().setFromAxisAngle(new Vector3(1,0,0),angle);
  plate.rotateX(angle);
  plate.updateMatrixWorld(true);
  pointAt(tube,origin(rod));
  pointAt(rod,origin(tube));
  if(mounted)follow(rig,side,origin(plate),delta);
}

function rigSTAP(config) {
  const unit=createMachine(config);
  const {model,head,weapon}=unit;
  const rig=new Binding(model,stapProfile(config).name);
  const body=rig.add('platform','root',[0,740,0]);
  rig.attach(model,body);
  rig.attach(weapon,rig.add('blasters',body,weapon,orientation(weapon)));
  const driver=child(model,'STAP pilot');
  if(driver) {
    const hips=child(child(driver,'B1 torso'),'Hip carriage');
    rig.attach(driver,rig.add('pilot',body,child(hips,'Hinge')));
    rig.attach(head,rig.add('head','pilot',head,orientation(head)));
  }
  for(const turbine of children(model,'Repulsor turbine')) {
    const rotor=child(turbine,'Turbine rotor');
    const tag=turbine.position.x>0?'_l':'_r';
    rig.attach(rotor,rig.add('rotor'+tag,body,rotor,orientation(rotor)));
  }
  for(const wing of children(model,'Footrest')) {
    const left=wing.scale.x>0,side=left?'_l':'_r';
    const plate=child(wing,'Accelerator');
    const pivot=rig.add('pedal'+side,body,child(plate,'Pedal axle'),orientation(plate));
    rig.attach(plate,pivot);
    const tube=child(wing,'Pedal cylinder'),rod=child(wing,'Pedal rod');
    rig.attach(tube,rig.add('cylinder'+side,body,tube,orientation(tube)));
    rig.attach(rod,rig.add('rod'+side,pivot,rod,orientation(rod)));
    if(!driver)continue;
    const leg=child(driver,left?'Left leg':'Right leg');
    const [hip,knee]=children(leg,'Hinge'),foot=child(leg,'Pedal');
    const upper=rig.add('hip'+side,'pilot',hip);
    const lower=rig.add('knee'+side,upper,knee);
    rig.attach(leg,upper);
    rig.attach(knee,lower);
    rig.attach(child(leg,'Lower leg'),lower);
    rig.attach(foot,rig.add('ankle'+side,lower,foot,orientation(foot)));
  }
  rig.testPose=pose=>{
    if(pose==='aim') {
      rig.bone('blasters').rotation.x=cowlPitch(config.bearing==='up'?'level':'up');
    } else if(pose==='press') {
      press(rig,'_l',.16,driver);
      press(rig,'_r',-.098,driver);
    } else if(pose==='spin') {
      rig.bone('rotor_l').rotateZ(.649);
      rig.bone('rotor_r').rotateZ(-.649);
    } else if(pose==='bank') {
      const platform=rig.bone('platform');
      platform.position.y+=.115;
      platform.rotateZ(.261).rotateX(-.067);
    } else if(pose==='scan'&&driver)rig.bone('head').rotateY(-.73);
    rig.bones[0].updateMatrixWorld(true);
  };
  return {...unit,rig};
}
