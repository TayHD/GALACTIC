// Republic Commando equipment. The main ICWS body, magazine and handguard
// have separate silhouettes, and the emitter and sight sit above the bore.
import {group,loft,box,panel,patch,cylinder,ring,tube,surface,sides,tau,insetScrew} from './geometry.js';

function numerals(g,m,value,position,scale=1) {
  const display=group(g,'Status digits',position);
  display.scale.setScalar(scale);
  const segments=['abcefg','cf','acdeg','acdfg','bcdf','abdfg','abdefg','acf','abcdefg','abcdfg'];
  const data=[['a',0,5],['b',-3,2.5],['c',3,2.5],['d',0,0],['e',-3,-2.5],['f',3,-2.5],['g',0,-5]];
  for(let i=0;i<value.length;i++) {
    const offset=(i-value.length*.5+.5)*9.8;
    for(const [symbol,x,y] of data) if(segments[value[i]].includes(symbol)) {
      box(display,m.aqua,[x+offset+y*.09,y,0],x?[1.42,4.55,.64]:[5.7,1.42,.64],.21,[0,0,x?-.09:0]);
    }
  }
}

export function dc17m(g,m,long=false) {
  g.userData.grip=[-34,-44,0];
  const stock=group(g,'Angled rear stock');
  panel(stock,m.gun,[[-114,23],[-101,46],[-53,47],[-50,51],[37,51],[37,-10],[15,-10],[6,-6],[-21,-7],[-70,-18],[-98,-15]],41,1.65);
  panel(stock,m.metal,[[-120,23],[-107,47],[-99,47],[-110,23],[-99,-15],[-106,-15]],45,1.65);
  panel(stock,m.stock,[[-122,23],[-111,47],[-105,47],[-117,22],[-105,-16],[-110,-16]],46,1.25);
  for(let i=0;i<7;i++) box(stock,m.gasket,[-120+i*1.8,22-5.5*i,0],[3.5,2.2,41],.52,[0,0,.29]);
  panel(stock,m.alloy,[[-74,-12],[-67,-24],[-47,-15],[29,-11],[29,-6],[-59,-7]],25,1);
  panel(stock,m.stock,[[-48,-12],[-29,-13],[-5,-10],[-39,-83],[-33,-96],
    [-44,-99],[-69,-79],[-68,-72],[-52,-42]],23,1.9);
  panel(stock,m.gun,[[-68,-81],[-48,-97],[-42,-103],[-35,-102],[-33,-96],[-54,-83]],25,1.1);
  for(const s of sides) {
    const side=group(stock,'Stock armor');side.scale.z=s;
    for(let i=0;i<15;i++)box(side,m.graphite,[-33-i*1.48,-23-i*3.9,13.7],[20,1.7,1],.4,[0,0,.08]);
    panel(side,m.gasket,[[-107,17],[-96,44],[-59,44],[-55,39],[-55,-9],[-96,-12]],2,1.15,[0,0,22]);
    panel(side,m.metal,[[-48,20],[-48,47],[17,47],[31,22],[27,17],[-41,17]],2,.93,[0,0,22.3]);
    panel(side,m.gun,[[-48,17],[28,14],[29,-6],[-48,-7]],2,.94,[0,0,22.3]);
    panel(side,m.stock,[[-12,4],[-12,32],[-6,37],[11,37],[31,15],[29,1],[-7,1]],2,.93,[0,0,24.3]);
    for(let y=0;y<2;y++) box(side,m.gasket,[-32,32+y*7,24.4],[25,2.1,1.1],.53);
    box(side,m.alloy,[-86,27,23.3],[2.6,11,1.4],.6,[0,0,.28]);
    for(const x of [-96,-57,18]) insetScrew(side,m,[x,4,24],'z',1.8);
  }
  tube(g,m.metal,[[-22,-20,0],[-14,-36,0],[-6,-40,0],[14,-40,0],[20,-36,0],[24,-12,0]],2.32);
  tube(g,m.stock,[[-11,-10,0],[-8,-22,0],[-5,-24,0],[-1,-24,0]],2.25);
  const mid=group(g,'Interchangeable module');
  panel(mid,m.stock,[[32,-14],[31,47],[37,50],[66,49],[91,25],[91,-18],[86,-24],[78,-24],[69,-16]],49,1.6);
  panel(mid,m.metal,[[78,19],[90,51],[193,51],[196,22],[172,-21],[90,-23],[82,-12]],49,2.1);
  panel(mid,m.gun,[[181,20],[197,48],[219,47],[206,20],[187,-17],[170,-17]],44,1.35);
  panel(mid,m.metal,[[197,19],[215,47],[231,47],[222,20],[205,-16],[188,-17]],36,1.2);
  for(const s of sides) {
    const side=group(mid,'ICWS access cover');side.scale.z=s;
    panel(side,m.gun,[[32,-11],[32,45],[58,45],[74,29],[76,-11]],3,.91,[0,0,25.4]);
    panel(side,m.gasket,[[35,22],[35,35],[61,35],[69,22]],2,.9,[0,0,27.8]);
    box(side,m.recess,[52,27.6,29],[29,11.5,1.3],.55);
    const readout=group(side,'Charge counter',[52,27.6,29.95]);
    if(s<0)readout.scale.x=-1;
    numerals(readout,m,long?'015':'300',[0,0,0],.85);
    box(side,m.gasket,[54,9,28.1],[51,21,4],1.9);
    box(side,m.gun,[53.9,9,30],[46,18.7,2.5],1.35);
    box(side,m.metal,[53,18.4,30.6],[25,3.1,2],.7);
    for(const x of [34,70]) insetScrew(side,m,[x,-7,27],'z',1.8);
    panel(side,m.stock,[[92,23],[100,47],[177,47],[184,22]],4,.85,[0,0,25.4]);
    panel(side,m.gun,[[100,27],[108,43],[171,43],[175,27]],2,.8,[0,0,28]);
    box(side,m.recess,[138,35.7,29.8],[66,6.5,1.6],.7);
    box(side,m.metal,[139,34,30.8],[58,2.2,1.26],.3);
    cylinder(side,m.gasket,[108,34.7,32.3],4.5,6,'z');
    box(side,m.stock,[130,.1,27],[76,31,4],1.3);
    panel(side,m.gun,[[94,12],[164,12],[163,-10],[96,-10]],2,.64,[0,0,29.3]);
    for(let i=0;i<3;i++) {
      box(side,m.recess,[108+i*21,4.5,30.53],[16.7,5.9,1.8],.7);
      box(side,m.metal,[108+i*21,2.3,31.1],[14,1.15,.91],.37);
    }
  }
// The handguard and side feed stay attached when changing the top module.
  const grip=group(g,'Forward guard',[154,-61,0]);
  panel(grip,m.gun,[[-64,43],[36,43],[25,30],[-63,30]],39,1.4);
  box(grip,m.stock,[-13,28,0],[93,12,36],1.47);
  box(grip,m.gun,[-13,21,0],[89,8,36],1.34);
  cylinder(grip,m.gun,[-2,0,0],18.3,114,'x');
  cylinder(grip,m.stock,[0,0,0],17.9,84,'x');
  cylinder(grip,m.metal,[55,0,0],17,12,'x',11);
  cylinder(grip,m.graphite,[62,0,0],10,7,'x',6);
  cylinder(grip,m.stock,[-58,0,0],15,9,'x');
  for(let i=0;i<6;i++)cylinder(grip,m.graphite,[-35+i*11,0,0],20.4,4.2,'x');
  for(const s of sides) {
    box(grip,m.gun,[-8,10,s*16],[66,14,6],1.33);
    cylinder(grip,m.metal,[29,28,s*20],6.4,8,'z');
    insetScrew(grip,m,[29,28,s*24.3],'z',3.1);
  }
  const cell=group(g,'Side energy cell',[54,8,29]);
  box(cell,m.gun,[0,-1,26],[40,17,54],1.61);
  for(const s of sides)box(cell,m.metal,[s*17.8,8,26],[3.5,3,53],.6);
  box(cell,m.gasket,[0,7.8,26],[28,2,53],.62);
  box(cell,m.aqua,[0,9,27],[3,1.3,43],.31);
  box(cell,m.stock,[0,-1,55],[39,17,8],1.11);
  box(cell,m.recess,[0,0,59],[32,11,2],.8);
  box(cell,m.aqua,[0,0,60.2],[26,7,1.38],.51);
  box(g,m.graphite,[-36,52,0],[29,8,24],1.7);
  cylinder(g,m.gun,[45,51,0],5,41,'x');
  cylinder(g,m.aqua,[62,51,0],5.3,3,'x');
  if(long) {
    marksman(g,m);
  } else {
    const muzzle=group(g,'Emitter',[233,31,0]);
    cylinder(muzzle,m.gun,[0,0,0],12.8,41,'x',11.9);
    cylinder(muzzle,m.metal,[17,0,0],13.9,6,'x',13);
    cylinder(muzzle,m.metal,[34,0,0],13.8,29,'x',10.3);
    cylinder(muzzle,m.gun,[48.5,0,0],10.5,6,'x',9.35);
    cylinder(muzzle,m.recess,[51.5,0,0],7.1,1,'x');
    ring(muzzle,m.graphite,[52,0,0],6.7,.96,'x');
    box(g,m.gun,[185,54,0],[37,7,31],2.4);
    panel(g,m.gun,[[88,50],[83,57],[89,60],[125,56],[119,54],[96,54],[98,50]],18,1.16);
    for(const s of sides)box(g,m.aqua,[155,50.4,s*26],[40,1.76,1.1],.45);
  }
}

