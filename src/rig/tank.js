import {Quaternion} from 'three';
import {createMachine} from '../machines/index.js';
import {tankAngles} from '../vehicles/tankJoints.js';
import {Binding,child,xyz} from './skin.js';

export function tankProfile(config) {
  const ddt=config.machine==='ddt',open=config.hatch==='open';
  const elevating=config.bearing===(ddt?'high':'rise');
  return {
    name:(ddt?'DDT':'AAT')+(open?' · commander':' · sealed'),build:rigTank,
    poses:[
      ['bind','Bind pose'],
      ['turn',config.bearing==='slew'?'Center turret':'Traverse'],
      ['lift',elevating?'Lower gun':'Elevate gun'],
      ['flank','Side guns'],
      open?['scan','Commander scan']:['hatch','Open hatch'],
      ['bank','Bank right']
    ],
    hint:open?'The commander turns at the neck. Keep the hatch open while the seat is occupied.':
      'The lid turns on the rear hinge. Both side batteries elevate independently of the main gun.'
  };
}

function check(rig,config,pose) {
  const ddt=config.machine==='ddt';
  if(pose==='turn'||pose==='lift') {
    const level=ddt?'low':'center',high=ddt?'high':'rise';
    const target=pose==='turn'?'slew':high;
    const neutral=ddt&&pose==='turn'?'standard':level;
    const from=tankAngles(config);
    const to=tankAngles({...config,bearing:config.bearing===target?neutral:target});
    rig.bone('turret').rotateY(to.yaw-from.yaw);
    rig.bone('trunnion').rotateX(to.pitch-from.pitch);
  } else if(pose==='flank') {
    rig.bone('repeater_l').rotateX(.23);
    rig.bone('repeater_r').rotateX(-.33);
  } else if(pose==='hatch'&&config.hatch==='closed') {
    rig.bone('lid').rotateX(-1.93);
  } else if(pose==='scan'&&config.hatch==='open') {
    rig.bone('commander_head').rotateY(-.71);
  } else if(pose==='bank') {
    const hull=rig.bone('hull');
    hull.position.y+=.079;
    hull.rotateZ(.126).rotateX(-.052);
  }
  rig.bones[0].updateMatrixWorld(true);
}

function rigTank(config) {
  const unit=createMachine(config);
  const {model,head,weapon}=unit;
  const rig=new Binding(model,tankProfile(unit.config).name);
  function link(name,parent,part,point=part) {
    const joint=rig.add(name,parent,point,part.getWorldQuaternion(new Quaternion()));
    rig.attach(part,joint);
    return joint;
  }
  const hull=link('hull','root',model,[0,402,-38]);
  const turret=link('turret',hull,head);
  link('trunnion',turret,weapon);
  for(const [side,s] of [['Port','_l'],['Starboard','_r']]) {
    link('repeater'+s,hull,child(child(model,side+' repeater'),'Sponson'));
  }
  const station=head.getObjectByName('Cupola').parent;
  link('lid',turret,station.getObjectByName('Lid hinge'));
  const crew=child(station,'B1 commander');
  if(crew) {
    const seat=link('commander',turret,crew,xyz(crew,0,559,-10));
    link('commander_head',seat,child(crew,'B1 head'));
  }
  rig.testPose=pose=>check(rig,unit.config,pose);
  return {...unit,rig};
}
