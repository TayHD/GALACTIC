import {UNIT} from '../model/materials.js';
import {flightLift} from '../vehicles/torrent.js';
import {sweep} from '../vehicles/torrentWing.js';
import {vehicle} from './vehicle.js';
import {flightDeck} from './flight.js';

const name='V-19 variable wings';
export const torrentRig={
  name,build:config=>vehicle(config,name,setup),
  poses:[['bind','Bind pose'],['flight','Flight'],['swing','Folding'],['hangar','Hangar']],
  hint:'Wing roots rotate on the nacelles. The center fin passes under the keel through a half turn. Fold the wings before lowering the hull.'
};
function setup(api) {
  const {model,bind,all,find,config,rig}=api;
  const frame=find(model,'V-19');
  const {airframe,poseDeck}=flightDeck(api,frame,[0,90,0],[['Torrent cockpit','pilot_hood']],flightLift);
  const banks=[],feet=[];
  for(const bank of all(frame,'Torrent bank')){
    const sign=bank.scale.x;
    const id=sign>0?'l':'r';
    const wing=bind(find(bank,'Swept wing'),'wing_'+id,airframe);
    const fan=bind(find(bank,'Turbine'),'compressor_'+id,wing);
    const gun=bind(find(bank,'Tip blaster'),'blaster_'+id,wing);
    banks.push({wing,sign,fan,gun});
  }
  const fin=find(frame,'Fin axle');
  const keel=bind(fin,'center_fin',airframe);
  bind(find(fin,'Turbine'),'compressor_keel',keel);
  for(const socket of all(frame,'Lift socket')){
    const x=socket.position.x;
    const leg=find(socket,'Docking foot');
    const id=!x?'front':x>0?'l':'r';
    const key=bind(leg,'pad_'+id,airframe);
    feet.push({key,x,rest:leg.position.y,y:socket.position.y});
  }
  const unit=frame.scale.y*UNIT;
  return (key,{turn})=>{
    if(!['hangar','swing','flight'].includes(key))throw Error('Unknown V-19 pose '+key);
    const park=key==='hangar',stage=park?1:key==='swing'?.5:0;
    poseDeck(turn,park);
    const delta=stage-Number(config.wings==='up');
    for(const {wing,sign,fan,gun} of banks){
      turn(wing,[0,0,1],sign*delta*(90+sweep*180/Math.PI));
      turn(fan,[0,0,1],sign*(park?16:61));
      if(key==='flight')rig.bone(gun).position.z-=unit*9;
    }
    turn(keel,[1,0,0],180*delta);
    const a=stage*Math.PI;
    turn('compressor_keel',[0,-Math.sin(a),Math.cos(a)],park?38:79);
    for(const {key,x,y,rest} of feet){
      const end=park?-90-y:x?-22:-21;
      rig.bone(key).position.y+=unit*(end-rest);
    }
  };
}