// DC-17m long attachment. The reference has two vertical optical blades,
// a forward grip and a flat slotted end, all on the same base receiver.
function marksman(g,m) {
  const rail=group(g,'Marksman upper');
  panel(rail,m.graphite,[[44,51],[78,61],[96,58],[136,61],[246,61],[253,69],
    [321,69],[328,46],[325,23],[212,18],[176,45]],39,1.5);
  panel(rail,m.gun,[[209,18],[220,36],[311,38],[315,63],[325,66],
    [328,33],[318,18],[270,15],[260,12]],43,1.52);
  box(rail,m.metal,[277,16,0],[133,5,32],.94);
  box(rail,m.stock,[178,61,0],[139,5,25],1.1);
  for(const s of sides) {
    const plate=group(rail,'Long barrel cheek');plate.scale.z=s;
    panel(plate,m.gun,[[98,53],[116,63],[249,63],[253,68],[256,67],
      [252,58],[219,23],[171,18],[196,25],[212,50]],4,1.22,[0,0,22.3]);
    box(plate,m.metal,[174,58,25.5],[84,3,2],.63);
    box(plate,m.recess,[278,28,23],[65,11,3],1.3);
    box(plate,m.graphite,[278,26,24.7],[58,5,2],.65);
    tube(plate,m.metal,[[218,23,25],[236,39,25],[260,64,25]],1.75);
    for(const x of [260,299,314])insetScrew(plate,m,[x,55,21.3],'z',2.88);
  }
  for(const [x,y] of [[62,57],[252,68]]) {
    const optic=group(rail,'Holographic sight',[x,y,0]);
    optic.scale.y=.76;
    box(optic,m.gun,[0,4,0],[16,11,33],1.21);
    for(const s of sides)box(optic,m.metal,[0,15,s*12],[6,22,4],.65);
    box(optic,m.tinted,[0,16,0],[3,18,22],.67);
    box(optic,m.aqua,[0,26,0],[3.7,2.1,26],.5);
    for(const s of sides)box(optic,m.aqua,[0,16,s*14],[2.3,19,1.5],.5);
  }
  const barrel=group(g,'Marksman barrel',[326,45,0]);
  cylinder(barrel,m.graphite,[19,0,0],15.5,47,'x',12);
  cylinder(barrel,m.gun,[77,0,0],8.4,103,'x');
  for(const x of [18,36,44,100,122])cylinder(barrel,m.metal,[x,0,0],x<44?13.52:9.24,3,'x');
  const cap=group(barrel,'Slotted muzzle',[129,0,0]);
  cylinder(cap,m.gun,[0,0,0],10,11,'x',13.1);
  box(cap,m.graphite,[15,0,0],[26,20,18],1.6);
  for(const s of sides) {
    panel(cap,m.gun,[[2,9],[31,13],[32,-13],[2,-9]],4,.9,[0,0,s*10.7]);
    for(const y of [-4,4])box(cap,m.recess,[17,y,s*13],[21,4.5,2.6],.9);
  }
  cylinder(cap,m.stock,[28,0,0],9.75,4,'x');
  cylinder(cap,m.recess,[30.4,0,0],7.3,1.2,'x');
  const handle=group(g,'Forward vertical grip',[313,15,0],[0,0,.11]);
  cylinder(handle,m.metal,[0,-6,0],14,12);
  panel(handle,m.gun,[[-13,-13],[12,-13],[13,-74],[17,-78],[15,-88],
    [7,-91],[-10,-88],[-14,-79]],18,1.12);
  for(const s of sides)for(let i=0;i<3;i++) {
    box(handle,m.recess,[0,-28-i*18,s*10],[9.6,12.1,2],.81);
  }
  box(handle,m.metal,[0,-82,0],[32,4.2,22],1.06);
}

