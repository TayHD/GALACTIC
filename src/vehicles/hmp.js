import {group,sides} from '../model/geometry.js';
import {UNIT} from '../model/materials.js';
import {dimensions} from '../references/dimensions.js';
import {metal,tooling} from '../machines/hardware.js';
import {hmpHull} from './hmpHull.js';
import {hmpProw} from './hmpProw.js';
import {hmpOutrigger,hmpPod} from './hmpArms.js';
import {hmpRack} from './hmpRack.js';

export function hmp(g,m,c) {
  tooling(m,0xa4a5a3,0x747982,0x3d424d,.46);
  m.skin.roughness=.485;
  m.blue=metal('Armored deck',0x485f80,.462,.47,1.34);
  m.indigo=metal('Keel plating',0x293950,.412,.42,1.2);
  m.shell=metal('Pod casing',0x949692,.4,.51);
  m.ruby=metal('Sensor surround',0x942304,.28,.32,0,0xff3100);
  m.line=metal('Infrared receiver',0xffb36c,.19,.27,0,0xff850d);
  m.line.emissiveIntensity=3;
  m.exhaust=metal('Exhaust cell',0xd27221,.31,.37,.04,0xff8408);
  m.exhaust.emissiveIntensity=2.24;
  const h=group(g,'HMP airframe',[0,478,-208.46]);
  hmpHull(h,m);
  const parts=hmpProw(h,m,c);
  for(const s of sides) {
    hmpOutrigger(h,m,s,c);
    hmpPod(h,m,s,c);
  }
  const exportScale=dimensions.hmp.diameter/(1500*UNIT);
  hmpRack(h,m,c,exportScale);
  return {...parts,exportScale};
}
