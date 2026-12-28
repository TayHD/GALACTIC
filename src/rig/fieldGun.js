import {Vector3} from 'three';
import {UNIT} from '../model/materials.js';
import {bore} from '../vehicles/fieldGun.js';
import {vehicle} from './vehicle.js';

const name='Field gun';
export const emplacement={
  name,build:config=>vehicle(config,name,setup),
  poses:[['bind','Bind pose'],['slew','Traverse'],['high','Elevate'],['low','Depress'],['fire','Recoil']],
  hint:'Yaw the head about +Y and pitch the tube about its own +X. Both joints share one point. Recoil slides the tube back along its bore. Seat the operator at crew_seat.'
};

function setup({find,bind,xyz,model,rig}) {
  const mount=find(model,'Gun mount');
  bind(mount,'base','root');
  const head=find(model,'Gun head');
  bind(head,'head','base');
  const tube=find(head,'Gun tube');
  bind(tube,'tube','head');
  rig.add('muzzle','tube',xyz(tube,0,0,bore.muzzle));
  rig.add('crew_seat','base',xyz(mount,...bore.crew));
  const unit=UNIT*model.getObjectByName('Gun emplacement').scale.y;
  return (key,{turn})=>{
    if(key==='slew')turn('head',[0,1,0],70);
    if(key==='high')turn('tube',[1,0,0],-25.8);
    if(key==='low')turn('tube',[1,0,0],17.8);
    if(key==='fire') {
      const tube=rig.bone('tube');
      tube.position.add(new Vector3(0,0,-bore.recoil*unit));
      tube.updateMatrixWorld(true);
    }
  };
}
