import {createMachine} from '../machines/index.js';
import {UNIT} from '../model/materials.js';
import {boxScale,catchAngle,lidAngle} from '../props/ammo.js';
import {Binding,child,children,xyz} from './skin.js';
import {orientation} from './manipulator.js';

export function ammoProfile(config) {
  const open=config.lid==='open';
  const poses=[['bind','Bind pose'],['release','Release'],['swing','Half open'],
    open?['closed','Secure']:['open','Open']];
  if(config.load!=='empty')poses.push(['take','Lift cell']);
  return {name:'Ammunition box',build:rigBox,poses,
    hint:'Release both catches before lifting the lid. Each fitted cartridge has its own joint at the bottom of the socket.'};
}

function rigBox(config) {
  const unit=createMachine(config);
  const {model,head:body,weapon:lid}=unit;
  const rig=new Binding(model,ammoProfile(config).name);
  const shell=rig.add('case_body','root',xyz(body,0,125,0));
  rig.attach(body,shell);
  rig.attach(lid,rig.add('lid',shell,lid,orientation(lid)));
  const levers=[];
  for(const pivot of children(body,'Catch pivot')) {
    const part=child(pivot,'Lever'),name=pivot.position.x>0?'catch_l':'catch_r';
    rig.attach(part,rig.add(name,shell,part,orientation(part)));
    levers.push(rig.bone(name));
  }
  const tray=child(body,'Cell tray');
  for(const [i,seat] of children(tray,'Cell seat').entries()) {
    const cell=child(seat,'Power cartridge');
    if(cell)rig.attach(cell,rig.add('cell_0'+(i+1),shell,cell));
  }
  rig.testPose=pose=>{
    if(pose==='bind')return;
    for(const lever of levers)lever.rotation.set(pose==='closed'?0:catchAngle,0,0);
    const angle=pose==='release'||pose==='closed'?0:pose==='swing'?lidAngle*.5:lidAngle;
    rig.bone('lid').rotation.set(angle,0,0);
    if(pose==='take')rig.bone('cell_05').position.y+=238*boxScale*UNIT;
    rig.bones[0].updateMatrixWorld(true);
  };
  return {...unit,rig};
}
