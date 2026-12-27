// Uddin, 1600 px sheet 14. The horizontal vessel at upper left runs
// x=278..537. Its jacket is about 106 px across. The near frame edges
// are centered at x=314 and 476, the far pair at 333 and 489.
// Use the center jacket, excluding the pressure bands, for the end view.
export function transferChecks({find,pos,size,add,rows}) {
  const tank=find('Tank frame'),length=size(tank).x;
  const diameter=size(find('Tank jacket')).y;
  const measure=(label,v,target,tol)=>add(label,v,length,target,tol,'stores');
  const frames=tank.getObjectsByProperty('name','End frame');
  measure('Jacket diameter',diameter,40.9,1.9);
  measure('Frame pitch',pos(frames[1]).x-pos(frames[0]).x,61.4,2.4);
  // Inner bands at x=373 and 423. Long rails at y=300 and 349.
  const bands=tank.getObjectsByProperty('name','Tank band').map(b=>pos(b).x).sort((a,b)=>a-b);
  measure('Band pitch',bands[2]-bands[1],19.3,1.8);
  measure('Band width',size(find('Tank band')).x,3.9,1);
  const rails=tank.getObjectsByProperty('name','Side rail').map(r=>pos(r).y);
  measure('Rail spacing',Math.max(...rails)-Math.min(...rails),18.9,1.4);
  // The low panel spans about 26 px. The oblique end in plate 6
  // runs y=354..562 with the bright rim at y=397..525. The wheel
  // occupies roughly 96 px. Allow for the nearer valve plane.
  measure('Panel width',size(find('Gauge housing')).x,10,1.5);
  for(const [name,target] of [['End bezel',61.5],['Valve wheel',46.2]]) {
    add(name,size(find(name)).y,diameter,target,4,'stores');
    rows.at(-1).unit='% of jacket diameter';
  }
  return {unit:'% of vessel length',rows};
}

// ramonpablon, 720 px low end view. Near shoes below the deck at
// y=228..277. The end faces span x=182..225, 342..378 and 496..538.
// The centers of the outer rails converge slightly in perspective.
// Measure the main runners, including the guards, at the ground end.
export function palletChecks({find,pos,extent,size,add,rows}) {
  const frame=find('Deck'),width=size(frame).z;
  const [a,b]=frame.getObjectsByProperty('name','Outer runner');
  const mid=find('Center runner');
  const measure=(name,x,target,tol)=>add(name,x,width,target,tol,'skidEnd');
  measure('Height',size(frame).y,13.8,1.3);
  measure('Outer rail',size(a).z,12,1.2);
  measure('Center rail',size(mid).z,10.1,1.2);
  measure('Track',pos(b).z-pos(a).z,88,3);
  measure('End opening',extent(mid).min.z-extent(a).max.z,32.9,2.1);
  measure('Deck edge',size(frame).y-size(a).y,3.4,1);
  return {unit:'% of short end',rows};
}

// Uddin, plate 14 at 1600 px. The projected face of the square is
// x=830..940 and its locks span about 20 px. The adjacent double spans
// x=1004..1236 with locks at 1068 and 1181. Allow for the oblique ends.
export function crateChecks({find,config,pos,extent,size,add,rows}) {
  const wide=config.machine==='cargoBox';
  const body=find('Container'),span=size(body),pitch=span.z;
  const measure=(label,value,target,spread)=>add(label,value,pitch,target,spread,'stores');
  const front=find('Cargo face');
  const locks=front.getObjectsByProperty('name','Rotary lock');
  measure('Width',span.x,wide?202:100,wide?6:3);
  measure('Lock face',size(locks[0]).x,18.2,2.3);
  if(wide)measure('Lock spacing',pos(locks[1]).x-pos(locks[0]).x,98,4);
  // Plate 6. The dark vertical break on the front case runs through
  // x=728, y=502..773. Its width is roughly 17 px. Band centers are
  // y=537 and 742. The lid seam is near y=524, the lock at y=638.
  const floor=extent(body).min.y;
  measure('Lock height',pos(locks[0]).y-floor,49.8,1.7);
  const bands=front.getObjectsByProperty('name','Handling strip');
  const y=bands.map(o=>pos(o).y);
  measure('Band spacing',Math.max(...y)-Math.min(...y),75.6,2.1);
  measure('Band width',size(bands[0]).y,6.6,1.2);
  measure('Recess width',size(find('Upright channel')).x,6.3,1.3);
  if(config.lid==='closed') {
    const top=extent(find('Removable lid')).max.y;
    measure('Height',top-floor,100,3);
    measure('Lid edge',top-extent(body).max.y,8.1,1.8);
  }
  return {unit:'% of case depth',rows};
}

