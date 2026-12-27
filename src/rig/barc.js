import {UNIT} from '../model/materials.js';
import {vehicle} from './vehicle.js';

const name='BARC controls';
export const barcRig={
  name,build:config=>vehicle(config,name,setup),
  poses:[['bind','Bind pose'],['steer','Bank controls'],['fire','Cannon check'],['service','Service']],
  hint:'Three fans, independent deflectors, gun mounts and recoil. Empty controls can turn freely. Seated crew stay on their mounts. Service opens the cargo cover.'
};

function setup({model,rig,bind,find,all,xyz,config}) {
  const frame=find(model,'BARC');
  const body=bind(frame,'chassis','root');
  const cockpit=bind(find(frame,'Handlebars'),'handlebars',body);
  const blades=[],fans=[],guns=[],slides=[];
  function slide(part,name,parent,travel) {
    const key=bind(part,name,parent);
    const back=xyz(part,0,0,-travel).sub(xyz(part)).multiplyScalar(UNIT);
    slides.push(()=>rig.bone(key).position.add(back));
  }
  fans.push(bind(find(find(frame,'Nose scoop'),'Impeller'),'intake',body));
  for(const fore of all(frame,'Fore stabilizer')) {
    const s=fore.scale.x,id=s>0?'l':'r';
    blades.push([bind(find(fore,'Steering vane'),'fore_vane_'+id,body),s*7]);
    slide(find(fore,'Forward barrel'),'forward_'+id,body,19);
  }
  for(const tail of all(frame,'Rear vector pod')) {
    const s=tail.scale.x,id=s>0?'l':'r';
    fans.push(bind(find(tail,'Impeller'),'fan_'+id,body));
    blades.push([bind(find(tail,'Vector fin'),'aft_vane_'+id,body),-s*7]);
    const rear=bind(find(tail,'Rear blaster'),'cradle_'+id,body);
    guns.push(rear);
    slide(find(tail,'Rear barrel'),'rear_'+id,rear,12);
  }
  let pod,yaw,pitch,cover;
  if(config.car!=='solo'){
    const hinge=find(frame,'Sidecar hinge');
    pod=bind(hinge,'sidecar',body);
    blades.push([bind(find(hinge,'Outboard vane'),'pod_vane',pod),-5]);
    if(config.car==='closed'){
      cover=bind(find(hinge,'Cargo hatch'),'cargo_hatch',pod);
      for(const unit of all(hinge,'Cargo mount')){
        slide(find(unit,'Cargo barrel'),unit.scale.x>0?'cargo_in':'cargo_out',pod,12);
      }
    }else{
      yaw=bind(find(hinge,'Sidecar turret'),'repeater_yaw',pod);
      pitch=bind(find(hinge,'Sidecar repeater'),'repeater_pitch',yaw);
      slide(find(hinge,'Repeater barrel'),'repeater',pitch,14);
    }
  }
  return (key,{turn})=>{
    if(!['steer','fire','service'].includes(key))throw Error('Unknown BARC pose '+key);
    const steer=key==='steer',fire=key==='fire';
    if(steer||fire)fans.forEach((name,i)=>turn(name,[0,0,1],i===2?-35:35));
    if(steer) {
      if(config.crew==='empty')turn(cockpit,[0,1,0],6);
      for(const [name,angle] of blades)turn(name,[1,0,0],angle);
      if(pod)turn(pod,[0,0,1],-4);
    }
    if(fire){
      for(const name of guns)turn(name,[1,0,0],-8);
      if(config.car==='sidecar'){
        turn(yaw,[0,1,0],-31);
        const a=-31*Math.PI/180;
        turn(pitch,[Math.cos(a),0,-Math.sin(a)],-10);
      }
      slides.forEach(move=>move());
    }
    if(key==='service'){
      if(cover)turn(cover,[0,0,1],76);
      for(const name of guns)turn(name,[1,0,0],-10);
      if(config.car==='sidecar')turn(pitch,[1,0,0],-18);
    }
  };
}
