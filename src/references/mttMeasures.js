// Wilfred plate 8, displayed at 1480 px. The side spans x=166..1085
// from the stern to the level muzzle. The front spans y=637..1184,
// excluding the open lip. Use these two baselines independently. The
// Databank hull has a lower ratio of height to length than the study.
export function mttChecks({model,find,pos,extent,add,rows}) {
  const all=name=>model.getObjectsByProperty('name',name);
  const aft=extent(find('Aft propulsion')),tower=extent(find('Command tower'));
  const [right,left]=all('Blaster cradle');
  const local=extent(left,undefined,left.matrixWorld.clone().invert());
  const factor=left.matrixWorld.getMaxScaleOnAxis();
  const muzzle=pos(left).z+local.max.z*factor;
  const length=muzzle-aft.min.z,height=tower.max.y-tower.min.y;
  const station=(label,z,expected,spread)=>add(label,z-aft.min.z,length,expected,spread,'mttBays');
  const front=(label,value,target,spread)=>{
    add(label,value,height,target,spread,'mttBays');
    rows.at(-1).unit='% of hull height';
  };
  const span=name=>{
    const bounds=extent(find(name));
    for(const part of all(name).slice(1))bounds.union(extent(part));
    return bounds.max.x-bounds.min.x;
  };
  // The diagonal armor ends near x=700. Upper pin x≈910, the ball
  // mount is partly hidden by the cheek around x=999. Vent end x=497.
  station('Skirt end',extent(find('Drive armor')).max.z,58.1,1.7);
  station('Cooling bank',extent(find('Rear heat exchanger')).max.z,36,1.9);
  station('Upper hinge',pos(find('Upper hatch')).z,81,2);
  station('Gun pivot',pos(left).z,90.6,2.2);
  // Pod tips x=194..625. Bores near x=249/569 and y=1112/1132.
  front('Bow width',span('Cheek housing'),78.8,2.2);
  front('Gun spacing',pos(left).x-pos(right).x,58.5,1.4);
  front('Gun height',pos(left).y-tower.min.y,11.3,1.8);
  const [lower,upper]=left.getObjectsByProperty('name','Repeating blaster');
  const inverse=left.matrixWorld.clone().invert();
  front('Paired bores',Math.abs(pos(upper).applyMatrix4(inverse).y-pos(lower).applyMatrix4(inverse).y)*factor,3.7,.7);
  // Door rim x=283..533. The rear outer corners are at x=858/1196.
  // The shadow of the two pillars bounds the open well at 937/1119.
  front('Upper cover',span('Domed hatch'),45.7,2.7);
  front('Aft width',span('Drive armor'),61.8,2);
  front('Service well',span('Aft service well'),33.3,1.8);
  return {unit:'% of length from stern',rows};
}
