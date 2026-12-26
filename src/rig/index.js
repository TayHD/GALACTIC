import {armament,sidearm} from '../model/rifle.js';
import {group} from '../model/geometry.js';
import {makeMaterials,UNIT} from '../model/materials.js';
import {destroyerProfile} from './destroyer.js';
import {rigTrooper} from './trooper.js';

const humanoid={
  name:'UE5 Mannequin Simple',build:rigTrooper,
  poses:[['bind','Bind pose'],['step','Knee lift'],['reach','Arm raise']],
  hint:'89 joints · Wearable gear included. Export the handheld weapon separately.'
};

const mechanical={droideka:destroyerProfile,ddkSniper:destroyerProfile};

export const profileFor=config=>config.machine?mechanical[config.machine]?.(config):humanoid;

export function riggedSubject(config) {
  const profile=profileFor(config);
  if(!profile)throw Error('No rig for '+config.machine);
  return profile.build(config);
}

export function canDetach(config) {
  return !config.machine&&config.weapon!=='unarmed';
}

// The grip is the origin. Keep the local bore axis along positive X and
// export one sidearm, so it can be instanced at either hand socket.
export function detachedWeapon(config) {
  if(!canDetach(config))throw Error('No handheld weapon');
  const model=group(null,'Handheld equipment');
  const m=makeMaterials(config);
  const weapon=armament(model,m,config.weapon,config);
  if(config.weapon==='pistols')sidearm(weapon,m);
  const [x,y,z]=weapon.userData.trigger??[0,0,0];
  weapon.rotation.set(0,0,0);
  weapon.position.set(33-x,41-y,-z);
  model.scale.setScalar(UNIT);
  model.updateMatrixWorld(true);
  return {model,weapon,m,config};
}
