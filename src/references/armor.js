import {vehicleViews} from './vehicleViews.js';

export function saberChecks(model,c,extent) {
  // A wreck lies tilted and in pieces, so its views do not match a study.
  if(c.condition==='wreck')return {unit:'% of runner length',rows:[]};
  const {box,pos,gap,size,scale,rows}=vehicleViews(model,'TX-130',extent);
  const runners=box('Runner'),beam=runners.max.x-runners.min.x;
  // De Nanteuil, 1920 × 1080. Two independent orthographic scales.
  // X 98–1767 from the forward wedge to the end plate. Exclude the
  // exhaust vanes, bolt heads, handholds and the recessed lift coils.
  const nose=box('Runner prow'),tail=box('Stern cap');
  const toe=nose.max.z;
  const length=toe-tail.min.z;
  const side=scale(length,1669,'txOrtho','% of runner length');
  const front=scale(beam,924,'txOrtho','% of frontal span');
  const axis=pos('Heavy laser'),fore=box('Forward wedge'),aft=box('Aft skid');
  side('Bow to deck',toe-box('Wing saddle').max.z,400,12);
  side('Forward channel edge',toe-fore.min.z,522,12);
  side('Aft channel edge',toe-aft.max.z,955,13);
  side('Conduit axis',pos('Power conduit').y-aft.min.y,44,5);
  side('Runner thickness',nose.max.y-aft.min.y,116,7);
  side('Rear cover setback',toe-pos('Side access panel').z,1199,10);
  side('Cockpit visor',toe-box('Pilot slit').max.z,962,16);
  side('Gun pivot',toe-axis.z,1341,14);
  side('Bore above sole',axis.y-aft.min.y,246,7);
  side('Roof race',pos('Turret race').y-aft.min.y,359,6);
  side('Turret axis',toe-pos('Gun ring').z,1335,11);
  if(c.aim!=='rise')side('Side muzzle',toe-box('Laser barrel').max.z,494,11);
  // Front X 28–952. Symmetric pairs use the bore or lamp centers.
  front('Deck width',size('Wing saddle').x,490,10);
  front('Lamp spacing',gap('Headlight'),51,4);
  front('Outside of lights',size('Headlight').x,93,6);
  front('Lamp height',pos('Headlight').y-aft.min.y,53,5);
  front('Laser spacing',gap('Heavy laser'),470,8);
  front('Pilot slit spacing',gap('Pilot slit'),176,6);
  front('Visor span',size('Pilot slit').x,297,10);
  if(c.aim!=='traverse')front('Cupola width',size('Cupola lid').x,160,10);
  // Daniel P., plan cropped at (317,54) to 1200 × 963, resampled to
  // 655 px. His lateral guns sit farther out. Only compare the runners.
  const plan=scale(length,615,'txPlan','% of plan length');
  plan('Clear conduit',fore.min.z-aft.max.z,151,9);
  plan('Conduit track',gap('Power conduit'),445,11);
  if(c.aim!=='traverse'){
    const shield=box('Splinter plate'),width=size('Splinter plate').x;
    if(c.turret==='beam'){
      front('Beam shield',width,98,6);
      side('Shield crown',shield.max.y-aft.min.y,524,8);
      if(c.aim==='level') {
        side('Beam height',pos('Turret tube').y-aft.min.y,401,6);
        side('Beam muzzle',toe-box('Turret tube').max.z,1037,10);
      }
    } else {
      // Antal, front view. Crop (761,242), 299 × 218 at 567 px wide.
      const twin=scale(width,305,'txTwin','% of twin shield');
      twin('Paired bores',gap('Turret tube'),66,9);
      if(c.aim==='level')twin('Crown above bores',shield.max.y-pos('Turret tube').y,201,10);
    }
    if(c.crew!=='sealed')side('Raised hatch',box('Lid hinge').max.y-aft.min.y,590,11);
  }
  return {unit:'% of runner length',rows};
}
