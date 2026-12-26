import {group,panel,ellipsoid,loft,box,cylinder,ring,tube,sides,surface,V,through,clamp,tau,mix,patch,hose} from '../model/geometry.js';
import {port,linkage,pivot,bar,strut,shaft,axial,vent,barrel,tooling,metal,mast} from '../machines/hardware.js';
import {facing,formed} from '../machines/sheet.js';
import {rivet,fasteners,flange,hatch,chine,republicFinish} from './chassis.js';
import {cloneCrew} from './cloneCrew.js';

// TX-130 Saber. The bow consists of two separately tapering runners;
// each mounts to the troop compartment at the rear engine fairing.
function runner(g,m,s) {
  const h=group(g,s<0?'Starboard repulsor':'Port repulsor');
  h.scale.x=s;
  const lower=[[-798,383,103,204,125,24,24],[-726,416,88,247,151,21,26],[-394,415,77,251,171,16,27],
    [-152,417,77,251,170,16,26],[-133,408,91,244,165,17,25],[12,398,91,236,161,16,17],
    [55,390,123,233,147,20,17],[328,390,124,224,144,18,18],[361,397,101,222,162,16,17],[449,398,96,221,158,17,12],
    [786,364,127,202,73,12,9],[823,364,131,194,64,13,9]];
  chine(h,m.panel,lower);
  // Forefoot leading caps and the notched side intake
  chine(h,m.oxide,[[773,366,129,204,79,13,11],[824,364,130,198,66,11,9],[841,364,132,188,61,8,11]]);
  chine(h,m.under,[[-694,397,72,137,143,16,12],[-286,400,65,128,147,14,12],
    [-81,404,68,131,140,12,12],[82,392,106,161,121,15,13],[326,393,106,159,118,16,10],[609,380,106,160,95,15,13],[786,368,118,168,62,12,8]]);
  const upper=[[-271,406,228,342,154,27,12],[-11,397,220,332,154,31,11],
    [298,397,212,327,143,31,12],[372,408,211,320,153,22,12],
    [439,407,208,311,151,25,12],[769,368,186,218,76,8,7],[785,366,182,212,73,9,6]];
  chine(h,m.skin,upper);
  for(const z of [411,456,596,715]){
    const t=clamp((z-439)/330);
    const y=311-93*t;
    box(h,m.edge,[407-39*t,y+1,z],[245-123*t,3.1,4],.6,[.273,0,0]);
  }
  // Removable dorsal panel and its armored latches.
  const hood=group(h,'Dorsal plate',[395,335,159],[.018,0,0]);
  box(hood,m.edge,[0,-7,0],[187,14,383],2.45);
  box(hood,m.trim,[0,-1,1],[175,9,377],2.13);
  for(const z of [-123,105]) {
    box(hood,m.under,[0,4,z],[147,3,5],.8);
    for(const d of sides)box(hood,m.skin,[d*48,8,z],[23,12,21],1.6);
  }
  for(let j=0;j<4;j++)box(hood,m.bearing,[0,5,-87+j*17],[108,4,8],1,[.11,0,0]);
  fasteners(hood,m,[-76,5,-161],[-76,5,165],8,2.7,'y');
  fasteners(hood,m,[76,5,-161],[76,5,165],8,2.7,'y');
  for(const z of [527,667]) {
    const latch=group(h,'Bow tie-down',[401-(z-439)*.11,311-(z-439)*.281,z],[.276,0,0]);
    box(latch,m.edge,[0,0,0],[56,8,59],2.12);
    box(latch,m.trim,[0,5,0],[47,5,51],1.63);
    tube(latch,m.bearing,[[-13,8,4],[-14,21,4],[0,22,4],[14,21,4],[13,8,4]],3.74,false,10);
    for(const d of sides)rivet(latch,m,[d*16,9,-16],3,'y');
  }
  box(h,m.under,[522,156,190],[34,68,343],3.17);
  for(let j=0;j<14;j++)box(h,m.bearing,[541,148,46+j*22.5],[17,61,13],1.2,[0,-.24,0]);
  bar(h,m.alloy,[550,124,38],[550,124,348],11,11,1.57,[0,1,0]);
  bar(h,m.edge,[538,199,47],[538,196,329],8,8,1.29,[0,1,0]);
  for(const z of [794,805,816])box(h,m.under,[362,208-(z-794)*.325,z],[43,6,6],.91,[.31,0,0]);
  vent(h,m,[364,164,842],86,27,3,[0,0,0],m.oxide);
  // The raised armored shoulders end in vented engine blocks aft.
  chine(h,m.panel,[[-804,380,118,251,124,27,20],[-726,425,94,316,153,31,16],
    [-668,430,96,336,162,28,23],[-266,430,96,332,162,29,23],[-155,430,103,325,161,31,23]]);
  chine(h,m.trim,[[-384,421,259,347,174,30,12],[-161,421,256,344,174,31,12],[-136,421,258,338,164,21,13]]);
  const flap=group(h,'Side access panel',[591,217,-438],[0,Math.PI*.5,0]);
  box(flap,m.under,[0,0,-6],[383,127,16],3);
  box(flap,m.panel,[0,0,1],[373,116,16],6.7);
  for(let j=0;j<4;j++)box(flap,m.oxide,[-137+92*j,0,9],[54,21,7],2.16);
  for(const x of [-155,155])rivet(flap,m,[x,37,11],5.25);
  box(flap,m.trim,[-143,41,11],[69,32,7],1.7);
  const exhaust=group(h,'Exhaust',[396,194,-797],[0,Math.PI,0]);
  box(exhaust,m.under,[0,0,3],[216,102,24],7);
  vent(exhaust,m,[0,0,17],198,83,8,undefined,m.bearing);
  for(const d of sides) {
    box(exhaust,m.edge,[d*109,0,7],[18,92,34],3.4);
    fasteners(exhaust,m,[d*109,-31,25],[d*109,31,25],3,4);
  }
  for(const [z,r] of [[-541,111],[-165,91],[151,85],[509,69]]) {
    const y=z<0?78:119;
    const pad=flange(h,m,[398,y,z],r,19,'-y',m.bearing);
    port(pad,m,[0,0,16],r*.6,m.black,'z',m.under);
    ring(pad,m.metal,[0,0,r*.24],r*.48,3.75,'z',32);
  }
  return h;
}

