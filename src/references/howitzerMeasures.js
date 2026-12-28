import {vehicleViews} from './vehicleViews.js';

// Pixels of the 512 px workshop picture, a nearly level broadside. The far
// feet stand higher, so heights start at the ground under the drum. Parts
// closer to the camera than the tube look up to a tenth larger.
export function howitzerChecks(model,c,extent) {
  const {box,pos,parts,at,size,scale,rows}=vehicleViews(model,'Gun platform',extent);
  if(c.bearing!=='level')return {unit:'% of gun length',rows};
  const tube=box('Gun tube').max.z,rear=box('Breech plate').min.z;
  const side=scale(tube-rear,366,'avWarfront','% of gun length');
  side('Bore height',pos('Gun tube').y,161,14);
  side('Drum diameter',size('Port drum end').z,129,13);
  side('Breech height',size('Breech plate').y,48,8);
  side('Arm level',pos('Leg arm').y,58,8);
  if(c.stance==='spread') {
    const knees=parts('Leg shin').map(p=>at(p).z);
    side('Knee spacing',Math.max(...knees)-Math.min(...knees),260,28);
  }
  return {unit:'% of gun length',rows};
}
