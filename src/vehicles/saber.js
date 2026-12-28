import {group,sides} from '../model/geometry.js';
import {displayScale} from '../model/vehicleScale.js';
import {metal,tooling} from '../machines/hardware.js';
import {republicFinish,working} from './chassis.js';
import {saberSkid} from './saberSkid.js';
import {saberHull} from './saberHull.js';
import {saberCannon,saberTurret} from './saberGuns.js';
import {heavyPaint} from './heavyPaint.js';
import {saberWeather} from './saberPaint.js';

export function saber(root,m,c) {
  republicFinish(tooling(m,0xcac7bd,0x99998e,0x434547,.337));
  // Bone white and worn oxblood over bare steel, as on the AT-TE.
  heavyPaint(m);
  // Bolt heads wear bright. Dark heads turn into dots at play distance.
  m.bolt=m.bearing;
  m.panel=m.oxide=m.line;
  m.webbing=metal('Load webbing',0x776b51,.94,0,.9);
  m.light=metal('Chin lamps',0xd9e2e7,.187,.218,.073,0xd0e0ed);
  m.readout=metal('Cabin instruments',0xf7844c,.245,.271,.117,0xff5614);
  m.readout.emissiveIntensity=1.65;
  displayScale(root,8.2/1669,1,[0,96,0]);
  const g=group(root,'TX-130',[0,96,0]);
  saberHull(g,m,c);
  for(const s of sides)saberSkid(g,m,s);
  const weapon=saberCannon(g,m,-1,c);
  saberCannon(g,m,1,c);
  const head=saberTurret(g,m,c);
  saberWeather(root,g,m);
  working(g,'Side access panel','Smoke tube','Turret tube','Trigger grip');
  return {head,weapon};
}
