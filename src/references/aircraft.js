import {Box3,Vector3} from 'three';

// Use the design frame for every projected measurement. Multiple groups
// can share a name, for example mirrored wings and gun barrels.
function view(model,label,extent) {
  const frame=model.getObjectByName(label);
  const inverse=frame.matrixWorld.clone().invert();
  const parts=name=>frame.getObjectsByProperty('name',name);
  const pos=name=>parts(name)[0].getWorldPosition(new Vector3()).applyMatrix4(inverse);
  const box=(name,ignore)=>parts(name).reduce((b,o)=>b.union(extent(o,ignore,frame)),new Box3());
  const one=name=>extent(parts(name)[0],undefined,frame);
  const gap=(name,key='x')=>{
    const coords=parts(name).map(o=>o.getWorldPosition(new Vector3()).applyMatrix4(inverse)[key]);
    return Math.max(...coords)-Math.min(...coords);
  };
  const size=name=>box(name).getSize(new Vector3());
  const rows=[];
  const scale=(base,pixels,study,unit)=> (label,value,distance,error)=>{
    const target=+(100*distance/pixels).toFixed(2);
    const spread=+(100*error/pixels).toFixed(2);
    rows.push({label,value:100*value/base,target,spread,study,unit});
  };
  return {frame,parts,box,one,pos,size,gap,scale,rows};
}

export function arcChecks(model,c,extent) {
  const {box,pos,one,gap,size,scale,rows}=view(model,'ARC-170',extent);
  const span=size('Main plane').x;
  const hull=box('ARC fuselage',p=>p.name==='Droid well');
  const length=hull.max.z-hull.min.z;
  // Ondráček, top, 986 px crop. Tips X=8 and 983, nose Y=18,
  // trailing corners Y=577, intake fronts Y=244. Allow for the rolled
  // lips, the paint shell and the small overhang of the sight window.
  const unit='% of wing span';
  const plan=scale(span,975,'arcFlightPlan',unit);
  plan('Body length',length,559,8);
  plan('Shoulder width',size('Shoulder fillet').x,99,5);
  plan('Forward beam',size('Reconnaissance nose').x,55,4);
  plan('Gun spacing',gap('Long bore'),923,5);
  plan('Intake spacing',gap('ARC engine'),193,4);
  plan('Intake diameter',one('Inlet lip').getSize(new Vector3()).x,94,4);
  plan('Nose to intake',hull.max.z-box('Inlet lip').max.z,226,6);
  plan('Socket setback',hull.max.z-pos('Droid well').z,418,6);
  if(c.foils==='open'){
    plan('Foil span',size('Upper foil').x,741,8);
    const front=scale(span,752,'arcFlightPlan',unit);
    front('Foil separation',box('Upper foil').max.y-box('Lower foil').min.y,114,9);
  }
  // Separate oblique wireframe, view 9 at 872 px. Outer rims average
  // 83 px over a projected 810 px. The near wing is slightly enlarged.
  const wire=scale(span,810,'arcFlightDeck',unit);
  wire('Outer rim, wireframe',one('Inlet lip').getSize(new Vector3()).x,83,7);
  const side=scale(length,793,'arcFlightPlan','% of body length');
  // Side at 956 px. Chin to tail X=41..834. Ground plane Y=308.
  const wingY=pos('Main plane').y;
  side('Observer above wing',box('Observer cockpit').max.y-wingY,126,5);
  side('Pilot above wing',box('Front cockpit').max.y-wingY,95,5);
  side('Chin drop',wingY-box('Reconnaissance nose').min.y,125,5);
  if(c.gear==='land'){
    const floor=box('Shoe').min.y;
    side('Wing above floor',wingY-floor,170,5);
    side('Gear spacing',gap('Gear hinge','z'),455,7);
    side('Aft skid length',one('Main gear bay').getSize(new Vector3()).z,171,13);
  }
  if(c.turret==='center'){
    side('Tail gun overhang',hull.min.z-box('Rear cannon').min.z,99,10);
    side('Tail gun separation',gap('Rear cannon','y'),78,5);
  }
  return {unit,rows};
}

