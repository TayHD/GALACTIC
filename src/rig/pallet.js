import {createMachine} from '../machines/index.js';
import {UNIT} from '../model/materials.js';
import {palletScale} from '../props/pallet.js';
import {Binding,children,xyz} from './skin.js';
import {orientation} from './manipulator.js';

export function palletProfile({cargo}) {
  const poses=[['bind','Bind pose'],['half','Half raised'],['up','Raise rings'],['carry','Lift deck']];
  if(cargo!=='empty')poses.push(['unload','Lift cargo']);
  return {name:'Freight pallet',build:rigPallet,poses,
    hint:'Each ring turns in its saddle. Cargo moves with the deck and lifts out as complete units. Use individual props for movable lids and fittings.'};
}

function rigPallet(config) {
  const unit=createMachine(config);
  const {model,head:frame,weapon:root}=unit;
  const rig=new Binding(model,palletProfile(config).name);
  const deck=rig.add('deck','root',xyz(frame,0,75,0));
  rig.attach(frame,deck);
  const eyes=[];
  for(const part of frame.getObjectsByProperty('name','Lashing ring')) {
    const p=xyz(part);
    const name='eye_'+(p.z>0?'front':'rear')+(p.x>0?'_l':'_r');
    rig.attach(part,rig.add(name,deck,part,orientation(part)));
    eyes.push(rig.bone(name));
  }
  const loads=children(root,'Freight');
  for(const [i,o] of loads.entries())rig.attach(o,rig.add('load_0'+(i+1),deck,o));
  rig.testPose=pose=>{
    if(pose==='bind')return;
    if(pose==='carry')rig.bone(deck).position.y+=180*palletScale*UNIT;
    if(pose==='unload')rig.bone('load_01').position.y+=200*palletScale*UNIT;
    if(pose==='half'||pose==='up')
      for(const eye of eyes)eye.rotateZ(Math.PI/(pose==='up'?2:4));
    rig.bones[0].updateMatrixWorld(true);
  };
  return {...unit,rig};
}
