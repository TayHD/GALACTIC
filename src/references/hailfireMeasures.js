import {Vector3} from 'three';

// De Nanteuil, plate 2. At 1600 px the side tire runs x=774..1552
// and y=62..840. Use that diameter on both elevations. The study has
// vertical wheels, so remove the camber before measuring the cradle.
export function hailfireChecks({model,config,find,pos,extent,add,rows}) {
  const wheel=find('Hoop drive'),rim=find('Floating rim');
  const basis=wheel.matrixWorld.clone().invert();
  const span=(part,axis,frame)=>{
    const b=extent(part,undefined,frame);
    return b.max[axis]-b.min[axis];
  };
  const diameter=span(rim,'z',basis);
  const inPlane=(label,v,target,spread)=>add(label,v,diameter,target,spread,'igPlate');
  const spanZ=span(rim,'z');
  const front=(label,v,target,spread)=>add(label,v,spanZ,target,spread,'igPlate');
  const rollers=wheel.getObjectsByProperty('name','Guide roller').map(o=>pos(o).applyMatrix4(basis));
  // Guards x≈755..1575. Centers x=968/1358, y≈620. The rim has
  // shallow steps, so measure the innermost running face on a full turn.
  const p=new Vector3();
  let inner=Infinity;
  rim.traverseVisible(o=>{
    if(!o.isMesh)return;
    const mat=basis.clone().multiply(o.matrixWorld),a=o.geometry.attributes.position;
    for(let i=0;i<a.count;i++) {
      p.fromBufferAttribute(a,i).applyMatrix4(mat);
      inner=Math.min(inner,Math.hypot(p.y,p.z));
    }
  });
  inPlane('Rim depth',diameter/2-inner,8.2,1.1);
  inPlane('Guide length',span(find('Guide housing'),'z',basis),105.4,1.8);
  inPlane('Roller spacing',Math.abs(rollers[0].z-rollers[1].z),50.1,1.5);
  inPlane('Roller level',rollers[0].y+diameter/2,28.3,1.6);

  // Pack centers at x≈266/489, y≈467. Hood x=306..449 and
  // profile x≈1069..1261. The left launcher conceals part of the brow.
  const packs=model.getObjectsByProperty('name','Concussion missile battery');
  const hood=find('Ocular hood');
  front('Rack spacing',Math.abs(pos(packs[0]).x-pos(packs[1]).x),28.7,1.6);
  front('Rack level',pos(packs[0]).y,47.9,1.8);
  front('Cowl width',span(hood,'x'),18.4,1.4);
  front('Cowl depth',span(hood,'z'),24.7,2.3);
  front('Crown',extent(hood).max.y,48.6,1.6);
  front('Sight center',pos(find('Eye socket')).y,40.2,1.4);
  // The two end positions are on the round itself (x=1110..1238).
  // The blaster reaches from x=1163 to x=1058 at y≈727.
  const round=find('Concussion missile');
  if(round)inPlane('Loaded length',span(round,'z',round.matrixWorld.clone().invert()),16.5,1.2);
  const gun=find('Retractable blaster');
  front('Blaster axle',pos(gun).y,14.5,1.1);
  if(config.cannon!=='retract') {
    inPlane('Barrel reach',extent(gun,undefined,gun.matrixWorld.clone().invert()).max.z,13.5,1.2);
  }
  return {unit:'% of wheel diameter',rows};
}
