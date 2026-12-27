import {UNIT} from '../model/materials.js';
import {vehicle} from './vehicle.js';

const name='TX-130 tank controls';
export const saberRig={
  name,build:config=>vehicle(config,name,setup),
  poses:[['bind','Bind pose'],['level','Forward'],['aim','Traverse'],['service','Open hatches']],
  hint:'The upper receiver tilts inside the fixed shield. Each side gun elevates and recoils on its own trunnion. The gunner and seat rotate with the turret.'
};

function setup({find,all,bind,xyz,model,rig}) {
  const frame=find(model,'TX-130');
  const hull=bind(frame,'hull','root');
  const ramp=find(frame,'Rear ramp');
  const door=bind(ramp,'rear_hatch',hull);
  const table=find(frame,'Gun ring');
  const yaw=bind(table,'turret_yaw',hull);
  const hinge=find(table,'Lid hinge');
  const lid=bind(hinge,'lid',yaw);
  const receiver=find(table,'Mantlet');
  const pitch=bind(receiver,'turret_pitch',yaw);
  // Store the bind direction in component space. It already incorporates
  // the selected elevation, reflected sponson and turret azimuth.
  function slide(tube,id,parent,travel) {
    const key=bind(tube,id,parent);
    const offset=xyz(tube,0,0,-travel).sub(xyz(tube)).multiplyScalar(UNIT);
    return ()=>rig.bone(key).position.add(offset);
  }
  const guns=all(receiver,'Turret tube').map(tube=>{
    const x=tube.position.x;
    return slide(tube,x===0?'beam':x>0?'tube_l':'tube_r',pitch,8);
  });
  const sides=all(frame,'Gun sponson').map(parent=>{
    const left=parent.scale.x>0,id=left?'l':'r';
    const gun=find(parent,'Heavy laser');
    const trunnion=bind(gun,'trunnion_'+id,hull);
    const recoil=slide(find(gun,'Laser barrel'),'laser_'+id,trunnion,23);
    return {trunnion,gun,recoil,left};
  });
  const occupied=!!table.getObjectByName('Seated clone');
  const deg=180/Math.PI;
  return (key,{turn})=>{
    if(!['service','level','aim'].includes(key))throw Error('Unknown TX-130 pose '+key);
    const service=key==='service',aim=key==='aim';
    const heading=aim?-.82:0;
    const transverse=[Math.cos(heading),0,-Math.sin(heading)];
    turn(yaw,[0,1,0],(heading-table.rotation.y)*deg);
    turn(pitch,transverse,((aim?-.207:0)-receiver.rotation.x)*deg);
    turn(lid,transverse,((service||occupied?-1.661:0)-hinge.rotation.x)*deg);
    turn(door,[1,0,0],((service?-2.032:0)-ramp.rotation.x)*deg);
    if(aim)for(const recoil of guns)recoil();
    for(const {trunnion,gun,recoil,left} of sides){
      const angle=aim?(left?-.153:-.089):0;
      turn(trunnion,[1,0,0],(angle-gun.rotation.x)*deg);
      if(aim&&left)recoil();
    }
  };
}
