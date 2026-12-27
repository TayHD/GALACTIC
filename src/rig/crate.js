import {createMachine} from '../machines/index.js';
import {UNIT} from '../model/materials.js';
import {openLid,seat} from '../props/crate.js';
import {Binding,child,children} from './skin.js';
import {orientation} from './manipulator.js';

export function crateProfile(config) {
  const closed=config.lid==='closed';
  const poses=[['bind','Bind pose'],['turn',closed?'Unlock':'Test locks']];
  if(config.lid!=='off')poses.push(['lift','Lift lid'],closed?['open','Set behind']:['close','Seal case']);
  return {name:'Freight container',build:rigCrate,poses,
    hint:config.lid==='off'?'The lid is absent. The side locks still turn independently.':
      'Turn the locks a quarter turn, lift the lid above the lip, then place it upright behind the box.'};
}

function rigCrate(config) {
  const unit=createMachine(config);
  const {model,head:body}=unit;
  const rig=new Binding(model,crateProfile(config).name);
  const shell=rig.add('case_body','root',[0,450,0]);
  rig.attach(body,shell);
  const locks=[];
  for(const [i,face] of children(body,'Cargo face').entries()) {
    const side=['front','l','rear','r'][i];
    const sockets=face.getObjectsByProperty('name','Rotary lock');
    for(const [j,socket] of sockets.entries()) {
      const name='lock_'+side+(sockets.length>1?'_'+(j+1):'');
      rig.attach(socket,rig.add(name,shell,socket,orientation(socket)));
      locks.push(rig.bone(name));
    }
  }
  const lid=child(model,'Removable lid');
  if(lid)rig.attach(lid,rig.add('lid',shell,lid,orientation(lid)));
  rig.testPose=pose=>{
    if(pose==='bind')return;
    const initial=config.lid!=='closed';
    const released=pose==='turn'?!initial:pose!=='close';
    if(released!==initial)for(const lock of locks)lock.rotateZ((released?1:-1)*Math.PI/2);
    if(lid&&pose!=='turn') {
      const cap=rig.bone('lid');
      const {y,z,angle}=pose==='open'?openLid:{y:seat+(pose==='lift'?230:0),z:0,angle:0};
      cap.position.set(0,(y-450)*UNIT,z*UNIT);
      cap.rotation.set(angle,0,0);
    }
    rig.bones[0].updateMatrixWorld(true);
  };
  return {...unit,rig};
}