export function katarnPack(g,m,type,number='01') {
  // Local +Z faces outwards from the trooper's back.
  const spine=group(g,'Katarn backpack');
  panel(spine,m.edging,[[-83,-56],[-83,81],[-68,100],[68,100],[83,81],[83,-56],[65,-81],[-65,-81]],54,4,[0,0,7]);
  panel(spine,m.armor,[[-48,-30],[-48,98],[-40,107],[40,107],[48,98],[48,-30]],48,4,[0,0,47],null,
    (x,y,z)=>[x,y,z-Math.max(0,y-83)*.9]);
  const panelGroup=group(spine,'Pack telemetry',[-16,23,73]);
  panel(panelGroup,m.gasket,[[-23,31],[21,31],[21,-17],[16,-17],[12,-30],[5,-29],[2,-16],[-4,-16],[-8,-29],[-16,-29],[-21,-17]],3.4,1.36);
  box(panelGroup,m.recess,[-6,10,2],[27,33,2],1.1);
  box(panelGroup,m.gun,[-6,10,3.12],[25,16,1],.6);
  numerals(panelGroup,m,number,[-6,10,3.9],1.06);
  for(const y of [21,24,-1,-4]) box(panelGroup,m.aqua,[-6,y,3.85],[22,1.05,.7],.16);
  box(panelGroup,m.recess,[13.4,6,2.46],[11,42,1.6],.85);
  box(panelGroup,m.aqua,[13.4,20,3.5],[6.3,9,1.6],.38);
  box(panelGroup,m.aqua,[11.1,2,3.5],[2.4,21.5,1.6],.38);
  for(const y of [-7,1,9]) box(panelGroup,m.aqua,[16,y,3.5],[3.3,4.7,1.62],.4);
  for(const x of [-15,10]) box(panelGroup,m.graphite,[x,-19,2.4],[6,9,1.5],.6);
  cylinder(spine,m.moulding,[23,1,72],3.34,1.45,'z');
  panel(spine,m.inlay,[[12,-22],[17,-8],[27,-8],[33,-22]],2,1,[0,0,72.6]);
  box(spine,m.armor,[0,-43,41],[186,45,78],5);
  for(const s of sides) {
    const side=group(spine,'Recessed side channel');side.scale.x=s;
    box(side,m.inlay,[62,22,40],[27,86,21],2.09);
    box(side,m.edging,[61,21,51],[21,78,5],1.55);
    box(side,m.gasket,[62,53,50],[21,6.6,11],.55);
    box(side,m.armor,[81,20,34],[11,83,53],2);
    const end=group(side,'Shoulder pod',[70,79,29],[0,Math.PI/2,0]);
    panel(end,m.armor,[[-38,-15],[-33,5],[2,21],[31,20],[41,-28],[7,-41]],41,2.5);
    box(end,m.inlay,[-17,4,21.5],[22,13,2],.8,[0,0,.45]);
    box(end,m.edging,[-17,4,22.6],[18,10,1.4],.7,[0,0,.45]);
    const cell=group(side,'Power cell',[42,-78,32]);
    panel(cell,m.inlay,[[-41,-15],[-41,15],[35,15],[35,-8],[27,-24],[-35,-24]],65,3);
    const passive=!m.katarnLens.userData.katarn;
    box(cell,passive?m.stock:m.edging,[0,-4,32],[67.5,19,6.2],1.63);
    box(cell,m.graphite,[0,-16,31],[64,5,6],1.4);
    const handle=group(cell,'Carry handle',[0,-26,31],[-.34,0,0]);
    box(handle,passive?m.stock:m.moulding,[0,-8,-4],[66,49,14],2);
    box(handle,m.gasket,[0,-8,3],[54,34,4],1.43);
    box(handle,m.edging,[0,-9,6],[53,6,3],.91);
    for(const q of sides) {
      box(handle,m.edging,[q*33,-4,1],[6.3,59,16],2);
      cylinder(handle,m.moulding,[q*33,11,8.7],2.7,1.9,'z');
    }
    box(handle,passive?m.stock:m.edging,[0,-30,1],[66,12,17],1.76);
    box(handle,passive?m.gasket:m.inlay,[0,-29,9.5],[54,4,1.3],.28);
    if(type==='demo') {
      const rig=group(side,'Demolitions pod',[117,-16,23],[0,0,-.082]);
      rig.scale.y=.88;
      box(rig,m.gun,[-14,11,4],[66,58,60],3.96);
      panel(rig,m.edging,[[2,-13],[5,22],[24,28],[24,-19]],5,1.5,[0,11,35]);
      cylinder(rig,m.shell,[1,-40,0],24,86);
      cylinder(rig,m.moulding,[1,63,0],24.3,113);
      cylinder(rig,m.gun,[1,135,0],24,151);
      for(const y of [-68,-35,46,204,211]) cylinder(rig,m.graphite,[1,y,0],24.6,6);
      cylinder(rig,m.aqua,[1,200,0],24.44,5.85);
      cylinder(rig,m.gasket,[1,215,0],20,6,'y',14);
      box(rig,m.armor,[-3,-86,0],[58,21,55],2);
      panel(rig,m.red,[[-10,-41],[10,-41],[0,-58]],1,.43,[0,0,24]);
    }
    if(type==='tech') {
      const rig=group(side,'Communications power module',[102,-2,17]);
      rig.scale.y=.91;
      panel(rig,m.armor,[[-17,-89],[-17,76],[17,76],[22,37],[20,-12],[5,-89]],54,3);
      box(rig,m.inlay,[0,41,0],[41,5,59],.8);
      cylinder(rig,m.alloy,[0,126,0],7.5,117);
      cylinder(rig,m.stock,[0,153,0],7.6,36);
      if(s<0) {
        box(rig,m.edging,[0,99,0],[26,44,26],2);
        cylinder(rig,m.aqua,[0,137,0],10.7,34);
        cylinder(rig,m.gun,[0,202,0],11.4,54);
        cylinder(rig,m.gasket,[0,229,0],13.2,6);
        for(let j=0;j<5;j++) {
          const radial=group(rig,'Radio groove',[0,204,0],[0,j*tau/5,0]);
          box(radial,m.moulding,[0,0,11],[7,31,4],1.2);
        }
      }
    }
  }
  if(type==='tech') {
    box(g,m.edging,[0,154,17],[231,26,26],2.75);
    box(g,m.recess,[0,154,30.5],[98,13,2.2],1.32);
    for(const x of [-38,-18,2,36]) box(g,m.aqua,[x,154,31.7],[10,8,1.2],.42);
  }
}

