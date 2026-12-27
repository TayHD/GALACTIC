import {Vector3} from 'three';
import {vehicleViews} from './vehicleViews.js';
import {fobChecks} from './fobMeasures.js';

function cubeChecks({box,one,parts,pos,at,camera,scale,rows},c) {
  // Republic crate at 898 x 763. Recover the square footprint from
  // the two foreshortened spans sqrt(580² + 290²) in the long-lens view.
  const unit='% of case width';
  const check=scale(one('Stacking cap').getSize(new Vector3()).x,649,'cubeMain',unit);
  const upper=one('Quarter plate',1),lower=one('Quarter plate');
  const hub=one('Hub bevel'),grip=one('Carry handle');
  check('Panel height',upper.max.y-upper.min.y,304,8);
  check('Wall height',upper.max.y-lower.min.y,625,8);
  check('Center groove',upper.min.y-lower.max.y,13,5);
  check('Center bevel',hub.max.y-hub.min.y,246,6);
  check('Lift brackets',grip.max.x-grip.min.x,237,15);
  check('Handle above hub',pos('Bail').y-pos('Hub cover').y,263,6);
  const view=camera('cubeMain','handle side',new Vector3(0,326,0),
    [-.46365,.002,1,454,410,449,381.5]);
  view('End panel',at(parts('Hub bevel')[3]),155,405,9);
  view('Center boss',pos('Hub bevel'),605,410,7);
  if(c.handles==='out')view('Grip',pos('Bail',0,0,44),623,147,13);
  if(c.lid==='closed'){
    const h=box('Supply lid').max.y;
    check('Closed height',h,705,7);
    check('Top margin',h-upper.max.y,66,6);
    view('Front lip',new Vector3(0,h,325.5),601,32,6);
  }
  return {unit,rows};
}

function wallChecks({box,one,parts,size,gap,scale,rows}) {
  // Straight panel, 702 px crop of the game prop. The camera looks down
  // slightly, so average the two post heights and both edge setbacks.
  const unit='% of post span';
  const w=size('Post casting').x;
  const check=scale(w,648,'barrierPost',unit);
  const height=box('End buttress').max.y;
  check('End height',height,297,8);
  check('Post centers',gap('Post casting'),563,12);
  check('End width',one('Post casting').getSize(new Vector3()).x,70,7);
  check('Insert width',size('Center insert').x,305,10);
  check('Insert height',size('Center insert').y,232,10);
  check('Inner plate width',one('Side insert').getSize(new Vector3()).x,100,8);
  check('Upper setback',height-box('Main wall').max.y,31,7);
  check('Bottom beam',box('Main wall').min.y,21,6);
  check('Slots across rail',gap('Recess'),225,13);
  check('Slot height',one('Recess').getSize(new Vector3()).y,47,5);
  check('Slot width',one('Recess').getSize(new Vector3()).x,14,4);
  rows.push({label:'Upper recesses',value:parts('Recess').length,target:7,spread:0,
    unit:'openings',study:'barrierPost'});
  // Positivity, 514 px wide rear crop. Read the two foot sockets in
  // the plane of the panel, before the splayed toes project toward us.
  scale(w,393,'barrierStand',unit)('Rear hinge spacing',gap('Folding shoe'),332,14);
  return {unit,rows};
}

