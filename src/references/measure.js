import {arcChecks,torrentChecks,btlChecks} from './aircraft.js';
import {fieldChecks} from './field.js';
import {reconChecks,podChecks} from './walkers.js';
import {barcChecks} from './speeders.js';
import {saberChecks} from './armor.js';
import {turboChecks} from './turboMeasures.js';
import {howitzerChecks} from './howitzerMeasures.js';
import {fieldGunChecks} from './fieldGunMeasures.js';
import {gunshipChecks,carrierChecks as laatCarrierChecks} from './gunship.js';
import {Box3,Vector3} from 'three';
import {dimensions} from './dimensions.js';
import {commandChecks} from './commandMeasures.js';
import {lowTankChecks} from './aatLowMeasures.js';
import {tankChecks} from './tankMeasures.js';
import {persuaderChecks} from './persuaderMeasures.js';
import {hailfireChecks} from './hailfireMeasures.js';
import {mttChecks} from './mttMeasures.js';
import {carrierChecks} from './carrierMeasures.js';
import {stapChecks} from './stapMeasures.js';
import {vultureChecks} from './vultureMeasures.js';
import {crateChecks,barrierChecks,cellChecks,boxChecks,drumChecks,palletChecks,transferChecks,chargerChecks} from './propMeasures.js';

