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

export function podChecks(model,c,extent) {
  const {parts,at,box,one,pos,gap,size,camera,scale,rows}=vehicleViews(model,'Assault walker',extent);
  const unit='% of floor to shield';
  // de Nanteuil's paired views at 1640 px. Sole 789, canopy 32.
  // Use the turret itself as the datum. An occupied seat may stand taller.
  const h=box('Gunner shield').max.y-box('Main shoe').min.y;
  const check=scale(h,757,'apOrtho',unit);
  const muzzle=box('Axial tube').max.z;
  check('Muzzle to hip shell',muzzle-box('Hip casing').min.z,1084,9);
  check('Muzzle to front lip',muzzle-box('Assault pod').max.z,429,8);
  check('Main sleeve',one('Muzzle sleeve').getSize(new Vector3()).z,101,6);
  check('Axial bore height',pos('Axial tube').y,569,6);
  check('Lower bore height',pos('Chin tube').y,403,6);
  check('Lower muzzle setback',muzzle-box('Chin tube').max.z,337,7);
  check('Shoulder height',box('Outboard cheek').max.y,638,7);
  check('Side skirt base',box('Outboard cheek').min.y,379,6);
  check('Side skirt width',size('Outboard cheek').x,402,8);
  check('Deck height',box('Deck slope').max.y,647,7);
  check('Upper trunnion',pos('Upper battery').y,675,6);
  check('Turntable setback',muzzle-pos('Upper battery').z,778,8);
  check('Hip axle height',pos('Rear hip').y,495,6);
  check('Hip casing diameter',one('Hip casing').getSize(new Vector3()).y,152,6);
  check('Hip spacing',gap('Rear hip'),354,6);
  check('Pad spacing',gap('Rear heel'),354,6);
  check('Main pad width',one('Main shoe').getSize(new Vector3()).x,256,6);
  if(c.stance==='standard') {
    check('Knee pin height',pos('Rear knee').y,214,7);
    check('Knee to ankle lead',pos('Rear heel').z-pos('Rear knee').z,94,7);
    check('Hip to ankle lead',pos('Rear heel').z-pos('Rear hip').z,171,7);
  }
  if(c.turret==='center') {
    check('Upper muzzle setback',muzzle-box('Upper tube').max.z,287,7);
    check('Upper shield width',size('Gunner shield').x,85,6);
    check('Upper shield length',size('Gunner shield').z,211,7);
  }
  if(c.support==='stowed') {
    check('Inverted sole height',box('Brace shoe').max.y,338,8);
    check('Upper fold height',pos('Brace elbow').y,355,7);
    check('Lower fold height',pos('Brace knee').y,178,8);
    check('Lower fold lead',pos('Brace knee').z-pos('Rear hip').z,147,10);
    check('Inverted pad width',size('Brace shoe').x,168,8);
  }else{
    // The second AT-AP game capture, cropped to 752 x 550. Resolve the
    // camera from hull and rear leg landmarks, then project the otherwise
    // hidden forward link centers on the outer ends of their pins.
    const view=camera('apFoot','deployed',new Vector3(0,200,0),
      [1.37399,.22447,1.02478,351.14,251.24,383.94,284.65,649.29]);
    view('Deployed elbow',at(parts('Brace elbow')[0],14,0,0),444,296,10);
    view('Forward knee',at(parts('Brace knee')[0],12,0,0),368,356,9);
    view('Brace ankle',at(parts('Brace heel')[0],10,0,0),357,395,13);
    view('Hip cap',at(parts('Rear hip')[1],13,0,0),606,210,9);
    view('Axial muzzle',pos('Muzzle sleeve'),16,161,7);
    if(c.stance==='standard')view('Rear knee cap',at(parts('Rear knee')[1],11,0,0),561,363,8);
  }
  return {unit,rows};
}
