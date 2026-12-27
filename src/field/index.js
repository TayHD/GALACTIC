import {group} from '../model/geometry.js';
import {displayScale} from '../model/vehicleScale.js';
import {storesFinish} from './hardware.js';
import {barricade} from './barricade.js';
import {ammoCase} from './ammoCase.js';
import {cargoChest} from './cargoChest.js';
import {fluidDrum} from './fluidDrum.js';
import {waterCask} from './waterCask.js';
import {medChest} from './medChest.js';
import {blastScreen} from './blastScreen.js';
import {powerUnit} from './powerUnit.js';
import {supplyCube} from './supplyCube.js';

// Build loose assets and field layouts from the same full-size parts.
// Only the surrounding studio frame scales to fit the display.
export function place(parent,m,c,build,id,p,rot) {
  const body=group(parent,id,p,rot);
  body.userData.fieldId=id;
  build(body,m,c);
  return body;
}

function prop(build,display) {
  return (model,m,c)=>{
    storesFinish(m);
    const root=group(model,'Field stores');
    root.scale.setScalar(display);
    displayScale(model,.001,display);
    const body=place(root,m,c,build,c.machine);
    return {head:body,weapon:body};
  };
}
export const fieldBuilders={
  power:prop(powerUnit,1.155),
  screen:prop(blastScreen,0.67),
  medcase:prop(medChest,1.151),
  water:prop(waterCask,1.72),
  drum:prop(fluidDrum,1.32),
  cargo:prop(cargoChest,0.855),
  ammo:prop(ammoCase,1.415),
  wall:prop(barricade,0.8),
  cube:prop(supplyCube,1.27)
};
