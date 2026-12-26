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

// Section the shell itself. The extents of a tilted limb, a case mounted
// to its side and the pose of the opposite leg would all bias a box fit.
function plateWidth(shell,y) {
  const {geometry:g,matrixWorld}=shell;
  let min=Infinity,max=-Infinity;
  const a=new Vector3(),b=new Vector3();
  for(let i=0;i<g.index.count;i+=3) {
    for(let j=0;j<3;j++) {
      a.fromBufferAttribute(g.attributes.position,g.index.getX(i+j)).applyMatrix4(matrixWorld);
      b.fromBufferAttribute(g.attributes.position,g.index.getX(i+(j+1)%3)).applyMatrix4(matrixWorld);
      if((a.y-y)*(b.y-y)>0||a.y===b.y)continue;
      const x=a.x+(b.x-a.x)*(y-a.y)/(b.y-a.y);
      min=Math.min(min,x);
      max=Math.max(max,x);
    }
  }
  return max-min;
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
  const shell=left.getObjectByName('Thigh').children.find(o=>o.visible&&o.material?.userData.armor);
  if(shell) {
    const compare=rc?'plates':'assault';
    add('Lower thigh width',plateWidth(shell,sole+height*.34),rc?8.9:8,.78,compare);
    add('Upper thigh width',plateWidth(shell,sole+height*.43),rc?10.6:9.8,.82,compare);
  }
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
  if(config.shoulder==='poncho') {
    add('Front hem',extent(model.getObjectByName('Front drape')).min.y-sole,40.5,2,'rainFull');
    add('Back corner',extent(model.getObjectByName('Back drape')).min.y-sole,22.3,2,'rainFull');
  }
  if(config.helmet==='air') {
    const size=helmet.getSize(new Vector3());
    add('Helmet width',size.x,15.7,1.2,'airborne');
    add('Helmet height',size.y,17.4,1.2,'airborne');
    if(config.waist==='canvas')add('Kama hem',extent(model.getObjectByName('Kama')).min.y-sole,19.1,1.4,'airborne');
  }
  if(config.extras.includes('bag')) {
    const bag=model.getObjectByName('Paratrooper satchel');
    add('Satchel center',level(bag),45,1.5,'airborne');
    add('Satchel height',extent(bag).getSize(new Vector3()).y,19.5,1.5,'airborne');
  }
  if(config.pack==='twinArc') {
    const rig=extent(model.getObjectByName('ARC twin pod frame'));
    add('Rig width',rig.getSize(new Vector3()).x,25.7,1.5,'plates');
    add('Rig top',rig.max.y-sole,88.1,1.6,'plates');
  }
  return {unit:'% of sole-to-crown height',rows};
}

