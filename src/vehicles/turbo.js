import {group,panel,box,sides} from '../model/geometry.js';
import {bar,tooling,metal} from '../machines/hardware.js';
import {displayScale} from '../model/vehicleScale.js';
import {republicFinish,working} from './chassis.js';
import {rideHeight,rimRadius,station,steering,wheel,wheelbase} from './turboGear.js';
import {forward,middle,reverse,waistline} from './turboHull.js';
import {crateSize,cargoPlaces,keel,rampDoor,seats,sideDoor,troopDeck} from './turboBay.js';
import {cupola,flankGun,mainTurret,mast,missilePod} from './turboGuns.js';
import {noise} from './turboPlate.js';
import {turboDress} from './turboDress.js';

// Working scale. A clone walks through the 2.5 m flank door and the 3.9 m
// hold, and the hull is twice as long as the AT-TE at the same scale.
export const turboMeters=.015;
export const display=.926;

export function materials(m,condition){
  republicFinish(tooling(m,0xd0d0ca,0xa3a29e,0x504e4c,.33));
  // Dust is by cause: rolling faces and the keel are coated, walked decks
  // are rubbed bright and the paint above the wheels stays the cleanest.
  m.tire=metal('Rubber sidewall',0x2b2a29,.79,.03,.86);
  m.tread=metal('Dusted rubber tread',0x57503f,.93,.02,1.05);
  m.keel=metal('Dust coated keel',0x716a5d,.69,.24,1.28);
  m.deck=metal('Nonskid deck',0x4d4c49,.88,.12,1.1);
  m.scuffed=metal('Walked steel',0x9b9a94,.36,.71,1.2);
  m.frame=metal('Primer shell',0x46433e,.68,.31,1.1);
  m.rib=metal('Primed frame',0x7b7360,.59,.36,1.1);
  m.lining=metal('Bay lining',0x86878a,.62,.18,.95);
  m.seat=metal('Rubber seat pad',0x2d3033,.83,.02,.8);
  m.bolt=m.edge;
  m.patch=metal('Grey service panel',0x8f918d,.47,.21,1.2);
  m.webbing=metal('Load webbing',0x776b51,.94,0,.9);
  m.scorch=metal('Heat scorched steel',0x3c342e,.71,.46,1.1);
  m.char=metal('Charred steel',0x1c1a19,.93,.14,1.2);
  m.voids=metal('Blast pocket',0x080707,.97,.05,0);
  m.burnt=metal('Burnt oxide',0x3f2e25,.89,.25,1.3);
  m.lamp=metal('Lamp glass',0xf4e4b4,.22,.05,0,0xf8dca0);
  m.lamp.emissiveIntensity=.85;
  m.lampGlow=metal('Bay light glass',0xdbe6ee,.3,.02,0,0xbcd6ea);
  m.lampGlow.emissiveIntensity=.72;
  // Soot, dust and grit are matte whatever lies below them. Scale and raw
  // primer keep a little of the metal.
  for(const key of ['char','voids','deck','keel'])m[key].userData.matter='recess';
  for(const key of ['scorch','burnt','frame','rib'])m[key].userData.matter='cast';
  if(condition==='wreck'){
    const soot=(key,f)=>m[key].color.multiplyScalar(f);
    for(const key of ['skin','edge','trim','patch'])soot(key,.17);
    for(const key of ['panel','oxide','lining','keel','deck','scuffed','rib','frame','webbing','warning'])soot(key,.27);
    for(const key of ['skin','edge','trim','keel'])m[key].roughness=.86;
    for(const key of ['lamp','lampGlow','hot','amber']){
      m[key].emissiveIntensity=0;
      m[key].color.setHex(0x24221f);
    }
  }
  return m;
}

// Contact heights keep every wheel on the floor after the hull settles.
export const slump={drop:32,roll:.034,pitch:.041};
export function gearState(condition,s,i){
  if(condition==='damaged'&&s<0&&i===3)return {state:'shred',travel:rimRadius+1-rideHeight};
  if(condition==='damaged'&&s>0&&i===1)return {state:'flat',travel:-33};
  if(condition!=='wreck')return {};
  const center=(rimRadius+9)+slump.drop+wheelbase[i]*slump.pitch-s*300*slump.roll;
  return {state:'rim',travel:center-rideHeight,steer:s*[.11,-.05,.03,.02,-.16][i],lost:s<0&&i===1};
}

