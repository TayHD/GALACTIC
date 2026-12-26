import {group,box,cylinder,ellipsoid,panel,loft,ring,tube,sides,surface,tau,V,through,clamp,mix} from '../model/geometry.js';
import {bar,barrel,pivot,port,axial,strut,shaft,vent,mast,tooling,metal} from '../machines/hardware.js';
import {formed,facing} from '../machines/sheet.js';
import {rivet,fasteners,flange,chine,republicFinish,fixture} from './chassis.js';

// Malastare stun tank. The three individual bow sections end at
// different stations. Only the narrow center stem carries a cab.
function stem(g,m) {
  const h=group(g,'Driver section');
  chine(h,m.under,[[-211,0,97,231,159,17,19],[69,0,66,227,131,24,21],[327,0,68,232,93,19,19],[805,0,62,141,64,11,14],[861,0,68,101,61,7,8]]);
  chine(h,m.skin,[[-103,0,131,296,142,32,21],[61,0,136,279,121,18,14],[286,0,94,251,89,14,12],
    [441,0,79,239,85,11,12],[731,0,77,219,76,12,7],[827,0,71,137,72,8,6],[859,0,72,89,69,5,3]]);
  for(const s of sides) {
    bar(h,m.edge,[s*74,130,797],[s*85,135,416],4,6,1.05,[0,1,0]);
    bar(h,m.under,[s*75,92,820],[s*87,122,443],11,12,1.31,[0,1,0]);
    const latch=group(h,'Bow release',[s*47,147,819],[-.794,0,0]);
    box(latch,m.under,[0,0,0],[31,96,12],1.66);
    box(latch,m.edge,[0,0,7],[26,88,13],1.73);
    for(let i=0;i<3;i++)rivet(latch,m,[0,27-28*i,14],5.71);
    cylinder(h,m.bearing,[s*56,97,844],11,24,'z');
  }
  const probe=group(h,'Forward sensor',[0,162,798],[-.773,0,0]);
  box(probe,m.under,[0,0,-3],[67,142,28],4.68);
  port(probe,m,[0,0,13],32,m.window,'z',m.alloy);
  for(const s of sides)port(probe,m,[0,s*49,17],12,s>0?m.lens:m.amber,'z',m.edge);
  const stripe=group(h,'Center plate',[0,235,576],[.071,0,0]);
  box(stripe,m.panel,[0,-5,0],[77,9,334],1.91);
  for(const x of [-29,29])bar(stripe,m.bearing,[x,3,-158],[x,3,-65],11,7,1.33,[0,1,0]);
  const cab=group(h,'Pilot cabin',[0,248,316]);
  chine(cab,m.edge,[[-162,0,-24,66,138,12,19],[-86,0,-31,87,122,17,12],[39,0,-31,79,104,15,7],[103,0,-21,49,73,9,11]]);
  box(cab,m.under,[0,51,80],[161,77,69],6.31);
  box(cab,m.skin,[0,83,41],[186,24,177],6.21,[.034,0,0]);
  for(const s of sides) {
    box(cab,m.window,[s*39,53,116],[69,47,9],3.41);
    box(cab,m.edge,[s*41,75,124],[81,7,29],1.83,[.168,0,0]);
    const port=group(cab,'Side canopy',[s*99,43,31],[0,s*1.263,0]);
    box(port,m.under,[0,0,0],[144,55,21],2.02);
    box(port,m.window,[0,0,11],[127,45,9],2.37);
    box(port,m.trim,[0,22,18],[133,9,16],1.3);
    box(cab,m.skin,[s*62,99,49],[31,16,56],2.46);
    box(cab,m.bearing,[s*62,99,77],[24,8,5],1.27);
  }
  flange(cab,m,[0,94,-28],47,10,'y',m.skin,10);
  mast(cab,m,[81,78,-84],92,2.09,m.bearing);
  return h;
}
function chineArm(g,m,s) {
  const h=group(g,'Repulsor arm');
  h.scale.x=s;
  chine(h,m.under,[[-203,272,62,188,138,21,19],[7,295,55,217,126,17,26],[376,308,59,217,108,17,19],[679,316,62,157,94,16,21],[736,316,62,92,82,10,11]]);
  chine(h,m.skin,[[-106,282,114,229,132,27,11],[15,312,93,266,118,27,12],[244,312,93,257,114,28,13],
    [573,317,91,249,108,24,14],[696,311,77,161,103,19,11],[752,308,61,81,100,5,4]]);
  const cheek=group(h,'Reinforced rail',[428,172,319],[0,Math.PI/2,0]);
  panel(cheek,m.edge,[[-307,-49],[-222,33],[277,33],[256,-42]],23,2.34);
  panel(cheek,m.skin,[[-294,-41],[-218,28],[262,28],[248,-37]],14,2.01,[0,0,12]);
  for(let j=-2;j<=2;j++)box(cheek,m.under,[-257,0+j*11,23],[59,6,9],1.64,[0,0,.064]);
  for(const z of [59,389,552]) {
    const latch=group(h,'Tie bracket',[417,246-(z*.035),z],[0,0,-.716]);
    box(latch,m.skin,[0,0,0],[33,19,32],2.18);
    rivet(latch,m,[0,13,0],5.31,'y');
  }
  for(const z of [97,475])box(h,m.panel,[312,263-z*.029,z],[165,8,57],2.22,[.035,0,0]);
  const toe=group(h,'Armor wedge',[316,207,642],[.648,0,0]);
  box(toe,m.edge,[0,0,0],[129,24,112],2.12);
  box(toe,m.skin,[0,13,0],[109,24,96],2.13);
  box(toe,m.under,[0,23,45],[74,12,11],1.81);
  for(const d of sides)box(toe,m.trim,[d*36,24,-22],[21,9,28],1.61);
  for(let i=-2;i<=2;i++)box(h,m.under,[311+28*i,96,731],[13,46,11],1.32,[.601,0,0]);
  // Connecting plane and the upper armored wings over the forward arms.
  chine(h,m.oxide,[[-24,209,191,272,144,18,11],[163,219,181,262,146,14,12],[258,202,157,229,106,13,11]]);
  chine(h,m.skin,[[-101,208,251,336,182,31,16],[13,229,254,349,173,26,14],[145,214,236,311,145,19,11],[196,208,233,279,113,12,11]]);
  const bridge=group(h,'Wing cover',[218,334,79],[.301,0,0]);
  box(bridge,m.panel,[0,-6,0],[67,11,221],2.27,[0,-.123,0]);
  fasteners(bridge,m,[-119,-2,89],[81,-2,89],7,2.86,'y');
  for(const z of [56,319,607]){
    const pad=flange(h,m,[311,67,z],84,21,'-y',m.bearing,10);
    port(pad,m,[0,0,13],53,m.black,'z',m.under);
  }
}

