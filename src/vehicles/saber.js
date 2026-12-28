import {group,sides} from '../model/geometry.js';
import {displayScale} from '../model/vehicleScale.js';
import {metal,tooling} from '../machines/hardware.js';
import {republicFinish,working} from './chassis.js';
import {saberSkid} from './saberSkid.js';
import {saberHull} from './saberHull.js';
import {saberCannon,saberTurret} from './saberGuns.js';
import {heavyPaint} from './heavyPaint.js';
import {burns,dropSaber,strikeSaber} from './saberDamage.js';
import {saberWeather} from './saberPaint.js';

export function saber(root,m,c) {
  republicFinish(tooling(m,0xcac7bd,0x99998e,0x434547,.337));
  // Bone white and worn oxblood over bare steel, as on the AT-TE.
  heavyPaint(m,c.condition);
  // The wide decks keep their red. A game would rub a thin coat back to bone.
  m.band.userData.matter='paint';
  // Bolt heads wear bright. Dark heads turn into dots at play distance.
  m.bolt=m.bearing;
  m.panel=m.oxide=m.line;
  m.webbing=metal('Load webbing',0x776b51,.94,0,.9);
  m.light=metal('Chin lamps',0xd9e2e7,.187,.218,.073,0xd0e0ed);
  m.readout=metal('Cabin instruments',0xf7844c,.245,.271,.117,0xff5614);
  m.readout.emissiveIntensity=1.65;
  if(c.condition==='wreck')m.light=m.readout=m.amber=m.hot=m.window;
  // The wreck lies on the ground. The others hover, which a game adds itself.
  const hover=[0,c.condition==='wreck'?0:96,0];
  displayScale(root,8.2/1669,1,hover);
  const g=group(root,'TX-130',hover);
  saberHull(g,m,c);
  for(const s of sides)saberSkid(g,m,s);
  const weapon=saberCannon(g,m,-1,c);
  saberCannon(g,m,1,c);
  const head=saberTurret(g,m,c);
  const hurt=c.condition&&c.condition!=='ready';
  if(hurt)strikeSaber(g,m,c);
  saberWeather(root,g,m,hurt?burns[c.condition]:undefined);
  if(c.condition==='wreck')dropSaber(g);
  working(g,'Side access panel','Smoke tube','Turret tube','Trigger grip');
  return {head,weapon};
}