// Rectify the last DICE gallery view in a 1040 px crop, with the face
// corners at (73,131), (985,182), (931,550), (81,343). The field plates
// stand proud of that plane. Allow 2–3 percentage points for parallax.
export function barrierChecks({find,pos,size,extent,add,rows}) {
  const slab=find('Shield casting'),wall=extent(slab);
  const {x:width,y:height}=size(slab);
  const shoes=slab.getObjectsByProperty('name','Front shoe');
  // Base endpoints (225,378) and (585,472). Foot centers near x=155 and 723.
  add('Central shield',size(find('Central arch')).x,width,45.6,2.4,'cisBarrier');
  add('Shoe spacing',pos(shoes[1]).x-pos(shoes[0]).x,width,70.2,2.5,'cisBarrier');
  const rise=(label,name,target)=>{
    add(label,extent(find(name)).max.y-wall.min.y,height,target,2.5,'cisBarrier');
    rows.at(-1).unit='% of panel height';
  };
  // Crown points (189,162) and (665,200). Center (372,199).
  // The near and far shoe tips project near (155,299) and (725,414).
  rise('Outer arch','Outer arch',89.6);
  rise('Central arch','Central arch',81.5);
  rise('Shoe height','Front shoe',27.7);
  return {unit:'% of panel width',rows};
}

// This_Guy446, 720 px front view. The near edges of the foot and
// insulator sit at y=375 and 104. Compare points on the same meridian.
// The collar is 120 px across and the base 96 px. Use the mean diameter
// to allow for perspective. The five dark slots span y=132..173.
// The lower edge of the metal collar is at y=199. The foot starts
// around y=340. The cap seat omits a fraction of a millimetre of air.
export function cellChecks({find,pos,size,extent,add,rows}) {
  const foot=find('Cell foot'),cap=find('Insulating cap');
  const floor=extent(foot).min.y;
  const height=extent(find('Cap seat')).max.y-floor+size(cap).y;
  const ratio=(label,v,target,spread)=>add(label,v,height,target,spread,'chargeCan');
  ratio('Diameter',(size(foot).x+size(cap).x)/2,39.9,3.3);
  ratio('Foot',size(foot).y,12.9,2.2);
  ratio('Fins',size(find('Cooling fins')).y,15.1,1.8);
  ratio('Index band',size(find('Index band')).y,4.4,1.2);
  ratio('Vent position',height-(pos(find('Collar rib')).y-floor),17.9,2.3);
  ratio('Collar height',height-(extent(find('Knurled ring')).min.y-floor),33.9,2.3);
  return {unit:'% of capped height',rows};
}

