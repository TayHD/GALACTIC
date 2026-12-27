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
