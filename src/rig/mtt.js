import {Vector3} from 'three';
import {joint} from '../machines/b1Limbs.js';
import {createMachine} from '../machines/index.js';
import {UNIT} from '../model/materials.js';
import {blasterPitch,lidAngle,rampAngle} from '../vehicles/mttBay.js';
import {sleeveOffset} from '../vehicles/mttRack.js';
import {orientation} from './manipulator.js';
import {controls} from './pose.js';
import {Binding,child,origin} from './skin.js';
import {bindPassengers,releasePair} from './transport.js';

export function mttProfile(config) {
  const closed=config.load==='closed';
  const poses=[
    ['bind','Bind pose'],['aim',config.aim==='raise'?'Level guns':'Raise guns'],
    ['doors','Open doors'],[closed?'extend':'stow',closed?'Extend rack':'Stow rack'],
    ['lower','Lower rack']
  ];
  if(['half','full'].includes(config.load))poses.push(['release','Release pair']);
  return {name:'MTT',build:rigMTT,poses,
    hint:'Open both doors before extending the three sleeves. The two lifting arms keep the rack level as it descends.'};
}

// Solve both fixed-length links in the vertical plane. Cancel their
// rotations at the wrist to keep the rails horizontal.
function lower(rig) {
  const shoulder=rig.bone('hoist'),elbow=rig.bone('elbow'),wrist=rig.bone('coupler');
  const a=origin(shoulder),b=origin(elbow),c=origin(wrist);
  const goal=c.clone().add(new Vector3(0,-29,18));
  const middle=new Vector3(...joint(a.toArray(),goal.toArray(),
    a.distanceTo(b),b.distanceTo(c),[0,1,0]));
  const {aim}=controls(rig);
  aim('hoist','elbow',middle.clone().sub(a).toArray());
  aim('elbow','coupler',goal.sub(middle).toArray());
  wrist.quaternion.copy(orientation(elbow).invert());
  wrist.updateMatrixWorld(true);
}

function rigMTT(config) {
  const unit=createMachine(config);
  const {model}=unit;
  const rig=new Binding(model,mttProfile(config).name);
  const find=n=>model.getObjectByName(n);
  let stage=find('Rack sleeve');
  const hull=rig.add('hull','root',stage);
  rig.attach(model,hull);
  for(const [name,target] of [['hatch','Upper hatch'],['ramp','Lower ramp']]){
    const part=find(target);
    rig.attach(part,rig.add(name,hull,part,orientation(part)));
  }
  for(const side of model.getObjectsByProperty('name','Prow')) {
    const gun=child(side,'Blaster cradle');
    rig.attach(gun,rig.add(side.scale.x>0?'guns_l':'guns_r',hull,gun,gun.quaternion));
  }
  let parent=hull;
  const slides=[];
  for(let i=1;i<=3;i++) {
    stage=child(stage,'Rack sleeve');
    parent=rig.add('slide_'+i,parent,stage);
    rig.attach(stage,parent);
    slides.push(rig.bone(parent));
  }
  for(const [name,target] of [['hoist','Hoist arm'],['elbow','Return arm'],
    ['coupler','Rack coupler'],['rack','Deployment rack']]) {
    const part=find(target);
    parent=rig.add(name,parent,part);
    rig.attach(part,parent);
  }
  const pair=bindPassengers(rig,find('Deployment rack'),parent);
  rig.testPose=pose=>{
    if(pose==='aim') {
      for(const side of ['l','r'])rig.bone('guns_'+side).rotation.x=blasterPitch(config.aim!=='raise');
    } else if(['doors','stow','extend','lower','release'].includes(pose)) {
      rig.bone('hatch').rotation.x=lidAngle(pose!=='stow');
      rig.bone('ramp').rotation.x=rampAngle(pose!=='stow');
      for(const slide of slides)slide.position.z=UNIT*sleeveOffset(pose!=='doors'&&pose!=='stow');
      rig.bones[0].updateMatrixWorld(true);
      if(pose==='lower'||pose==='release')lower(rig);
      if(pose==='release')releasePair(pair);
    }
    rig.bones[0].updateMatrixWorld(true);
  };
  return {...unit,rig};
}