function ammoChecks({frame,parts,at,size,gap,camera,scale,rows},c) {
  const unit='% of case span';
  const span=size('End band').x;
  // The camera in each 960 x 540 render has a little roll. Fit the
  // projections jointly using the bottom turns and the far side of the
  // roof. The points on the clasps and shoulders can then be compared
  // without changing the lens between the parts of the assembly.
  const view=(label,cam)=>camera('ammoForm',label,new Vector3(0,176,0),cam);
  const east=view('right',[.2694,.3144,.8309,443.08,259.19,480,270,1513.29,.0266]);
  const west=view('left',[-.4387,.4,.8146,481.38,233.42,480,270,1151.97,-.0326]);
  const lower=parts('Lower strap'),upper=parts('Upper strap');
  const shut=c.lid==='closed';
  const count=(label,value,target,study)=>rows.push({label,value,target,spread:0,study,unit:'rails'});
  count('Hoops across body',lower.length,5,'ammoFinish');
  count('Wraps at each end',parts('End band').length/2,3,'ammoWrap');
  if(shut)count('Hoops across lid',upper.length,5,'ammoForm');
  // Reference landmarks recovered by fitting the two views together,
  // normalized to a nominal 720 mm span. The absolute size is inferred.
  const check=scale(span,720,'ammoForm',unit);
  check('Outer hoop centers',gap('Lower strap'),527,8);
  check('Latch centers',gap('Case latch'),395,6);
  check('Cage depth',size('Lower strap').z,375,12);
  if(shut) {
    check('Cage height',size(frame.name).y,351,7);
    check('End band spread',gap('End band','y'),183,7);
  }
  for(const [k,j] of [0,2,4].entries()) {
    const name=['Left','Middle','Right'][k];
    const foot=at(lower[j],0,-2,-150);
    east(name+' foot',foot,[190,397,626][k],[409,439,474][k],7);
    west(name+' foot',foot,[332,548,725][k],[472,411,359][k],8);
    if(shut){
      const arch=at(upper[j],0,-.95,-144);
      east(name+' arch',arch,[291,479,688][k],[78,91,107][k],7);
      west(name+' arch',arch,[224,430,604][k],[96,68,44][k],6);
      east(name+' shoulder',at(upper[j],0,-3,146),[183,410,642][k],[129,148,165][k],7);
    }
  }
  for(const [j,pivot] of parts('Case latch').entries()){
    east('Latch pin '+(j+1),at(pivot),[224,569][j],[347,391][j],8);
    west('Latch pin '+(j+1),at(pivot),[385,695][j],[383,307][j],8);
    if(shut) {
      const grip=at(parts('Latch handle')[j]);
      east('Handhold '+(j+1),grip,[224,568][j],[275,317][j],7);
      west('Handhold '+(j+1),grip,[387,705][j],[309,238][j],8);
    }
  }
  return {unit,rows};
}

function cargoChecks({parts,at,one,pos,size,gap,camera,scale,rows},c) {
  // 806 x 611 crop of the Large Crate. Focal center (428,268)
  // recovered from the original 1920 render. Use the projected flat
  // surface of the discs, keeping the corner bevels out of this fit.
  const unit='% of tub length';
  const length=gap('Cargo end');
  const view=camera('cargoShell','large crate',new Vector3(0,302.5,0),
    [-.67643,.46496,.43335,438.4,277.63,428,268,975.37]);
  const check=scale(length,1300,'cargoShell',unit);
  check('Depth at panel roots',gap('Long side','z'),628,18);
  check('Body height',one('Cargo tub').max.y,605,13);
  check('Grip center spacing',gap('Haul bar'),1505,32);
  check('Grip width',one('Haul bar').getSize(new Vector3()).z,496,29);
  const hub=one('Hub face').getSize(new Vector3());
  check('Round cover width',hub.z,258,9);
  // Read the upper opening between enamel edges, excluding the darker
  // backing plate which continues beyond the painted bevel.
  const [left,right]=parts('Cargo enamel').map((p,i)=>one('Cargo enamel',i))
    .filter(b=>b.min.z>314&&b.max.x<0&&b.min.y>303).sort((a,b)=>a.min.x-b.min.x);
  scale(length/2,270,'cargoShell','% of bay pitch')('Plate groove',right.min.x-left.max.x,29,5);
  const front=parts('Cargo station').filter(h=>at(h).z>0).sort((a,b)=>at(a).x-at(b).x);
  rows.push({label:'Front bosses',value:front.length,target:2,spread:0,study:'cargoTop',unit:'discs'});
  for(const [j,f] of front.entries()){
    const plate=f.getObjectByName('Hub face');
    const name=j?'Far':'Near';
    view(name+' hub',at(plate,0,0,hub.x/2),[424,651][j],[395,290][j],6);
    view(name+' upper tangent',at(plate,0,hub.y/2,hub.x/2),[421,653][j],[335,241][j],7);
    view(name+' lower tangent',at(plate,0,-hub.y/2,hub.x/2),[426,648][j],[456,342][j],8);
  }
  view('Grip bracket',pos('Haul bar',245,0,0),170,368,9);
  if(c.lid==='closed'){
    const cover=one('Top pallet').getSize(new Vector3());
    check('Pad width',cover.x,491,11);
    check('Pad depth',cover.z,479,11);
    check('Lid panel pitch',gap('Top pallet'),652,9);
    const targets=[
      [[140,137],[260,219],[486,154],[344,94]],
      [[402,83],[545,136],[699,92],[550,49]]
    ];
    for(const [j,p] of parts('Top pallet').entries()){
      for(const [i,[x,z]] of [[-1,-1],[-1,1],[1,1],[1,-1]].entries()){
        view((j?'Far':'Near')+' pad '+(i+1),at(p,x*cover.x/2,25,z*cover.z/2),...targets[j][i],6);
      }
    }
    view('Lock',pos('Lock indicator'),342,112,8);
    rows.push({label:'Lock inserts',value:parts('Lock indicator').length,target:1,
      spread:0,unit:'inserts',study:'cargoShell'});
  }
  return {unit,rows};
}

