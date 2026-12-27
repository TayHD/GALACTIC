// Dinh / unusualsuspex at 1131 px. In plan and profile x=28..539.
// The top view spans y=151..339. The boundary lies within about 3 px
// on the shaded hull, less on a rib. No loaded view is available.
export function carrierChecks({model,find,pos,extent,add,rows}) {
  const hull=extent(find('Steering sled')),tip=extent(find('Prow')).max.z;
  const length=tip-hull.min.z,width=hull.max.x-hull.min.x;
  const measure=(label,value,target,spread=.9)=>add(label,value,length,target,spread,'pacPlate');
  const station=(label,z,x)=>measure(label,z-hull.min.z,100*(539-x)/511);
  const all=n=>model.getObjectsByProperty('name',n);
  measure('Beam',width,36.8,.8);
  const pods=all('Outboard pod');
  station('Aft pod',pos(pods[0]).z,465);
  station('Forward pod',pos(pods[4]).z,299);
  const floats=extent(find('Forward float'));
  station('Float start',floats.min.z,126);
  station('Float end',floats.max.z,73);
  // Side y=500 at the runner. Arch y=410 and lamp center y=419.
  measure('Arch height',extent(find('Deck arch')).max.y-hull.min.y,17.6);
  measure('Lamp height',pos(find('Floodlight')).y-hull.min.y,15.9);
  const beam=(label,w,target)=>{
    add(label,w,width,target,1.8,'pacPlate');
    rows.at(-1).unit='% of beam';
  };
  beam('Lamp offset',pos(find('Floodlight')).x,14.4);
  if(find('Carrier cage')) {
    const ribs=all('Guard rib');
    station('First cage rib',pos(ribs[0]).z,490);
    station('Last cage rib',pos(ribs[12]).z,224);
    const guards=all('Rack guard').map(part=>extent(part));
    measure('Guard height',guards[0].max.y-hull.min.y,26,.75);
    // The outer rails are at y≈187 and 303 in plan. The slotted hub
    // spans about 55 px at the front, on a 188 px beam.
    beam('Guard width',guards[1].max.x-guards[0].min.x,61.7);
    const hub=extent(find('Slotted hub'));
    beam('End hub diameter',hub.max.x-hub.min.x,29.3);
  }
  return {unit:'% of length',rows};
}