function fuselage(g,m){
  const h=group(g,'Central hull');
  chine(h,m.under,[[-763,0,107,281,171,28,26],[-676,0,92,328,225,27,28],[-212,0,98,328,231,21,28],
    [46,0,181,321,214,22,26],[282,0,226,315,119,23,17],[314,0,229,307,111,27,18]]);
  chine(h,m.edge,[[-683,0,167,369,216,26,22],[-178,0,164,391,258,31,24],[39,0,212,366,211,24,13],[283,0,241,357,118,16,15]]);
  // Separate triangular wing roots leave the forked bow clear.
  for(const s of sides) {
    const root=group(h,'Wing saddle');
    root.scale.x=s;
    const shape=[[64,-278],[299,-354],[296,596],[252,536],[102,312],[67,296]];
    formed(root,m.oxide,shape,75,(x,z,y)=>[x,z,y+(x-110)*.14],[0,298,0],[Math.PI*.5,0,0]);
    formed(root,m.panel,shape,41,(x,z,y)=>[x,z,y+(x-110)*.14],[0,341,0],[Math.PI*.5,0,0]);
    formed(root,m.trim,[[88,272],[109,273],[277,528],[274,551],[247,509],[89,306]],10,
      (x,z,y)=>[x,z,y+(x-110)*.14],[0,363,0],[Math.PI*.5,0,0]);
    tube(root,m.oxide,[[146,358,218],[178,353,280],[249,346,390]],3);
    bar(root,m.under,[261,341,395],[261,343,60],6,6,1.03,[0,1,0]);
    for(let j=0;j<9;j++)rivet(root,m,[239,347,85+31*j],2.69,'y');
  }
  // Armor wedge and the two pilot windows with their own rebate.
  chine(h,m.skin,[[-461,0,296,521,189,40,27],[-211,0,294,509,161,30,15],[-117,0,315,458,145,23,16],
    [191,0,309,399,101,28,8],[289,0,303,357,88,18,6]]);
  chine(h,m.trim,[[-154,0,418,478,83,18,11],[131,0,374,414,62,12,7],[210,0,341,392,61,11,6],[261,0,328,365,77,11,7]]);
  box(h,m.edge,[0,428,37],[66,6,233],1.88,[.218,0,0]);
  box(h,m.skin,[0,432,36],[54,6,217],1.46,[.218,0,0]);
  const bow=group(h,'Intake doors',[0,292,317]);
  panel(bow,m.skin,[[-91,54],[91,54],[94,-21],[79,-56],[-79,-56],[-94,-21]],36,3);
  for(const s of sides){
    box(bow,m.edge,[s*41,3,19],[65,81,6],8);
    box(bow,m.under,[s*41,4,21],[59,75,7],7);
    box(bow,m.recess,[s*41,7,24],[54,64,6],6);
    for(let i=0;i<4;i++)box(bow,m.gun,[s*41,-11+i*11,27],[49,4,3],.97,[-.52,0,0]);
    rivet(bow,m,[s*72,-42,22],2.84);
  }
  chine(h,m.skin,[[-754,0,203,501,171,28,22],[-701,0,212,548,229,38,31],
    [-348,0,287,551,221,26,21],[-232,0,309,537,215,26,16],[-134,0,342,521,165,26,28]]);
  for(const s of sides) {
    const visor=group(h,'Cockpit glazing',[s*111,473,-154],[0,s*.291,0]);
    const face=[[-81,34],[83,28],[83,-28],[-80,-17]].map(([x,y])=>[x*s,y]);
    panel(visor,m.edge,face,52,2.36);
    panel(visor,m.under,face.map(([x,y])=>[x*.952,y*.91]),13,1.58,[0,0,26]);
    panel(visor,m.window,face.map(([x,y])=>[x*.918,y*.747]),5,.97,[0,0,33]);
    box(visor,m.trim,[0,32,28],[174,8,27],1.69,[0,0,-s*.032]);
    const side=group(h,'Side glazing',[s*207,473,-284],[0,s*Math.PI/2,0]);
    box(side,m.under,[0,0,0],[168,59,19],3);
    box(side,m.window,[0,0,10],[157,50,6],2.13);
    box(side,m.trim,[0,1,14],[13,55,7],1);
    box(side,m.edge,[47,-74,9],[137,60,23],1.86);
    vent(side,m,[42,-70,22],108,32,5,[0,0,0],m.edge);
    for(const z of [-622,-356])box(h,m.trim,[s*219,361,z],[24,88,22],1.88);
  }
  chine(h,m.panel,[[-315,0,512,550,70,13,7],[-177,0,493,546,67,8,6],[-105,0,481,532,60,11,8]]);
  box(h,m.oxide,[0,473,-114],[76,56,28],2);
  box(h,m.panel,[0,475,-102],[71,66,17],3);
  const rear=group(h,'Rear hatch',[0,350,-754],[0,Math.PI,0]);
  const contour=[[-178,153],[189,153],[218,26],[186,-171],[-191,-171],[-220,27]];
  for(const [s,mat,z] of [[1,m.under,2],[.976,m.trim,8],[.934,m.bearing,16],[.894,m.skin,23]])panel(rear,mat,contour.map(([x,y])=>[x*s,y*s]),21,2.47,[0,0,z]);
  for(let j=-8;j<=8;j++)box(rear,m.edge,[j*19,-9,36],[4,267,5],.64);
  box(rear,m.bearing,[0,6,36],[360,22,13],1.17);
  flange(rear,m,[0,6,43],77,19,'z',m.trim);
  flange(rear,m,[0,6,55],36,8,'z',m.bearing,6);
  port(rear,m,[0,6,65],13,m.recess,'z',m.alloy);
  fasteners(rear,m,[-142,144,26],[142,144,26],8,3.61);
  for(const d of sides) {
    box(rear,m.edge,[d*119,-160,14],[86,32,42],3.26);
    cylinder(rear,m.bearing,[d*119,-164,37],12,81,'x');
  }
  const roof=group(h,'Roof bearing',[0,555,-481]);
  cylinder(roof,m.bearing,[0,-3,0],174,25);
  cylinder(roof,m.panel,[0,9,0],166,22);
  ring(roof,m.oxide,[0,19,0],163,3);
  for(const d of sides) {
    fasteners(roof,m,[d*118,22,-96],[d*118,22,96],8,3,'y',m.oxide);
    mast(roof,m,[d*152,-24,-142],d>0?97:154,2.81,m.edge);
  }
}