function aft(g,m) {
  const h=group(g,'Armored turret block');
  chine(h,m.under,[[-812,0,103,192,237,18,14],[-768,0,71,251,346,21,21],[-613,0,67,262,395,23,16],[-161,0,69,263,411,23,21],[24,0,93,229,371,17,19]]);
  chine(h,m.skin,[[-791,0,162,353,228,33,11],[-698,0,143,393,353,44,19],[-483,0,128,407,431,86,21],[-189,0,126,403,439,82,16],
    [-91,0,149,389,428,92,21],[128,0,182,325,226,66,21]]);
  chine(h,m.oxide,[[-761,0,309,363,251,22,8],[-554,0,368,419,331,13,8],[-234,0,365,419,361,14,11],[-134,0,355,414,352,17,11],[53,0,321,367,168,12,18]]);
  for(const s of sides){
    const bay=group(h,'Flank equipment');
    bay.scale.x=s;
    const wall=group(bay,'Engine service',[428,216,-336],[0,Math.PI/2,0]);
    box(wall,m.under,[0,0,0],[359,173,29],6.6);
    for(const x of [-104,108]) {
      box(wall,m.edge,[x,3,14],[139,157,21],3.46);
      box(wall,m.skin,[x,3,26],[123,141,16],2.03);
      vent(wall,m,[x,27,36],97,57,7,undefined,m.bearing);
      fasteners(wall,m,[x-43,-49,34],[x+43,-49,34],4,2.98);
    }
    box(wall,m.trim,[0,17,19],[79,193,42],6.14);
    box(wall,m.panel,[0,83,42],[64,54,8],2.46);
    for(const y of [-39,23])flange(wall,m,[0,y,48],26,13,'z',m.under,7);
    for(const z of [-452,-249,-148]){
      const latch=group(bay,'Lifting eye',[395,364,z],[0,0,-.79]);
      box(latch,m.edge,[0,0,0],[46,26,41],3.35);
      box(latch,m.skin,[0,14,0],[36,21,37],2.04);
      rivet(latch,m,[0,25,0],6.31,'y');
    }
    const rear=group(bay,'Aft deck',[204,381,-622],[0,0,-.108]);
    chine(rear,m.edge,[[-124,0,-39,75,77,23,12],[-64,0,-31,123,96,23,17],[31,0,-11,127,99,26,19],[145,0,-8,69,97,16,18],[176,0,-8,37,91,14,13]]);
    box(rear,m.skin,[0,117,-24],[151,32,129],4.22);
    box(rear,m.panel,[0,103,78],[113,17,104],1.59,[.471,0,0]);
    for(let j=0;j<5;j++)box(rear,m.bearing,[0,124-j*10,36+j*19],[74,12,11],1.08,[.46,0,0]);
    box(rear,m.under,[99,55,-1],[16,69,119],2.46);
    vent(rear,m,[107,56,0],103,51,5,[0,Math.PI/2,0],m.edge);
    const access=group(rear,'Aft hatches',[0,19,-121],[0,Math.PI,0]);
    box(access,m.edge,[0,0,0],[111,74,15],2.45);
    box(access,m.under,[0,0,9],[87,56,12],1.66);
    for(let i=-2;i<=2;i++)box(access,m.bearing,[0,9*i,16],[79,6,5],1.3);
    for(const x of [-49,49])fasteners(access,m,[x,-32,7],[x,32,7],4,3.34);
    const outlet=group(h,'Exhaust',[s*158,239,-793],[0,Math.PI,0]);
    box(outlet,m.bearing,[0,0,0],[136,108,36],6.12);
    vent(outlet,m,[0,2,21],121,95,9,undefined,m.alloy);
    flange(h,m,[s*201,76,-416],131,41,'-y',m.bearing,14);
  }
  flange(h,m,[0,228,-794],66,19,'-z',m.edge);
  return h;
}