export function techComlink(head,m) {
  const comm=group(head,'Dual commlink',[70,113,-3]);
  cylinder(comm,m.edging,[0,0,0],24.5,21,'x');
  cylinder(comm,m.armor,[10,0,0],23,8,'x',21);
  cylinder(comm,m.gun,[14.7,0,0],17,2.7,'x');
  box(comm,m.edging,[5,1,0],[22,31,55],6);
  box(comm,m.gasket,[5,1,2],[23,7,55],1.8);
  for(const z of [-13,11]) {
    cylinder(comm,m.edging,[2,42,z],3.54,47);
    cylinder(comm,m.gun,[2,40,z],3.8,6.43);
    cylinder(comm,m.alloy,[2,66,z],2.15,6.5);
  }
}

export function katarnAttachments(root,m,extras) {
  const right=root.getObjectByName('Right arm');
  if(extras.includes('sniperKit')) {
    const bell=right.getObjectByName('Katarn shoulder');
    const g=bell?group(bell,'Marksman array',[1,57,0]):group(root,'Marksman array',[-143,920,-8],[0,0,.5]);
    if(bell)g.scale.x=-1;
    box(g,m.moulding,[0,0,0],[87,19,102],4.5);
    box(g,m.gun,[0,8,0],[82,6,96],1.6);
    for(let i=0;i<4;i++) {
      const x=18.5*(i-1.5);
      cylinder(g,m.gasket,[x,13,0],8.2,82,'z');
      cylinder(g,m.aqua,[x,13,-8],8.6,45,'z');
      cylinder(g,m.metal,[x,13,24],8.6,19,'z');
    }
    box(g,m.alloy,[0,12,43],[62,11,12],1.15);
    for(const x of [-16,16]) cylinder(g,m.graphite,[x,12,49.5],3,1.25,'z');
    const shin=root.getObjectByName('Right leg').getObjectByName('Greave');
    const feed=group(shin,'Shin cell carrier',[46,121,0],[0,Math.PI/2,0]);
    box(feed,m.stock,[0,0,0],[53,146,14],4.5);
    for(const s of sides) {
      box(feed,m.gun,[0,37*s,12],[48,57,26],3.16);
      box(feed,m.aqua,[0,37*s,26],[35,42,4],1);
      box(feed,m.recess,[16,37*s,28],[4.1,37,2],.5);
      const y=111+s*42,d=s<0?36:49;
      loft(shin,m.gasket,[[y-8,d,d+3,0,-4],[y+7,d,d+3,0,-4]],null,52);
    }
  }
  if(extras.includes('charges')) {
    const leg=root.getObjectByName('Right leg').getObjectByName('Thigh');
    const g=group(leg,'Thigh grenade pods',[61,103,4],[0,1.3,0]);
    box(g,m.gun,[0,0,2],[69,118,16],3.65);
    for(const s of sides) {
      cylinder(g,m.stock,[s*16,0,20],14.6,117);
      cylinder(g,m.shell,[s*16,28,20],14.7,59.6);
      cylinder(g,m.inlay,[s*16,59,20],14.66,4,'y',11.63);
      panel(g,m.red,[[s*16-9,23],[s*16+9,23],[s*16,39]],1,.38,[0,0,34.39]);
      for(const y of [-27,5])cylinder(g,m.lining,[s*16,y,20],15.7,10);
    }
    for(const y of [-27,5])box(g,m.lining,[0,y,35],[34,10,2.26],.4);
  }
  if(extras.includes('bossPad')) {
    const bell=right.getObjectByName('Katarn shoulder');
    const overlay=bell?group(bell,'Command shell'):group(root,'Command shell',[-139,861,-10],[0,0,.5]);
    if(!bell)overlay.scale.x=-1;
    const point=(a,b,r=0)=>[(84+r)*Math.sin(a)*Math.cos(b),
      (70+r)*Math.cos(a)*Math.cos(b),(81+r)*Math.sin(b)];
    surface(overlay,m.armor,28,22,(u,v)=>point(-1.19+2.91*u,-.94+1.88*v));
    for(const s of sides) for(let j=0;j<2;j++) tube(overlay,m.inlay,Array.from({length:12},(_,i)=>
      point(-.03+j*.31+i*.14,(.28+.19*j-.01*i)*s,.63)),1.87);
  }
}
