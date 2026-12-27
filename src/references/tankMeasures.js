// Use only the common bow and rear deck to measure the base AAT. The
// Defoliator extension, rotating platform, crew and guns can overhang.
export function tankChecks({model,config,find,pos,extent,add,rows}) {
  const bow=extent(find('Armored bow')),aft=extent(find('Aft plate'));
  const length=bow.max.z-aft.min.z,width=bow.max.x-bow.min.x;
  const compare=(label,n,target,spread)=>add(label,n,length,target,spread,'aatPair');
  const front=(label,n,target,spread)=>{
    add(label,n,width,target,spread,'aatPair');
    rows.at(-1).unit='% of bow width';
  };
  // De Nanteuil, plate 2. At 1600 px the hull runs from x=22 to
  // 914 in profile and x=836 to 1567 in front. The two projections
  // have the same height (450 px). The contour rolls under the lip.
  compare('Bow span',width,82,2);
  compare('Skirt height',bow.max.y-bow.min.y,10.8,1.3);
  compare('Deck clearance',aft.min.y-bow.min.y,26.7,2.1);
  const left=extent(find('Port repeater')),right=extent(find('Starboard repeater'));
  compare('Repeater span',left.max.x-right.min.x,52.5,2.3);
  // The cover is about 116 px wide. The two hull blasters below it
  // have centers near x=1130 and 1272. Use the opening at the skin,
  // not the smaller throat inside a launch chamber.
  const dome=extent(find('Pilot dome'));
  front('Pilot cover',dome.max.x-dome.min.x,15.9,1.4);
  const pair=name=>model.getObjectsByProperty('name',name).map(p=>pos(p).x).sort((a,b)=>a-b);
  const guns=pair('Hull blaster'),ports=pair('Launch chamber');
  front('Hull blasters',guns[1]-guns[0],19.4,1.5);
  // Centers x=902,945,1005 and 1396,1453,1499. The outer edges are
  // foreshortened and the chamfers obscure the bore center line.
  front('Inner ports',ports[3]-ports[2],53.5,2.2);
  front('Middle ports',ports[4]-ports[1],69.5,2.2);
  front('Outer ports',ports[5]-ports[0],81.7,2.5);
  if(config.machine==='aat') {
    const gun=find('Main cannon');
    // Pin x=336 and y=426. The level muzzle ends at x=894. Measure
    // it in the trunnion frame so the result survives elevation.
    const local=extent(gun,undefined,gun.matrixWorld.clone().invert());
    compare('Cannon axis',pos(gun).y-bow.min.y,42.8,1.9);
    compare('Pivot to muzzle',local.max.z*gun.matrixWorld.getMaxScaleOnAxis(),62.6,2.1);
    const platform=find('Rotating gun platform');
    const inverse=platform.matrixWorld.clone().invert();
    const deck=extent(platform,p=>['Main cannon','Command hatch','Aerial'].includes(p.name),inverse);
    compare('Turret width',(deck.max.x-deck.min.x)*platform.matrixWorld.getMaxScaleOnAxis(),21.2,1.7);
  } else {
    const tube=find('Launcher tube');
    const basis=tube.matrixWorld.clone().invert();
    const bounds=name=>extent(find(name),undefined,basis);
    const bell=bounds('Launch bell'),neck=bounds('Neck sleeve');
    // bilharts, 1920 px thumbnail. Axis x≈831–1283, shoulder x≈974.
    // The guide ends are staggered in perspective. The neck and bell
    // are 55 and 74 px high. Compare like axes within this view.
    add('Bell length',bell.max.z-bell.min.z,bell.max.z-bounds('Launcher tube').min.z,31.6,4.7,'ddtDeck');
    rows.at(-1).unit='% of tube length';
    add('Neck diameter',neck.max.y-neck.min.y,bell.max.y-bell.min.y,74.3,6,'ddtDeck');
    rows.at(-1).unit='% of bell diameter';
  }
  return {unit:'% of AAT hull length',rows};
}
