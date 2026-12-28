import {Matrix4,Quaternion,Vector3} from 'three';
import {armament,sidearm} from '../model/rifle.js';
import {fieldPack} from '../model/packs.js';
import {kitLoads,kitRounds,slungLauncher,slungTurn} from '../model/kitPacks.js';
import {launcherGrip} from '../model/specialWeapons.js';
import {kitItem,kitItems} from '../model/kitItems.js';
import {configuration} from '../armory/catalog.js';
import {landmark} from './mannequin.js';
import {group} from '../model/geometry.js';
import {makeMaterials,UNIT} from '../model/materials.js';
import {fieldRig} from './field.js';
import {fobProps} from '../field/fob/index.js';
import {podRig} from './pod.js';
import {reconRig} from './atrt.js';
import {barcRig} from './barc.js';
import {saberRig} from './saber.js';
import {juggernaut} from './turbo.js';
import {howitzer} from './howitzer.js';
import {emplacement} from './fieldGun.js';
import {bomberRig} from './btlb.js';
import {torrentRig} from './torrent.js';
import {arcFighter} from './arc170.js';
import {lifter} from './lifter.js';
import {enforcer} from './enforcer.js';
import {gunship} from './gunship.js';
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
import {gunshipProfile} from './hmp.js';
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
  droideka:destroyerProfile,ddkSniper:destroyerProfile,hmp:gunshipProfile,
  reel:fieldRig('Cable reel',[['free','Release'],['turn','Turn drum'],['set','Lock']],
    'Pull the brake shoe back first. The cable and both flanges turn together on the central spindle.'),
  holo:fieldRig('Command table',[['low','Lower'],['high','Raise'],['turn','Turn head']],
    'The table rises on a telescoping column. The projection follows the central optical head.'),
  garPallet:fieldRig('Cargo pallet',[['up','Raise'],['flat','Stow']],
    'Four tie-down eyes pivot out of the rim. Keep them flat when stacking pallets.'),
  power:fieldRig('Field generator',[['route','Turn lead'],['release','Release'],['connect','Plug in'],['rest','Stow'],['carry','Carry']],
    'The plug disconnects along the socket. The flexible lead follows a chain of thirteen joints. Both end grips fold down independently.'),
  screen:fieldRig('Blast screen',[['open','Open'],['low','Low'],['closed','Shut'],['pack','Stow'],['stand','Deploy']],
    'Slide the shutter behind the slot. The rear platform folds against the back and the carry bar pivots clear of the armor.'),
  medcase:fieldRig('Medical chest',[['raise','Raise'],['clear','Clear'],['open','Open'],['issue','Lift pack'],['seat','Close']],
    'Lift the lid before setting it behind the chest. Cylinders on top follow the lid. Packed ones remain in the liner.'),
  water:fieldRig('Water cask',[['seat','Seat'],['carry','Carry'],['raise','Lift plug'],['open','Open']],
    'Fold both carry rings up on the cross pins. Lift the plug clear before setting it down on the top panel.'),
  garDrum:fieldRig('Coolant drum',[['raise','Raise'],['clear','Clear'],['off','Uncap'],['service','Service'],['seat','Seal']],
    'Lift the cap clear of the neck before placing it beside the drum. Service releases the front port block.'),
  cargo:fieldRig('Cargo chest',[['lifted','Raise'],['clear','Clear'],['aside','Remove'],['unpack','Lift tray'],['closed','Seat']],
    'Raise the lid, carry it back, then lower it behind the chest. The two inner trays can be lifted separately.'),
  ammo:fieldRig('Ammunition box',[['release','Release'],['open','Open'],['issue','Lift insert'],['secure','Secure']],
    'Release both clasps, then open the lid. With a full rack, Lift insert raises the middle case.'),
  wall:fieldRig('Portable cover',[['deploy','Deploy'],['fold','Stow']],
    'Independent rear shoes fold up 90° on the two horizontal pins. Place the front and end pads at ground level.'),
  cube:fieldRig('Supply crate',[['secure','Stowed'],['carry','Carry'],['open','Open']],
    'Lower both front catches before raising the lid. Each carry handle folds against its own face.'),
  baseTower:fieldRig('Base tower',[],'One joint at ground level under the center. The front with the door faces +Z.'),
  baseDomes:fieldRig('Padded domes',[],'One joint at ground level under the center. The lamps face +Z.'),
  baseBarracks:fieldRig('Barracks block',[],'One joint at ground level under the center. The lit wall faces +Z. The passage runs along Z.'),
  baseArch:fieldRig('Hangar arch',[],'One joint at ground level under the center. The opening faces +Z. Place several in a row along Z, 8 m apart.'),
  baseLamp:fieldRig('Lamp post',[],'One joint at ground level under the post.'),
  baseWall:fieldRig('Gate wall',[],'One joint at ground level under the center. A run is 6 m long and tiles along X.'),
  baseLightFrame:fieldRig('Light-wall frame',[],'One joint at ground level under the center of the opening. The field lies in the plane Z = 0, from 0.1 to 8 m high.'),
  basePad:fieldRig('Landing pad',[],'One joint at ground level under the center. The ramp faces +Z. The deck is 0.3 m above the ground.'),
  baseHut:fieldRig('Control hut',[['open','Arm up'],['closed','Arm down']],'Joint hut under the hut, joint hut_arm on the pin of the barrier. The arm turns about Z, 84 degrees to open.'),
  baseBowser:fieldRig('Fuel bowser',[],'One joint at ground level under the tank. The drawbar points to +Z, the pump to -Z.'),
  baseComms:fieldRig('Comms station',[['rest','Rest'],['low','Look low'],['high','Look high'],['left','Turn left'],['right','Turn right']],
    'Joint comms under the block. The dish turns about Y on comms_turn and tilts about X on comms_tilt.'),
  baseGenerator:fieldRig('Generator block',[],'One joint at ground level under the center. The cables leave to +Z.'),
  baseDock:fieldRig('Cargo dock',[],'One joint at ground level under the center. The back goes against a wall at Z = -3. The ramp faces +Z.'),
  basePallet:fieldRig('Hover pallet',[],'One joint at ground level under the center. Lift it 0.3 m to hover. The handle points to -X.'),
  sepTower:fieldRig('Control tower',[['rest','Rest'],['left','Turn left'],['right','Turn right']],'Joint control_tower at the ground, joint control_tower_bowl in the neck. The bowl turns about Y. The vault door faces +Z.'),
  sepHall:fieldRig('Deployment hall',[['open','Doors open'],['closed','Doors closed']],'Both leaves slide along X on hall_door_l and hall_door_r, 2.72 m each. Droids leave toward +Z.'),
  sepPerch:fieldRig('Vulture perch',[],'One joint at ground level under the drum. The droids stand at X = 7.6 and X = -7.6.'),
  sepCrate:fieldRig('Braced crates',[],'One joint at ground level under the crate, or under the middle of the stack.'),
  sepHologram:fieldRig('Hologram post',[],'Joint hologram on the floor and an empty joint hologram_emblem 1.75 m above it. A game hangs its own picture there.'),
  sepLander:fieldRig('Landing craft',[],'One joint at ground level under the middle of the ship. The way out is +Z. The ramp foot is at Z = 78 m, the deck 0.9 m high.'),
  sepShuttle:fieldRig('Shuttle',[],'One joint at ground level under the middle. The bow and its ramp face +Z.'),
  sepStaps:fieldRig('Parked STAPs',[],'One joint at ground level under the middle of the row. Nothing moves. Use the full STAP to ride.'),
  sepShield:fieldRig('Shield generator',[],'One joint at ground level under the spire. The door faces +Z.'),
  rayShield:fieldRig('Ray-shield generator',[['fold','Folded'],['half','Half open'],['deploy','Open'],['run','Rotor']],
    'Five petals hinge on the base drum. One collar on the cage drives all five stays. Use umbrella() in rayShield.js for in-between angles.'),
  shieldField:fieldRig('Ray field',[],
    'One joint at ground level under the center. Place it at the generator. The dome has a 5 m radius and the wall is 6.4 m wide.'),
  spawnBeacon:fieldRig('Spawn beacon',[['stow','Stowed'],['half','Half raised'],['raise','Raised'],['ping','Turn halo']],
    'Four legs fold up against the column while their pads stay level. Two mast stages rise together and three wings open into the halo.'),
  gnkStation:fieldRig('GNK station',[['shut','Close bays'],['serve','Serve'],['walk','Step']],
    'Bay lids and issue drawers open for resupply. The droid has separate hips and ankles, and a turning lamp.'),
  gnkDroid:fieldRig('GNK power droid',[['stand','Stand'],['step','Left foot'],['pass','Swing right'],['other','Right foot']],
    'No knees. Each foot is drawn up along its bellows for the swing while the hull rocks over the other. Use gait() in gnkDroid.js for a smooth walk.'),
  astromech:fieldRig('R-series astromech',[['stand','Two legs'],['roll','Three legs'],['look','Turn dome']],
    'Both outer feet stay on the floor. The legs turn on the ankles and the body on the shoulders, then the middle leg slides out of the skirt. The dome turns alone.'),
  ewebNest:fieldRig('E-Web nest',[['ready','Ready'],['sweep','Traverse'],['fire','Recoil'],['fold','Fold wings']],
    'Yaw carries pitch, and pitch carries the barrel slide and both grips. Attach palms at grip_l and grip_r: +Y runs up the bar and +Z to the muzzle.'),
  homing:fieldRig('OG-9 homing spider droid',[['stand','Stand'],['step','Step'],['aim','Aim']],
    'Seven joints to a leg. og9Motion.js in src/machines walks the droid: it returns the position and the turn of every joint for a way walked, with the feet fixed to the ground.'),
  vulture:fieldRig('Vulture droid',[['flight','Flight'],['walk','Walk'],['rack','Rack']],
    'Shoulder, outrigger, blade carriage, blade hinge and spar slide are separate joints. For the walk, move the hips and outriggers out before the carriages and blade hinges, so that the legs cross without touching.'),
  laat:gunship,laatc:lifter,atte:enforcer,atteHeavy:enforcer,atap:podRig,atrt:reconRig,saber:saberRig,barc:barcRig,turbo:juggernaut,turboHeavy:juggernaut,av7Heavy:howitzer,fieldGun:emplacement,fieldGunHeavy:emplacement,
  arc170:arcFighter,torrent:torrentRig,btlb:bomberRig
};

