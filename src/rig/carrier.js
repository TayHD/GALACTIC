import {createMachine} from '../machines/index.js';
import {UNIT} from '../model/materials.js';
import {orientation} from './manipulator.js';
import {Binding,child,children} from './skin.js';
import {bindPassengers} from './transport.js';

export function carrierProfile(config) {
  const cage=config.load!=='clear';
  const poses=[['bind','Bind pose'],['aim','Aim light']];
  if(cage)poses.push(['open','Open guards'],['lift','Lift rack']);
  if(config.crew!=='empty')poses.push(['scan','Pilot scan']);
  poses.push(['bank','Bank left']);
  return {name:'Platoon Attack Craft',build:rigCarrier,poses,
    hint:cage?'Swing both guards out from the deck, then lift the two shelves together. Each folded passenger has a hip joint.':
      'The light turns on the mount and tilts between the forks. The steering deck stays fixed to the hull.'};
}

function rigCarrier(config) {
  const unit=createMachine(config);
  const {model,head:deck,weapon:cage}=unit;
  const rig=new Binding(model,carrierProfile(config).name);
  const hull=rig.add('hull','root',[0,139,-151]);
  rig.attach(model,hull);
  const fork=deck.getObjectByName('Lamp fork'),lamp=child(fork,'Floodlight');
  rig.attach(fork,rig.add('lamp_yaw',hull,fork));
  rig.attach(lamp,rig.add('lamp_pitch','lamp_yaw',lamp));
  const pilots=[];
  for(const station of children(deck,'Steering station')) {
    const pilot=child(station,'B1 pilot');
    if(!pilot)continue;
    const side=station.position.x>0?'_l':'_r';
    const hips=child(child(pilot,'B1 torso'),'Hip carriage'),head=child(pilot,'B1 head');
    const body=rig.add('pilot'+side,hull,child(hips,'Hinge'));
    rig.attach(pilot,body);
    rig.attach(head,rig.add('head'+side,body,head,orientation(head)));
    pilots.push(rig.bone('head'+side));
  }
  if(cage) {
    for(const guard of children(cage,'Guard hinge')) {
      const side=guard.position.x>0?'_l':'_r';
      rig.attach(guard,rig.add('guard'+side,hull,guard));
    }
    const rack=child(cage,'Deployment rack');
    rig.attach(rack,rig.add('rack',hull,rack));
    bindPassengers(rig,rack,'rack');
  }
  rig.testPose=pose=>{
    if(pose==='aim') {
      rig.bone('lamp_yaw').rotateY(.91);
      rig.bone('lamp_pitch').rotateX(.45);
    } else if(cage&&(pose==='open'||pose==='lift')) {
      rig.bone('guard_l').rotateZ(-1.28);
      rig.bone('guard_r').rotateZ(1.28);
      if(pose==='lift')rig.bone('rack').position.y+=68*UNIT;
    } else if(pose==='scan') {
      for(const head of pilots)head.rotateY(head.name==='head_l'?.648:-.648);
    } else if(pose==='bank') {
      const sled=rig.bone('hull');
      sled.position.y+=48*UNIT;
      sled.rotateZ(-.154).rotateX(-.032);
    }
    rig.bones[0].updateMatrixWorld(true);
  };
  return {...unit,rig};
}