function drumChecks({parts,at,size,one,gap,camera,scale,rows},c) {
  const unit='% of drum diameter';
  const diameter=size('Drum bead').x;
  // Massassi, second 960 x 540 view. The uncovered drum on the left
  // and the closed one on the right have different perspective scales.
  // Recover one surface of revolution from the two ellipse profiles.
  const check=scale(diameter,530,'drumBody',unit);
  const body=one('Transport drum'),cap=one('Drum cap');
  check('Open height',body.max.y,824,12);
  check('Shoulder diameter',body.max.x-body.min.x,512,13);
  check('Port spacing',gap('Service port','y'),176,7);
  check('Plate length',size('Drum manifold').y,307,16);
  check('Plate width',size('Drum manifold').x,133,10);
  check('Rib bank height',gap('Drum bead','y'),310,9);
  check('Cap flange',cap.max.x-cap.min.x,413,12);
  if(c.cap==='seat')check('Crown height',cap.max.y,847,13);
  // The broader version confirms five rolled bands with four open
  // intervals. Its straight view also shows the two recessed sockets.
  for(const [label,key,target] of [['Rolls','Drum bead',5],['Couplings','Service port',2],
      ['Socket holes','Socket',20]]) {
    rows.push({label,value:parts(key).length,target,spread:0,unit:'features',study:'drumSocket'});
  }
  const left=camera('drumBody','open drum',new Vector3(0,425,0),
    [.1777,.15318,.46552,379.67,237.54,480,270,738.69]);
  const right=camera('drumBody','capped drum',new Vector3(0,425,0),
    [.24364,.2782,.54288,693.46,260.07,480,270,1492.62]);
  if(c.ports==='lock')for(const [j,port] of parts('Service port').entries()){
    const label=j?'Upper coupling':'Lower coupling';
    left(label,at(port,0,0,16),[333,330][j],[333,238][j],6);
    right(label,at(port,0,0,16),[670,678][j],[386,284][j],6);
  }
  if(c.cap==='seat')right('Crown center',new Vector3(0,cap.max.y,0),705,31,6);
  else left('Neck center',new Vector3(0,body.max.y,0),374,43,5);
  return {unit,rows};
}

function waterChecks({parts,at,pos,size,one,box,gap,camera,scale,rows},c) {
  const unit='% of barrel diameter';
  // Two 960 px wide views of the same model. The support bands
  // foreshorten into ellipses. Fit their four extremes and match the
  // projecting plugs, brackets and the two courses separately.
  const width=size('Cask course').x,rim=box('Top rim');
  const check=scale(width,420,'waterBody',unit);
  check('Body height',rim.max.y,579,9);
  check('Rim diameter',rim.max.x-rim.min.x,313,8);
  check('Chime height',rim.max.y-rim.min.y,51,5);
  check('Pad height',one('Cask course').getSize(new Vector3()).y,58,4);
  check('Row spacing',gap('Cask course','y'),71,5);
  check('Ring width',size('Lifting eye').x,98,7);
  check('Fill offset',pos('Fill port').x,91,5);
  rows.push({label:'Rows',value:parts('Cask course').length,target:2,unit:'rows',spread:0,study:'waterTiles'});
  const origin=new Vector3(0,295,0);
  const front=camera('waterBody','front',origin,[.01254,.39011,.76926,463.702,267.842,480,270,1300.73]);
  const side=camera('waterBody','side',origin,[-1.11138,.39459,.70405,493.85,265.13,480,270,1254.94]);
  const eye=parts('Lifting eye').find(o=>at(o).z>0);
  for(const [j,view] of [front,side].entries()){
    view('Upper center',new Vector3(0,rim.max.y,0),j?495:462,j?69:53,6);
    view('Socket',pos('Fill port',0,14,0),j?520:537,59,6);
    view('Eye pin',at(eye),j?620:459,j?154:176,6);
    if(c.rings==='down')view('Lower grip',at(eye,0,-46,8),j?628:459,j?190:217,6);
  }
  return {unit,rows};
}