// Only offer checks for parts that are present in the selected load.
export function profileFor(config) {
  if(!config.machine)return humanoid;
  const profile=mechanical[config.machine];
  if(typeof profile==='function')return profile(config);
  if(config.machine==='power'&&config.lead==='bare'){
    return {...profile,poses:profile.poses.filter(([key])=>['bind','rest','carry'].includes(key)),
      hint:'Both end grips fold down independently. Fit a power lead to inspect the plug and flexible cable.'};
  }
  // Wreckage has no working joints. An unfinished nest has no gun to move.
  if(fobProps[config.machine]&&(config.state==='wreck'||(config.machine==='ewebNest'&&config.state==='build')))
    return {...profile,poses:profile.poses.filter(([key])=>key==='bind'||(config.state==='build'&&key==='fold'))};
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
  if(!config.machine)return config.weapon!=='unarmed';
  if(config.machine==='bx'&&config.weapon==='blade')return true;
  if(config.machine==='magna')return ['active','staff'].includes(config.weapon);
  if(config.machine==='tactical')return config.weapon==='pistol';
  if(config.machine==='superTac')return ['pistol','staff'].includes(config.weapon);
  return ['b1','bx'].includes(config.machine)&&Object.hasOwn(grips,config.weapon);
}

// Back equipment on its own, so a game can hang any load on one trooper mesh.
// The origin is the chest joint in the bind pose, in meters, with +Y up and
// +Z forward. `slung` places a detached launcher on the empty cradle, and
// `slung.cabin` holds it upright inside a gunship.
export const packJoint='spine_05';
export function detachedPack(config) {
  if(config.machine||!kitLoads.includes(config.pack))throw Error('No detachable pack');
  const model=group(null,'Back equipment');
  const m=makeMaterials(config);
  const pack=fieldPack(model,m,config.pack,{...config,stow:false});
  pack.position.sub(landmark(packJoint));
  model.scale.setScalar(UNIT);
  model.updateMatrixWorld(true);
  let slung;
  if(config.pack==='rockets') {
    const {position,bore,center,cabin}=slungLauncher,[x,y,z]=launcherGrip;
    const mount=(at,axis)=>{
      const place=new Vector3(),turn=new Quaternion();
      new Matrix4().makeRotationFromQuaternion(slungTurn(axis)).setPosition(...at)
        .multiply(new Matrix4().makeTranslation(x-center,y,z)).premultiply(pack.matrixWorld)
        .decompose(place,turn,new Vector3());
      return {position:place.toArray(),quaternion:turn.toArray()};
    };
    slung={...mount(position,bore),cabin:mount(cabin.position,cabin.bore)};
  }
  return {model,pack,m,config,joint:packJoint,slung,exportScale:1};
}

