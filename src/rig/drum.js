import {createMachine} from '../machines/index.js';
import {UNIT} from '../model/materials.js';
import {drumScale,drumSeat,lidRest,plugSeat,plugRest,unlock} from '../props/drum.js';
import {Binding} from './skin.js';
import {orientation} from './manipulator.js';

export function drumProfile(config) {
  const checks=[['closed','Seal'],['port','Open filler'],['turn','Release ring'],
    ['lift','Lift cover'],['open','Set aside']];
  return {name:'Supply drum',build:rigDrum,
    poses:[['bind','Bind pose'],...checks.filter(([key])=>key!==config.access)],
    hint:'The plug turns independently in the lid. Seat it before releasing the large ring and lifting the cover.'};
}

function rigDrum(config) {
  const unit=createMachine(config);
  const {model,head:vessel,weapon:lid}=unit;
  const ring=model.getObjectByName('Lock ring');
  const plug=lid.getObjectByName('Service plug');
  const rig=new Binding(model,drumProfile(config).name);
  const body=rig.add('drum','root',vessel);
  rig.attach(vessel,body);
  rig.attach(ring,rig.add('lock_ring',body,ring,orientation(ring)));
  rig.attach(lid,rig.add('cover',body,lid));
  rig.attach(plug,rig.add('filler','cover',plug,orientation(plug)));
  rig.testPose=pose=>{
    if(pose==='bind')return;
    const open=pose==='open',free=pose==='port';
    const base=open?lidRest:[0,drumSeat+(pose==='lift'?70:0),0];
    const cap=rig.bone('filler');
    cap.position.set(...(free?plugRest:plugSeat)).multiplyScalar(UNIT*drumScale);
    cap.rotation.set(0,free?Math.PI/2:0,0);
    rig.bone('lock_ring').rotation.set(0,pose==='closed'||free?0:unlock,0);
    rig.bone('cover').position.set(...base).multiplyScalar(UNIT*drumScale);
    rig.bones[0].updateMatrixWorld(true);
  };
  return {...unit,rig};
}
