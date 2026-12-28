import {group,sides} from '../model/geometry.js';
import {metal} from '../machines/hardware.js';
import {flat} from './slab.js';
import {displayScale} from '../model/vehicleScale.js';
import {working} from './chassis.js';
import {heavyPaint,heavyWeather} from './heavyPaint.js';
import {forward,middle,M,reverse,S,shelf,sponson,wall} from './jugHull.js';
import {station} from './jugGear.js';
import {cupola,flankGun,mainTurret} from './jugGuns.js';
import {doorFace,flankPaint,podFace,roofFittings} from './jugFit.js';
import {steering} from './turboGear.js';
import {waistline} from './turboHull.js';
import {keel,rampDoor,sideDoor,troopDeck} from './turboBay.js';
import {mast,missilePod} from './turboGuns.js';
import {display,materials,stores,turboMeters} from './turbo.js';

// New Juggernaut body, reviewed one step at a time beside the current tank.
// It keeps the 124 joints and will take over `turbo` when it is done.
export function turboHeavy(g,m,c) {
  materials(m,c.condition);
  heavyPaint(m);
  m.tread=metal('Dusted rubber tread',0x40392f,.93,.02,1.05);
  // Everything below the hull is bare grey steel.
  m.keel=m.shin;m.rib=m.frame;m.scuffed=m.rubbed;m.panel=m.line;m.oxide=m.line;
  displayScale(g,turboMeters,display);
  const root=group(g,'Juggernaut');
  root.scale.setScalar(display);
  const h=group(root,'Hull frame');
  keel(h,m,c);
  troopDeck(h,m,c);
  if(c.load==='stores')stores(h,m,false);
  shelf(h,m);
  const head=forward(h,m);
  middle(h,m);
  waistline(h,m,{});
  reverse(h,m);
  const open=c.doors==='open',turn=c.steer==='right'?1:c.steer==='left'?-1:0;
  rampDoor(h,m,open);
  for(const s of sides) {
    const side=group(h,s>0?'Left station':'Right station');
    side.scale.x=s;
    for(let i=0;i<5;i++)station(side,m,i,{steer:turn*s*steering[i],spin:.6*i});
    sideDoor(side,m,open,open,doorFace);
    sponson(side,m);
    flankGun(side,m,c);
    missilePod(side,m,c.pods==='deploy','ready',podFace);
  }
  roofFittings(h,m);
  flankPaint(h,m,wall,M,S);
  // The broad roof plates have few corners. Shade baked under a gun ring
  // would spread over a whole plate in the far version.
  const top=group(h,'Roof stations'),weapon=mainTurret(top,m,c);
  cupola(top,m,[0,729,525],c);
  cupola(top,m,[0,696,-694],c,true);
  mast(top,m,c);
  flat(top);
  heavyWeather(g,h,turboMeters,m);
  working(h,'Recessed port','Aerial','Relay dish');
  return {head,weapon};
}