// Project actual socket centers and barrel ends into the V-19 model
// turnarounds. Coordinates are relative to the midpoint of the main
// inlet mouths. Fitted focal length is 1 / .124825 image widths.
const torrentViews=[
  [-.531,.2633,100.7654,428.4673,150.49,757,426],
  [-2.6381,.2639,99.7861,403.2422,100.3933,757,426],
  [0,.2628,127.7509,482,197.0834,964,542],
  [-.5426,.2757,100.2256,439.6873,343.7198,757,426],
  [-2.1146,.2482,96.9495,482.2072,310.8888,757,426]
];
function torrentPoint(i,p) {
  const [a,b,k,cx,cy,w,h]=torrentViews[i];
  const x=p.x*Math.cos(a)-p.z*Math.sin(a);
  const z=p.x*Math.sin(a)+p.z*Math.cos(a);
  const y=p.y*Math.cos(b)-z*Math.sin(b);
  const scale=k/230;
  const f=1-.124825*scale*(Math.sin(b)*p.y+Math.cos(b)*z)/w;
  return [w/2+(cx-w/2+scale*x)/f,h/2+(cy-h/2-scale*y)/f];
}
export function torrentChecks(model,c,extent) {
  const {frame,parts,pos,one,gap,size,scale,rows}=view(model,'Torrent hull',extent);
  const inverse=frame.matrixWorld.clone().invert();
  const center=o=>o.getWorldPosition(new Vector3()).applyMatrix4(inverse);
  const paired=label=>parts(label).sort((a,b)=>center(a).x-center(b).x);
  const [right,left]=paired('Main drive');
  const muzzle=wing=>{
    const gun=wing.getObjectByName('Tip blaster');
    const end=extent(gun,undefined,gun).max.z;
    return new Vector3(0,0,end).applyMatrix4(gun.matrixWorld).applyMatrix4(inverse);
  };
  const [r,l]=paired('Torrent bank').map(muzzle);
  const main=gap('Main drive');
  const unit='% of engine spacing';
  const front=scale(main,256,'torrentFold',unit);
  const throat=one('Torrent intake').getSize(new Vector3()).x;
  front('Outer fan shroud',throat,51,4);
  front('Keel inlet',one('Ventral drive').getSize(new Vector3()).x,39,5);
  front('Canopy width',size('Flight glass').x,66,5);
  // Lower camera of the in-game build, view 3. The nearer port rim
  // measures 49 px and the center one 36 px on the 695 px crop.
  const rim=scale(throat,49,'torrentGame','% of large shroud');
  rim('Keel to main diameter',one('Ventral drive').getSize(new Vector3()).x,36,5);
  const read=(i,name,p,x,y,tol=6)=>{
    const [u,v]=torrentPoint(i,p);
    rows.push({label:name,value:Math.hypot(u-x,v-y),target:0,spread:tol,study:'torrentFold',
      unit:'px from reference · view '+(i+1)});
  };
  const face=pos('Ventral drive');
  if(c.wings==='down'){
    front('Gun spacing',l.x-r.x,740,11);
    read(0,'Near intake',center(right),341,164);
    read(0,'Near gun',r,189,357);
    read(0,'Far gun',l,688,277);
    read(0,'Keel fan',face,413,288);
    const [starboard,port]=paired('Torrent exhaust');
    read(1,'Port outlet',center(port),179,150,7);
    read(1,'Starboard outlet',center(starboard),353,175,7);
    read(1,'Keel outlet',pos('Keel nozzle'),327,280,7);
    read(2,'Port intake',center(left),610,195);
    read(2,'Port gun',l,852,409);
    read(2,'Starboard gun',r,112,409);
    read(2,'Lower engine',face,482,371);
  } else {
    read(3,'Near intake',center(right),353,360);
    read(3,'Far intake',center(left),523,328);
    read(3,'Near gun',r,376,121);
    read(3,'Far gun',l,538,98);
    read(3,'Upper outlet',pos('Keel nozzle'),357,168,7);
    read(4,'Reversed intake',face,244,208,7);
    read(4,'Outer gun',r,555,86,7);
  }
  return {unit,rows};
}

