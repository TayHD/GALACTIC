// Compare like axes in the oblique view. A pair of points across the
// frame has the same foreshortening as the mast pair. Muzzle distances
// along the barrels instead use the midpoint between port and starboard.
export function persuaderChecks({model,find,pos,extent,add,rows}) {
  const pair=name=>model.getObjectsByProperty('name',name);
  const span=parts=>Math.abs(pos(parts[0]).x-pos(parts[1]).x);
  const spacing=span(pair('Sight support').map(o=>o.getObjectByName('Aerial')));
  const width=(label,value,target,tolerance)=>add(label,value,spacing,target,tolerance,'nrBody');
  const measure=(label,value,base,target,tolerance,unit,study='nrBody')=>{
    add(label,value,base,target,tolerance,study);
    rows.at(-1).unit='% of '+unit;
  };
  // Hernandez, plate 7 at 1337 px. Mast centers x=519 and 706.
  // Eye centers 383/519, muzzles 96/327 and 219/529. The two front
  // wheels expose opposite sides of the rim, increasing uncertainty.
  const belt=extent(find('Continuous track'));
  width('Track width',belt.max.x-belt.min.x,47.6,3.8);
  width('Eye spacing',span(pair('Photoreceptor')),72.7,3.3);
  width('Lower guns',span(pair('Ion cannon')),123.5,3.8);
  width('Upper guns',span(pair('Repeating cannon')),165.8,4.2);
  width('Side tracks',span(pair('Outrigger')),171.7,7.5);
  // Both muzzle pairs in the level position project on the same axis.
  // Average x=212 and 374 against the mast centerline at 613. Evaluate
  // in the mount frame to remove the selected elevation.
  const inverse=find('Ordnance mount').matrixWorld.clone().invert();
  const reach=name=>extent(find(name),undefined,inverse).max.z;
  const lower=reach('Ion cannon'),upper=reach('Repeating cannon');
  measure('Upper gun setback',lower-upper,lower,40.4,2.3,'lower reach');
  // Front and rear shrouds are about 138 and 211 px high against
  // the 528 px drive rim. Estimate the low edge behind the board.
  const height=part=>{const b=extent(part);return b.max.y-b.min.y;};
  const shrouds=pair('Axle shroud').sort((a,b)=>pos(a).z-pos(b).z);
  const rim=height(find('Final drive'));
  measure('Front roller',height(shrouds.at(-1)),rim,26.1,2.9,'drive height');
  measure('Rear roller',height(shrouds[0]),rim,40,2.7,'drive height');
  const passenger=find('B1 tank rider');
  if(passenger) {
    // Isaiah, plate 1. At 940 px the two near heads start at y≈282
    // and 296, deck at 385 and soles at 432 and 438.
    const rider=extent(passenger),deck=extent(find('Deck plates'));
    measure('Feet below deck',deck.max.y-rider.min.y,rider.max.y-rider.min.y,34.3,4.1,'seated height','nrRiders');
  }
  return {unit:'% of mast spacing',rows};
}
