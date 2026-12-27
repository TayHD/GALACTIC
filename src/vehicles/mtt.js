import {aftHull} from './mttAft.js';
import {commandHull} from './mttHull.js';
import {group} from '../model/geometry.js';
import {metal,tooling} from '../machines/hardware.js';
import {mttBay} from './mttBay.js';
import {mttRack} from './mttRack.js';

export function mtt(g,m,c) {
  tooling(m,0x88523b,0x6d402e,0x463835,.368);
  m.window=metal('Cockpit optics',0x192630,.19,.39,.11);
  // Center the entire travel envelope once. Both loadouts keep the same
  // origin when the cassette moves beyond the level muzzles.
  const h=group(g,'MTT',[0,0,-207]);
  aftHull(h,m);
  const head=commandHull(h,m);
  const weapon=mttBay(h,m,c);
  mttRack(h,m,c);
  return {head,weapon};
}