function medcaseChecks({parts,at,pos,one,box,camera,scale,rows},c) {
  const unit='% of tub width';
  // Upper chest, crop (850,190) to (1417,550) in the 1920 x 1080
  // Kamino render. The lens center is below and left of the case.
  const view=camera('medGame','upper chest',new Vector3(0,269.37,0),
    [-.5593,.3065,.4094,285.316,172.015,110,350,1061.25]);
  const tub=one('Insulated tub').getSize(new Vector3());
  const check=scale(tub.x,1000,'medGame',unit);
  const band=one('Reinforcing belt'),glass=box('Display glass');
  check('Case depth',tub.z,542,16);
  check('Metal belt height',band.max.y-band.min.y,88,7);
  const front=parts('Insulator foot').filter(h=>at(h).z>0).sort((a,b)=>at(a).x-at(b).x);
  rows.push({label:'Front insulators',value:front.length,target:6,spread:0,unit:'feet',study:'medShell'});
  for(const [j,o] of front.entries()){
    view('Insulator '+(j+1),at(o,0,0,10),[228,257,285,410,433,456][j],[324,318,312,290,285,281][j],5);
  }
  view('Coupler',pos('End connector',0,0,4),110,225,5);
  for(const [j,x] of [glass.min.x,glass.max.x].entries()){
    const label=j?'Far':'Near';
    view(label+' glass top',new Vector3(x,glass.max.y,glass.max.z),[262,464][j],[177,157][j],4);
    view(label+' glass base',new Vector3(x,glass.min.y,glass.max.z),[262,462][j],[211,186][j],4);
  }
  // Measure the flat-to-radius tangencies at the edge of the enamel.
  const z=tub.z/2,x=tub.x/2,r=82;
  const ends=[[-x,z-r,161,173,161,217],[r-x,z,218,174,217,217],
    [x-r,z,490,151,484,185],[-x,r-z,69,155,69,192]];
  for(const [j,[u,v,a,b,d,e]] of ends.entries()){
    view('Upper belt '+(j+1),new Vector3(u,band.max.y,v),a,b,6);
    view('Lower belt '+(j+1),new Vector3(u,band.min.y,v),d,e,6);
  }
  if(c.lid==='seat') {
    check('Crown above feet',one('Cooler crown').max.y,539,11);
    if(c.load==='top'){
      const diameter=one('Insulated end').getSize(new Vector3()).y;
      for(const [j,o] of parts('Pack axis').entries()){
        const cap=o.getObjectsByProperty('name','End button').find(p=>at(p).z>0);
        view('Cylinder '+(j+1),at(cap,0,89,0),[262,322][j],25,5);
      }
      view('Rear collar',pos('Insulated end',-diameter/2,76,0),118,23,6);
      check('Cylinder height',diameter,148,10);
    }
  }
  return {unit,rows};
}

function screenChecks({parts,at,one,box,scale,camera,rows},c) {
  const unit='% of shield height';
  // Third game view at 1000 x 1000, crop (218,79). The camera is
  // looking down. Use the ridge and both plate tangents to recover
  // that pitch instead of treating the narrower shoe as orthographic.
  const view=camera('barrierPost','standing screen',new Vector3(0,885,0),
    [-.0667,.4754,.3164,201.4443,296.2124,282,421,1768.269,.0593]);
  const body=box('Shield core'),base=one('Shoe plate');
  const check=scale(body.max.y,1770,'barrierPost',unit);
  check('Overall span',body.max.x-body.min.x,1013,21);
  check('Base span',base.max.x-base.min.x,873,25);
  const corner=(name,j,k)=>{
    const o=parts(name)[j];
    return at(o,...o.userData.outline[k]);
  };
  for(const j of [0,1]) {
    const label=j?'Right ':'Left ';
    const rim=k=>corner('Upper flange',j,k);
    const lip=k=>corner('Window gasket',j,k);
    const wing=k=>corner('Sloping wing',j,k);
    view(label+'crown',rim(5),[127,296][j],[18,23][j],5);
    view(label+'chamfer',rim(4),[54,366][j],[37,46][j],5);
    view(label+'shoulder',rim(3),[40,374][j],[130,139][j],5);
    view(label+'return',rim(2),[154,250][j],[267,270][j],5);
    view(label+'heel',rim(1),[149,237][j],[518,520][j],5);
    view(label+'flare',wing(1),[80,307][j],[494,501][j],5);
    view(label+'top of slot',lip(1),[96,321][j],[90,97][j],5);
    view(label+'end of slot',lip(3),[83,332][j],[133,139][j],5);
    view(label+'sill',lip(5),[99,313][j],[179,185][j],5);
    view(label+'key seat',at(parts('Shoe bolt')[j]),[126,258][j],[543,546][j],7);
    view(label+'base',new Vector3(j?base.max.x:base.min.x,0,base.max.z),[59,324][j],[562,570][j],5);
  }
  const q=k=>corner('Window gasket',1,k);
  check('Slot height',q(1).y-q(5).y,277,10);
  check('Slot span',2*q(3).x,751,16);
  if(c.window==='open') {
    // The game prop has no shutter visible. Check that the additional
    // plate is entirely below the sill in the reference configuration.
    const lip=q(5).y;
    check('Clear height',q(1).y-Math.max(box('Sliding visor').max.y,lip),277,9);
  }
  return {unit,rows};
}

