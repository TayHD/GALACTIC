import {Quaternion} from 'three';
import {createMachine} from '../machines/index.js';
import {hmpAngles} from '../vehicles/hmpJoints.js';
import {Binding,child,children} from './skin.js';

const sides=[['Right','_r',-1],['Left','_l',1]];

export function gunshipProfile(config) {
  const loaded=config.payload==='missiles';
  const racks=config.bay==='racks'||config.bay==='b1';
  const bay=racks?(config.bay==='b1'?' · B1s':' · racks'):'';
  return {
    name:'HMP · '+(loaded?'missiles':'empty pylons')+bay,
    build:rigGunship,
    poses:[
      ['bind','Bind pose'],
      ['aim',config.aim==='down'?'Level guns':'Lower guns'],
      ['arc',config.aim==='spread'?'Center guns':'Split arcs'],
      ['wings',config.wings==='level'?'Sweep wings':'Extend wings'],
      ['bank','Bank left'],
      ...(racks?[['racks','Tilt cradles']]:[])
    ],
    hint:racks?'Each saddle tilts aft on its own cross pin. The circular plates stay with the rails.':
      'The cheek and chin mounts turn and elevate separately. The tip guns follow their own wing hinges.'
  };
}

function check(rig,config,pose) {
  const target={...config};
  if(pose==='aim')target.aim=config.aim==='down'?'level':'down';
  if(pose==='arc')target.aim=config.aim==='spread'?'level':'spread';
  if(pose==='wings')target.wings=config.wings==='level'?'swept':'level';
  const from=hmpAngles(config),to=hmpAngles(target);
  rig.bone('chin_yaw').rotateY(to.chinYaw-from.chinYaw);
  rig.bone('chin_pitch').rotateX(to.chinPitch-from.chinPitch);
  for(const [,suffix,s] of sides) {
    rig.bone('cheek_yaw'+suffix).rotateY(s*(to.cheekYaw-from.cheekYaw));
    rig.bone('cheek_pitch'+suffix).rotateX(to.gunPitch-from.gunPitch);
    rig.bone('outrigger'+suffix).rotateZ(s*(to.hinge-from.hinge));
    rig.bone('wing_gun'+suffix).rotateX(to.gunPitch-from.gunPitch);
    if(pose==='racks') {
      for(const cradle of rig.bone('rail'+suffix).children)cradle.rotateX(-.14);
    }
  }
  if(pose==='bank') {
    const frame=rig.bone('airframe');
    frame.position.y+=.12;
    frame.rotateY(.19).rotateZ(-.215);
    rig.bone('impeller').rotateY(.36);
  }
  rig.bones[0].updateMatrixWorld(true);
}

function rigGunship(config) {
  const subject=createMachine(config);
  const {model,head}=subject;
  const rig=new Binding(model,gunshipProfile(subject.config).name);
  // All exposed joints inherit the local axes of the source assembly.
  // The static cheek cups, fan braces and hinge pins stay on the hull.
  function link(name,parent,part) {
    const joint=rig.add(name,parent,part,part.getWorldQuaternion(new Quaternion()));
    rig.attach(part,joint);
    return joint;
  }
  const frame=child(model,'HMP airframe');
  const body=link('airframe','root',frame);
  link('impeller',body,frame.getObjectByName('Impeller'));
  const chin=child(head,'Chin turret');
  const yaw=link('chin_yaw',body,chin);
  link('chin_pitch',yaw,child(chin,'Chin trunnion'));
  for(const [side,suffix] of sides) {
    const socket=child(child(head,side+' turret'),'Azimuth');
    const swivel=link('cheek_yaw'+suffix,body,socket);
    link('cheek_pitch'+suffix,swivel,child(socket,'Gun ball'));
    const arm=child(child(frame,side+' outrigger'),'Folding yoke');
    const hinge=link('outrigger'+suffix,body,arm);
    link('wing_gun'+suffix,hinge,child(arm,'Wing pivot'));
    const rack=child(frame,side+' hardpoint');
    const pylon=link('pylon'+suffix,body,rack);
    const carrier=child(rack,'Missile carrier');
    if(carrier)children(carrier,'Missile').forEach((pod,i)=>{
      link('store_0'+(i+1)+suffix,pylon,pod);
    });
    const row=child(frame,side+' transit rail');
    if(row) {
      const rail=link('rail'+suffix,body,row);
      children(row,'Cradle mount').forEach((mount,i)=>{
        const id='_0'+(i+1)+suffix;
        const cradle=child(mount,'Cradle');
        const hook=link('cradle'+id,rail,cradle);
        const droid=child(cradle,'Stowed B1');
        if(droid)link('passenger'+id,hook,droid);
      });
    }
  }
  rig.testPose=pose=>check(rig,subject.config,pose);
  return {...subject,rig};
}