// Uddin, render 16. Rectify the front at (77,66), (646,76), (639,404)
// and (76,464) in a crop starting at (308,381) of the 1600 px sheet.
// The beveled corners account for 2–3 percentage points of uncertainty.
export function boxChecks({find,config,pos,extent,size,add,rows}) {
  const field=find('Field case');
  const guards=extent(field,o=>o.name!=='End guard'&&o.parent===field);
  const width=guards.max.x-guards.min.x;
  const spacing=name=>{
    const [a,b]=field.getObjectsByProperty('name',name);
    return Math.abs(pos(a).x-pos(b).x);
  };
  // Centers (219,190), (555,174). Front rails at x=243..292 and
  // 499..538. The inner opening is about 37% of the case width.
  add('Catch spacing',spacing('Catch pivot'),width,60,2.3,'stores');
  add('Rail spacing',spacing('Front rail'),width,44.9,2.5,'stores');
  add('Rail width',size(find('Front rail')).x,width,7.9,1.4,'stores');
  add('Recess width',spacing('Front rail')-size(find('Front rail')).x,width,37.1,2.1,'stores');
  add('Indicator spacing',spacing('Status pad'),width,45,2.3,'stores');
  if(config.lid==='closed') {
    // The lid seam drops from y=193 to 175. Status squares near
    // (267,268) and (518,248) lie halfway down the front.
    const height=extent(find('Box cover')).max.y-extent(field).min.y;
    for(const [label,part,target] of [['Lid seam','Hinged lid',69.6],['Indicator height','Status pad',48.4]]) {
      add(label,pos(find(part)).y-extent(field).min.y,height,target,2.3,'stores');
      rows.at(-1).unit='% of closed height';
    }
  }
  return {unit:'% of box width',rows};
}

// DICE, first isolated drum in a 403 × 475 crop starting at (737,309).
// Fit parallel circles to (left, right, side Y, front Y) on the lid
// (26,374,30,71), grip (0,401,143,205)..(7,395,201,268), bottom
// hoop (49,356,328,390) and foot (60,350,383,450). The implied tilt
// is about 22°. A 2–3 point allowance covers the projecting tabs,
// occluded rear edges and the shadow under the base.
export function drumChecks({find,pos,extent,size,add,rows}) {
  const vessel=find('Vessel'),lid=find('Drum lid'),plug=find('Service plug');
  const cap=extent(lid,o=>o===plug),floor=extent(vessel).min.y;
  const height=extent(vessel).max.y-floor+cap.max.y-pos(lid).y;
  const base=extent(find('Drum base'));
  const grips=find('Grip blocks'),band=extent(grips);
  const hoop=vessel.getObjectsByProperty('name','Body hoop')[1];
  const lower=extent(hoop);
  const ratio=(label,value,target,spread=2.4)=>add(label,value,height,target,spread,'cisBarrier');
  ratio('Cover diameter',cap.max.x-cap.min.x,88.4,3);
  ratio('Clamp diameter',size(grips).x,105,3);
  ratio('Clamp height',band.max.y-band.min.y,15.9,1.7);
  ratio('Clamp center',(band.max.y+band.min.y)*.5-floor,63.8);
  ratio('Shoulder edge',extent(find('Shoulder panel')).min.y-floor,76.7);
  ratio('Lower hoop',(lower.min.y+lower.max.y)*.5-floor,18.1);
  ratio('Base diameter',base.max.x-base.min.x,83.1,3);
  return {unit:'% of sealed height',rows};
}

// Brown, first render (1600 × 842). At the middle of the opening,
// the roof edge is near y=100, the upper lip at 303, the lower lip
// at 695 and the foot at 718. Allow for rounded corners and the camera
// looking down into the bay. Use the fixed case, excluding the grip.
export function chargerChecks({find,pos,extent,size,add,rows}) {
  const body=find('Field charger'),hood=find('Contact housing');
  const base=extent(find('Lower sill')).max.y;
  const height=extent(find('Roof plate')).max.y;
  const edge=extent(hood).min.y;
  add('Contact housing',height-edge,height,32.8,3,'uprightDock');
  add('Bay height',edge-base,height,63.4,3,'uprightDock');
  add('Lower sill',base,height,3.7,1.6,'uprightDock');
  // Fox3D, 720 × 405, right-hand base. The front arc runs x=329..599.
  // Socket centers x=383 and 535. The mouths are about 75 and 86 px
  // across. Compare the mean, allowing for foreshortening at the ends.
  const [a,b]=body.getObjectsByProperty('name','Charging bay');
  const width=size(hood).x;
  const measure=(label,value,target)=>{
    add(label,value,width,target,2.6,'pairedDock');
    rows.at(-1).unit='% of case width';
  };
  measure('Socket pitch',pos(b).x-pos(a).x,56.3);
  measure('Socket mouth',size(find('Socket mouth')).x,29.8);
  return {unit:'% of case height',rows};
}
