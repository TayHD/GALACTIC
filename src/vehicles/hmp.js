import {group,sides} from '../model/geometry.js';
import {UNIT} from '../model/materials.js';
import {dimensions} from '../references/dimensions.js';
import {metal,tooling} from '../machines/hardware.js';
import {hmpHull} from './hmpHull.js';
import {hmpProw} from './hmpProw.js';
import {hmpOutrigger,hmpPod} from './hmpArms.js';
import {hmpRack} from './hmpRack.js';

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
  hmpHull(h,m,fine);
  const parts=hmpProw(h,m,c,fine);
  for(const s of sides) {
    hmpOutrigger(h,m,s,c,fine);
    hmpPod(h,m,s,c,fine);
  }
  const exportScale=dimensions.hmp.diameter/(1500*UNIT);
  hmpRack(h,m,c,exportScale);
  return {...parts,exportScale};
}
