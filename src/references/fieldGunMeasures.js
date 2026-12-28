import {vehicleViews} from './vehicleViews.js';

// Pixels were read from 3x crops of the two public model viewers, both
// turned to the left broadside. The cameras have perspective and look
// slightly down, so the spreads allow for the near side and the tilt.
export function fieldGunChecks(model,c,extent) {
  const {box,size,pos,scale,rows}=vehicleViews(model,'Gun head',extent);
  const hood=box('Gun hood'),length=box('Gun tube').max.z-hood.min.z;
  // A collapsed gun has lost its crest and no longer stands square.
  if(c.aim==='high'||c.aim==='low'||c.condition==='wreck')return {unit:'% of gun length',rows};
  // CutRex. Stern x=133, brow 798, muzzle 1145. The collar is 115 px
  // deep, the muzzle ring 116, the crest runs x=248-535 and the ring on
  // the flank y=345-548.
  const plain=scale(length,1012,'jOneShell','% of gun length');
  plain('Hood length',hood.max.z-hood.min.z,665,60);
  plain('Collar',size('Fluted collar').x,115,15);
  plain('Muzzle ring',size('Muzzle ring').x,116,15);
  plain('Crest length',size('Crest housing').z,287,40);
  plain('Flank wheel',size('Drum rim').y,203,25);
  if(c.machine==='fieldGunHeavy') {
    // The bore crosses y=410 at the collar. The roof lies at 185, the crest
    // at 108 and the foot of the casemate at 610.
    const y=pos('Gun tube').y;
    plain('Hood over bore',box('Port ribs').max.y-y,225,30);
    plain('Crest over bore',box('Crest housing').max.y-y,302,35);
    plain('Casemate under bore',y-box('Port wall').min.y,200,30);
  }
  // 3AS. Stern x=478, brow 1020, muzzle 1365. Wheel y=1212-1410. The
  // barrel is 98 px deep halfway along.
  const arma=scale(length,887,'jOneArma','% of gun length');
  arma('Hood length',hood.max.z-hood.min.z,542,35);
  arma('Flank wheel',size('Drum rim').y,198,27);
  arma('Barrel',size('Barrel sleeve').x,98,13);
  return {unit:'% of gun length',rows};
}