export function wreckage(g,m){
  const loose=group(g,'Road wheel',[-497,88,235],[.02,.4,Math.PI/2-.03]);
  loose.userData.station='r2';
  wheel(loose,m,'rim');
  const field=group(g,'Debris');
  for(let i=0;i<9;i++){
    const s=i%2?1:-1,z=-610+i*171,x=s*(478+70*noise(i,2));
    const piece=group(field,'Fallen plate',[x,7+3*noise(i,1),z],[-Math.PI/2+.13*(noise(i,4)-.5),0,noise(i,3)*6]);
    const k=31+37*noise(i,6);
    panel(piece,i%3?m.skin:m.char,[[-k,-k*.5],[k*.7,-k*.6],[k,k*.1],[k*.3,k*.7],[-k*.8,k*.45]],7,1.2);
    if(i%3===1)bar(field,m.char,[x-41,8,z+53],[x+37,15,z+71],8,11,.8);
  }
}

// Plain functional containers, sized to the 0.9 m supply crate module.
export function stores(h,m,wreck){
  for(const [i,[x,y,z]] of cargoPlaces.entries()){
    if(i===5||i===11)continue;
    for(let level=0;level<(i%5===0?2:1);level++){
      const p=group(h,'Stored crate',[x,y+30+level*crateSize,z]),n=crateSize-3;
      box(p,wreck?m.char:m.edge,[0,0,0],[n,n,n],2.4);
      for(const s of sides){
        box(p,m.under,[0,s*(n/2-5),0],[n+2,7,n+2],1.4);
        box(p,m.skin,[s*(n/2),0,0],[2,27,37],.8);
        box(p,m.under,[0,0,s*(n/2+1)],[27,7,3],1);
      }
    }
  }
}

export function turbo(g,m,c){
  const {condition}=c,wreck=condition==='wreck';
  materials(m,condition);
  displayScale(g,turboMeters,display);
  const root=group(g,'Juggernaut');
  root.scale.setScalar(display);
  const h=group(root,'Hull frame',[0,wreck?-slump.drop:0,0],wreck?[slump.pitch,0,slump.roll]:undefined);
  const state={damaged:condition==='damaged',wreck};
  keel(h,m,c);
  troopDeck(h,m,c);
  if(c.load==='stores')stores(h,m,wreck);
  const head=forward(h,m,state);
  middle(h,m,state);
  waistline(h,m,state);
  reverse(h,m,state);
  turboDress(h,m,condition);
  // A burnt hull always lies open. Its ramp stops at the ground.
  const open=c.doors==='open';
  const ramp=rampDoor(h,m,open||wreck);
  if(wreck)ramp.rotation.x=-1.93;
  const turn=c.steer==='right'?1:c.steer==='left'?-1:0;
  for(const s of sides){
    const side=group(h,s>0?'Left station':'Right station');
    side.scale.x=s;
    for(let i=0;i<5;i++){
      const gear=gearState(condition,s,i);
      station(side,m,i,{steer:turn*s*steering[i],spin:gear.state?0:.6*i,...gear});
    }
    const door=sideDoor(side,m,open||(wreck&&s>0),open&&!wreck);
    if(wreck&&s>0)door.rotation.z=-1.86;
    flankGun(side,m,c);
    const pod=missilePod(side,m,c.pods==='deploy',condition);
    if(wreck&&s<0)pod.rotation.set(.16,-.3,-.23);
  }
  const weapon=mainTurret(h,m,c);
  cupola(h,m,[0,729,525],c);
  cupola(h,m,[0,696,-694],c,true);
  mast(h,m,c);
  if(wreck)wreckage(root,m);
  working(h,'Recessed port','Roof stowage','Aerial','Relay dish');
  return {head,weapon};
}
export {cargoPlaces,seats};
