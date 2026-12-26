import {group,box,panel,cylinder,loft,ellipsoid,ring,tube,sides,tau,V,mix,surface} from '../model/geometry.js';
import {metal,tooling,bar,strut,port,linkage,pivot,shaft,axial,barrel,vent,mast} from '../machines/hardware.js';
import {facing,formed} from '../machines/sheet.js';
import {flange,fasteners,rivet,chine,republicFinish} from './chassis.js';

// Twelve legs, these short cranked feet remain close to the ground.
// The short links alternate at the row of mounting sockets.
function leg(g,m,i,s,stance) {
  const x=327-(i===0||i===5?39:0);
  const z=i*177-469;
  const phase=stance==='march'?(i%2?-1:1)*s*29:0;
  const h=group(g,'Stabilizer '+(i+1),[x,0,z]);
  const mount=[-28,164,0],knee=[38,74,-31+phase*.5],heel=[57,35,7+phase];
  cylinder(h,m.gun,[mount[0],158,0],45,42,'y',54,22);
  cylinder(h,m.bearing,[mount[0],133,0],38,24,'y',37,22);
  const [leg,len]=linkage(h,'Hip link',knee,mount,[1,0,0]);
  loft(leg,m.under,[[0,28,27,0,0,.439],[31,39,31,0,0,.446],[len-44,36,34,0,0,.428],[len,38,31,0,0,.44]],null,16);
  for(const d of sides) {
    bar(leg,m.edge,[d*27,12,24],[d*35,len-14,25],13,16,1.34);
    shaft(leg,m.alloy,[d*28,7,-26],[d*36,len-18,-26],7.13);
    box(leg,m.bearing,[0,len*.52,31*d],[27,56,7],2.1);
  }
  bar(h,m.under,knee,heel,55,38,2.12);
  pivot(h,m,knee,28,79,m.edge,1);
  pivot(h,m,heel,21,67,m.bearing,1);
  const foot=group(h,'Load shoe',[heel[0],0,heel[2]]);
  chine(foot,m.under,[[-46,0,1,23,34,6,4],[-21,0,1,41,43,7,7],[16,0,1,34,46,9,8],[72,0,1,19,32,7,5]]);
  bar(foot,m.edge,[-33,31,-9],[-25,13,73],11,14,1.54,[0,1,0]);
  bar(foot,m.edge,[33,31,-9],[25,13,73],11,14,1.54,[0,1,0]);
  for(let j=-2;j<=2;j++)box(foot,m.bearing,[0,4,18+21*j],[73,8,9],.6);
}