function powerChecks({parts,at,one,pos,gap,scale,camera,rows},c) {
  const unit='% of housing span';
  // Class 4T3 in the fifth Workshop screenshot. The 650 x 545 crop
  // begins at (669,213). Fit the three visible vertical edges and the
  // four corners of the charge plate as a single box projection.
  const view=camera('powerGame','field generator',new Vector3(0,180,0),
    [.59438,.74166,.51905,305.16,282.056,291,327,789.78,.00299]);
  const roof=one('Power housing'),skirt=one('Generator skirt');
  const check=scale(roof.max.x-roof.min.x,720,'powerGame',unit);
  check('Case height',roof.max.y,396,9);
  check('Case depth',roof.max.z-roof.min.z,392,11);
  check('Base height',skirt.max.y,122,9);
  check('Intake height',roof.min.y-skirt.max.y,143,10);
  check('Terminal to display',pos('Gauge bezel').x-pos('Terminal').x,381,9);
  check('Radiator pitch',gap('Side fin')/11,59,3);
  for(const [name,label,count,study] of [
    ['Side fin','Side uprights',24,'powerGame'],['End fin','End uprights',16,'powerForm'],
    ['Cell monitor','Service ports',3,'powerBank'],['Dome facet','Socket covers',4,'powerGame']]){
    rows.push({label,value:parts(name).length,target:count,spread:0,unit:'parts',study});
  }
  for(const j of [0,1]){
    const label=j?'Right ':'Left ';
    const x=j?roof.max.x:roof.min.x;
    view(label+'housing',new Vector3(x,roof.max.y,roof.max.z),[77,445][j],[172,327][j],5);
    view(label+'shoulder',new Vector3(x,roof.min.y,roof.max.z),[90,433][j],[232,392][j],5);
    view(label+'intake',new Vector3(x,skirt.max.y,skirt.max.z),[103,423][j],[290,449][j],6);
    view(label+'foot',new Vector3(x,skirt.min.y,skirt.max.z),[111,413][j],[336,498][j],6);
  }
  view('Far top corner',new Vector3(roof.max.x,roof.max.y,roof.min.z),547,200,5);
  view('Far base',new Vector3(skirt.max.x,skirt.min.y,skirt.min.z),503,359,7);
  view('Terminal crown',pos('Socket crown',0,2),220,92,4);
  if(c.lead!=='on')view('Connector face',pos('Feed port',0,60),196,121,6);
  const plate=one('Gauge bezel');
  for(const [j,x] of [plate.min.x,plate.max.x].entries()){
    view('Gauge front '+(j+1),new Vector3(x,plate.max.y,plate.max.z),[350,427][j],[221,249][j],4);
    view('Gauge rear '+(j+1),new Vector3(x,plate.max.y,plate.min.z),[392,467][j],[183,207][j],4);
  }
  if(c.handles==='out'){
    const grip=one('End handle',1);
    const p=at(parts('End handle')[1]);
    view('Near hinge',new Vector3(p.x,p.y,grip.max.z),518,335,6);
    view('Far hinge',new Vector3(p.x,p.y,grip.min.z),565,275,6);
  }
  return {unit,rows};
}

