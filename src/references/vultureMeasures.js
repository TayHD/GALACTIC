import {Vector3} from 'three';

// Pixel spans were read from 720 x 540 captures of each public 3D viewer.
// Two of them only orbit from above, with perspective, so their tolerances
// are wide. Boitte's droid stands level with the camera and leads for the
// walking stance.
//
// Boitte, front: aft tips y=25, feet y=530. Hull x=228..447, centre y=240.
// Head x=293..377, y=88..215. Collar rings y=150. Painted tip y=480.
// Feet x=190 and 445. Hull depth at a third of the half span y=200..272.
// Boitte, side: feet x=290 and 433, tips to feet y=0..525.
// A308 Digital, high rear: hull x=185..500, head x=303..388.
// A308 Digital, high side: near blade x=0..595, painted end x=530,
// depth y=232..335, rings x=105, root plate x=160..270, head x=148..280.
// DrEgguin, side quarter at the root plate: upper blade y=195..300, lower
// blade from y=365.
export function vultureChecks(model,config,extent) {
  const rows=[],named=name=>model.getObjectsByProperty('name',name);
  const one=name=>named(name)[0];
  const factor=one('Airframe').matrixWorld.getMaxScaleOnAxis();
  const local=(part,frame)=>{
    const b=extent(part,undefined,frame),s=frame.matrixWorld.getMaxScaleOnAxis()/factor;
    return {size:b.getSize(new Vector3()).multiplyScalar(s),max:b.max.clone().multiplyScalar(s),min:b.min.clone().multiplyScalar(s)};
  };
  const blade=one('Blade'),shell=local(one('Blade shell'),blade),whole=local(blade,blade);
  const hull=local(one('Crescent hull'),one('Airframe')).size.x;
  const head=local(one('Sensor capsule'),one('Sensor capsule')).size;
  const row=(unit,study)=>(label,value,whole,part,all,spread)=>
    rows.push({label,value:100*value/whole,target:100*part/all,spread,study,unit});
  const side=row('% of blade length','vultureSpar');
  if(config.stance==='walk') {
    const world=name=>named(name).map(o=>extent(o));
    const floor=Math.min(...world('Weapon spar').map(b=>b.min.y));
    const tall=Math.max(...world('Blade').map(b=>b.max.y))-floor;
    const front=row('% of standing height','vultureStand');
    const body=extent(one('Crescent hull')),skull=extent(one('Sensor capsule'));
    const s=skull.getSize(new Vector3()),level=o=>(o.min.y+o.max.y)/2-floor;
    front('Body width',body.max.x-body.min.x,tall,219,505,3.5);
    front('Body height above ground',level(body),tall,290,505,4);
    front('Head width',s.x,tall,84,505,2.5);
    front('Head height',s.y,tall,127,505,3);
    front('Head above body',level(skull)-level(body),tall,88,505,4);
    const collar=extent(named('Collar ring')[2]);
    front('Collar rings',level(collar),tall,380,505,3.6);
    front('Bare spar tip',Math.min(...world('Blade shell').map(b=>b.min.y))-floor,tall,50,505,3);
    const feet=named('Spar tip').map(o=>o.getWorldPosition(new Vector3()));
    front('Feet, left to right',Math.max(...feet.map(p=>p.x))-Math.min(...feet.map(p=>p.x)),tall,255,505,5);
    const pace=row('% of standing height, side','vultureStand');
    pace('Feet, front to rear',Math.max(...feet.map(p=>p.z))-Math.min(...feet.map(p=>p.z)),tall,143,525,4);
  } else if(config.stance==='flight') {
    const [upper,lower]=named('Blade shell').map(o=>extent(o,undefined,one('Airframe')));
    const root=local(one('Root plate'),blade);
    const plan=row('% of body width','vultureSpar');
    plan('Head width, from above',head.x,hull,85,315,6);
    side('Painted blade',shell.size.z,whole.size.z,530,595,3);
    side('Blade depth',shell.size.y,whole.size.z,103,595,4);
    side('Root plate',root.size.z,whole.size.z,110,595,4);
    side('Head length',head.z,whole.size.z,132,595,5);
    const ring=local(named('Collar ring')[0],blade);
    side('Collar rings',(ring.min.z+ring.max.z)/2-whole.min.z,whole.size.z,105,595,4.6);
    side('Root plate centre',(root.min.z+root.max.z)/2-whole.min.z,whole.size.z,215,595,3.5);
    row('% of blade depth','vultureWing')('Gap at the root',upper.min.y-lower.max.y,upper.max.y-upper.min.y,65,105,12);
  }
  return {unit:'% of blade length',rows};
}