// Ratios from the projected model, independent of zoom, framing and units.
// Projected widths are more useful here than the length of a diagonal link.
function machineChecks({model,config}) {
  const rows=[];
  const {machine}=config;
  const find=name=>model.getObjectByName(name);
  const named=name=>model.children.filter(o=>o.name===name);
  const pos=part=>part.getWorldPosition(new Vector3());
  const size=part=>extent(part).getSize(new Vector3());
  const gap=(a,b)=>Math.abs(pos(a).x-pos(b).x);
  const add=(label,part,whole,target,spread,study)=>rows.push({label,value:100*part/whole,target,spread,study});
  if(machine==='b1') {
    const head=find('Cranial casting');
    const floor=Math.min(...['Left leg','Right leg'].map(side=>extent(find(side).getObjectByName('Pedal')).min.y));
    const height=extent(head).max.y-floor;
    const hinge=side=>find(side+' arm').children.find(o=>o.name==='Hinge');
    // Choi, plate 3 at 1200 px: front crown/sole y=55/642,
    // shoulders x=118/234 at y=180, hips y=343 and knees y=467.
    // Allow for locating pin centers and the staggered firing stance.
    const level=part=>pos(part).y-floor;
    add('Shoulder height',level(hinge('Left')),height,78.7,1.4,'b1Plates');
    add('Shoulder span',gap(hinge('Left'),hinge('Right')),height,19.8,1.4,'b1Plates');
    add('Hip bearing',level(find('Hip carriage').getObjectByName('Hinge')),height,50.9,1.3,'b1Plates');
    add('Knee bearing',level(find('Upper leg')),height,29.8,1.4,'b1Plates');
    // Front x=155–197. Tegnemaskin, sheet 2 at 960 px, left
    // profile x=364–454 for 488 px of height. A small yaw remains.
    add('Head width',size(head).x,height,7.2,.75,'b1Plates');
    add('Head depth',size(head).z,height,18.4,1.8,'b1Side');
    if(config.pack==='receiver') {
      // Choi rear: x=741–828 and y=138–268 over ~594 px.
      const pack=size(find('Receiver casing'));
      add('Receiver width',pack.x,height,14.6,1.2,'b1Plates');
      add('Receiver height',pack.y,height,21.9,1.4,'b1Plates');
    }
    return {unit:'% of sole-to-crown height',rows};
  }
  if(machine==='droideka'||machine==='ddkSniper') {
    const cowl=find('Dorsal carapace');
    if(config.posture==='roll') {
      // Beschet, last motion sheet, zero-based frame 25 at 650 px.
      // Vertical span 154–463, horizontal 143–455. The broadside
      // near emitter spans x=144–276. Allow for perspective and yaw.
      const wheel=size(model);
      const gun=find('Twin blaster').getObjectByName('Emitter');
      const axis=new Vector3(0,0,1).transformDirection(gun.matrixWorld);
      axis.x=0;
      axis.normalize();
      const p=new Vector3();
      let start=Infinity,end=-Infinity;
      gun.traverseVisible(part=>{
        if(!part.isMesh)return;
        const positions=part.geometry.attributes.position;
        for(let i=0;i<positions.count;i++) {
          const t=p.fromBufferAttribute(positions,i).applyMatrix4(part.matrixWorld).dot(axis);
          start=Math.min(start,t);
          end=Math.max(end,t);
        }
      });
      add('Profile depth',wheel.z,wheel.y,101,5,'ddkTurn');
      add('Stowed emitter',end-start,wheel.y,42.7,4,'ddkTurn');
      return {unit:'% of wheel height',rows};
    }
    const floor=Math.min(...named('Talon').map(part=>extent(part).min.y));
    const height=extent(cowl).max.y-floor;
    const sniper=machine==='ddkSniper';
    // Meysman, front view at 860px. The near and far toes reach y=447
    // and y=357. A tripod-weighted ground center gives y=417, crown 27.
    // The rear view is less foreshortened across the shell (91/372).
    add('Shell width',size(cowl).x,height,24.5,2,'ddkPlates');
    add('Drive center',pos(find('Drive sphere')).y-floor,height,31.5,2,'ddkPlates');
    add('Leg pivots',gap(...named('Coxa').slice(1)),height,29.8,3,'ddkPlates');
    if(sniper) {
      add('Rifle axis',pos(find('Centerline rifle')).y-floor,height,71,3.5,'ddkScope');
      if(config.armor!=='open')add('Mantlet width',size(find('Sniper mantlet')).x,height,25,2.5,'ddkScope');
    } else {
      const hinge=side=>find(side+' cannon').children.find(c=>c.name==='Hinge');
      add('Shoulder pivots',gap(hinge('Left'),hinge('Right')),height,56.4,2.5,'ddkPlates');
      const eyes=find('Three sensor cluster').children.filter(o=>o.name==='Optic pod');
      add('Upper sensors',gap(...eyes),height,10.8,1.3,'ddkPlates');
    }
    return {unit:'% of deployed height',rows};
  }
  return {unit:'',rows};
}

// An in-range landmark only describes that dimension. It makes no claim
// about other geometry, colors, surface details or an entire preset.
export function compareProportions(subject) {
  subject.model.updateWorldMatrix(true,true);
  const check=subject.config.machine?machineChecks(subject):trooperChecks(subject);
  for(const row of check.rows)row.within=Math.abs(row.value-row.target)<=row.spread;
  return check;
}