function base(g,m,c) {
  const h=group(g,'Siege carriage');
  chine(h,m.under,[[-626,0,185,286,236,28,23],[-516,0,153,307,323,24,24],[-374,0,157,314,421,16,24],
    [339,0,158,313,418,14,21],[469,0,159,301,375,16,23],[526,0,171,298,331,19,18]]);
  chine(h,m.edge,[[-579,0,255,344,212,25,19],[-439,0,244,335,377,28,23],[-221,0,278,344,402,26,17],[338,0,277,334,399,26,21],[541,0,281,336,348,17,11]]);
  for(const s of sides) {
    const side=group(h,s<0?'Right skirt':'Left skirt');
    side.scale.x=s;
    for(let i=0;i<6;i++)leg(side,m,i,s,c.stance);
    chine(side,m.skin,[[-592,247,196,332,83,19,8],[-513,311,186,347,115,41,13],
      [-376,354,188,352,108,39,11],[384,354,181,343,106,31,18],[507,325,182,359,117,32,13],[569,337,189,361,82,17,14]]);
    const face=group(side,'Forward rampart',[329,273,556],[.225,0,0]);
    panel(face,m.skin,[[-84,-79],[96,-79],[62,81],[-71,81]],39,3.18);
    panel(face,m.edge,[[-65,-55],[63,-55],[44,56],[-49,56]],13,2.34,[0,0,19]);
    panel(face,m.trim,[[-60,-51],[56,-51],[38,52],[-42,52]],11,1.72,[0,0,24]);
    for(const d of sides)fasteners(face,m,[-46,39*d,29],[46,39*d,29],4,2.71);
    for(let i=0;i<6;i++) {
      const panelGroup=group(side,'Skirt panel',[453,256,354-134*i],[0,Math.PI/2,.005]);
      panelGroup.rotateX(-.19);
      box(panelGroup,m.under,[0,0,-6],[128,145,18],2.17);
      box(panelGroup,m.skin,[0,0,1],[124,141,14],2.14);
      box(panelGroup,m.edge,[0,3,10],[99,108,7],2);
      box(panelGroup,m.skin,[0,4,13],[92,101,6],2);
      const inner=i>1&&i<5;
      if(inner)vent(panelGroup,m,[0,14,18],75,43,6,[0,0,0],m.edge);
      else for(let j=0;j<3;j++)box(panelGroup,m.under,[j*29-29,1,17],[9,83,5],.63);
      box(panelGroup,m.bearing,[0,-59,10],[98,5,12],1.18);
      for(const x of [-42,42])rivet(panelGroup,m,[x,49,17],3.46);
    }
    for(let i=0;i<4;i++)box(side,m.under,[434,276,455+19*i],[12,131,6],1.69,[0,0,.26]);
    // Rows of intake ports along the two armoured shoulders.
    for(let j=0;j<6;j++){
      const p=group(side,'Baffle',[373,349,-311+j*113]);
      box(p,m.bearing,[0,-4,0],[62,17,87],2.22);
      for(let k=-2;k<=2;k++)box(p,m.edge,[0,6,k*14],[59,6,8],1.37,[.218,0,0]);
    }
  }
  const front=group(h,'Front glacis',[0,232,525]);
  box(front,m.under,[0,33,0],[626,147,56],7.24);
  box(front,m.edge,[0,5,31],[579,81,21],2.01);
  for(let j=-3;j<=3;j++){
    const mod=group(front,'Door',[j*81,0,46]);
    box(mod,m.skin,[0,4,0],[77,69,11],1.47);
    box(mod,m.edge,[0,4,7],[68,55,7],1.34);
    box(mod,m.under,[0,7,11],[49,6,3],.7);
    for(const a of sides)rivet(mod,m,[a*27,-16,13],2.61);
    box(mod,m.black,[0,75,-15],[74,19,11],1.67);
    box(mod,m.edge,[0,98,-11],[83,13,18],1.8);
    box(mod,m.skin,[0,52,-13],[63,9,18],1.8);
  }
  box(front,m.under,[0,-39,0],[491,59,86],6.2);
  box(front,m.edge,[0,-68,0],[424,36,74],3.86);
  for(const x of [-179,-63,63,179])bar(front,m.skin,[x,-29,37],[x,-92,17],11,12,1.36);
  const rear=group(h,'Stern engines',[0,282,-611],[0,Math.PI,0]);
  box(rear,m.under,[0,-4,6],[486,142,47],9.31);
  box(rear,m.edge,[0,31,31],[416,41,23],3.33);
  for(const s of sides){
    vent(rear,m,[s*162,-25,33],127,62,9);
    flange(rear,m,[s*91,32,47],28,11,'z',m.skin,8);
  }
  box(rear,m.bearing,[0,-18,36],[147,114,21],2.46);
  for(const s of sides)box(rear,m.skin,[s*35,-18,44],[66,101,17],2.21);
  return h;
}
function tower(g,m) {
  const h=group(g,'Fire-control tower',[0,330,-95]);
  loft(h,m.skin,[[0,373,425,0,0,.742],[16,372,422,0,0,.732],[72,352,395,0,0,.748],
    [184,314,344,0,0,.741],[247,267,299,0,-18,.769],[274,251,272,0,-29,.82]],null,80);
  for(const [y,r,d] of [[21,372,419],[101,343,385],[194,309,339]]){
    loft(h,m.edge,[[y-3,r,d,0,0,.751],[y+2,r,d,0,0,.75]],null,80,false);
  }
  for(const s of sides) {
    const half=group(h,'Reactor gallery');
    half.scale.x=s;
    box(half,m.under,[258,102,-33],[83,138,339],14.9);
    const grille=group(half,'Side intakes',[337,126,-49],[0,Math.PI/2,0]);
    grille.rotateX(-.347);
    box(grille,m.edge,[0,0,0],[288,124,31],3.33);
    box(grille,m.skin,[0,0,15],[278,113,17],2.04);
    vent(grille,m,[0,7,26],216,79,12,undefined,m.under);
    for(const x of [-71,71])box(grille,m.skin,[x,5,31],[7,91,9],1.27);
    bar(half,m.under,[252,276,-81],[318,77,-294],103,113,9);
    bar(half,m.skin,[247,279,-78],[331,82,-319],91,81,9);
    for(const z of [-232,-49,144])bar(half,m.edge,[341,21,z],[279,210,z],12,21,2);
  }
  // Inverted truncated cone, ring of viewport slits, signal deck.
  const bridge=group(h,'Observation tower',[0,0,293]);
  const shell=loft(bridge,m.skin,[[0,154,151],[23,157,151],[71,155,143],[101,163,143],[251,212,177],[279,216,184],[289,211,182],[329,221,188],[341,223,186]],null,96);
  for(let j=0;j<24;j++) {
    facing(bridge,m.edge,shell,96,0,8,u=>4*j+(u-.5)*.153,1.51,2);
    for(const [a,b,rise] of [[6,7,1.56],[4,5,1.64]]) {
      facing(bridge,m.under,shell,96,a,b,u=>4*j+.42+u*3.19,rise,5);
    }
    for(let k=0;k<4;k++)facing(bridge,m.window,shell,96,4,5,u=>4*j+.51+k*.804+u*.414,2.71,2);
    if(j%3===1)facing(bridge,m.oxide,shell,96,2,4,u=>4*j+.37+u*.88,1.21,2);
  }
  loft(bridge,m.under,[[329,234,198],[343,242,207],[352,241,208],[354,225,188]],null,64);
  loft(bridge,m.edge,[[354,222,188],[358,212,184],[361,186,157]],null,64);
  for(const x of [-111,72]) {
    port(bridge,m,[x,370,-17],23,m.under,'y',m.bearing);
    mast(bridge,m,[x,360,58],x>0?73:102,2,m.bearing);
  }
  for(const s of sides){
    cylinder(h,m.under,[s*231,178,-193],113,99,'x');
    flange(h,m,[s*286,178,-193],108,43,s>0?'x':'-x',m.skin,14);
  }
  return bridge;
}

