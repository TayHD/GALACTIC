import {Vector3} from 'three';
import {UNIT} from '../model/materials.js';
import {openAngle} from '../vehicles/laatcLift.js';
import {vehicle} from './vehicle.js';
import {walkerRig} from './enforcer.js';

const name='LAAT/c hoist';
export const lifter={
  name,build:config=>vehicle(config,name,setup),
  poses:[['bind','Bind pose'],['clear','Uncouple'],['carry','Carry']],
  hint:'The airframe and optional walker share a root. Open the clamps before raising the airframe. Cargo retains its leg and gun joints.'
};

function setup(api){
  const {model,rig,bind,find,all,xyz,config}=api;
  const frame=find(model,'LAAT/c');
  const hull=bind(frame,'airframe','root',xyz(frame,0,900,0));
  const hood=bind(find(frame,'Flight hood'),'flight_hood',hull);
  const tail=bind(find(frame,'Tail gimbal'),'tail_gun',hull);
  const arms=[],weapons=[];
  for(const bank of all(frame,'Lifting bank')) {
    const side=bank.scale.x;
    const arm=find(bank,'Hoist arm');
    const id=side>0?'l':'r';
    const key=bind(arm,'clamp_'+id,hull);
    bind(find(arm,'Contact pad'),'magnet_'+id,key);
    const fan=bind(find(bank,'Intake fan'),'rotor_'+id,hull);
    arms.push({side,key,fan});
  }
  for(const cheek of all(frame,'Carrier cheek')) {
    const side=cheek.scale.x;
    const id=side>0?'l':'r';
    const base=find(cheek,'Chin traverse');
    const yaw=bind(base,'chin_yaw_'+id,hull);
    const pitch=bind(find(base,'Chin cannon'),'chin_pitch_'+id,yaw);
    weapons.push({yaw,pitch,side,axis:xyz(base,side).sub(xyz(base)).normalize()});
  }
  // The free walker remains a sibling of the ship. Its bind frame and
  // rig are preserved. Releasing the cargo never distorts a leg.
  const cargo=frame.getObjectByName('Carried AT-TE');
  if(cargo)walkerRig(api,cargo);
  return (key,{turn})=>{
    if(key!=='clear'&&key!=='carry')throw Error('Unknown carrier pose '+key);
    const open=key==='clear';
    const lift=(open?194:113)*UNIT*frame.scale.y;
    rig.bone(hull).position.y+=lift;
    if(cargo&&!open)rig.bone('chassis').position.y+=lift;
    turn(hood,[1,0,0],open?-53:0);
    turn(tail,[0,1,0],open?-14:8);
    for(const {yaw,pitch,axis,side} of weapons) {
      const angle=side*(open?-17:5);
      turn(yaw,[0,1,0],angle);
      turn(pitch,axis.clone().applyAxisAngle(new Vector3(0,1,0),angle*Math.PI/180).toArray(),open?8:-6);
    }
    for(const {side,key,fan} of arms) {
      const delta=(Number(open)-Number(config.load==='open'))*openAngle;
      turn(key,[0,0,1],side*delta*180/Math.PI);
      turn(fan,[0,0,1],side*(open?19:71));
    }
  };
}
