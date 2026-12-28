import {metal} from '../machines/hardware.js';

// Field finish of the low AAT hull: one worn mustard yellow, with bare steel
// guns and pods. No second paint and no markings.
const as=(mat,matter)=>{mat.userData.matter=matter;return mat;};

export function lowFinish(m) {
  m.skin=as(metal('Hull paint',0xb98a45,.46,.12,.9),'paint');
  // Shared parts of the cupola draw on the same paint.
  m.plate=m.top=m.trim=m.skin;
  m.edge=as(metal('Worn hull edge',0x7e5325,.5,.16,1),'paint');
  m.rust=as(metal('Heat-browned collar',0x5a3a26,.55,.3,.8),'cast');
  // Openings and undersides are dark. Tagged as steel they would shine.
  m.black=as(metal('Dark opening',0x0a0606,.9,0,.2),'recess');
  m.under=as(metal('Tarred underside',0x1c140e,.86,.05,.5),'recess');
  m.groove=as(metal('Panel grooves',0x3a2413,.85,0,.2),'recess');
  m.muzzle=as(metal('Scorched steel',0x2b2726,.5,.6,.5),'steel');
  m.gun=as(metal('Gun steel',0x8f8d95,.34,.8,.7),'steel');
  m.alloy=as(metal('Bright gun steel',0xa09ea5,.3,.8,.5),'steel');
  m.steel=as(metal('Worn fitting',0x8f8d95,.36,.8,.7),'steel');
  m.bearing=m.gun;
}