// One hand tool, canister or charge, in meters about its own origin. See
// kitItems.js for where a hand or a surface meets it.
export const looseItems=[...kitItems,...Object.keys(kitRounds)];
export function detachedItem(key,config=configuration('kitEngineer')) {
  if(!looseItems.includes(key))throw Error('No kit item '+key);
  const model=group(null,'Kit equipment'),m=makeMaterials(config);
  if(kitRounds[key])kitRounds[key](model,m);
  else kitItem(model,m,key);
  model.scale.setScalar(UNIT);
  model.updateMatrixWorld(true);
  return {model,m,config,exportScale:1};
}

// Where the other hand, the shoulder and the shot meet a detached weapon, in
// meters from its grip. The right hand closes on the origin with one pose for
// all but the Z-6, whose rear handle leans forward. A `cradle` rests on an
// upturned palm. The `bar` of the Z-6 runs across the bore along Z and is
// held from above.
export const weaponHolds={
  rifle:{support:{kind:'cradle',at:[.307,-.0305,0]},muzzle:[.805,.067,0]},
  carbine:{support:{kind:'cradle',at:[.307,-.0118,0]},muzzle:[.511,.067,0]},
  rotary:{support:{kind:'bar',at:[.3009,.1233,0],radius:.0176},
    spin:{at:[.549,-.0082,0],axis:[1,0,0]},muzzle:[.974,-.008,0]},
  rps6:{support:{kind:'cradle',at:[.286,.0995,0]},rest:[-.1825,.092,0],muzzle:[.509,.148,0]}
};

