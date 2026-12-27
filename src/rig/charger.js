import {createMachine} from '../machines/index.js';
import {UNIT} from '../model/materials.js';
import {cradleAngle,dockScale,ramTravel} from '../props/charger.js';
import {Binding,children,child,xyz} from './skin.js';
import {orientation} from './manipulator.js';

export function chargerProfile(config) {
  const poses=[['bind','Bind pose'],['handle','Raise grip']];
  if(config.load!=='empty')poses.push(['release','Retract']);
  poses.push(config.load==='service'?['dock','Dock cell']:['present','Tip forward'],['both','Tip both']);
  if(config.load!=='empty')poses.push(['lift','Lift cell'],['cap','Lift cap']);
  return {name:'Field charger',build:rigCharger,poses,
    hint:'Retract the contacts, then tip the cradle forward. Lift along the cartridge axis. The two insulator docks are on the back.'};
}

function rigCharger(config) {
  const unit=createMachine(config);
  const {model,head:body,weapon:handle}=unit;
  const rig=new Binding(model,chargerProfile(config).name);
  const shell=rig.add('charger_body','root',xyz(body,0,226,0));
  rig.attach(body,shell);
  rig.attach(handle,rig.add('carry_grip',shell,handle,orientation(handle)));
  for(const bay of children(body,'Charging bay')) {
    const suffix=bay.position.x>0?'_l':'_r';
    const ram=child(bay,'Contact ram'),cup=child(bay,'Tilting cradle');
    const seat=rig.add('cradle'+suffix,shell,cup,orientation(cup));
    rig.attach(cup,seat);
    rig.attach(ram,rig.add('ram'+suffix,shell,ram));
    const cell=child(cup,'Power cartridge'),cap=child(bay,'Insulating cap');
    if(cell) {
      rig.attach(cell,rig.add('cell'+suffix,seat,cell,orientation(cell)));
      rig.attach(cap,rig.add('cap'+suffix,shell,cap,orientation(cap)));
    }
  }
  rig.testPose=pose=>{
    if(pose==='bind')return;
    if(pose==='handle')rig.bone('carry_grip').rotation.x=0;
    else if(pose==='cap')rig.bone('cap_r').position.z-=54*dockScale*UNIT;
    else {
      const open=pose!=='dock';
      const tipped=open&&pose!=='release';
      const start=config.load==='service';
      if(config.load!=='empty')rig.bone('ram_r').position.y+=(Number(open)-Number(start))*ramTravel*dockScale*UNIT;
      rig.bone('cradle_r').rotation.x=tipped?cradleAngle:0;
      if(pose==='both') {
        if(rig.lookup.has('cell_l'))rig.bone('ram_l').position.y+=ramTravel*dockScale*UNIT;
        rig.bone('cradle_l').rotation.x=cradleAngle;
      }
      if(pose==='lift')rig.bone('cell_r').position.y+=115*dockScale*UNIT;
    }
    rig.bones[0].updateMatrixWorld(true);
  };
  return {...unit,rig};
}
