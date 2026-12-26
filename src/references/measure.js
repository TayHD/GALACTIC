import {Box3,Vector3} from 'three';

// Only measure geometry that contributes to the surface. The hierarchy
// retains hidden stock parts, for example under the insulated trousers.
export function extent(root,ignore=()=>false) {
  const bounds=new Box3(),p=new Vector3();
  function visit(part) {
    if(!part.visible||ignore(part))return;
    if(part.isMesh) {
      const positions=part.geometry.attributes.position;
      for(let i=0;i<positions.count;i++) {
        bounds.expandByPoint(p.fromBufferAttribute(positions,i).applyMatrix4(part.matrixWorld));
      }
    }
    for(const child of part.children)visit(child);
  }
  visit(root);
  return bounds;
}

function trooperChecks({model,head,config}) {
  const helmet=extent(head,part=>part.name==='Optional optics');
  const left=model.getObjectByName('Left leg'),right=model.getObjectByName('Right leg');
  const boot=left.getObjectByName('Boot'),other=right.getObjectByName('Boot');
  const sole=Math.min(extent(boot).min.y,extent(other).min.y);
  const height=helmet.max.y-sole;
  const level=part=>extent(part).getCenter(new Vector3()).y-sole;
  const position=part=>part.getWorldPosition(new Vector3()).x;
  const rows=[];
  // Percentages of sole-to-crown height. The spread allows for locating
  // an edge on a shaded plate and for the change from A-pose to rifle pose.
  const add=(label,value,target,spread,study)=>rows.push({label,value:100*value/height,target,spread,study});
  const rc=config.body==='katarn',scout=config.body==='scout',arc=config.body==='arc';
  const study=rc||arc?'plates':scout?'swamp':'assault';
  const knee=left.getObjectByName('Knee');
  if(knee?.visible) add('Knee center',level(knee),rc?28.2:scout?30.1:29.3,1.7,arc?'assault':study);
  add('Ankle spacing',position(boot)-position(other),rc?18.4:scout?20:arc?18.6:18,2,study);
  if(scout) {
    add('Belt center',level(model.getObjectByName('Scout belt')),59,1.5,'swamp');
    add('Chest hem',extent(model.getObjectByName('Scout breastplate')).min.y-sole,71,1.7,'swamp');
    const bag=model.getObjectByName('Suspended thigh pouch');
    if(bag)add('Drop pouch center',level(bag.getObjectByName('Web pouch')),51,1.5,'swamp');
  } else if(!rc) {
    const belt=model.getObjectByName('Equipment belt');
    if(belt?.visible)add('Belt center',level(belt),arc?55.8:56.4,2,study);
  }
  if(['p1','arc1','p2','katarn','katarnPassive','hybrid','welded','scout'].includes(config.helmet)) {
    const size=helmet.getSize(new Vector3());
    const visor=config.helmet==='scout',katarn=config.helmet.startsWith('katarn');
    const source=katarn||config.helmet==='hybrid'?'plates':visor?'swamp':'assault';
    add('Helmet width',size.x,visor?13.6:source==='plates'?13.7:13.3,1.3,source);
    add('Helmet height',size.y,visor?13.7:source==='plates'?17.9:16.8,1.6,source);
  }
  const back=model.getObjectByName('Four-port insert');
  if(back&&config.pack==='none') {
    add('Back insert width',extent(back).getSize(new Vector3()).x,11.4,1,'assault');
    add('Back insert center',level(back),75.7,1.6,'assault');
  }
  if(rc&&config.pack==='katarn') {
    const pack=extent(model.getObjectByName('Katarn backpack')).getSize(new Vector3());
    add('Pack width',pack.x,17.9,1.3,'plates');
    add('Pack height',pack.y,27,1.5,'plates');
  }
  if(config.body==='arc'&&config.waist==='split') {
    add('Kama hem',extent(model.getObjectByName('Kama')).min.y-sole,28.7,1.5,'plates');
  }
  if(config.waist==='long') {
    add('Kama hem',extent(model.getObjectByName('Kama')).min.y-sole,6.7,1.4,'plates');
  }
  if(config.pack==='twinArc') {
    const rig=extent(model.getObjectByName('ARC twin pod frame'));
    add('Rig width',rig.getSize(new Vector3()).x,25.7,1.5,'plates');
    add('Rig top',rig.max.y-sole,88.1,1.6,'plates');
  }
  return {unit:'% of sole-to-crown height',rows};
}

// An in-range landmark only describes that dimension. It makes no claim
// about other geometry, colors, surface details or an entire preset.
export function compareProportions(subject) {
  subject.model.updateWorldMatrix(true,true);
  const check=subject.config.machine?{unit:'',rows:[]}:trooperChecks(subject);
  for(const row of check.rows)row.within=Math.abs(row.value-row.target)<=row.spread;
  return check;
}
