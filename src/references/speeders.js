import {Vector3} from 'three';
import {vehicleViews} from './vehicleViews.js';

export function barcChecks(model,c,extent) {
  const {parts,at,pos,one,rows,camera,scale}=vehicleViews(model,'BARC',extent);
  // DICE model, Workshop gallery. Crop (219,261) 1440×665 to 900 px,
  // (40,290) 1710×695 to 950 px and (350,231) 1000×666 to 810 px.
  // Use the shared bike frame even when a sidecar offsets the center.
  const view=(name,cam)=>camera('barcGame',name,new Vector3(0,300,0),cam);
  const three=view('front quarter',[-.91506,.1311,.61947,325.168,159.876,463.125,174.375,790.719]);
  const side=view('garage', [1.12198,.25339,.51934,605.137,131.08,511.111,138.889,387.071]);
  const ride=view('rider', [.84714,.35573,.50767,525.483,204.559,494.1,250.29,546.94]);
  const cap=(key,i)=>{
    const item=parts(key)[i];
    return at(item,0,0,extent(item,undefined,item).max.z);
  };
  const intake=one('Nose scoop'),guard=one('Cable guard');
  const lip=new Vector3(0,intake.min.y,intake.max.z);
  const brow=pos('Nose scoop',0,63,2);
  const crest=new Vector3(0,guard.max.y,pos('Cable guard').z-41);
  const fin=i=>at(parts('Steering vane')[i],17,26,-157);
  const handle=i=>at(parts('Handgrip')[i],25,0,0);
  const heel=i=>at(parts('Pedal')[i],25,-11,-22);
  const headrest=pos('Pilot backrest',0,207,1);
  const impeller=i=>at(parts('Impeller')[i+1],0,0,21);
  const rim=parts('Scoop shell')[0];
  // The visible lip in the first shot is partway around the curled edge.
  const rimPoint=new Vector3().fromBufferAttribute(rim.geometry.attributes.position,6*64+2);
  const tail=i=>{
    const part=parts('Vane substrate')[i];
    const {position}=part.geometry.attributes;
    let tip=0;
    for(let j=1;j<position.count;j++)if(position.getX(j)>position.getX(tip))tip=j;
    return at(part,...new Vector3().fromBufferAttribute(position,tip).toArray());
  };
  three('Lower lip',at(rim,...rimPoint.toArray()),868,358,8);
  three('Intake brow',brow,789,238,7);
  three('Spinner',cap('Impeller cone',0),792,294);
  three('Marker lamp',pos('Marker lamp'),728,306);
  three('Vane corner',fin(0),437,244);
  three('Forward muzzle',cap('Forward barrel',0),767,380);
  three('Return tube',cap('Return sleeve',0),620,382);
  three('Channel rise',crest,520,162);
  three('Outer grip',handle(0),192,55);
  three('Inner grip',handle(1),320,58);
  three('Headrest',headrest,178,34);
  three('Foot support',heel(0),219,261);
  three('Rear fan',impeller(0),111,147);
  three('Rear blade',tail(0),14,121,8);
  three('Rear muzzle',cap('Rear barrel',0),101,107,8);
  three('Scope',cap('Ranging scope',0),64,80);
  side('Port lamp',at(parts('Marker lamp')[1]),152,295);
  side('Port vane',fin(1),446,237);
  side('Port muzzle',cap('Forward barrel',1),76,378);
  side('Port return',cap('Return sleeve',1),267,354);
  side('Dorsal guard',crest,410,138);
  side('Port heel',heel(1),692,222);
  side('Seat crest',headrest,753,21);
  side('Port fan',impeller(1),807,122);
  side('Port sight',cap('Ranging scope',1),866,64);
  side('Aft vane',tail(1),906,101,8);
  ride('Bow extension',lip,19,459,8);
  ride('Bow spinner',cap('Impeller cone',0),94,391);
  ride('Muzzle reach',cap('Forward barrel',1),115,481);
  ride('Near hand',handle(1),630,118,8);
  ride('Far hand',handle(0),539,107);
  ride('Footboard',heel(1),609,284);
  if(c.crew!=='empty'){
    const top=at(parts('Seated clone')[0]);
    top.y=one('Seated clone').max.y;
    ride('Rider crown',top,622,35,13);
  }
  // Nekto, high plan at 700 px. Compare only features near the beam,
  // excluding more strongly foreshortened vanes and the second seat.
  const plan=scale(lip.z-one('Rear fairing').min.z,675,'barcArma','% of plan length');
  plan('Nose to handlebar base',lip.z-pos('Handlebars').z,330,13);
  plan('Backrest setback',lip.z-pos('Pilot backrest').z,476,15);
  if(c.car==='closed'){
    // Underhill, 1039×613 textured and 920×650 clay views. Register
    // against common bike features. The second chassis has a shorter
    // guard, different pedals and a higher saddle than the game bike.
    const pod=(name,cam)=>camera('barcPod',name,new Vector3(0,300,0),cam);
    const shade=pod('shaded',[-.709354,.424975,.600723,418.902,210.841,519.5,306.5,756.515]);
    const clay=pod('clay',[-.537129,.32099,.640539,451.231,304.682,460,325,1282.125]);
    const button=at(parts('Pod cover')[0].getObjectByName('Recessed port'));
    const hood=pos('Pod cover',0,404,42);
    const front=pos('Pod cover',0,344,118);
    const sill=parts('Sidecar sill')[0];
    const corner=new Vector3().fromBufferAttribute(sill.geometry.attributes.position,13*36);
    const base=at(sill,...corner.toArray());
    const muzzle=cap('Cargo barrel',0);
    shade('Cargo cap',button,178,129,10);
    shade('Cover ridge',hood,222,155,11);
    shade('Rounded brow',front,240,206,10);
    shade('Lower bow',base,266,344,11);
    shade('Outboard gun',muzzle,184,365,11);
    clay('Cover port',button,236,216,10);
    clay('Port sill',base,294,415,10);
    clay('Pod nose',front,278,301,13);
    clay('Lower muzzle',muzzle,225,421,15);
  }
  return {unit:'px from reference',rows};
}