function accelerator(g,m,c){
  const h=group(g,'Emitter mount',[0,590,-211],[0,c.turret==='turn'?-.436:0,0]);
  cylinder(h,m.under,[0,1,0],158,86);
  ring(h,m.bearing,[0,41,0],151,12);
  for(const s of sides){
    bar(h,m.edge,[s*102,35,101],[s*102,81,-35],87,95,8.17);
    pivot(h,m,[s*108,74,-22],59,48,m.skin,2);
  }
  const elevation=c.turret==='high'?-.99:c.turret==='low'?-.583:-.76;
  const gun=group(h,'Primary beam projector',[0,76,-22],[elevation,0,0]);
  const power=c.emitter==='on'?m.beam:m.window;
  box(gun,m.bearing,[0,0,156],[157,149,443],13.41);
  box(gun,m.under,[0,0,391],[128,136,518],9.12);
  chine(gun,m.bearing,[[104,0,-69,88,78,12,11],[429,0,-61,83,77,8,14],[531,0,-71,77,71,8,9],[604,0,-63,67,64,9,6]]);
  for(const s of sides){
    const sleeve=group(gun,'Capacitor bank');
    sleeve.scale.x=s;
    bar(sleeve,m.under,[74,60,89],[75,56,504],17,33,1.88,[0,1,0]);
    bar(sleeve,m.under,[71,-49,119],[71,-51,552],18,27,1.76,[0,1,0]);
    box(sleeve,m.bearing,[75,0,307],[11,84,341],2.12);
    for(let j=0;j<21;j++)for(const y of [-12,14])box(sleeve,power,[81,y,144+10*j],[4,15,5],.69);
    for(let j=0;j<4;j++)box(sleeve,m.black,[84,-5,405+17*j],[11,83,9],1.19);
    strut(sleeve,m,[103,0,-46],[89,-13,237],15,.55,m.under);
    tube(sleeve,m.black,[[47,-72,223],[72,-119,331],[74,-124,496],[62,-64,601]],5.36);
  }
  for(const z of [203,517,570]){
    box(gun,m.bearing,[0,2,z],[178,171,17],7.42);
    box(gun,m.edge,[0,4,z],[182,172,8],4.27);
  }
  cylinder(gun,m.gun,[0,0,587],67,123,'z',67,41);
  flange(gun,m,[0,0,636],91,51,'z',m.bearing,16);
  const dish=group(gun,'Focusing shroud',[0,0,676]);
  const outline=[[-163,-79],[-147,24],[-157,118],[-79,149],[66,149],[156,114],[156,18],[163,-85],[126,-141],[47,-146],[-124,-142]];
  function curved(mat,r,d,t) {
    return formed(dish,mat,outline.map(([x,y])=>[r*x,r*y]),t,(x,y,z)=>[x,y,z+d+.00134*x*x+.00057*y*y],undefined,undefined,9);
  }
  curved(m.under,1,0,27);
  curved(m.skin,.979,14,17);
  curved(m.edge,.895,23,8);
  curved(m.skin,.886,26,5);
  for(let j=0;j<16;j++){
    const a=tau*j/16,x=114*Math.cos(a),y=114*Math.sin(a);
    const z=30+.00134*x*x+.00057*y*y;
    rivet(dish,m,[x,y,z],5.21);
    bar(dish,m.edge,[.46*x,.46*y,31],[x,y,z],4,6,.86);
  }
  for(const x of [-149,149]){
    for(const y of [-59,-23,11,44])box(dish,m.under,[x,y,52],[17,16,18],1.68,[.107,0,0]);
  }
  flange(dish,m,[0,0,34],69,34,'z',m.skin,12);
  axial(dish,m.bearing,[[41,38],[62,53],[79,43],[108,28],[211,25],[242,25]],44);
  for(let j=0;j<9;j++){
    const a=group(dish,'Emitter fin',[0,0,0],[0,0,j*tau/9]);
    box(a,m.black,[0,28,158],[14,12,137],1.09);
    box(a,power,[0,34,171],[6,4,112],1.22);
  }
  cylinder(dish,m.under,[0,0,239],33,18,'z');
  ring(dish,m.bearing,[0,0,249],29,5,'z');
  cylinder(dish,power,[0,0,251],19,4,'z');
  return gun;
}

export function spha(g,m,c) {
  republicFinish(tooling(m,0xc5bfb0,0x999488,0x4b4844,.397));
  m.beam=metal('Accelerator',0x7feeee,.211,.19,.066,0x65e6ff);
  m.beam.emissiveIntensity=1.53;
  const h=group(g,'Artillery emplacement');
  h.scale.setScalar(.936);
  base(h,m,c);
  const head=tower(h,m);
  const weapon=accelerator(h,m,c);
  return {head,weapon};
}
