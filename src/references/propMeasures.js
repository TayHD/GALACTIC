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