function emitter(g,m,powered) {
  const h=group(g,'Stun projector',[0,0,771]);
  const active=powered?m.ion:m.window;
  const shell=(mat,start,end,z1,z2,w,step,turn=0)=>{
    for(let j=0;j<w;j++){
      const a=j*tau/w+turn,span=tau*.5/w;
      const sector=group(h,'Focusing petal',[0,0,0],[0,0,a]);
      const points=(u,v,rise)=>{
        const r=mix(start,end,v),heading=(u*2-1)*span*step;
        return [r*Math.sin(heading),r*Math.cos(heading),mix(z1,z2,v)+rise];
      };
      surface(sector,mat,8,4,(u,v)=>points(u,v,2));
      surface(sector,mat,8,4,(u,v)=>points(u,v,-7),{reverse:true});
      for(const i of [0,1]){
        surface(sector,mat,4,1,(u,v)=>points(i,u,9*v-7),{reverse:i===0});
        surface(sector,mat,8,1,(u,v)=>points(u,i,9*v-7),{reverse:i===1});
      }
    }
  };
  shell(m.under,34,151,3,48,8,.964);
  shell(m.trim,48,149,10,53,8,.944);
  shell(m.panel,45,151,12,56,8,.338);
  for(let j=0;j<8;j++){
    const arc=group(h,'Guide fins',[0,0,0],[0,0,j*tau/8]);
    bar(arc,m.bearing,[0,58,-1],[0,151,43],14,8,1.23);
    bar(arc,m.trim,[0,59,21],[0,152,59],8,12,1.79);
    rivet(arc,m,[21,123,46],4.51);
    box(arc,active,[0,145,63],[16,16,7],2.46);
  }
  ring(h,m.bearing,[0,0,46],150,5,'z',64);
  flange(h,m,[0,0,13],66,49,'z',m.oxide,14);
  cylinder(h,m.under,[0,0,81],34,131,'z',16,34);
  for(let j=0;j<5;j++)ring(h,j===4?active:m.edge,[0,0,46+j*19],34-j*3,5.88,'z',34);
  cylinder(h,m.trim,[0,0,167],15,64,'z',11,24);
  port(h,m,[0,0,201],14,active,'z',m.bearing);
  return h;
}

