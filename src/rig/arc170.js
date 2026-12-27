import {vehicle} from './vehicle.js';
import {flightDeck} from './flight.js';
import {gearAngles} from '../vehicles/arc170.js';
import {foilAngle} from '../vehicles/arcWing.js';

const name='ARC-170 flight controls';
export const arcFighter={
  name,build:config=>vehicle(config,name,setup),
  poses:[['bind','Bind pose'],['attack','Attack'],['service','Parked']],
  hint:'Four S-foils, three canopy hinges, paired cannon pivots and three folding skids. The rear crew station faces aft.'
};

function setup(api) {
  const {model,find,all,config,bind}=api;
  const frame=find(model,'ARC-170');
  const {airframe,poseDeck}=flightDeck(api,frame,[0,275,0],[
    ['Front cockpit','pilot_hood'],['Observer cockpit','observer_hood'],['Tail cockpit','tail_hood']
  ],116);
  const wings=[],gear=[],tail=[];
  for(const bank of all(frame,'Fighter bank')){
    const s=bank.scale.x,id=s>0?'l':'r';
    const upper=bind(find(bank,'Upper foil'),'foil_top_'+id,airframe);
    const lower=bind(find(bank,'Lower foil'),'foil_bottom_'+id,airframe);
    const gun=bind(find(bank,'Wing cannon'),'cannon_'+id,airframe);
    const fan=bind(find(bank,'Compressor'),'fan_'+id,airframe);
    wings.push({upper,lower,gun,fan,s});
  }
  for(const leg of all(frame,'Gear hinge')){
    const x=leg.parent.position.x;
    const id=!x?'front':x>0?'l':'r';
    const name=bind(leg,'gear_'+id,airframe);
    const skid=bind(find(leg,'Landing skid'),'skid_'+id,name);
    gear.push({name,skid,...gearAngles(!!x)});
  }
  for(const turret of all(frame,'Rear traverse')){
    const s=Math.sign(turret.position.y);
    const id=s>0?'upper':'lower';
    const yaw=bind(turret,'tail_'+id,airframe);
    const aim=bind(find(turret,'Rear cannon'),'barrel_'+id,yaw);
    tail.push({yaw,aim,s,rest:turret.rotation.y});
  }
  const deg=180/Math.PI;
  return (key,{turn})=>{
    if(key!=='attack'&&key!=='service')throw Error('Unknown ARC pose '+key);
    const park=key==='service';
    poseDeck(turn,park);
    for(const {upper,lower,gun,fan,s} of wings){
      const angle=s*foilAngle*deg*(Number(!park)-Number(config.foils==='open'));
      turn(upper,[0,0,1],angle);
      turn(lower,[0,0,1],-angle);
      turn(gun,[1,0,0],park?0:3.1);
      turn(fan,[0,0,1],s*(park?28:63));
    }
    const delta=(Number(!park)-Number(config.gear!=='land'))*deg;
    for(const {name,skid,pad,link} of gear){
      turn(name,[1,0,0],delta*link);
      turn(skid,[1,0,0],delta*(pad-link));
    }
    for(const {yaw,aim,s,rest} of tail){
      const a=park?0:s*.362;
      turn(yaw,[0,1,0],(a-rest)*deg);
      turn(aim,[Math.cos(a),0,-Math.sin(a)],park?0:s*11);
    }
  };
}