// The grip is the origin. Keep the local bore axis along positive X and
// export one sidearm, so it can be instanced at either hand socket.
// The barrels of the Z-6 can leave as a part of their own: `body` is the weapon
// without them, `spin` the cluster about its axis, set at hold.spin.at.
export function detachedWeapon(config,part) {
  if(part&&(config.weapon!=='rotary'||!['body','spin'].includes(part)))throw Error('No weapon part '+part);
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
    if(config.weapon==='pistols')weapon.userData.grip=sidearm(weapon,m).userData.grip;
    const [x,y,z]=weapon.userData.trigger??[0,0,0];
    const grip=weapon.userData.grip??[x-33,y-41,z];
    weapon.rotation.set(0,0,0);
    weapon.position.set(-grip[0],-grip[1],-grip[2]);
    if(part) {
      const barrels=weapon.getObjectByName('Rotary cluster');
      if(part==='body')weapon.remove(barrels);
      else {
        weapon.position.copy(barrels.position).negate();
        weapon.remove(...weapon.children.filter(o=>o!==barrels));
      }
    }
  }
  model.scale.setScalar(UNIT);
  model.updateMatrixWorld(true);
  // The B1 and BX share the very same blaster dimensions.
  const owner=config.machine&&Object.hasOwn(grips,config.weapon)?'b1':config.machine;
  return {model,weapon,m,config,exportScale:chassisScale(owner),hold:config.machine?undefined:weaponHolds[config.weapon]};
}
