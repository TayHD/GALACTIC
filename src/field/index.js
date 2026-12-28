import {group} from '../model/geometry.js';
import {displayScale} from '../model/vehicleScale.js';
import {placements} from './layouts.js';
import {storesFinish} from './hardware.js';
import {barricade} from './barricade.js';
import {ammoCase} from './ammoCase.js';
import {cargoChest} from './cargoChest.js';
import {fluidDrum} from './fluidDrum.js';
import {waterCask} from './waterCask.js';
import {medChest} from './medChest.js';
import {blastScreen} from './blastScreen.js';
import {powerUnit} from './powerUnit.js';
import {cargoPallet} from './cargoPallet.js';
import {commandTable} from './commandTable.js';
import {cableReel} from './cableReel.js';
import {supplyCube} from './supplyCube.js';
import {fobProps} from './fob/index.js';
import {baseBuildings} from './base/index.js';
import {droidBuildings} from './separatist/index.js';

// Build loose assets and field layouts from the same full-size parts.
// Only the surrounding studio frame scales to fit the display.
function place(parent,m,c,id,p,yaw=0,poses) {
  const body=group(parent,id,p,[0,yaw,0]);
  body.userData.fieldId=id;
  body.userData.fieldConfig=c;
  body.userData.poseMap=poses;
  const [build]=props[c.machine];
  build(body,m,c);
  for(const item of placements(c)){
    const {kind,name,p,yaw,options,poses}=item;
    place(body,{...m},{machine:kind,...options},name,p,yaw,poses);
  }
  return body;
}

function prop(display) {
  return (model,m,c)=>{
    storesFinish(m);
    const root=group(model,'Field stores');
    root.scale.setScalar(display);
    displayScale(model,.001,display);
    // Keep the original joint names when migrating legacy GAR stores.
    const id={garDrum:'drum',garPallet:'pallet',rayShield:'ray_shield',shieldField:'ray_field',
      spawnBeacon:'beacon',gnkStation:'gnk',ewebNest:'eweb',astromech:'astro',gnkDroid:'gonk',
      baseTower:'tower',baseDomes:'domes',baseBarracks:'barracks',
      baseArch:'arch',baseLamp:'lamp',baseWall:'gate_wall',baseLightFrame:'light_frame',
      basePad:'pad',baseHut:'hut',baseBowser:'bowser',
      baseComms:'comms',baseGenerator:'generator',baseDock:'dock',basePallet:'hover_pallet',
      sepTower:'control_tower',sepHall:'hall',sepPerch:'perch',sepShield:'ray_generator',
      sepCrate:'braced_crate',sepHologram:'hologram',sepLander:'lander',sepShuttle:'shuttle',sepStaps:'parked_stap'}[c.machine]??c.machine;
    const body=place(root,m,c,id);
    return {head:body,weapon:body};
  };
}
const props={
  reel:[cableReel,1.338],
  holo:[commandTable,0.704],
  garPallet:[cargoPallet,0.785],
  power:[powerUnit,1.155],
  screen:[blastScreen,0.67],
  medcase:[medChest,1.151],
  water:[waterCask,1.72],
  garDrum:[fluidDrum,1.32],
  cargo:[cargoChest,0.855],
  ammo:[ammoCase,1.415],
  wall:[barricade,0.8],
  cube:[supplyCube,1.27],
  ...fobProps,
  ...baseBuildings,
  ...droidBuildings
};
export const fieldBuilders=Object.fromEntries(
  Object.entries(props).map(([id,[,display]])=>[id,prop(display)]));
