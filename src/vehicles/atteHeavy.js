import {group} from '../model/geometry.js';
import {tooling} from '../machines/hardware.js';
import {displayScale} from '../model/vehicleScale.js';
import {republicFinish} from './chassis.js';
import {heavyPaint,heavyWeather} from './heavyPaint.js';
import {walkerMeters} from './atteFrame.js';
import {cab,frontHull,rearHull,sleeve} from './atteHull.js';
import {battery,casemates} from './atteGuns.js';
import {suspension} from './atteLegs.js';

// New AT-TE body, reviewed one step at a time beside the current walker. It
// uses the same joints and takes over the `atte` preset when it is done.
export function atteHeavy(g,m,c) {
  republicFinish(tooling(m));
  heavyPaint(m);
  displayScale(g,walkerMeters);
  const hull=group(g,'AT-TE hull');
  const front=frontHull(hull,m),rear=rearHull(hull,m);
  sleeve(hull,m);
  suspension(g,m,c);
  cab(front,m);
  casemates(front,rear,m,c);
  const gun=battery(front,m,c);
  heavyWeather(g,hull,walkerMeters,m);
  return gun;
}