function lateralGun(g,m,s,elevated) {
  const h=group(g,s<0?'Right heavy laser':'Left heavy laser',[s*231,459,-478]);
  h.scale.x=s;
  pivot(h,m,[32,0,0],95,104,m.skin,1);
  ring(h,m.bearing,[84,0,0],79,7,'x');
  cylinder(h,m.under,[93,0,0],73,39,'x');
  const gun=group(h,'Elevation bracket',[109,0,0],[elevated?-.161:.021,0,0]);
  chine(gun,m.under,[[-126,0,-77,56,63,13,17],[-74,0,-88,68,76,16,16],[58,0,-82,58,65,19,17]]);
  chine(gun,m.skin,[[-107,0,-82,71,77,13,16],[-73,0,-92,76,78,13,18],[13,0,-97,77,87,24,16],[37,0,-91,67,86,19,21]]);
  const breech=group(gun,'Breech cover',[0,0,-126],[0,Math.PI,0]);
  cylinder(breech,m.edge,[0,2,4],43,13,'z',42,24);
  port(breech,m,[0,2,14],33,m.black,'z',m.bearing);
  for(const x of [-52,52])fasteners(breech,m,[x,-41,1],[x,26,1],4,3.07);
  panel(gun,m.panel,[[-48,66],[51,66],[-16,-82],[-41,-82],[24,43],[-66,43]],8,1.81,[87,0,-33],[0,Math.PI/2,0]);
  for(let i=0;i<4;i++)box(gun,m.bearing,[85,10-i*19,-47],[9,7,51],1.91);
  box(gun,m.bearing,[0,-4,48],[111,93,39],5.2);
  cylinder(gun,m.gun,[0,-4,131],32,181,'z');
  for(let j=0;j<5;j++)box(gun,m.alloy,[0,-4,71+j*22],[82,70,13],2.02);
  box(gun,m.edge,[0,6,201],[85,84,72],3.1);
  box(gun,m.under,[0,46,201],[37,6,47],.79);
  barrel(gun,m,[0,-4,222],462,16.71,m.bearing,1.48);
  for(const z of [443,526,578])cylinder(gun,m.alloy,[0,-4,z],18,7,'z');
  for(let j=0;j<6;j++) {
    const rail=group(gun,'Muzzle rib',[0,-4,0],[0,0,tau*j/6]);
    box(rail,m.gun,[0,23,654],[7,6,37],1.44);
  }
  return gun;
}

