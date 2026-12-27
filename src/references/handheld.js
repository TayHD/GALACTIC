import {extent} from './measure.js';

// Keep a separate inspection record so a loadout swap always shows the
// sources of the fitted part. A folded stock and a long attachment are
// different shapes, even when their grips share a socket.
export const handheld={
  rifle:['dc15aBody dc15aScope dc15a dc15aRibs dc15aSide dc15aCell',
    'The stock now narrows into the receiver. The sight and parked lens sit farther forward, following Mazur and Olmedo.',
    'The mirrored study has a longer stock. The optical tube is in the lower position, with the support hand beneath it.'],
  carbine:['dc15s dc15sStock dc15sDetail dc15sField',
    'With the stock folded, both arms of the rail sit below the ribbed jacket. Two separate wire loops rise above the front collar.',
    'Measurements cover the folded view. The extended stock and optional lower accessory change the silhouette.'],
  westar:['westarViews westarParts westar',
    'The short shroud, long optical tube, raised cheek block and suspended drum follow the broadside digital model.',
    'Beard’s stock is deeper than the version in the exploded study. The longer barrel attachment is excluded.'],
  pistols:['dc17 dc17Slide dc17Dial dc17Grip',
    'The fluted slide, knurled rear dial, finger guard and flared grip follow the first side sheet. Both hands use one mesh design.',
    'Measurements cover a single sidearm. The other studies differ in how far the rear dial stands clear of the casing.'],
  dc17m:['icws icwsBody icwsCell icwsKit',
    'The side cell sits below the readout. A ribbed cylinder under the receiver replaces the rectangular guard.',
    'The main digital studies disagree on the lower latch. The round housing follows the original attachment sheet.'],
  dc17mSniper:['icws icwsKit icwsScope icwsCarry',
    'The same receiver carries two raised sight blades, a long upper housing, a vertical grip and a slotted muzzle.',
    'The remaster shows circular sights. The paired blades follow the attachment sheet. The game image is a check on carry scale.'],
  rotary:['z6Coil z6Drum z6Trigger',
    'Two grips sit behind the rotor. The spindle shows through the ribs and the front ring stops short of the six emitters.',
    'The projection follows the side plate. Perspective foreshortens the loaded view and hides the far side of the bridge.'],
  rps6:['rocketModel rocket rocketCAD',
    'The slotted exhaust runs into a tapered jacket. The grip and raised control box sit behind the wide front sleeve.',
    'Projection runs from vented tail to open lip. The three models disagree on collar finish and rear flute count.']
};

export function compareHandheld({config,weapon}) {
  const key=config.weapon,record=handheld[key];
  if(!record||config.machine||!weapon?.children.length)return;
  const frame=key==='pistols'?weapon.getObjectByName('DC-17 sidearm'):weapon;
  if(!frame)return;
  frame.updateWorldMatrix(true,true);
  const local=o=>extent(o,undefined,frame);
  const bounds=local(frame),x=bounds.min.x,l=bounds.max.x-x;
  const part=name=>local(frame.getObjectByName(name));
  const width=name=>part(name).max.x-part(name).min.x;
  const center=name=>{const {min,max}=part(name);return (min.x+max.x)/2-x;};
  const height=({min,max})=>max.y-min.y;
  const rows=[];
  const [primary]=record[0].split(' ');
  function add(label,distance,target,spread,study=primary) {
    const value=distance/l*100;
    rows.push({label,value,target,spread,study,within:Math.abs(value-target)<=spread});
  }
  const grip=(frame.userData.grip?.[0]??((frame.userData.trigger?.[0]||0)-33))-x;
  function base(h,g,spread=2) {
    add('Overall height',height(bounds),h,spread);
    add('Grip center',grip,g,spread);
  }
  switch(key) {
    case 'rifle': // Mazur, x=6 to 766 at 790 px. Olmedo, x=10 to 783.
      base(18.5,26.2,1.5);
      add('Butt height',height(part('Shoulder stock')),10.6,1.2);
      add('Lens position',center('DC-15A optical tube'),57.1,1.5,'dc15aScope');
      add('Lens length',width('DC-15A optical tube'),15.5,1.2);
      add('Housing end',part('Range setting').max.x-x,75.5,2);
      break;
    case 'carbine':
      base(30,20.5,3);
      add('Jacket start',part('Fluted jacket').min.x-x,47,2.5);
      add('Rail end',part('Folded shoulder rail').max.x-x,96.5,3);
      break;
    case 'westar': // Beard side projection, x=32 to 609, y=65 to 301.
      base(40.9,43.7);
      add('Drum center',center('M5 drum'),62.2,1.6);
      add('Drum diameter',width('M5 drum'),16.6,1.5);
      add('Optic length',width('M5 optic'),44.9,2);
      break;
    case 'pistols': // Milivojevic, x=32 to 277 and y=348 to 527.
      base(73.1,20.8,2.5);
      add('Rear dial',width('Rear adjuster'),8.2,1.5);
      add('Slide length',width('Sidearm slide'),86.4,2);
      break;
    case 'dc17m':
      base(40.6,22.1);
      add('Lower pod',center('Forward guard'),67.9,1.8);
      add('Pod length',width('Forward guard'),31.2,2);
      break;
    case 'dc17mSniper':
      base(30.3,15,1.6);
      add('Lower pod',center('Forward guard'),45,1.6);
      add('Vertical grip',center('Forward vertical grip'),73.1,1.8);
      add('End fitting',width('Slotted muzzle'),6.1,1);
      break;
    case 'rotary':
      base(23,5,1.5);
      add('Bridge grip',center('Transverse grip'),34,2);
      add('Rotor start',part('Rotary cluster').min.x-x,56.8,2.2);
      break;
    case 'rps6': // Milivojevic render 7, x=16 to 830, bottom projection.
      base(20.1,63.8,1.6);
      add('Vent taper',part('Tapered vent').min.x-x,35.5,1.6);
      add('Front diameter',height(part('Forward sleeve')),7.7,1);
      add('Control box',part('Launcher housing').max.x-x,75.7,1.8);
  }
  return {unit:'% of length, positions measured from the rear',rows};
}
