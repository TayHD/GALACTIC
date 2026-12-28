import {group,sides} from '../model/geometry.js';
import {metal} from '../machines/hardware.js';
import {flat} from './slab.js';
import {displayScale} from '../model/vehicleScale.js';
import {working} from './chassis.js';
import {heavyPaint,heavyWeather} from './heavyPaint.js';
import {forward,jugBurns,middle,M,reverse,S,shelf,sponson,wall} from './jugHull.js';
import {station} from './jugGear.js';
import {cupola,flankGun,mainTurret} from './jugGuns.js';
import {doorFace,flankPaint,podFace,roofFittings} from './jugFit.js';
import {dusted} from './weather.js';
import {rideHeight,steering,wheelbase} from './turboGear.js';
import {waistline} from './turboHull.js';
import {keel,rampDoor,sideDoor,troopDeck} from './turboBay.js';
import {mast,missilePod} from './turboGuns.js';
import {display,gearState,materials,slump,stores,turboMeters,wreckage} from './turbo.js';

const tire=0x2b2a29;

// New Juggernaut body, reviewed one step at a time beside the current tank.
// It keeps the 124 joints and will take over `turbo` when it is done.
export function turboHeavy(g,m,c) {
  materials(m,c.condition);
  const {condition}=c,wreck=condition==='wreck',hit=condition==='damaged'||wreck;
  heavyPaint(m,condition);
  m.tire=metal('Rubber sidewall',tire,.79,.03,.86);
  m.tire.vertexColors=true;
  m.tread=metal('Dusted rubber tread',0x5f5444,.93,.02,1.05);
  m.bolt=m.bearing;
  // Everything below the hull is bare grey steel.
  m.keel=m.shin;m.rib=m.frame;m.scuffed=m.rubbed;m.panel=m.line;m.oxide=m.line;
  displayScale(g,turboMeters,display);
  const root=group(g,'Juggernaut');
  root.scale.setScalar(display);
  const h=group(root,'Hull frame',[0,wreck?-slump.drop:0,0],wreck?[slump.pitch,0,slump.roll]:undefined);
  keel(h,m,c);
  troopDeck(h,m,c);
  if(c.load==='stores')stores(h,m,wreck);
  shelf(h,m);
  const head=forward(h,m,c);
  middle(h,m,c);
  waistline(h,m,{wreck});
  reverse(h,m,c);
  const open=c.doors==='open',turn=c.steer==='right'?1:c.steer==='left'?-1:0;
  const ramp=rampDoor(h,m,open||wreck);
  if(wreck)ramp.rotation.x=-1.93;
  for(const s of sides) {
    const side=group(h,s>0?'Left station':'Right station');
    side.scale.x=s;
    for(let i=0;i<5;i++) {
      const gear=gearState(condition,s,i);
      station(side,m,i,{steer:turn*s*steering[i],spin:gear.state?0:.6*i,...gear});
    }
    const door=sideDoor(side,m,open||wreck&&s>0,open&&!wreck,doorFace);
    if(wreck&&s>0)door.rotation.z=-1.86;
    sponson(side,m);
    flankGun(side,m,c);
    const pod=missilePod(side,m,c.pods==='deploy',condition,podFace);
    if(wreck&&s<0)pod.rotation.set(.16,-.3,-.23);
  }
  roofFittings(h,m,wreck);
  flankPaint(h,m,wall,M,S,hit&&condition);
  // The broad roof plates have few corners. Shade baked under a gun ring
  // would spread over a whole plate in the far version.
  const top=group(h,'Roof stations'),weapon=mainTurret(top,m,c);
  cupola(top,m,[0,729,525],c);
  cupola(top,m,[0,696,-694],c,true);
  mast(top,m,c);
  flat(top);
  if(wreck)wreckage(root,{...m,skin:metal('Burnt loose plate',0x5d5146,.66,.1,1.1)});
  const axles=wheelbase.map(z=>z*turboMeters),hub=rideHeight*turboMeters;
  const radius=([,y,z])=>Math.min(...axles.map(a=>Math.hypot(y-hub,z-a)));
  heavyWeather(g,h,turboMeters,m,{burns:jugBurns(c).map(p=>p.map(v=>v*turboMeters)),char:wreck?.62:0,
    extra:[[m.tire,dusted(tire,0xa39580,radius,1.45,2.3)]]});
  working(h,'Recessed port','Aerial','Relay dish');
  return {head,weapon};
}
