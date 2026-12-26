import {Vector3} from 'three';
import {UNIT} from '../model/materials.js';
import {offsets,rampAngle,travel} from '../vehicles/laatBay.js';
import {vehicle} from './vehicle.js';

const name='LAAT/i airframe';
export const gunship={
  name,build:config=>vehicle(config,name,setup),
  poses:[['bind','Bind pose'],['service','Boarding'],['flight','Flight']],
  hint:'Sliding doors, ramp, tandem canopies and independent weapon pivots. Check poses leave the export unchanged.'
};

function setup({rig,model,config,find,all,bind,xyz}) {
  const frame=find(model,'LAAT/i');
  const hull=bind(frame,'airframe','root',xyz(frame,0,277,-61));
  const ramp=bind(find(frame,'Loading ramp'),'ramp',hull);
  const access=[
    bind(find(frame,'Pilot canopy'),'canopy_forward',hull),
    bind(find(frame,'Gunner canopy'),'canopy_aft',hull)
  ];
  const slides=[],guns=[],spheres=[];
  const code=side=>side>0?'l':'r';
  for(const station of all(frame,'Boarding station')) {
    const side=station.scale.x;
    for(const front of [true,false]) {
      const leaf=find(station,front?'Forward leaf':'Aft leaf');
      const key='door_'+(front?'forward':'aft')+'_'+code(side);
      const pivot=xyz(leaf,134,333,front?175:-139);
      bind(leaf,key,hull,pivot);
      slides.push({side,front,key});
    }
  }
  function cannon(bank,key,back=false) {
    const azimuth=find(bank,back?'Tail traverse':'Chin traverse');
    const turret=bind(azimuth,key+'_yaw',hull);
    const elevation=bind(find(azimuth,back?'Tail cannon':'Chin cannon'),key+'_pitch',turret);
    guns.push({turret,elevation,back});
  }
  cannon(frame,'tail',true);
  for(const cheek of all(frame,'Chine'))cannon(cheek,'chin_'+code(cheek.scale.x));
  for(const side of all(frame,'Outboard station')) {
    const s=side.scale.x;
    for(const bulb of all(side,'Beam elevation')) {
      const wing=bulb.parent.name==='Wing turret';
      const key=(wing?'wing':'sponson')+'_'+code(s);
      const swivel=bind(bulb.parent,key+'_yaw',hull);
      const pitch=bind(bulb,key+'_pitch',swivel);
      spheres.push({swivel,pitch,wing,s});
    }
    for(const rocket of all(side,'Wing rocket')) {
      bind(rocket,'store_'+code(s)+'_'+rocket.userData.rack,hull);
    }
  }
  return (key,{turn})=>{
    if(key!=='service'&&key!=='flight')throw Error('Unknown gunship pose '+key);
    const open=key==='service';
    const target=rampAngle(open?'lower':'up');
    turn(ramp,[1,0,0],(target-rampAngle(config.ramp))*180/Math.PI);
    for(const canopy of access)turn(canopy,[1,0,0],open?-42:0);
    for(const {side,front,key} of slides) {
      const [x,y,z]=offsets(front,travel(config.doors));
      const [a,b,c]=offsets(front,open?1:0);
      rig.bone(key).position.add(new Vector3((a-x)*side,b-y,c-z).multiplyScalar(UNIT*frame.scale.y));
    }
    for(const {turret,elevation,back} of guns) {
      const yaw=back?-16:open?0:12;
      turn(turret,[0,1,0],yaw);
      turn(elevation,[Math.cos(yaw*Math.PI/180),0,-Math.sin(yaw*Math.PI/180)],back?14:open?8:-10);
    }
    for(const {swivel,pitch,wing,s} of spheres) {
      const yaw=(open?0:wing?-14:-29)*s;
      turn(swivel,[0,1,0],yaw);
      turn(pitch,[Math.sin(yaw*Math.PI/180),0,Math.cos(yaw*Math.PI/180)],s*(open?-9:wing?-13:-21));
    }
  };
}
