import {UNIT} from '../model/materials.js';
import {vehicle} from './vehicle.js';
import {at,gun} from '../vehicles/av7Frame.js';

const name='AV-7 mount';
export const legs=[['Front port','fl'],['Front starboard','fr'],['Rear port','rl'],['Rear starboard','rr']];
export const howitzer={
  name,build:config=>vehicle(config,name,setup),
  poses:[['bind','Bind pose'],['slew','Traverse'],['high','Elevate'],['low','Depress'],['fire','Recoil'],['fold','Legs drawn in']],
  hint:'Yaw the mount about +Y and pitch the cradle about its own +X. Recoil slides the tube back along its bore. Each leg turns at the knee and the foot.'
};

function setup({find,bind,xyz,model,rig}) {
  const platform=find(model,'Gun platform');
  bind(platform,'base','root');
  const mount=find(platform,'Gun mount'),cradle=find(mount,'Gun cradle'),tube=find(cradle,'Gun tube');
  bind(mount,'yaw','base');bind(cradle,'pitch','yaw');bind(tube,'recoil','pitch');
  rig.add('muzzle','recoil',xyz(tube,0,0,at(gun.muzzle-.94)[0]));
  const station=find(mount,'Operator station');
  rig.add('crew_seat','yaw',xyz(station,...at(.04,.3,-.15)));
  const axes={};
  for(const [label,id] of legs) {
    const limb=find(platform,label+' leg');
    const shin=find(limb,'Leg shin'),foot=find(limb,'Leg foot');
    const arm=bind(limb,'arm_'+id,'base',find(limb,'Leg arm'));
    bind(shin,'shin_'+id,arm);bind(foot,'foot_'+id,'shin_'+id);
    axes[id]=xyz(limb,1).sub(xyz(limb)).normalize().toArray();
  }
  const bore=xyz(tube,0,0,1).sub(xyz(tube)).normalize().multiplyScalar(UNIT),across=xyz(cradle,1).sub(xyz(cradle)).normalize().toArray();
  return (key,{turn})=>{
    if(key==='slew')turn('yaw',[0,1,0],48);
    if(key==='high')turn('pitch',across,-20);
    if(key==='low')turn('pitch',across,12);
    if(key==='fire') {
      const bone=rig.bone('recoil');
      bone.position.addScaledVector(bore.clone().applyQuaternion(bone.parent.quaternion.clone().invert()),-at(gun.recoil)[0]);
      bone.updateMatrixWorld(true);
    }
    if(key==='fold')for(const [,id] of legs){turn('shin_'+id,axes[id],34);turn('foot_'+id,axes[id],-34);}
  };
}
