import {aftHull} from './mttAft.js';
import {commandHull} from './mttHull.js';
import {group} from '../model/geometry.js';
import {metal,tooling} from '../machines/hardware.js';
import {mttBay} from './mttBay.js';
import {mttRack} from './mttRack.js';
import {hurtMtt} from './mttDamage.js';
import {wideWeather} from './mttFit.js';
import {wideCoat,wideHull} from './mttWide.js';

export function mtt(g,m,c) {
  tooling(m,0x623a2b,0x38251e,0x261f1e,.368);
  // Painted armor, not polished copper. Three hull tones and an exposed
  // casting color separate plates, joints and machinery from far away.
  Object.assign(m.skin,{metalness:.2,roughness:.55});
  Object.assign(m.edge,{metalness:.32,roughness:.5});
  m.plate=metal('Replaced hull plate',0x432a21,.61,.2,1.35);
  m.trim=metal('Hull casting',0x2a1f1c,.56,.4,1.05);
  m.steel=metal('Drive casting',0x7c776f,.43,.62,1.1);
  m.bare=metal('Chipped alloy',0x6b5f57,.46,.68,.5);
  m.bare.userData.matter='steel';
  m.pale=metal('Stencil paint',0xa89276,.66,.08,1.2);
  m.window=metal('Cockpit optics',0x192630,.19,.39,.11);
  // Distant levels come from a build without the small fittings.
  const fine=c.detail!=='light';
  // Center the entire travel envelope once. Both loadouts keep the same
  // origin when the cassette moves beyond the level muzzles.
  const h=group(g,'MTT',[0,0,-207]);
  // The new wide hull. The earlier one stays the default until it is approved.
  const wide=c.hull==='wide';
  if(wide) {wideCoat(m);g.userData.finish={undercoat:'#8f8d95',cloud:.3,satin:0};}
  else aftHull(h,m,fine);
  const head=wide?wideHull(h,m,fine):commandHull(h,m,fine);
  const weapon=mttBay(h,m,c,fine);
  if(wide)wideWeather(h,m);
  mttRack(h,m,c);
  if(wide&&c.condition&&c.condition!=='ready')hurtMtt(g,h,m,c,1700/35.94);
  return {head,weapon};
}
