import {createMachine} from '../machines/index.js';
import {katarnTorso,katarnLegs} from './katarn.js';
import {group} from './geometry.js';
import {makeMaterials,UNIT} from './materials.js';
import {buildHead} from './headgear.js';
import {torso} from './torso.js';
import {legs} from './legs.js';
import {armament} from './rifle.js';
import {arms} from './arms.js';
import {equipment} from './equipment.js';
import {suit} from './bodyKits.js';
import {configuration} from '../armory/catalog.js';

export { UNIT };
export function createTrooper(options={}) {
  if(options.machine) return createMachine(options);
  const config={...configuration('p1'),...options};
  const model=group(null,'Republic trooper');
  const m=makeMaterials(config);
  const head=buildHead(model,m,config);
  const special=config.body==='katarn';
  const core=special?katarnTorso(model,m):torso(model,m,false,config);
  if(special) katarnLegs(model,m);
  else legs(model,m,config.body);
  const weapon=armament(model,m,config.weapon,config);
  arms(model,m,weapon,config);
  if(!special) suit(model,core,m,config);
  equipment(model,m,config);
  model.scale.setScalar(UNIT);
  model.updateMatrixWorld(true);
  return {model,head,weapon,m,config};
}
