import {group} from '../model/geometry.js';
import {tooling} from '../machines/hardware.js';
import {displayScale} from '../model/vehicleScale.js';
import {republicFinish} from './chassis.js';
import {heavyPaint,heavyWeather} from './heavyPaint.js';
import {cloud,paintAll} from './vertexPaint.js';
import {burns,settle} from './atteDamage.js';
import {u,walkerMeters} from './atteFrame.js';
import {cab,frontHull,rearHull,sleeve} from './atteHull.js';
import {battery,casemates} from './atteGuns.js';
import {suspension} from './atteLegs.js';

// New AT-TE body, reviewed one step at a time beside the current walker. It
// uses the same joints and takes over the `atte` preset when it is done.
export function atteHeavy(g,m,c) {
  republicFinish(tooling(m));
  heavyPaint(m,c.condition);
  displayScale(g,walkerMeters);
  const hull=group(g,'AT-TE hull');
  const front=frontHull(hull,m,c),rear=rearHull(hull,m,c);
  sleeve(hull,m);
  cab(front,m,c);
  casemates(front,rear,m,c);
  const gun=battery(front,m,c);
  heavyWeather(g,hull,walkerMeters,m,{burns:burns(c),char:c.condition==='wreck'?.62:0});
  if(c.condition==='wreck') {
    // The hull rests on its aprons, bow down and leaning to the lost leg.
    hull.rotation.set(.035,0,-.055);
    settle(g,hull,u(.16));
  }
  suspension(g,m,c,hull);
  // The legs burnt with the hull. They have no soot of their own.
  if(c.condition==='wreck')for(const truck of g.children)if(truck!==hull)
    paintAll(truck,[m.skin,m.edge,m.low,m.band,m.line,m.worn],1/walkerMeters,p=>{const f=.13+.12*cloud(p.x*2,p.y*2,p.z*2);return [f,f*.97,f*.93];});
  return gun;
}
