import {group} from '../model/geometry.js';
import {displayScale} from '../model/vehicleScale.js';
import {UNIT} from '../model/materials.js';
import {tooling,metal} from '../machines/hardware.js';
import {republicFinish} from './chassis.js';
import {barcFrame,riderScale} from './barcFrame.js';
import {barcBow,barcStern} from './barcDrive.js';
import {sidecar} from './barcPod.js';
import {soiled,weather} from './weather.js';

// Metres in one unit of the sculpture: 1656 units are 5.32 m.
const UNIT_METRES=5.32/1656;
export function barc(root,m,c) {
  displayScale(root,UNIT/riderScale);
  const g=group(root,'BARC');
  republicFinish(tooling(m,0xd0cfc4,0x9a9d97,0x434549,.364));
  m.readout=metal('Speeder readout',0x4fabc6,.21,.3,.133,0x20c6e6);
  // Thin old enamel: a dark red with no gloss left, like that of the gunship.
  const paint=(name,color,rough,wear)=>{
    const mat=metal(name,color,rough,.24,wear);
    mat.vertexColors=true;mat.userData.matter='paint';
    return mat;
  };
  m.panel=paint('Worn dark red',0x6f2d31,.52,1.25);
  m.skin=paint('Hull enamel',0xd0cfc4,.45,1.08);
  m.edge=paint('Weathered enamel',0x9a9d97,.44,1.1);
  // Separate plates over a dark core give real seams. Far versions are too
  // coarse for that, so a light build paints the shell itself.
  m.plain=c.detail==='light';
  m.shell=m.plain?m.skin:m.under;
  const crew=barcFrame(g,m,c);
  const weapon=barcBow(g,m);
  barcStern(g,m);
  const pod=c.car!=='solo'&&sidecar(g,m,c);
  weather(g,UNIT_METRES,new Map([[m.skin,soiled(0xd0cfc4,0x7d6b5e)],[m.edge,soiled(0x9a9d97,0x5d534b)],[m.panel,soiled(0x6f2d31,0x3a2320)]]),.16);
  return {head:crew?.helmet||g,weapon:pod||weapon};
}
