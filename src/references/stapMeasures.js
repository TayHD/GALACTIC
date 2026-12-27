// De Nanteuil, plate 2 at 1600 px. Both elevations span y=69..842.
// Use the level hood for all checks, including when the blasters are up.
// Measure again from the actual cowl, excluding the operator and whips.
export function stapChecks({model,find,pos,extent,add,rows}) {
  const hull=model.matrixWorld.clone().invert();
  const hood=find('Blaster cowl'),local=hood.matrixWorld.clone().invert();
  const armor=extent(hood,undefined,local);
  const floor=extent(find('Ventral keel'),undefined,hull).min.y;
  const axis=pos(hood).applyMatrix4(hull);
  const height=axis.y+armor.max.y-floor;
  const at=o=>pos(o).applyMatrix4(hull);
  const twin=name=>{
    const [a,b]=model.getObjectsByProperty('name',name);
    return Math.abs(at(a).x-at(b).x);
  };
  const addPart=(label,value,expected,spread)=>add(label,value,height,expected,spread,'stapPlate');
  const width=name=>{
    const parts=model.getObjectsByProperty('name',name);
    const box=extent(parts[0],undefined,hull).union(extent(parts[1],undefined,hull));
    return box.max.x-box.min.x;
  };
  // Wing x=364..701, pedals at 422/644. Intakes at 463/603.
  addPart('Footrest span',width('Footrest'),43.6,1.4);
  addPart('Pedal spacing',twin('Accelerator'),28.7,1.2);
  addPart('Pedal level',at(find('Accelerator')).y-floor,38.9,1.6);
  addPart('Turbine spacing',twin('Repulsor turbine'),18.1,1.1);
  addPart('Turbine level',at(find('Repulsor turbine')).y-floor,64,1.7);
  addPart('Keel crest',extent(find('Ventral keel'),undefined,hull).max.y-floor,79.6,1.5);
  // Grip tips x=376..691. Profile pivot at x=1245, y=186. Muzzles
  // at x=817 on the side, x=467/599 in front. The nose tapers to a ring.
  addPart('Handle span',width('Handlebar'),40.8,1.8);
  addPart('Hinge height',axis.y-floor,84.9,1.3);
  addPart('Blaster spacing',twin('Twin blaster'),17.1,1.2);
  addPart('Blaster level',axis.y+pos(find('Twin blaster')).applyMatrix4(local).y-floor,94.2,1.1);
  addPart('Hinge to muzzle',armor.max.z,55.4,1.4);
  const driver=find('STAP pilot');
  if(driver) {
    // Olsson, third view at 547 px. Near-side hip, knee and ankle
    // are at y≈206/244/326. Shoulder and grip are at y≈108 and 154.
    // Ratios on the same side limit perspective error in this pose.
    const axisY=name=>at(driver.getObjectByName(name).getObjectByName('Hinge')).y;
    const hip=axisY('Right leg'),shoulder=axisY('Right arm');
    const ankle=at(find('Pedal')).y,knee=at(find('Upper leg')).y;
    add('Rider knee',knee-ankle,hip-ankle,68.3,5.2,'stapRig');
    rows.at(-1).unit='% of ankle to hip';
    add('Grip height',at(find('Handlebar')).y-hip,shoulder-hip,53.1,5.4,'stapRig');
    rows.at(-1).unit='% of hip to shoulder';
  }
  return {unit:'% of bare height',rows};
}
