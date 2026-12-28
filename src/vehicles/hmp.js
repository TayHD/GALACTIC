import {group,sides} from '../model/geometry.js';
import {UNIT} from '../model/materials.js';
import {dimensions} from '../references/dimensions.js';
import {metal,tooling} from '../machines/hardware.js';
import {hmpHull} from './hmpHull.js';
import {hmpProw} from './hmpProw.js';
import {hmpOutrigger,hmpPod} from './hmpArms.js';
import {hmpRack} from './hmpRack.js';
import {hmpSmooth} from './hmpSmooth.js';
import {crash} from './hmpDamage.js';

// Cool steel grey with navy and charcoal panels, dark below, and bare steel
// weapons.
function baseCoat(m) {
  const as=(mat,matter)=>{mat.userData.matter=matter;return mat;};
  m.navy=as(metal('Navy panel',0x3f618e,.44,.12,.9),'paint');
  m.charcoal=as(metal('Charcoal panel',0x455668,.48,.12,.9),'paint');
  m.belly=as(metal('Belly plating',0x565d65,.7,.08,.7),'paint');
  m.sand=as(metal('Settled sand',0x85715a,.95,0,.6),'paint');
  m.bare=as(metal('Chipped bright metal',0xb3b8bd,.34,.8,.5),'steel');
  m.rusty=[.2,.5].map((t,i)=>as(metal('Worn primer '+(i+1),i?0x4d3328:0x5c5552,.75,.05,.6),'paint'));
  m.soot=as(metal('Rocket soot',0x17181a,.9,0,.3),'paint');
  m.skin=as(metal('Hull paint',0x70869a,.44,.12,.9),'paint');
  m.pale=as(metal('Light hull paint',0x8497a8,.44,.12,.9),'paint');
  m.plate=m.blue=m.indigo=m.trim=m.skin;
  m.edge=as(metal('Worn hull edge',0x3b4957,.5,.16,.9),'paint');
  m.shell=as(metal('Pod casing',0x5a656f,.4,.2,.8),'paint');
  m.under=as(metal('Dark belly',0x23282d,.84,.05,.5),'recess');
  m.black=m.recess=as(metal('Dark opening',0x0a0b0d,.9,0,.2),'recess');
  m.groove=as(metal('Panel grooves',0x10141a,.85,0,.2),'recess');
  m.gun=as(metal('Gun steel',0x84888d,.34,.8,.7),'steel');
  m.bearing=m.metal=m.gun;
}

export function hmp(g,m,c) {
  tooling(m,0x969791,0x5f656f,0x2f333c,.46);
  // Weathered field paint. Two whites separate the armor courses.
  Object.assign(m.skin,{metalness:.24,roughness:.57});
  m.plate=metal('Lower armor course',0x7b7e7d,.6,.26,1.35);
  m.blue=metal('Armored deck',0x3f536f,.55,.32,1.34);
  m.indigo=metal('Keel plating',0x293950,.412,.42,1.2);
  m.shell=metal('Pod casing',0x949692,.4,.51);
  m.ruby=metal('Sensor surround',0x942304,.28,.32,0,0xff3100);
  m.line=metal('Infrared receiver',0xffb36c,.19,.27,0,0xff850d);
  m.line.emissiveIntensity=3;
  m.exhaust=metal('Exhaust cell',0xd27221,.31,.37,.04,0xff8408);
  m.exhaust.emissiveIntensity=2.24;
  m.steel=metal('Worn fitting',0x5a5f64,.42,.6,1.1);
  m.steel.userData.matter='steel';
  m.bare=metal('Chipped alloy',0x656a6e,.46,.68,.5);
  m.bare.userData.matter='steel';
  m.stencil=metal('Stencil paint',0x2f3f58,.6,.12,1.2);
  // Distant levels come from a build without the small fittings.
  const fine=c.detail!=='light';
  const h=group(g,'HMP airframe',[0,478,-208.46]);
  // The new smooth hull. The earlier one stays the default until it is approved.
  const smooth=c.hull==='smooth';
  if(smooth) {baseCoat(m);g.userData.finish={undercoat:'#a4aab0',cloud:0,satin:.75};}
  else hmpHull(h,m,fine);
  const parts=smooth?hmpSmooth(h,m,c,fine):hmpProw(h,m,c,fine);
  for(const s of sides) {
    if(!smooth)hmpOutrigger(h,m,s,c,fine);
    hmpPod(h,m,s,c,fine&&!smooth,smooth);
  }
  const exportScale=dimensions.hmp.diameter/(1500*UNIT);
  hmpRack(h,m,c,exportScale);
  if(smooth&&c.condition==='wreck')crash(h,m,c);
  return {...parts,exportScale};
}
