import {UNIT} from '../model/materials.js';
import {bomberLift} from '../vehicles/btlb.js';
import {flightDeck} from './flight.js';
import {vehicle} from './vehicle.js';

const name='BTL-B bomber controls';
export const bomberRig={
  name,build:config=>vehicle(config,name,setup),
  poses:[['bind','Bind pose'],['attack','Starboard defense'],['travel','Gear travel'],['service','Parked']],
  hint:'The gunner travels with the dorsal turntable. Elevation moves only the twin barrels. The three skids stay level as their struts fold aft.'
};

function setup(api) {
  const {model,find,bind,all,config,rig}=api;
  const frame=find(model,'BTL-B');
  const {airframe,poseDeck}=flightDeck(api,frame,[0,85,0],[['Bomber cockpit','pilot_hood']],bomberLift);
  const carrier=find(frame,'Bubble traverse');
  const base=bind(carrier,'turret_yaw',airframe);
  const cradle=find(carrier,'Blister guns');
  const guns=bind(cradle,'turret_pitch',base);
  const blasters=all(frame,'Body rail').map(rail=>{
    const side=rail.scale.x>0?'l':'r';
    return bind(find(rail,'Forward blaster'),'blaster_'+side,airframe);
  });
  const feet=all(frame,'Runner mount').map(mount=>{
    const x=mount.position.x;
    const id=!x?'front':x>0?'l':'r';
    const arm=bind(find(mount,'Runner arm'),'strut_'+id,airframe);
    const shoe=bind(find(mount,'Bomber pad'),'pad_'+id,arm);
    return {arm,shoe};
  });
  const unit=frame.scale.y*UNIT,deg=180/Math.PI;
  return (key,{turn})=>{
    if(!['service','attack','travel'].includes(key))throw Error('Unknown BTL-B pose '+key);
    const park=key==='service',defense=key==='attack';
    poseDeck(turn,park);
    const fold=park?0:defense?1:.5;
    const delta=(fold-Number(config.gear!=='land'))*90;
    for(const {arm,shoe} of feet){
      turn(arm,[1,0,0],delta);
      turn(shoe,[1,0,0],-delta);
    }
    const azimuth=defense?-1.236:0;
    const elevation=defense?-.407:-.038;
    turn(base,[0,1,0],(azimuth-carrier.rotation.y)*deg);
    turn(guns,[Math.cos(azimuth),0,-Math.sin(azimuth)],(elevation-cradle.rotation.x)*deg);
    if(defense)for(const key of blasters)rig.bone(key).position.z-=unit*6;
  };
}