function palletChecks({parts,size,gap,one,rows,scale,camera,at}) {
  const unit='% of deck width';
  // Sheet 20, top cropped at (0,122), 891 x 866 scaled to 833 px wide.
  // Ignore the small side fasteners. Side elevation scaled separately
  // to 700 px high, with the deck running from row 33 to row 668.
  const w=size('Deck chassis').x,h=one('Drain frame').max.y;
  const deck=scale(w,773,'palletTop',unit),end=scale(w,635,'palletTop',unit);
  deck('Depth',size('Deck chassis').z,773,4);
  deck('Grate across',size('Drain frame').x,257,7);
  deck('Grating pitch',gap('Open cell')/3,61,2);
  deck('Plate span',one('Bearing plate').getSize(new Vector3()).x,258,6);
  deck('Plate depth',one('Bearing plate').getSize(new Vector3()).z,94,4);
  deck('Plate spread',size('Bearing plate').z,520,6);
  deck('Rail centers',gap('Rail stripe','z'),673,10);
  end('Overall height',h,77,4);
  const middle=one('Center shoe'),corner=one('Corner shoe');
  end('Mid-span shoe',middle.max.x-middle.min.x,205,7);
  end('Corner shoe',corner.max.x-corner.min.x,135,6);
  end('Fork entry',corner.min.x-middle.max.x,79,5);
  end('Pad spacing',gap('Corner shoe'),492,11);
  for(const [name,label,count,study] of [
    ['Bearing plate','Bearing plates',4,'palletTop'],['Open cell','Drain openings',16,'palletTop'],
    ['Corner shoe','Corner pads',4,'palletFrame'],['Center shoe','Middle pads',4,'palletFrame']]){
    rows.push({label,value:parts(name).length,target:count,spread:0,study,unit:'parts'});
  }
  const view=camera('palletTop','deck',new Vector3(0,0,0),
    [0,Math.PI/2,773/w,422,405,422,405]);
  for(const [i,pad] of parts('Open cell').entries()){
    const [x,z]=[Math.floor(i/4),i%4];
    if(x===0||x===3)view('Channel '+(i+1),at(pad),330+61*x,314+61*z,4);
  }
  return {unit,rows};
}

function holoChecks({parts,size,one,rows,scale,camera,at,pos},c) {
  // Holotable at 1920 x 1080, cropped to 792 x 441 from (556,348).
  // One lens fit using the edge of the disc, the feet and the two
  // tangencies of the projector. In the high position only the upper
  // assembly can be compared to the seated view.
  const unit='% of console diameter';
  const d=size('Main panel').x,shift=pos('Console lift').y;
  const check=scale(d,2310,'holoForm',unit);
  check('Pedestal diameter',size('Table plinth').x,1536,24);
  check('Projector diameter',size('Optical barrel').x,332,13);
  // 146 px at the near edge. Account for the foreground magnification
  // of 1.31 at the front plate before taking the diameter ratio.
  check('Raised key bank',one('Screen glass').getSize(new Vector3()).x,370,14);
  check('Working rim',one('Main panel').max.y-one('Main panel').min.y,187,11);
  if(c.height==='low')check('Working height',one('Main panel').max.y,635,17);
  for(const [name,label,count] of [['Main panel','Main stations',4],['Auxiliary panel','Secondary stations',12]]){
    rows.push({label,value:parts(name).length,target:count,spread:0,study:'holoForm',unit:'bays'});
  }
  const view=camera('holoForm','rim',new Vector3(0,366.88+shift,0),
    [0,.322334,.274248,404,192,404,192,1479.27]);
  const vertex=(name,i,k)=>{
    const part=parts(name)[i];
    const p=new Vector3().fromBufferAttribute(part.geometry.attributes.position,k);
    return at(part,p.x,p.y,p.z);
  };
  const main=(i,j=6,side=0)=>vertex('Main panel',side,j*13+i);
  const button=(i,j,side)=>vertex('Screen glass',side,j*6+i);
  view('Far station',main(3,6,2),404,45,4);
  view('Inner edge',main(2),404,168,5);
  view('Front station',main(3),404,249,5);
  view('Lower front',main(8),404,293,4);
  const barrel=one('Optical barrel');
  view('Objective center',new Vector3(0,barrel.max.y,0),404,128,5);
  view('Near edge of lens',new Vector3(0,barrel.max.y,barrel.max.z),404,142,6);
  for(const k of [0,1]){
    const side=k?'Right ':'Left ',j=k?12:0;
    view(side+'edge',main(8,j),[320,489][k],290,6);
    view(side+'rim',vertex('Auxiliary panel',k?0:11,j*13+8),[161,647][k],265,6);
    view(side+'outermost panel',main(4,12-j,k?1:3),[42,765][k],153,6);
    view(side+'emitter',new Vector3(k?barrel.max.x:barrel.min.x,barrel.max.y,0),[352,456][k],128,5);
    view(side+'near keys',button(2,k*10,0),[331,477][k],245,6);
    view(side+'inner keys',button(1,k*10,0),[358,450][k],173,6);
    // Read the casting and the recessed glass separately. The light
    // rim extends 14–15 px past the glass on the oblique stations.
    const bevel=i=>vertex('Key surround',i,k*60+2);
    view(side+'panel corner',bevel(k?1:15),[186,622][k],231,6);
    view(side+'second panel',bevel(k?2:14),[94,714][k],197,6);
    view(side+'lower glass',button(2,k*10,k?1:15),[201,607][k],234,5);
    view(side+'second glass',button(2,k*10,k?2:14),[106,702][k],199,5);
  }
  if(c.height==='low'){
    const plinth=parts('Table plinth')[0].children[0];
    for(const [i,j] of [0,22,74].entries()){
      const v=new Vector3().fromBufferAttribute(plinth.geometry.attributes.position,j);
      view(['Front pad','Right foot','Left foot'][i],at(plinth,v.x,v.y,v.z),
        [404,634,175][i],[384,300,300][i],6);
    }
  }
  return {unit,rows};
}

