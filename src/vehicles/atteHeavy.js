import {group} from '../model/geometry.js';
import {metal,tooling} from '../machines/hardware.js';
import {displayScale} from '../model/vehicleScale.js';
import {republicFinish} from './chassis.js';
import {walkerMeters} from './atteFrame.js';
import {cab,frontHull,rearHull,sleeve} from './atteHull.js';
import {battery,casemates} from './atteGuns.js';
import {suspension} from './atteLegs.js';

// New AT-TE body, reviewed one step at a time beside the current walker. It
// uses the same joints and takes over the `atte` preset when it is done.
export function atteHeavy(g,m,c) {
  republicFinish(tooling(m,0xd5d4ca,0xadaea8,0x464646,.324));
  m.bearing=metal('Worn dark casting',0x5d5a54,.44,.62,1.2);
  displayScale(g,walkerMeters);
  const hull=group(g,'AT-TE hull');
  const front=frontHull(hull,m),rear=rearHull(hull,m);
  sleeve(hull,m);
  suspension(g,m,c);
  cab(front,m);
  casemates(front,rear,m,c);
  return battery(front,m,c);
}
