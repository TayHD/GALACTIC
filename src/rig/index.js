import {armament,sidearm} from '../model/rifle.js';
import {group} from '../model/geometry.js';
import {makeMaterials,UNIT} from '../model/materials.js';
import {fieldRig} from './field.js';
import {podRig} from './pod.js';
import {reconRig} from './atrt.js';
import {barcRig} from './barc.js';
import {saberRig} from './saber.js';
import {bomberRig} from './btlb.js';
import {torrentRig} from './torrent.js';
import {arcFighter} from './arc170.js';
import {lifter} from './lifter.js';
import {enforcer} from './enforcer.js';
import {gunship} from './gunship.js';
import {rigTrooper} from './trooper.js';

const humanoid={
  name:'UE5 Mannequin Simple',build:rigTrooper,
  poses:[['bind','Bind pose'],['step','Knee lift'],['reach','Arm raise']],
  hint:'89 joints · Wearable gear included. Export the handheld weapon separately.'
};

const mechanical={
  reel:fieldRig('Cable reel',[['free','Release'],['turn','Turn drum'],['set','Lock']],
    'Pull the brake shoe back first. The cable and both flanges turn together on the central spindle.'),
  holo:fieldRig('Command table',[['low','Lower'],['high','Raise'],['turn','Turn head']],
    'The table rises on a telescoping column. The projection follows the central optical head.'),
  pallet:fieldRig('Cargo pallet',[['up','Raise'],['flat','Stow']],
    'Four tie-down eyes pivot out of the rim. Keep them flat when stacking pallets.'),
  power:fieldRig('Field generator',[['route','Turn lead'],['release','Release'],['connect','Plug in'],['rest','Stow'],['carry','Carry']],
    'The plug disconnects along the socket. The flexible lead follows a chain of thirteen joints. Both end grips fold down independently.'),
  screen:fieldRig('Blast screen',[['open','Open'],['low','Low'],['closed','Shut'],['pack','Stow'],['stand','Deploy']],
    'Slide the shutter behind the slot. The rear platform folds against the back and the carry bar pivots clear of the armor.'),
  medcase:fieldRig('Medical chest',[['raise','Raise'],['clear','Clear'],['open','Open'],['issue','Lift pack'],['seat','Close']],
    'Lift the lid before setting it behind the chest. Cylinders on top follow the lid. Packed ones remain in the liner.'),
  water:fieldRig('Water cask',[['seat','Seat'],['carry','Carry'],['raise','Lift plug'],['open','Open']],
    'Fold both carry rings up on the cross pins. Lift the plug clear before setting it down on the top panel.'),
  drum:fieldRig('Coolant drum',[['raise','Raise'],['clear','Clear'],['off','Uncap'],['service','Service'],['seat','Seal']],
    'Lift the cap clear of the neck before placing it beside the drum. Service releases the front port block.'),
  cargo:fieldRig('Cargo chest',[['lifted','Raise'],['clear','Clear'],['aside','Remove'],['unpack','Lift tray'],['closed','Seat']],
    'Raise the lid, carry it back, then lower it behind the chest. The two inner trays can be lifted separately.'),
  ammo:fieldRig('Ammunition box',[['release','Release'],['open','Open'],['issue','Lift insert'],['secure','Secure']],
    'Release both clasps, then open the lid. With a full rack, Lift insert raises the middle case.'),
  wall:fieldRig('Portable cover',[['deploy','Deploy'],['fold','Stow']],
    'Independent rear shoes fold up 90° on the two horizontal pins. Place the front and end pads at ground level.'),
  cube:fieldRig('Supply crate',[['secure','Stowed'],['carry','Carry'],['open','Open']],
    'Lower both front catches before raising the lid. Each carry handle folds against its own face.'),
  laat:gunship,laatc:lifter,atte:enforcer,atap:podRig,atrt:reconRig,saber:saberRig,barc:barcRig,
  arc170:arcFighter,torrent:torrentRig,btlb:bomberRig
};

// Only offer checks for parts that are present in the selected load.
export function profileFor(config) {
  if(!config.machine)return humanoid;
  const profile=mechanical[config.machine];
  if(config.machine==='power'&&config.lead==='bare'){
    return {...profile,poses:profile.poses.filter(([key])=>['bind','rest','carry'].includes(key)),
      hint:'Both end grips fold down independently. Fit a power lead to inspect the plug and flexible cable.'};
  }
  if((config.machine==='ammo'&&config.contents==='empty')||
     (config.machine==='medcase'&&config.load==='empty')||
     (config.machine==='cargo'&&config.bins==='none')){
    return {...profile,poses:profile.poses.filter(([key])=>key!=='issue'&&key!=='unpack')};
  }
  return profile;
}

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
  if(config.weapon==='pistols')weapon.userData.grip=sidearm(weapon,m).userData.grip;
  const [x,y,z]=weapon.userData.trigger??[0,0,0];
  const grip=weapon.userData.grip??[x-33,y-41,z];
  weapon.rotation.set(0,0,0);
  weapon.position.set(-grip[0],-grip[1],-grip[2]);
  model.scale.setScalar(UNIT);
  model.updateMatrixWorld(true);
  return {model,weapon,m,config};
}
