import {armament,sidearm} from '../model/rifle.js';
import {group} from '../model/geometry.js';
import {makeMaterials,UNIT} from '../model/materials.js';
import {chassisScale} from '../model/exportScale.js';
import {grips,buildBlaster} from '../machines/blasters.js';
import {bxMaterials} from '../machines/bx.js';
import {buildBlade} from '../machines/bxEquipment.js';
import {magnaMaterials} from '../machines/magna.js';
import {buildStaff,spacing} from '../machines/electrostaff.js';
import {commandWeapon} from '../machines/commandWeapon.js';
import {tooling} from '../machines/hardware.js';
import {battleDroidProfile} from './battleDroid.js';
import {superBattleDroidProfile} from './superBattleDroid.js';
import {destroyerProfile} from './destroyer.js';
import {commandoProfile} from './commando.js';
import {magnaProfile} from './magna.js';
import {tankProfile} from './tank.js';
import {persuaderProfile} from './persuader.js';
import {hailfireProfile} from './hailfire.js';
import {stapProfile} from './stap.js';
import {mttProfile} from './mtt.js';
import {carrierProfile} from './carrier.js';
import {gunshipProfile} from './gunship.js';
import {crateProfile} from './crate.js';
import {barrierProfile} from './barrier.js';
import {cellProfile} from './cell.js';
import {ammoProfile} from './ammo.js';
import {drumProfile} from './drum.js';
import {palletProfile} from './pallet.js';
import {fluidTankProfile} from './fluidTank.js';
import {chargerProfile} from './charger.js';
import {rigTrooper} from './trooper.js';

const humanoid={
  name:'UE5 Mannequin Simple',build:rigTrooper,
  poses:[['bind','Bind pose'],['step','Knee lift'],['reach','Arm raise']],
  hint:'89 joints · Wearable gear included. Export the handheld weapon separately.'
};

const mechanical={
  supplyCrate:crateProfile,cargoBox:crateProfile,barricade:barrierProfile,
  powerCell:cellProfile,ammoBox:ammoProfile,drum:drumProfile,pallet:palletProfile,
  fluidTank:fluidTankProfile,charger:chargerProfile,
  mtt:mttProfile,carrier:carrierProfile,
  aat:tankProfile,ddt:tankProfile,persuader:persuaderProfile,hailfire:hailfireProfile,stap:stapProfile,
  b1:battleDroidProfile,b2:superBattleDroidProfile,bx:commandoProfile,magna:magnaProfile,
  droideka:destroyerProfile,ddkSniper:destroyerProfile,hmp:gunshipProfile
};

export const profileFor=config=>config.machine?mechanical[config.machine]?.(config):humanoid;

export function riggedSubject(config) {
  const profile=profileFor(config);
  if(!profile)throw Error('No rig for '+config.machine);
  return profile.build(config);
}

export function canDetach(config) {
  if(!config.machine)return config.weapon!=='unarmed';
  if(config.machine==='bx'&&config.weapon==='blade')return true;
  if(config.machine==='magna')return ['active','staff'].includes(config.weapon);
  if(config.machine==='tactical')return config.weapon==='pistol';
  if(config.machine==='superTac')return ['pistol','staff'].includes(config.weapon);
  return ['b1','bx'].includes(config.machine)&&Object.hasOwn(grips,config.weapon);
}

// The grip is the origin. Keep the local bore axis along positive X and
// export one sidearm, so it can be instanced at either hand socket.
export function detachedWeapon(config) {
  if(!canDetach(config))throw Error('No handheld weapon');
  const model=group(null,'Handheld equipment');
  const m=makeMaterials(config);
  let weapon;
  if(config.machine==='tactical'||config.machine==='superTac') {
    tooling(m);
    weapon=commandWeapon(model,m,config);
  } else if(config.machine==='magna') {
    magnaMaterials(m);
    weapon=buildStaff(model,m,config.weapon==='active');
    weapon.rotation.z=-Math.PI/2;
    weapon.position.x=spacing;
  } else if(config.machine) {
    if(config.machine==='bx')bxMaterials(m);
    else tooling(m);
    if(config.weapon==='blade')weapon=buildBlade(model,m);
    else {
      weapon=buildBlaster(model,m,config.weapon);
      weapon.position.fromArray(grips[config.weapon].right).negate();
    }
  } else {
    weapon=armament(model,m,config.weapon,config);
    if(config.weapon==='pistols')sidearm(weapon,m);
    const [x,y,z]=weapon.userData.trigger??[0,0,0];
    weapon.rotation.set(0,0,0);
    weapon.position.set(33-x,41-y,-z);
  }
  model.scale.setScalar(UNIT);
  model.updateMatrixWorld(true);
  // The B1 and BX share the very same blaster dimensions.
  const owner=config.machine&&Object.hasOwn(grips,config.weapon)?'b1':config.machine;
  return {model,weapon,m,config,exportScale:chassisScale(owner)};
}