function reelChecks({parts,size,one,gap,rows,scale,pos},c) {
  // UE5 wire spool sheet 22. In a 760 x 530 crop from (180,20)
  // the flange is 416 px tall and the skid sits on row 490.
  const unit='% of flange diameter';
  const d=size('Outer flange').y;
  const check=scale(d,416,'palletTop',unit);
  const skid=size('Tubular skid'),foot=one('Skid sleeve');
  check('Skid span',skid.x,676,8);
  check('Axle height',pos('Winding drum').y,275,4);
  check('Stand spacing',gap('Bearing stand'),619,9);
  check('End spacing',size('Reel end').x,476,12);
  check('Bearing housing height',one('Bearing boss').getSize(new Vector3()).y,137,6);
  check('Skid height',skid.y,55,4);
  check('Sleeve length',foot.max.x-foot.min.x,153,5);
  check('Sleeve spread',gap('Skid sleeve'),375,7);
  check('Drum clearance',one('Outer flange').min.y,68,4);
  // Plan view in the same wireframe sheet. Compare the long edge
  // to the short edge without mixing the two projection scales.
  scale(skid.x,433,'palletTop','% of skid width')('Skid depth',skid.z,195,6);
  if(c.cable==='full'){
    const coil=one('Coiled lead');
    check('Wound width',coil.max.x-coil.min.x,322,7);
    check('Wound diameter',c.lock==='turn'?coil.max.z-coil.min.z:coil.max.y-coil.min.y,371,6);
    check('Pitch',(coil.max.x-coil.min.x-38)/8.25,35,2);
    check('Socket station',pos('Line socket').x,141,7);
  }
  rows.push({label:'Bearing stands',value:parts('Bearing stand').length,
    target:2,spread:0,study:'reelFrame',unit:'stands'});
  return {unit,rows};
}

const checks={...fobChecks,reel:reelChecks,holo:holoChecks,garPallet:palletChecks,power:powerChecks,screen:screenChecks,medcase:medcaseChecks,water:waterChecks,garDrum:drumChecks,cargo:cargoChecks,ammo:ammoChecks,cube:cubeChecks,wall:wallChecks};
export function fieldChecks(model,c,extent) {
  const inspect=checks[c.machine];
  if(!inspect)return;
  const review=inspect(vehicleViews(model,model.getObjectByName('Field stores').children[0].name,extent),c);
  // Compare one instance of each repeated payload in its local frame.
  // Its global rotation, deck height and studio scale must cancel out.
  const measured=new Set();
  model.traverse(o=>{
    const cfg=o.userData.fieldConfig;
    if(!cfg||cfg.machine===c.machine||measured.has(cfg.machine))return;
    measured.add(cfg.machine);
    const {rows}=checks[cfg.machine](vehicleViews(model,o.name,extent),cfg);
    for(const row of rows)review.rows.push({...row,label:cfg.machine+' · '+row.label});
  });
  return review;
}