function battery(g,m,c){
  const h=group(g,'Spherical turret',[0,471,-314],[0,c.turret==='turn'?-.534:0,0]);
  cylinder(h,m.under,[0,-53,0],222,27);
  ring(h,m.bearing,[0,-37,0],212,6.44);
  const dome=loft(h,m.skin,[[-49,207,207],[-18,217,217],[0,219,219],[38,216,216],[68,208,208],[99,196,196],[132,176,176],[166,144,144],[189,106,106],[204,75,77],[216,31,31],[219,6,6]],null,84);
  for(const s of sides) {
    const side=group(h,'Flank armor');
    side.scale.x=s;
    facing(h,m.oxide,dome,84,0,9,(u,v)=>s*(1.34+v*3.8+.42*u),2.03,4);
    for(const j of [10,20,26,36])facing(h,m.edge,dome,84,0,10,(u,v)=>s*(j+.158*u),2.08,2);
    for(const d of [-1,1]){
      const at=d>0?15:28;
      for(let i=0;i<4;i++)facing(h,m.bearing,dome,84,3,5,u=>s*(at+i*.91+.36*u),1.79,2);
    }
    flange(side,m,[208,11,0],66,21,'x',m.skin,8);
    port(side,m,[225,11,0],31,m.under,'x',m.trim);
    // Secondary laser guides occupy the two shoulders of the turret.
    const aux=group(side,'Rangefinder',[124,143,104],[c.turret==='high'?-.229:-.073,.096,0]);
    axial(aux,m.under,[[-101,24],[-44,29],[2,24],[75,18],[111,12]],28);
    for(let j=0;j<4;j++)cylinder(aux,m.edge,[0,0,24+j*17],23,9,'z',23,24);
    barrel(aux,m,[0,0,88],154,9,m.bearing,1.16);
    box(aux,m.skin,[0,12,68],[23,16,99],2.2);
  }
  const cap=group(h,'Dome band');
  for(const [radius,x,width,material] of [[221,0,102,m.under],[224,0,93,m.panel],[226,0,76,m.skin]]){
    surface(cap,material,56,6,(u,v)=>{
      const phi=3.44*u-.14,xx=x+width*(v-.5);
      const r=Math.sqrt(radius*radius-xx*xx);
      return [xx,r*Math.sin(phi),r*Math.cos(phi)];
    });
  }
  for(const d of sides)for(let i=0;i<13;i++){
    const a=i*.235;
    const bracket=group(cap,'Latch',[d*34,223*Math.sin(a),223*Math.cos(a)],[-a,0,0]);
    rivet(bracket,m,[0,0,0],3.82);
  }
  box(h,m.edge,[0,219,-31],[97,24,76],3.42);
  box(h,m.skin,[0,239,-35],[88,31,49],4.27);
  for(let j=-2;j<=2;j++)port(h,m,[j*15,239,-8],6,m.window,'z',m.under);
  const gun=group(h,'Electromagnetic cannon',[0,51,159],[c.turret==='high'?-.458:c.turret==='level'?-.011:-.151,0,0]);
  pivot(gun,m,[0,0,4],87,231,m.edge,2);
  chine(gun,m.oxide,[[-69,0,-66,67,73,17,19],[85,0,-71,61,79,19,12],[139,0,-63,58,69,12,11]]);
  chine(gun,m.skin,[[81,0,-63,56,68,17,13],[214,0,-57,53,66,12,11],[308,0,-49,49,61,11,16],
    [348,0,-41,45,54,11,9],[713,0,-34,36,38,11,9]]);
  for(const s of sides){
    bar(gun,m.panel,[s*68,1,155],[s*39,1,691],6,24,1.45,[0,1,0]);
    const face=group(gun,'Case cover',[s*67,7,189],[0,s*1.522,0]);
    box(face,m.skin,[0,0,0],[173,79,9],1.42);
    box(face,m.oxide,[0,0,6],[143,14,4],.63);
    for(const x of [-69,69])fasteners(face,m,[x,-31,6],[x,31,6],4,2.61);
    strut(gun,m,[s*55,-31,726],[s*138,-34,817],11.42,.44,m.edge);
  }
  for(const [z,d] of [[84,138],[279,126],[328,109],[689,88]])box(gun,m.edge,[0,0,z],[d,d*.91,14],2.34);
  cylinder(gun,m.under,[0,0,724],43,119,'z');
  for(let j=0;j<5;j++)ring(gun,m.metal,[0,0,713+j*13],44,4.82,'z',32);
  emitter(gun,m,c.emitter==='on');
  return gun;
}
export function rx200(g,m,c) {
  republicFinish(tooling(m,0xc7c5bc,0x96958f,0x575855,.376));
  m.ion=metal('Stun projector core',0x9ce9ff,.245,.22,.03,0x36c7ff);
  m.ion.emissiveIntensity=2.021;
  const h=group(g,'Stun tank');
  const head=stem(h,m);
  for(const s of sides)chineArm(h,m,s);
  aft(h,m);
  const weapon=battery(h,m,c);
  return {head,weapon};
}
