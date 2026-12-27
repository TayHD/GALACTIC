import {createMachine} from '../machines/index.js';
import {UNIT} from '../model/materials.js';
import {capSeat,capRest,capTurn,cellScale} from '../props/cell.js';
import {Binding} from './skin.js';
import {orientation} from './manipulator.js';

export function cellProfile(config) {
  const fitted=config.cap==='on';
  return {name:'Power cell',build:rigCell,
    poses:[['bind','Bind pose'],['turn','Release'],['lift','Lift cap'],fitted?['off','Set beside']:['on','Fit cap']],
    hint:'Turn the insulator, lift past the contacts, then move it sideways. The cartridge stays on its foot.'};
}

function rigCell(config) {
  const unit=createMachine(config);
  const {model,head:cell,weapon:cap}=unit;
  const rig=new Binding(model,cellProfile(config).name);
  const body=rig.add('cell','root',cell);
  rig.attach(cell,body);
  rig.attach(cap,rig.add('cap',body,cap,orientation(cap)));
  rig.testPose=pose=>{
    if(pose==='bind')return;
    const joint=rig.bone('cap');
    const p=pose==='off'?capRest:[0,capSeat+(pose==='lift'?42:0),0];
    joint.position.set(...p).multiplyScalar(UNIT*cellScale);
    joint.rotation.set(0,pose==='on'?0:capTurn,0);
    rig.bones[0].updateMatrixWorld(true);
  };
  return {...unit,rig};
}