// Fitted extrinsics from the two elevated views of Miguel Ángel's mesh.
// Each image is 870 x 544. Use the same projection in every load state.
const bomberViews=[
  [.3632,.1906,1.4918,466.2593,237.1701,.5152],
  [.7761,.4356,.9897,436.5781,264.4701,.5486]
];
export function btlChecks(model,c,extent) {
  const {frame,parts,pos,box,one,gap,size,rows,scale}=view(model,'Bomber',extent);
  const unit='% of full length';
  const length=size('Bomber').z;
  const plan=scale(length,951,'btlPlan',unit);
  // Plan at width 1000. Tips X=24, exhaust X=975. Engines Y=150
  // and 475. The chamber mouth is between Y=273 and 352 at X=78.
  const nose=box('Gun recess'),gun=box('Forward blaster');
  const socket=pos('Droid well'),bearing=pos('Turret bearing');
  const bubble=box('Turret blister'),hood=box('Windshield');
  plan('Overall width',size('Bomber drive').x,409,5);
  plan('Drive spacing',gap('Bomber drive'),325,4);
  plan('Nacelle diameter',one('Bomber drive').getSize(new Vector3()).x,85,4);
  plan('Nacelle length',size('Bomber drive').z,603,5);
  plan('Nose to collector',nose.max.z-box('Collector').max.z,294,5);
  plan('Nose beam',size('Gun recess').x,79,4);
  plan('Gun separation',gap('Forward blaster'),39,3);
  plan('Exposed gun length',gun.max.z-nose.max.z,54,4);
  plan('Cockpit width',size('Windshield').x,52,4);
  plan('Nose to turret',nose.max.z-bearing.z,172,4);
  plan('Turret diameter',size('Turret blister').x,41,3);
  plan('Socket setback',nose.max.z-socket.z,282,5);
  plan('Central hull',nose.max.z-box('Tail unit').min.z,568,6);
  plan('Fairing extension',nose.max.z-box('Rear fairing').min.z,739,6);
  // Game model, first angle at 1000 px. The gun tips and nose corners
  // lie on parallel transverse lines. Allow for the perspective change
  // across the short unsupported length of the two barrels.
  const local=scale(size('Gun recess').x,77,'btlGame','% of front beam');
  local('Gun pair to mouth',gap('Forward blaster'),35.5,4.3);
  const inverse=frame.matrixWorld.clone().invert();
  const locate=o=>o.getWorldPosition(new Vector3()).applyMatrix4(inverse);
  const tips=parts('Forward blaster').map(locate).sort((a,b)=>a.x-b.x);
  for(const p of tips)p.z=gun.max.z;
  const dome=new Vector3(0,bubble.max.y,bearing.z);
  const sill=new Vector3(0,hood.min.y+1,hood.max.z);
  for(const [i,[a,b,s,cx,cy,f]] of bomberViews.entries()) {
    const read=(label,p,target,tol=6)=>{
      const q=p.x*Math.sin(a)+p.z*Math.cos(a);
      const w=1-s*(p.y*Math.sin(b)+q*Math.cos(b))*f/870;
      const u=435+(cx-435+s*(p.x*Math.cos(a)-p.z*Math.sin(a)))/w;
      const v=272+(cy-272+s*(q*Math.sin(b)-p.y*Math.cos(b)))/w;
      const [x,y]=target[i];
      rows.push({label,value:Math.hypot(u-x,v-y),target:0,spread:tol,study:'btlPlan',
        unit:'px from reference · view '+(i+1)});
    };
    read('Starboard muzzle',tips[0],[[34,417],[16,430]]);
    read('Port muzzle',tips[1],[[114,427],[40,448]]);
    read('Forward sill',sill,[[205,320],[140,371]]);
    read('Turret base',bearing,[[310,215],[244,298]]);
    read('Bubble crown',dome,[[310,184],[244,275]]);
    read('Socket collar',socket,[[385,227],[333,284]]);
  }
  return {unit,rows};
}