function battery(g,m,c) {
  const crew=c.crew!=='sealed';
  const h=group(g,'Gun ring',[0,581,-481],[0,c.aim==='traverse'?.532:0,0]);
  const ringMat={...m,skin:m.panel,edge:m.oxide};
  hatch(h,ringMat,108,crew);
  if(crew) {
    const {grips}=cloneCrew(h,c,{position:[0,-73,0],scale:.407,helmet:c.crew,lean:.029,grip:[107,287,267],look:.048});
    for(const s of sides) {
      const [x,y,z]=grips[s];
      bar(h,m.under,[s*36,31,141],[x*.54,y,z],9,11,1.65);
      cylinder(h,m.black,[x,y,z],5.45,43,'x');
      cylinder(h,m.edge,[x+s*20,y,z],6.2,5,'x');
    }
  }
  const base=group(h,c.turret==='beam'?'Beam cannon':'Twin laser turret',[0,49,159],[c.aim==='rise'?-.167:0,0,0]);
  box(h,m.under,[0,21,154],[79,92,38],5.38);
  pivot(base,m,[0,2,0],29,89,m.trim,1);
  for(const d of sides) {
    panel(base,m.trim,[[-53,-42],[53,-42],[64,16],[22,54],[-38,46]],9,1.81,[d*43,6,27],[0,Math.PI/2,0]);
    box(base,m.bearing,[d*49,26,15],[6,9,46],.83);
    box(base,m.edge,[d*49,9,15],[6,7,43],.93);
  }
  box(base,m.skin,[0,18,43],[83,68,96],3.6);
  box(base,m.under,[0,15,95],[81,51,19],1.67);
  for(const d of c.turret==='beam'?[0]:sides) {
    const beam=d===0;
    const cannon=group(base,'Gun tube',[d*19,17,93]);
    const r=beam?23:13;
    if(beam){
      cylinder(cannon,m.edge,[0,0,38],28,89,'z');
      for(let j=0;j<5;j++)ring(cannon,m.gun,[0,0,14+j*13],28,2.05,'z',20);
    } else cylinder(cannon,m.bearing,[0,0,22],18.8,55,'z');
    barrel(cannon,m,[0,0,37],beam?216:184,beam?15:9.5,m.metal,1.17);
    cylinder(cannon,m.alloy,[0,0,169],r*.741,17,'z');
  }
  port(base,m,[0,55,61],12,m.tinted,'z',m.bearing);
  return h;
}
export function saber(g,m,c) {
  republicFinish(tooling(m,0xc7c6bc,0x989992,0x4c5052,.34));
  fuselage(g,m);
  const weapon=lateralGun(g,m,-1,c.aim==='rise');
  lateralGun(g,m,1,c.aim==='rise');
  for(const s of sides)runner(g,m,s);
  const head=battery(g,m,c);
  return {head,weapon};
}
