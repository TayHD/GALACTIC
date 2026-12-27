import {vehicleViews} from './vehicleViews.js';

// Pixels were read from 2x crops of the public model viewers at 800 x 540.
// Both cameras have perspective, so near wheels sit low and wide. Spreads
// include that and the difference between left and right halves.
export function turboChecks(model,c,extent) {
  const {box,pos,parts,at,size,scale,rows}=vehicleViews(model,'Hull frame',extent);
  const nose=box('Bow plate').max.z,tail=box('Stern plate').min.z,length=nose-tail;
  // goreduku, broadside. Nose to tail x=993-1757. Ground under the
  // middle wheel y=546. The camera is about 5 degrees above the axles,
  // which adds six pixels to heights taken on the hull side.
  const side=scale(length,764,'jugOrtho','% of hull length');
  side('Underside',box('Bow plate').min.y,185,15);
  side('Roof height',box('Compartment roof').min.y,333,16);
  side('Side gun axis',pos('Side turret').y,300,14);
  side('Cab break',nose-box('Stern plate').max.z,610,12);
  // CutRex, 1920 x 1080 cover view. Nose x=567, tail x=1360, the level
  // crest runs from x=755 to 975 and the front tire starts at x=621.
  const flank=scale(length,793,'jugProfile','% of hull length');
  flank('Level crest',size('Compartment roof').z,220,20);
  if(c.condition!=='wreck') {
    const stations=[0,1,2,3,4].map(i=>at(parts('Suspension station')[i]).z);
    side('Axle spacing',(stations[0]-stations[4])/4,154,8);
    const road=model.getObjectByName('Road wheel');
    const wheel=extent(road,undefined,road.matrixWorld.clone().invert());
    const diameter=2*wheel.max.z;
    side('Wheel diameter',diameter,136,9);
    flank('Bow overhang',nose-stations[0]-diameter/2,54,17);
    // goreduku, square front. Hull x=330-612 and tires x=242-707.
    const front=scale(size('Road wheel').x,465,'jugOrtho','% of track width');
    if(c.steer==='straight')front('Hull width',size('Bow plate').x,282,13);
    const hub=scale(diameter,136,'jugOrtho','% of wheel diameter');
    hub('Hub cap',152,62,6);
  }
  return {unit:'% of hull length',rows};
}
