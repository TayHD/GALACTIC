import {Color} from 'three';
import {group} from '../model/geometry.js';
import {metal,tooling} from '../machines/hardware.js';
import {displayScale} from '../model/vehicleScale.js';
import {republicFinish} from './chassis.js';
import {heavyPaint,heavyWeather} from './heavyPaint.js';
import {blend,cloud,paintAll,step,toward} from './vertexPaint.js';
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
  // The walker stands on bare, dark, worn steel, clearly not the hull's paint.
  const burnt=c.condition==='wreck'?.2:1;
  for(const [key,color] of [['bearing',0x5f6369],['shin',0x666a70],['foot',0x6d7177],['rubbed',0xc6cbd0],['barrel',0x5c5c62]])
    m[key].color.set(color).multiplyScalar(burnt);
  // Blue glass and warm lamps are the only bright points on the walker.
  if(c.condition==='wreck')m.light=metal('Broken lamp',0x15120f,.7,.1,0);
  else {
    m.window=metal('Cab glass',0x2a4a63,.14,.3,.05);
    m.light=metal('Lamp glass',0xf0e6c4,.22,.1,.05,0xffe2a6);m.light.emissiveIntensity=2.2;
  }
  displayScale(g,walkerMeters);
  const hull=group(g,'AT-TE hull');
  const front=frontHull(hull,m,c),rear=rearHull(hull,m,c);
  sleeve(hull,m);
  cab(front,m,c);
  casemates(front,rear,m,c);
  const gun=battery(front,m,c);
  // Grey road grime climbs the lower third of the hull in an uneven line.
  const grimy=(paint,base)=>{const f=toward(paint.color,new Color(base));return ([x,y,z])=>{
    const n=cloud(x*.9+3,y*.7,z*.9+7)*.6+cloud(x*2.7,y*1.4,z*2.7+5)*.4;
    return blend([1,1,1],f,Math.min(.85,step(4.75,3.2,y+1.1*(n-.5))*(.45+.6*n)+.22*step(.5,.8,n)));
  };};
  heavyWeather(g,hull,walkerMeters,m,{extra:[[m.skin,grimy(m.skin,0x776b61)],[m.low,grimy(m.low,0x6a5f57)]],burns:burns(c),char:c.condition==='wreck'?.62:0});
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
