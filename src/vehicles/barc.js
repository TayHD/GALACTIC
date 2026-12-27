import {group} from '../model/geometry.js';
import {displayScale} from '../model/vehicleScale.js';
import {UNIT} from '../model/materials.js';
import {tooling,metal} from '../machines/hardware.js';
import {republicFinish} from './chassis.js';
import {barcFrame,riderScale} from './barcFrame.js';
import {barcBow,barcStern} from './barcDrive.js';
import {sidecar} from './barcPod.js';

export function barc(root,m,c) {
  displayScale(root,UNIT/riderScale);
  const g=group(root,'BARC');
  republicFinish(tooling(m,0xd0cfc4,0x9a9d97,0x434549,.364));
  m.readout=metal('Speeder readout',0x4fabc6,.21,.3,.133,0x20c6e6);
  const crew=barcFrame(g,m,c);
  const weapon=barcBow(g,m);
  barcStern(g,m);
  const pod=c.car!=='solo'&&sidecar(g,m,c);
  return {head:crew?.helmet||g,weapon:pod||weapon};
}
