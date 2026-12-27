import {Vector3} from 'three';
import {vehicleViews} from './vehicleViews.js';

export function reconChecks(model,c,extent) {
  const {parts,box,at,one,pos,gap,size,camera,scale,rows}=vehicleViews(model,'AT-RT',extent);
  const unit='px from reference';
  // Anderson view 6, 756 x 590 crop. The side camera sees a little of
  // the second leg. Use the visible cap on the nearer pin for each joint.
  const origin=pos('Upper cantilever');
  origin.x=0;
  const side=camera('rtSurvey','broadside',origin,[1.70677,.03786,.39812,445.5,279.82,409,295,781.945]);
  const front=camera('rtSurvey','front',origin,[.00018,.02804,.3472,132.11,199.58,133,214,498.66]);
  const low=camera('rtSurvey','low angle',origin,[-.68742,-.09424,.46478,366.78,221.46,351,281,618.78]);
  const cap=(name,i)=>{
    const part=parts(name)[i].getObjectByName('Outboard cap');
    const end=extent(part,undefined,part).max.x;
    return at(part,end,0,0);
  };
  const corner=(i)=>{
    const bounds=one('Wing',i);
    return new Vector3(i?bounds.max.x:bounds.min.x,bounds.max.y,bounds.min.z);
  };
  const end=(i)=>{
    const bounds=one('Middle toe',i);
    return new Vector3(pos('Middle toe').x*(i?-1:1),bounds.min.y,bounds.max.z);
  };
  const hood=box('Instrument cover'),face=box('Instrument face');
  const crest=new Vector3(0,hood.max.y,hood.min.z);
  const lamp=pos('Scout lamp'),gun=pos('Chin gun');
  const mast=pos('Aerial');
  mast.y=box('Aerial').max.y;
  side('Hip pin',cap('Upper cantilever',1),438,283);
  side('Upper shield',corner(1),379,176,8);
  side('Antenna',mast,526,58);
  side('Gun pivot',gun,342,293);
  front('Shield left',corner(1),184,105);
  front('Shield right',corner(0),82,105);
  front('Lamp',lamp,133,130);
  front('Top edge',crest,133,54);
  front('Fork height',new Vector3(0,face.min.y,face.min.z),133,195);
  low('Lower view shield',corner(0),362,75,8);
  low('Lower view lamp',lamp,480,107,8);
  low('Lower view pivot',at(parts('Chin gun')[0],-29,0,0),452,221,7);
  if(c.stance==='stand'){
    side('Upper axle',cap('Lower strut',1),547,313);
    side('Knee',cap('Pastern',1),610,436,7);
    side('Forward rocker',end(1),405,550,7);
    const ankle=parts('Pedal')[1];
    side('Ankle',at(ankle,33,0,0),548,537);
    low('Near knee',cap('Pastern',0),195,377,7);
    low('Near ankle',at(parts('Pedal')[0],33,0,0),221,488);
    low('Far knee',at(parts('Pastern')[1],-28,0,0),311,373,7);
    low('Far ankle',at(ankle,-33,0,0),348,464,7);
    // Battlefront II model, rear. The camera is nearly parallel to the
    // ground. Compare projected ankle spacing with the foot envelope.
    const rear=scale(size('Pedal').x,135,'rtRear','% of foot spread');
    rear('Ankle centers',gap('Pedal'),81,6);
  }
  if(c.turret==='single'&&c.aim==='forward') {
    const tube=parts('Gun tube')[0];
    const tip=at(tube,0,0,extent(tube,undefined,tube).max.z);
    side('Muzzle',tip,217,289);
    low('Bore tip',tip,647,175,7);
    // Battlefront study, side crop at 706 px. X=116 muzzle,
    // X=389 hip axle and X=503 end of the rear engine.
    const span=scale(tip.z-box('Engine housing').min.z,387,'rtGame','% of muzzle to engine');
    span('Muzzle to hip',tip.z-origin.z,273,14);
  }
  return {unit,rows};
}