// Only measure geometry that contributes to the surface. The hierarchy
// retains hidden stock parts, for example under the insulated trousers.
export function extent(root,ignore=()=>false,frame=null) {
  const bounds=new Box3(),p=new Vector3();
  const inverse=frame?.isMatrix4?frame:frame?.matrixWorld.clone().invert();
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
function stowedChecks({find,pos,extent,exportScale,rows}) {
  // Morales, plate 3 at 1080 px. Average the two staggered soles.
  // Standing y=980 to 60. Folded y=1022 to 526, excluding the
  // receiver whips. Allow for the angled feet and slight perspective.
  const passenger=find('Stowed B1'),box=extent(passenger);
  const height=box.max.y-box.min.y;
  rows.push({label:'Folded height',value:100*height*exportScale/dimensions.b1.height,
    target:53.9,spread:3,study:'b1Fold',unit:'% of standing B1 height'});
  for(const [label,name,y] of [['Shoulders','Folded shoulder',640],
    ['Knees','Folded knee',759],['Hip axle','Stowed B1',891]]) {
    const pin=pos(passenger.getObjectByName(name));
    rows.push({label,value:100*(pin.y-box.min.y)/height,target:Math.round(1000*(1022-y)/496)/10,
      spread:2.6,study:'b1Fold',unit:'% of folded B1 height'});
  }
}

function machineChecks({model,config,exportScale=1}) {
  const rows=[];
  const {machine}=config;
  const field=fieldChecks(model,config,extent);
  if(field)return field;
  if(machine==='atap')return podChecks(model,config,extent);
  if(machine==='atrt')return reconChecks(model,config,extent);
  if(machine==='barc')return barcChecks(model,config,extent);
  if(machine==='fieldGun'||machine==='fieldGunHeavy')return fieldGunChecks(model,config,extent);
  if(machine==='av7Heavy')return howitzerChecks(model,config,extent);
  if(machine==='turbo'||machine==='turboHeavy')return turboChecks(model,config,extent);
  if(machine==='saber')return saberChecks(model,config,extent);
  if(machine==='torrent')return torrentChecks(model,config,extent);
  if(machine==='btlb')return btlChecks(model,config,extent);
  if(machine==='arc170')return arcChecks(model,config,extent);
  if(machine==='vulture')return vultureChecks(model,config,extent);
  if(machine==='laat')return gunshipChecks(model);
  if(machine==='laatc')return laatCarrierChecks(model,extent);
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
      // The walker faces right in Joazzz's orthographic side mesh,
      // displayed at 880 px. Measure pivot centers, excluding the soles.
      const fore=pos(find('Front pad')),aft=pos(find('Hind pad'));
      const center=pos(find('Center pad'));
      add('Center pad along wheelbase',center.z-aft.z,fore.z-aft.z,100*(380-96)/(669-96),1.1,'atteRemix');
      rows.at(-1).unit='% of outer ankle spacing';
      add('Center drive alignment',Math.abs(axle.z-center.z),fore.z-aft.z,0,.7,'atteRemix');
      rows.at(-1).unit='% of outer ankle spacing';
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
  if(machine==='supplyCrate'||machine==='cargoBox')return crateChecks({find,config,pos,extent,size,add,rows});
  if(machine==='barricade')return barrierChecks({find,pos,size,extent,add,rows});
  if(machine==='powerCell')return cellChecks({find,pos,extent,size,add,rows});
  if(machine==='ammoBox')return boxChecks({find,config,pos,extent,size,add,rows});
  if(machine==='drum')return drumChecks({find,pos,extent,size,add,rows});
  if(machine==='pallet')return palletChecks({find,pos,extent,size,add,rows});
  if(machine==='fluidTank')return transferChecks({find,pos,size,add,rows});
  if(machine==='charger')return chargerChecks({find,pos,extent,size,add,rows});
  // The wide MTT has other parts and no measures of its own yet.
  if(machine==='mtt'&&config.hull==='wide')return {rows};
  if(machine==='mtt'||machine==='carrier'){
    const transport=machine==='mtt'?mttChecks:carrierChecks;
    const checks=transport({model,find,pos,extent,add,rows});
    if(find('Stowed B1'))stowedChecks({find,pos,extent,exportScale,rows});
    return checks;
  }
  if(machine==='stap')return stapChecks({model,find,pos,extent,add,rows});
  if(machine==='hailfire')return hailfireChecks({model,config,find,pos,extent,add,rows});
  if(machine==='persuader')return persuaderChecks({model,find,pos,extent,add,rows});
  if(machine==='aat'||machine==='ddt') {
    if(config.hull==='low')return lowTankChecks({model,exportScale});
    return tankChecks({model,config,find,pos,extent,add,rows});
  }
  if(machine==='tactical'||machine==='superTac') {
    return commandChecks({model,config,find,pos,extent,add,rows});
  }
  if(machine==='magna') {
    const mask=extent(find('Cranial mask'),o=>o.name==='Head wrapping');
    const foot=find('Walk pad'),floor=extent(foot).min.y,height=mask.max.y-floor;
    const width=mask.getSize(new Vector3());
    const body=(label,value,target,spread)=>add(label,value,height,target,spread,'magnaPlate');
    const level=name=>pos(find(name)).y-floor;
    const span=name=>gap(...model.getObjectsByProperty('name',name));
    // Shulman, sheet 5 at 1600 px. Front crest y=18 and soles y=864,
    // 879. Slight head turn, staggered feet and partly covered pivots.
    body('Mask width',width.x,8.7,1.1);
    body('Mask height',width.y,12.8,1.1);
    body('Shoulder height',level('Shoulder bearing'),80.4,1.8);
    body('Shoulder spacing',span('Shoulder bearing'),24,1.8);
    body('Chest receptor',level('Secondary receptor'),69.2,1.6);
    body('Hip height',level('Hip bearing'),56.9,1.7);
    body('Hip spacing',span('Hip bearing'),14,1.5);
    body('Knee spacing',span('Knee bearing'),24.8,2);
    // Left profile y=85–841. Knee and ankle at 590 and 736.
    // The near shoe runs from x=177 to 330. Allow for toe turnout.
    body('Mask depth',width.z,9.3,1.3);
    body('Knee height',level('Knee bearing'),33.2,1.7);
    body('Ankle height',level('Ankle axle'),13.9,1.1);
    body('Foot depth',size(foot).z,20.2,1.6);
    const staff=find('Electrostaff'),basis=staff.matrixWorld.clone().invert();
    const length=part=>extent(part,o=>o.name==='Staff grip',basis).getSize(new Vector3()).y;
    const total=length(staff)*staff.getWorldScale(new Vector3()).y;
    const spacing=name=>{
      const [a,b]=staff.getObjectsByProperty('name',name);
      return pos(a).distanceTo(pos(b));
    };
    // Opposing upright staffs span 746 and 802 px against 756 px.
    // Left profile tip y=68–151 and collars y=225,656. The front
    // grip intervals project to about 326 of 776 px on the diagonal.
    body('Staff length',total,102.4,6);
    const rod=(label,value,target,spread)=>rows.push({label,value:100*value/total,
      target,spread,study:'magnaPlate',unit:'% of staff length'});
    rod('Tapered end',length(find('Tapered ferrule'))*staff.getWorldScale(new Vector3()).y,11.1,1.3);
    rod('Collar spacing',spacing('Electrode collar'),57.8,2.5);
    rod('Grip spacing',spacing('Staff grip'),42,4);
    return {unit:'% of sole-to-crown height',rows};
  }
  if(machine==='hmp') {
    const hull=size(find('Repulsor hull')).x;
    const frame=find('HMP airframe');
    const opposite=name=>['Left','Right'].map(side=>find(side+' '+name));
    const width=pair=>extent(pair[0]).max.x-extent(pair[1]).min.x;
    // Castiglioni, front plate 7 at 803 px. The duct lip spans
    // x=322–489 and the rim x=77–730. These are near the same depth.
    add('Lift duct',size(find('Duct lip')).x,hull,25.6,1.7,'hmpDeck');
    if(config.wings==='swept') {
      // Blue-Six6 at 1920 px. Outer shield tips x=677–1243 and
      // edge of the circular plate x=706–1214.
      add('Wing tips',width(opposite('outrigger')),hull,111.4,3,'hmpFront');
    }
    // Use front pairs at similar depths. Allow a small difference
    // in magnification from the tips of the forward barrels.
    const pair=name=>frame.getObjectsByProperty('name',name).sort((a,b)=>pos(b).x-pos(a).x);
    // Castiglioni, plate 7. Ball centers on the four barrel sockets
    // x≈265 and 501, intake cap centers x=230 and 554.
    if(config.aim==='level'){
      const guns=pair('Cheek blaster'),sensors=pair('Forward sensor');
      const span=(gap(guns[0],guns[3])+gap(guns[1],guns[2]))*.5;
      rows.push({label:'Gun sockets',value:100*span/gap(...sensors),target:72.8,
        spread:4,study:'hmpDeck',unit:'% of intake spacing'});
    }
    if(config.payload==='missiles') {
      // Blue-Six6. Outer tips of the two clusters x≈741–1179. Their
      // shorter range and soft silhouette add about 6% uncertainty.
      add('Missile span',width(opposite('hardpoint')),hull,86.2,6.5,'hmpFront');
    }
    if(find('Suspension rail')) {
      // RDSE last still at 1158 px. Disk x=240..768, spar x=291..610.
      // The plate centers are near x=332..596. The middle guards cover
      // about 55 px vertically. Obliquity and depth change across the row.
      const mounts=find('Left transit rail').getObjectsByProperty('name','Cradle mount');
      const separation=pos(mounts[0]).distanceTo(pos(mounts.at(-1)));
      add('Rail length',size(find('Suspension rail')).z,hull,60.4,4.4,'hmpDropship');
      add('Station pitch',separation/5,hull,10,1.1,'hmpDropship');
      add('Round plate',size(find('Cradle plate')).y,hull,10.4,1.6,'hmpDropship');
    }
    if(config.bay==='b1') {
      stowedChecks({find,pos,extent,exportScale,rows});
    }
    return {unit:'% of projected hull width',rows};
  }
  if(machine==='bx') {
    const joint=(side,part)=>find(side+(part==='Shoulder bearing'?' arm':' leg')).getObjectByName(part);
    const head=extent(find('BX head'));
    const floor=Math.min(...['Left','Right'].map(side=>extent(joint(side,'Pedal')).min.y));
    const height=head.max.y-floor;
    const pin=(name,level,span)=>{
      const left=joint('Left',name),right=joint('Right',name);
      add(name.split(' ')[0]+' height',pos(left).y-floor,height,level,1,'bxPlate');
      add(name.split(' ')[0]+' spacing',gap(left,right),height,span,1.3,'bxPlate');
    };
    // LisFOX, sheet 4 at 1024 px. Front crown/sole y=32/552, outer
    // shoulder centers x=326/434 at y=127, hips 351/410 at y=274,
    // knees 340/421 at y=402 and ankles 332/430 at y=527.
    pin('Shoulder bearing',81.7,20.8);
    pin('Hip bearing',53.5,11.3);
    pin('Knee bearing',28.8,15.6);
    pin('Pedal',4.8,18.8);
    // Head front x=358–402 and grille bottom y=89. Side x=126–186.
    // Profile shoe x=105–189. Allow for the slight yaw of both parts.
    const box=head.getSize(new Vector3());
    add('Head height',box.y,height,11,.75,'bxPlate');
    add('Head width',box.x,height,8.5,.85,'bxPlate');
    add('Head depth',box.z,height,11.5,1,'bxPlate');
    add('Shoe depth',size(joint('Left','Pedal')).z,height,16.2,1,'bxPlate');
    if(config.weapon==='blade'){
      // LisFOX, sheet 5 at 800 px. Upper profile x=49–485,
      // y=43–101, grip center about x=102 and spring x=359–431.
      const blade=find('Vibroblade'),basis=blade.matrixWorld.clone().invert();
      const bounds=extent(blade,undefined,basis);
      const length=bounds.max.x-bounds.min.x;
      const spring=extent(find('Drive spring'),undefined,basis);
      const measure=(label,x,target,spread)=>rows.push({label,value:100*x/length,
        target,spread,study:'bxPlate',unit:'% of sword length'});
      measure('Blade and spring height',bounds.max.y-bounds.min.y,13.3,1.2);
      measure('Grip from pommel',-bounds.min.x,12.2,1.4);
      measure('Drive spring',spring.max.x-spring.min.x,16.5,1.4);
    }
    if(config.offhand==='shield'){
      // StarWarsEnjoyer at 560 px. Rail ends y=19–276, width
      // x=214–344 and center boss about 42 px. Aviator plate 3
      // places the shield behind the carrier (200/187 at 560 px).
      // Widen the last interval for perspective and the bent knees.
      const frame=find('Projector frame'),basis=frame.matrixWorld.clone().invert();
      const rails=extent(frame,undefined,basis).getSize(new Vector3());
      const boss=extent(find('Center boss'),undefined,basis).getSize(new Vector3());
      for(const [label,d,target] of [['Frame width',rails.x,50.6],['Center boss',boss.x,16.3]]) {
        rows.push({label,value:100*d/rails.y,target,spread:2,study:'bxRim',unit:'% of shield height'});
      }
      const scale=new Vector3().setFromMatrixScale(frame.matrixWorld);
      add('Shield height',rails.y*scale.y,height,107,9,'bxShield');
    }
    return {unit:'% of sole-to-crown height',rows};
  }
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
    if(config.weapon==='binocs') {
      // Tegnemaskin, plate 6 at 518 px. Hood x=168–350 and y=139–215,
      // apertures x=214/306. Plate 3 at 662 px: y=41–335, front x=115
      // and eye tips x≈598/617. Allow for asymmetry in that oblique.
      const hood=find('Objective hood');
      const lenses=hood.children.filter(c=>c.name==='Objective');
      const span=size(hood);
      const optic=(label,length,target,spread)=>rows.push({label,value:100*length/span.x,
        target,spread,study:'b1Survey',unit:'% of objective hood width'});
      optic('Lens centers',gap(...lenses),50.5,2.6);
      optic('Hood height',span.y,41.8,2.5);
      optic('Housing depth',size(find('Binocular housing')).z,167.5,6.5);
    }
    return {unit:'% of sole-to-crown height',rows};
  }
  if(machine==='b2') {
    const left=find('Left leg'),right=find('Right leg');
    const foot=leg=>leg.getObjectByName('Foot');
    const floor=Math.min(extent(foot(left)).min.y,extent(foot(right)).min.y);
    const shoulder=side=>find(side+' arm').getObjectByName('Shoulder bearing');
    const height=Math.max(extent(find('Arched breastplate')).max.y,
      extent(find(config.pack==='jet'?'Repulsor flight sensors':'Integrated sensor head')).max.y)-floor;
    // Juan_gm, sheet 2 scaled to 720 px. Crown/sole y≈63/481,
    // shoulder centers x≈270/409 at y≈109. Axle y≈249, knees y≈354,
    // ankles x≈304/377. The dark hinge edges span several pixels.
    const level=part=>pos(part).y-floor;
    add('Shoulder height',level(shoulder('Left')),height,89,1.6,'b2Front');
    add('Shoulder span',gap(shoulder('Left'),shoulder('Right')),height,33.3,1.9,'b2Front');
    add('Hip axle',level(find('Pelvic axle')),height,55.5,1.6,'b2Front');
    add('Knee bearing',level(find('Knee bearing')),height,30.4,1.7,'b2Front');
    add('Ankle spacing',gap(foot(left),foot(right)),height,17.5,1.6,'b2Front');
    // Batista, rear sheet 3 at 750 px. Crown y≈9, tip y≈112,
    // heel line y≈393–402. The pack can hide this tip in the viewport.
    add('Dorsal point',extent(find('Dorsal keel')).min.y-floor,height,73.5,2.1,'b2Rear');
    if(config.pack==='boost') {
      // Van de Wetering, plate 28 rear at 725 px. Compare x≈418–559,
      // pod top y≈5, center crown y≈39 and soles y≈372.
      const pods=extent(find('Twin dorsal boosters'));
      add('Boost pack span',pods.max.x-pods.min.x,height,42.3,2,'droidMod');
      add('Boost pack top',pods.max.y-floor,height,110.2,2,'droidMod');
    }
    // Measure each forearm in its own frame. +Y follows the bore from
    // the elbow pin, regardless of the pitch or roll of the arm.
    for(const side of ['Right','Left']) {
      const fore=find(side+' arm').getObjectByName('Weapon mount');
      const module=side==='Right'?config.weapon:config.leftArm;
      const basis=fore.matrixWorld.clone().invert();
      const box=name=>extent(fore.getObjectByName(name),undefined,basis);
      const scale=fore.getWorldScale(new Vector3()).y;
      if(module==='acm') {
        // Webber, front plate 3 at 882 px. Elbow/tip y≈175/334
        // over 473 px. The broad casing spans x≈376–416.
        const housing=box('Heavy arm cannon');
        add(side+' cannon reach',housing.max.y*scale,height,33.6,1.9,'b2GunArm');
        add(side+' cannon width',(housing.max.x-housing.min.x)*scale,height,8.5,1.3,'b2GunArm');
      } else if(module==='ha') {
        // Duong, plate 1 at 640 px high. Elbow/tip y≈204/366,
        // sleeve width ≈32 px and crown/sole y≈22/611.
        const housing=box('Launch tube');
        add(side+' launcher reach',housing.max.y*scale,height,27.5,1.9,'b2Launcher');
        add(side+' sleeve width',(housing.max.x-housing.min.x)*scale,height,5.4,.8,'b2Launcher');
      } else if(module==='twin'||module==='quad') {
        const twin=module==='twin';
        const gun=fore.getObjectByName(twin?'Paired wrist blasters':'Four-port wrist blaster');
        const ports=gun.children.filter(o=>o.name==='Recessed port');
        const width=box(twin?'Recessed port':gun.name).getSize(new Vector3()).x;
        // Clarke, view 4 at 725 px. The projected centers are 35 px
        // apart across a 24–26 px rim. Plate 28 at 1600 px shows
        // four lights spanning ≈24 px across a 43 px oblique bank.
        rows.push({label:side+' port spacing',value:100*Math.abs(ports[0].position.x-ports.at(-1).position.x)/width,
          target:twin?140:56,spread:twin?16:8,study:twin?'b2Twin':'droidMod',
          unit:twin?'% of muzzle width':'% of wrist bank width'});
      }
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

// Project in the handheld frame. The carrier also contains both claws,
// which must not extend the silhouette of the equipment itself.
function blasterChecks({weapon,config}) {
  const type=config.weapon;
  const body=weapon.children[0],basis=weapon.matrixWorld.clone().invert();
  const dim=part=>extent(part,undefined,basis).getSize(new Vector3());
  const width=name=>dim(body.getObjectByName(name)).x;
  const box=extent(body,undefined,basis);
  const length=box.max.x-box.min.x;
  const grip=weapon.children.find(o=>o.name==='Manipulator').position;
  const rows=[];
  const measure=(label,span,target,spread,study)=>rows.push({
    label,value:100*span/length,target,spread,study,unit:'% of weapon length'
  });
  const profile=(study,height,gripX,verticalSpread=1.5,horizontalSpread=2.3)=>{
    measure('Overall height',box.max.y-box.min.y,height,verticalSpread,study);
    measure('Grip from rear',grip.x-box.min.x,gripX,horizontalSpread,study);
  };
  if(type==='e5') {
    // Hunter, plate 4 at 800 px. Muzzle to cap x=16–794, jacket
    // x=119–311, crest to grip toe y=69–387, grip center x≈533.
    profile('e5Plate',40.9,33.5);
    measure('Vented jacket',width('Slotted jacket'),24.7,1.9,'e5Plate');
    measure('Bore above grip',-grip.y,18,2.2,'e5Plate');
  } else if(type==='e5c') {
    // Dabrosin, opposing obliques 2 and 3 at 552 px. The jacket
    // projects 90/452 and 150/460, the grip 203/452 and 124/460.
    // Bracket both views until a true elevation is available.
    measure('Vented jacket',width('Slotted jacket'),26.3,6.9,'e5cGame');
    measure('Grip from rear',grip.x-box.min.x,36,9.4,'e5cGame');
  } else if(type==='e5s') {
    // Lichzar at 800 px. x=197–606, grip center ≈535, y=184–265.
    // Sight x=371–456, visible barrel x=225–355. The seams are soft.
    profile('e5sScope',19.8,17.4);
    measure('Sight length',width('Optical sight'),20.8,1.6,'e5sScope');
    measure('Exposed barrel',width('Exposed barrel'),31.8,2.5,'e5sScope');
  } else if(type==='e60r') {
    // Thomas, sheet 2 at 760 px. Tube endpoints x=106–684,
    // crest/fin y=180–303 and rear/forward grips x=355/295.
    profile('e60Game',21.3,56.9);
    const support=weapon.children.filter(o=>o.name==='Manipulator')[1];
    measure('Grip spacing',support.position.x-grip.x,10.4,1.5,'e60Game');
    measure('Muzzle housing',width('Muzzle'),15.7,1.9,'e60Game');
  }
  return rows;
}

// An in-range landmark only describes that dimension. It makes no claim
// about other geometry, colors, surface details or an entire preset.
export function compareProportions(subject) {
  subject.model.updateWorldMatrix(true,true);
  const check=subject.config.machine?machineChecks(subject):trooperChecks(subject);
  if(['b1','bx'].includes(subject.config.machine)&&['e5','e5c','e5s','e60r'].includes(subject.config.weapon)) {
    check.rows.push(...blasterChecks(subject));
  }
  for(const row of check.rows)row.within=Math.abs(row.value-row.target)<=row.spread;
  return check;
}
