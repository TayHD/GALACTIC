import {arcChecks,torrentChecks,btlChecks} from './aircraft.js';
import {fieldChecks} from './field.js';
import {reconChecks,podChecks} from './walkers.js';
import {barcChecks} from './speeders.js';
import {saberChecks} from './armor.js';
import {gunshipChecks,carrierChecks} from './gunship.js';
import {Box3,Vector3} from 'three';

// Only measure geometry that contributes to the surface. The hierarchy
// retains hidden stock parts, for example under the insulated trousers.
export function extent(root,ignore=()=>false,frame=null) {
  const bounds=new Box3(),p=new Vector3();
  const inverse=frame?.matrixWorld.clone().invert();
  function visit(part) {
    if(!part.visible||ignore(part))return;
    if(part.isMesh) {
      const positions=part.geometry.attributes.position;
      const transform=inverse?inverse.clone().multiply(part.matrixWorld):part.matrixWorld;
      for(let i=0;i<positions.count;i++) {
        bounds.expandByPoint(p.fromBufferAttribute(positions,i).applyMatrix4(transform));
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
  if(config.body==='desert') {
    add('Knee center',level(knee.getObjectByName('Knee cover')),26.9,1.7,'aridKit');
  } else if(knee?.visible)add('Knee center',level(knee),rc?28.2:scout?30.1:29.3,1.7,arc?'assault':study);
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
    if(belt?.visible) {
      if(config.body==='marine') {
        // The hanging cases are below the belt centre in the marine kit.
        add('Web belt center',level(belt.getObjectByName('Web belt')),56.9,1.4,'marineSheet');
      } else if(config.body==='desert') {
        add('Cartridge belt',level(belt),53.6,1.4,'aridKit');
      } else if(config.body==='cold') {
        add('Cold case center',level(belt.getObjectByName('Outer case')),50.1,1.6,'polarSuit');
      } else if(config.body==='flight') {
        const low=config.helmet!=='stealth';
        add('Flight belt',level(belt),low?54.8:62.4,1.9,low?'arcPilotA':'stealthCase');
      } else add('Belt center',level(belt),arc?55.8:56.4,2,study);
    }
  }
  if(['p1','arc1','p2','katarn','katarnPassive','hybrid','welded','scout'].includes(config.helmet)) {
    const size=helmet.getSize(new Vector3());
    const visor=config.helmet==='scout',katarn=config.helmet.startsWith('katarn');
    const source=katarn||config.helmet==='hybrid'?'plates':visor?'swamp':'assault';
    add('Helmet width',size.x,visor?13.6:source==='plates'?13.7:13.3,1.3,source);
    add('Helmet height',size.y,visor?13.7:source==='plates'?17.9:16.8,1.6,source);
  }
  if(['arcGunner','engineer','spec','flight','closed','stealth','katarn','katarnPassive'].includes(config.helmet)) {
    // Use helmet coordinates. This cancels the carrier's stance and the
    // turn of the head. Restore any non-uniform scale of the local model.
    const unit='% of helmet height';
    const local=part=>extent(part,o=>o.name==='Optional optics',head);
    const bounds=local(head),size=bounds.getSize(new Vector3());
    const at=(label,dist,target,spread,study)=>rows.push({label,value:100*dist/size.y,
      target,spread,study,unit});
    const width=size.x*head.scale.x/head.scale.y;
    const depth=size.z*head.scale.z/head.scale.y;
    const part=name=>local(head.getObjectByName(name));
    const level=name=>part(name).getCenter(new Vector3()).y-bounds.min.y;
    if(config.helmet.startsWith('katarn')) {
      // Galactic Contention, Highpoly sheet at 3840 px. Roughly 304 px
      // crown to chin, 175 px of glass, 52 px ear cap and 116 px between
      // port centers. Allow for shaded returns and the mild turn of the head.
      const lens=part('Katarn visor'),ear=part('Temple coupling');
      at('Visor width',lens.max.x-lens.min.x,57.6,1.6,'katarnShell');
      at('Visor foot',lens.min.y-bounds.min.y,30.3,1.6,'katarnShell');
      at('Ear diameter',ear.max.y-ear.min.y,17.1,1.5,'katarnShell');
      at('Ear axis',level('Temple coupling'),64,1.7,'katarnShell');
      at('Chin port spacing',2*Math.abs(part('Chin port').getCenter(new Vector3()).x),38.2,1.7,'katarnShell');
      at('Voice grille top',part('Katarn vocoder').max.y-bounds.min.y,9.5,1.6,'katarnShell');
      at('Nape rise',part('Rear rail').min.y-bounds.min.y,22,2.3,'katarnShell');
    } else if(config.helmet==='flight') {
      // The portrait model has a 274 px width against a 359 px helmet.
      at('Headset width',width,76.3,3.7,'arcPilotB');
      at('Amber brow',part('Amber visor').max.y-bounds.min.y,58.2,2.8,'arcPilotB');
      const housing=model.getObjectByName('Panel body');
      if(housing) {
        add('Controller width',extent(housing).getSize(new Vector3()).x,12.5,1.35,'arcPilotA');
        add('Controller height',extent(housing).getCenter(new Vector3()).y-sole,67.1,1.5,'arcPilotA');
      }
    } else if(config.helmet==='closed') {
      // Omlid, centered head at 324 px high. Side view 229 / 275.
      at('Shell width',width,79,2.6,'sealFront');
      at('Shell depth',depth,83.3,3.2,'sealFront');
      at('Brow edge',part('Pilot brow').min.y-bounds.min.y,52,2.5,'sealFront');
      at('Intake top',part('Intake shell').max.y-bounds.min.y,36.4,2.7,'sealFront');
    } else if(config.helmet==='stealth') {
      at('Headset span',width,87.8,3.6,'stealthCase');
      at('Brow edge',part('Pilot brow').min.y-bounds.min.y,56.1,2.5,'stealthCase');
      at('Center inlet',level('Center hose coupling'),27.1,2.9,'stealthCase');
      const indicator=model.getObjectByName('Indicator mount');
      if(indicator)add('Gauge height',extent(indicator).getCenter(new Vector3()).y-sole,79.5,1.6,'stealthCase');
    } else if(config.helmet==='spec') {
      // TFA, front in frame 4. Crown at 374, chin at 493. The other
      // figure in the lineup defines the raised rangefinder position.
      at('Outer housing span',width,75.5,3.7,'sonic');
      at('Ear height',part('Sonic cup').getSize(new Vector3()).y,47,3.5,'sonic');
      at('Forehead key',part('Forehead key').getSize(new Vector3()).x*head.scale.x/head.scale.y,19,2.6,'sonicCommand');
      if(config.optic==='finder'){
        const finder=extent(head.getObjectByName('Finder optics'),undefined,head);
        at('Sensor above crown',finder.getCenter(new Vector3()).y-bounds.max.y,18.9,3.4,'sonicCommand');
      }
    } else if(config.helmet==='arcGunner') {
      // Smith, side view, mask tip y=438 to crown y=116.
      at('Shell depth',depth,90,5,'gunMask');
      at('Visor peak',part('Gunner visor shield').max.y-bounds.min.y,68,4,'gunMask');
      at('Filter top',part('Angled respirator').max.y-bounds.min.y,40,3,'gunMask');
    } else {
      // Pawlowski front view, lower filters y=198 to crown y=59.
      const gap=2*Math.abs(part('Sensor').getCenter(new Vector3()).x);
      at('Shell width',width,85.6,3,'engPlates');
      at('Brow discs',gap*head.scale.x/head.scale.y,34.5,2.4,'engPlates');
      at('Scanner center',level('Scanner'),80.6,2.7,'engPlates');
      const edge=part('Brow shell');
      at('Brow edge',edge.min.y-bounds.min.y,54,2.5,'engPlates');
    }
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
  if(config.waist==='support') {
    add('Infantry hem',extent(model.getObjectByName('Kama')).min.y-sole,20.6,1.5,'heavy');
  }
  if(config.pack==='heavy') {
    const pack=extent(model.getObjectByName('Backpack • heavy')).getSize(new Vector3());
    add('Pack width',pack.x,19.6,1.5,'heavy');
    add('Pack height',pack.y,23.2,1.6,'heavy');
  }
  if(['bomb','medic'].includes(config.pack)) {
    // CGI pack, back and left orthographic. Crown at y=128, sole at
    // y=1777. Include the bottom cell but exclude the belt cylinder.
    const field=extent(model.getObjectByName('Tapered carrier'));
    const size=field.getSize(new Vector3());
    add('Carrier height',size.y,21.6,1.3,'rescueShell');
    add('Carrier top',field.max.y-sole,83.7,1.2,'rescueShell');
    if(config.pack==='bomb') {
      add('Split brace span',size.x,19.5,1.1,'rescueShell');
      add('Shell depth',size.z,10.5,1.1,'rescueShell');
    } else {
      // Rear medical model. Use the outermost side plates for the span.
      rows.push({label:'Medical shell width',value:100*size.x/size.y,
        target:63,spread:3,unit:'% of pack height',study:'medPack'});
    }
  }
  if(config.pack==='specialist') {
    // Arvidsson, Specialist sheet 10, y=46 to 420. The guard and the
    // belt cylinder are separate from the narrow vertical cell carrier.
    const size=extent(model.getObjectByName('Backpack • specialist')).getSize(new Vector3());
    add('Cell carrier width',size.x,10.9,1.1,'specialist');
    add('Cell carrier height',size.y,20.3,1.2,'specialist');
  }
  if(config.optic==='scope') {
    const lens=extent(head.getObjectByName('Optical bridge'),undefined,head);
    add('Optical bridge',lens.getSize(new Vector3()).x*head.scale.x*model.scale.x,10.8,1,'specialist');
  }
  if(config.shoulder==='specialist') {
    add('Collar hem',extent(model.getObjectByName('Specialist yoke')).min.y-sole,76.7,1.5,'specialist');
  }
  if(config.extras.includes('fieldCases')) {
    const cases=model.getObjectsByProperty('name','Field belt case');
    add('Hip case spacing',position(cases[1])-position(cases[0]),24.9,1.5,'specialist');
    add('Hip case pivot',cases[0].getWorldPosition(new Vector3()).y-sole,48.2,1.5,'specialist');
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
  if(['pilot','driver'].includes(config.helmet)) {
    // Tac, yellow pilot in the model browser. The upper-body crop
    // spans 446 px from crown to mean sole. The shell spans 60 x 78.
    const size=helmet.getSize(new Vector3());
    add('Comms span',size.x,13.5,1,'flightFront');
    add('Shell height',size.y,17.5,1,'flightFront');
    const control=model.getObjectByName('Control housing');
    if(control) {
      add('Controller width',extent(control).getSize(new Vector3()).x,8.9,.9,'flightWhole');
      add('Controller center',level(control),74.4,1.3,'flightFront');
      const leads=model.getObjectByName('Equipment').children.filter(o=>o.name==='Breathing hose');
      const pair=extent(leads[0]).union(extent(leads[1]));
      add('Hose span',pair.getSize(new Vector3()).x,16.1,1.2,'flightFront');
    }
  }
  if(config.helmet==='gunner') {
    // In the first standing game capture the brow spans 57 px and
    // the gunner stands 392 px tall. Measure the band, not the face.
    const guard=extent(head.getObjectByName('Brow shield'));
    add('Brow shield',guard.getSize(new Vector3()).x,14.5,1.45,'gunTee');
    add('Shield base',guard.min.y-sole,91.8,1.4,'gunTee');
  }
  if(config.body==='gunner') {
    const vest=extent(model.getObjectByName('Reinforced cuirass'));
    add('Flank hem',vest.min.y-sole,65,3.1,'gunTee');
  }
  if(config.helmet==='purge') {
    // CommanderPrime's centered gray model. The shell spans 70 by 78
    // against a height of 440 in the scaled front view.
    const size=helmet.getSize(new Vector3());
    add('Pressure shell width',size.x,15.9,1.1,'slitRig');
    add('Pressure shell height',size.y,17.7,1.2,'slitRig');
    add('Visor center',level(head.getObjectByName('Slit lens')),93.1,.95,'slitRig');
  }
  if(config.shoulder==='assault') {
    const guard=extent(model.getObjectByName('Assault shoulder guard'));
    add('Right guard width',guard.getSize(new Vector3()).x,24.9,1.8,'slitRig');
    add('Right guard hem',guard.min.y-sole,73.4,1.3,'slitRig');
  }
  if(config.waist==='assault') {
    add('Open hem',extent(model.getObjectByName('Kama')).min.y-sole,22.3,1.7,'slitRig');
  }
  if(config.extras.includes('bag')) {
    const bag=model.getObjectByName('Paratrooper satchel');
    add('Satchel center',level(bag),45,1.5,config.waist==='support'?'heavy':'airborne');
    add('Satchel height',extent(bag).getSize(new Vector3()).y,19.5,1.5,'airborne');
  }
  if(config.pack==='twinArc') {
    const rig=extent(model.getObjectByName('ARC twin pod frame'));
    add('Rig width',rig.getSize(new Vector3()).x,25.7,1.5,'plates');
    add('Rig top',rig.max.y-sole,88.1,1.6,'plates');
  }
  // Kidd's front and rear views, reduced to 745 px wide. Sole at 406,
  // crown at 102. The hem is at 355 and the pack spans rows 161–218.
  if(config.optic==='visor'&&['p1','p2'].includes(config.helmet)) {
    const early=config.helmet==='p1',study=early?'commandEarly':'commandLate';
    const peaks=extent(head.getObjectByName('Optional optics'));
    add('Visor width',peaks.max.x-peaks.min.x,early?13.9:14,1.1,study);
    add('Peak center',level(head.getObjectByName('Sun shield')),early?93.8:94,1.2,study);
    const radio=model.getObjectByName('Shoulder antenna');
    if(radio)add('Radio tip',extent(radio).max.y-sole,early?84:92.9,2.1,study);
    const plate=model.getObjectByName('Chest transponder');
    if(plate)add('Chest module',level(plate),79,2.6,'commandLate');
  }
  if(config.pack==='marshal') {
    const pack=extent(model.getObjectByName('Backpack • marshal'));
    add('Pack width',pack.max.x-pack.min.x,15.9,1.4,'commandLate');
    add('Pack length',pack.max.y-pack.min.y,22.3,1.6,'commandLate');
    add('Pack base',pack.min.y-sole,62,1.6,'commandLate');
  }
  if(config.helmet==='scuba') {
    add('Dive face height',helmet.max.y-helmet.min.y,17.9,1.6,'diveJets');
    add('Ear width',helmet.max.x-helmet.min.x,13.2,1.5,'diveJets');
  }
  if(config.body==='scuba') {
    const fin=boot.getObjectByName('Swim fin');
    add('Swim fin width',extent(fin,()=>false,boot).getSize(new Vector3()).x*model.scale.x,10.9,1.4,'diveJets');
    add('Cuirass hem',extent(model.getObjectByName('Dive cuirass')).min.y-sole,66.5,1.5,'diveJets');
  }
  if(config.pack==='scuba') {
    // First MandalorianBusiness game render, back. The outlets are
    // 143 px apart and the long cylinders 198 px against a 410 px figure.
    const jets=model.getObjectsByProperty('name','Dive thruster');
    const pack=model.getObjectByName('Backpack • scuba');
    add('Jet spacing',Math.abs(position(jets[0])-position(jets[1])),34.9,1.7,'diveJets');
    add('Thruster length',extent(jets[0]).getSize(new Vector3()).y,48.3,1.9,'diveJets');
    add('Fin span',extent(pack).getSize(new Vector3()).x,47.3,2,'diveJets');
    add('Top of pack',extent(pack).max.y-sole,91.4,1.8,'diveJets');
  }
  // Grady, front view. 410 px tall with an approximately 67 px
  // flared skirt on the helmet and a 69 px chin-to-crown span.
  if(config.helmet==='desert') {
    add('Cowl width',helmet.max.x-helmet.min.x,16.3,1.1,'aridKit');
    add('Face height',helmet.max.y-helmet.min.y,16.8,1,'aridKit');
    const filters=head.getObjectsByProperty('name','Dust filter');
    add('Filter spacing',Math.abs(position(filters[0])-position(filters[1])),6.6,.77,'aridKit');
  }
  if(config.body==='desert') {
    add('Shoulder pouch',level(model.getObjectByName('Chest pouch')),76.4,1.6,'aridKit');
    add('Cuirass hem',extent(model.getObjectByName('Desert cuirass')).min.y-sole,59.9,1.7,'aridKit');
  }
  if(config.waist==='sand') {
    add('Front apron hem',extent(model.getObjectByName('Desert apron')).min.y-sole,31.1,1.6,'aridKit');
    add('Side panel hem',extent(model.getObjectByName('Kama')).min.y-sole,20.2,1.7,'aridKit');
  }
  // Weren, front T-pose. At 286 px from sole to crown the center
  // of the controls is 167 px up and the coat reaches about 62 px.
  if(config.helmet==='snow') {
    add('Shroud drop',helmet.max.y-extent(head.getObjectByName('Weather shroud')).min.y,24.7,1.8,'polarSuit');
    add('Cowl width',extent(head,o=>['Weather shroud','Optional optics'].includes(o.name)).getSize(new Vector3()).x,15.2,1.2,'polarSuit');
  }
  if(config.body==='cold') {
    const vest=extent(model.getObjectByName('Thermal vest'));
    add('Vest width',vest.max.x-vest.min.x,22.4,1.8,'polarSuit');
    add('Heater switches',level(model.getObjectByName('Heater switches')),58.4,1.4,'polarSuit');
    if(config.waist==='snow') {
      const cloth=extent(model.getObjectByName('Kama'));
      add('Coat hem',cloth.min.y-sole,21.7,1.5,'polarSuit');
      add('Coat span',cloth.max.x-cloth.min.x,27.6,2.1,'polarSuit');
    }
  }
  if(config.helmet==='marine') {
    const sheet=model.getObjectByName('Marine veil');
    add('Veil drop',helmet.max.y-extent(sheet).min.y,23.4,1.6,'marineSheet');
  }
  if(config.body==='marine'&&config.waist==='marine') {
    const cloth=extent(model.getObjectByName('Kama'));
    add('Coat hem',cloth.min.y-sole,16.8,1.6,'marineSheet');
    add('Coat span',cloth.max.x-cloth.min.x,33.1,3.1,'marineSheet');
  }
  if(config.shoulder==='marine') {
    // Hazel, white kit in image one. The outer tips span approximately
    // 94 px at a body height of 295 px.
    add('Mantle width',extent(model.getObjectByName('Shoulder mantle')).getSize(new Vector3()).x,31.9,1.6,'marineKit');
  }
  if(config.pack==='marine') {
    const pack=extent(model.getObjectByName('Backpack • marine'));
    add('Top of pack',pack.max.y-sole,80.6,1.5,'marineSheet');
    add('Pack height',pack.max.y-pack.min.y,18.8,1.6,'marineSheet');
  }
  if(config.pack==='jet'||config.pack==='lift') {
    const rounded=config.pack==='lift';
    const body=model.getObjectByName('Backpack • '+config.pack);
    const pack=extent(body),size=pack.getSize(new Vector3());
    const bells=body.getObjectsByProperty('name','Exhaust');
    // Wall prop crop: 134 across, 185 top to bell, 100 between axes.
    // Curved prop: 245 wide over the mean projected height of 327.
    const reference=rounded?'jetLift':'jetProp';
    const ratio=(label,n,target,spread)=>rows.push({label,value:100*n/size.y,
      target,spread,unit:'% of pack height',study:reference});
    ratio('Pack width',size.x,rounded?74.9:72.4,rounded?4:2);
    ratio('Exhaust spacing',Math.abs(position(bells[1])-position(bells[0])),rounded?52.6:54.1,rounded?5.3:2);
    add('Nozzle lip',pack.min.y-sole,60.5,1.6,rounded?'jetBells':'jetMounted');
  }
  return {unit:'% of sole-to-crown height',rows};
}

// Ratios from the projected model, independent of zoom, framing and units.
// Projected widths are more useful here than the length of a diagonal link.
function machineChecks({model,config}) {
  const rows=[];
  const {machine}=config;
  const field=fieldChecks(model,config,extent);
  if(field)return field;
  if(machine==='atap')return podChecks(model,config,extent);
  if(machine==='atrt')return reconChecks(model,config,extent);
  if(machine==='barc')return barcChecks(model,config,extent);
  if(machine==='saber')return saberChecks(model,config,extent);
  if(machine==='torrent')return torrentChecks(model,config,extent);
  if(machine==='btlb')return btlChecks(model,config,extent);
  if(machine==='arc170')return arcChecks(model,config,extent);
  if(machine==='laat')return gunshipChecks(model);
  if(machine==='laatc')return carrierChecks(model,extent);
  const find=name=>model.getObjectByName(name);
  const named=name=>model.children.filter(o=>o.name===name);
  const pos=part=>part.getWorldPosition(new Vector3());
  const size=part=>extent(part).getSize(new Vector3());
  const gap=(a,b)=>Math.abs(pos(a).x-pos(b).x);
  const add=(label,part,whole,target,spread,study)=>rows.push({label,value:100*part/whole,target,spread,study});
  if(machine==='atte') {
    // Michella's side render sampled at 862 px wide. The forward and
    // aft chine tips are x=166/766. Floor y=412. Read the joint centers
    // rather than the leading edges of the cleats or the ball housings.
    const bow=extent(find('Bow shell')),stern=extent(find('Stern shell'));
    const length=bow.max.z-stern.min.z;
    const floor=extent(find('Front pad')).min.y;
    const height=(label,y,px,error=6)=>add(label,y-floor,length,px/6,error/6,'atteProfile');
    const axle=pos(find('Trunnion'));
    height('Main drive',axle.y,206);
    height('Middle axle',pos(find('Center pad')).y,61);
    height('Forward knee',pos(find('Front hock')).y,70);
    height('Rear knee',pos(find('Hind hock')).y,70);
    height('Short axle',pos(find('Front pad')).y,42);
    height('Roof crest',bow.max.y,269);
    height('Shield peak',extent(find('Cannon hood')).max.y,348);
    height('Bore axis',pos(find('Cannon on trunnion')).y,290);
    height('Upper guns',pos(find('Upper socket')).y,193);
    height('Lower guns',pos(find('Lower socket')).y,103);
    add('Center drive setback',bow.max.z-axle.z,length,311/6,1.1,'atteProfile');
    if(config.stance==='standard') {
      add('Ankle spacing',pos(find('Front pad')).z-pos(find('Hind pad')).z,length,540/6,1.5,'atteProfile');
      // Front wireframe, 900-pixel crop at 626 wide. The transverse
      // beam is 292 ± 9 pixels and the main feet are 477 pixels apart.
      const legs=model.getObjectsByProperty('name','Center pad');
      add('Main track',gap(...legs),bow.max.x-bow.min.x,100*477/292,7.2,'atteRig');
      rows.at(-1).unit='% of forward beam';
    }
    if(config.turret==='center') {
      const bore=extent(find('Mass driver'));
      add('Muzzle overhang',bore.max.z-bow.max.z,length,147/6,1.1,'atteProfile');
    }
    return {unit:'% of hull length',rows};
  }
  if(machine==='droideka'||machine==='ddkSniper') {
    const cowl=find('Dorsal carapace');
    const floor=Math.min(...named('Talon').map(part=>extent(part).min.y));
    const height=extent(cowl).max.y-floor;
    if(config.posture==='roll') {
      // The deployed target envelope doesn't apply to a tucked wheel.
      return {unit:'% of wheel height',rows};
    }
    const sniper=machine==='ddkSniper';
    // Meysman, front view at 860px. The near and far toes reach y=447
    // and y=357. A tripod-weighted ground center gives y=417, crown 27.
    // The rear view is less foreshortened across the shell (91/372).
    add('Shell width',size(cowl).x,height,24.5,2,'ddkPlates');
    add('Drive center',pos(find('Drive sphere')).y-floor,height,31.5,2,'ddkPlates');
    add('Leg pivots',gap(...named('Coxa').slice(1)),height,29.8,3,'ddkPlates');
    if(sniper) {
      add('Rifle axis',pos(find('Centerline rifle')).y-floor,height,71,3.5,'ddkScope');
      add('Mantlet width',size(find('Sniper mantlet')).x,height,25,2.5,'ddkScope');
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
