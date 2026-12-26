import {rps6} from './specialWeapons.js';
import {dc17m} from './commandoKit.js';
import {group,box,panel,cylinder,ring,tube,sides,insetScrew} from './geometry.js';

// Local X follows the bore. The arm and finger poses are defined around
// two reference grips in this same coordinate system.
function stock(g,m) {
  const butt=group(g,'Shoulder stock');
  const profile=[[-191,-43],[-183,-20],[-181,0],[-183,23],[-188,48],[-176,45],
    [-164,39],[-141,27],[-121,20],[-104,16],[-81,15],[-73,11],[-73,-13],
    [-101,-13],[-123,-14],[-146,-19],[-164,-27],[-178,-37]];
  panel(butt,m.stock,profile,23,2);
  panel(butt,m.gun,[[-192,-42],[-183,-12],[-183,11],[-189,48],[-185,47],[-179,14],[-179,-12],[-187,-39]],25,1);
  for (const s of sides) {
    const side=group(butt,'Stock cheekpiece');
    side.scale.z=s;
    panel(side,m.gun,[[-181,-28],[-177,-8],[-177,11],[-181,41],[-150,25],
      [-129,17],[-95,11],[-95,-9],[-122,-10],[-146,-15],[-166,-22]],1,.85,[0,0,13]);
    panel(side,m.stock,[[-177,-23],[-173,0],[-176,35],[-151,23],[-136,17],[-110,11],
      [-110,-7],[-142,-11]],1,.6,[0,0,14]);
    tube(side,m.metal,[[-185,48,11],[-172,44,12],[-139,26,12],[-112,18,12],[-84,16,12]],1.1);
    insetScrew(side,m,[-106,0,14], 'z',2.2);
  }
  box(butt,m.metal,[-90,.5,0],[7,30,30],1.6);
  box(butt,m.gasket,[-84,.5,0],[5,29,30],1.35);
  box(butt,m.gun,[-75,0,0],[14,33,32],1.3);
}

function triggerGroup(g,m) {
  const action=group(g,'Receiver and trigger');
  box(action,m.gun,[-23,0,0],[118,34,31],2.7);
  box(action,m.stock,[-29,-14,0],[74,9,28],2.2);
  panel(action,m.gun,[[-71,15],[-46,22],[26,22],[42,15],[41,11],[-70,11]],27,1.1);
  box(action,m.metal,[-7,22,0],[66,3,14],.8);
  for(const s of sides) {
    const side=group(action,'Receiver side');
    side.scale.z=s;
    box(side,m.metal,[-34,11,16],[69,5,2.2],.6);
    panel(side,m.stock,[[-69,6],[6,6],[13,0],[11,-10],[-62,-9],[-69,-6]],1.6,.85,[0,0,16]);
    box(side,m.graphite,[19,1,16.5],[22,19,3],1.4);
    insetScrew(side,m,[-24,1,18],'z',4.2);
    insetScrew(side,m,[-70,1,17],'z',2);
    for(let j=0;j<5;j++) box(side,m.recess,[10+j*4.4,3,18.5],[2,10,1],.38,[0,0,-.2]);
    box(side,m.alloy,[28,12,16],[10,2.6,2.2],.45);
  }
  panel(action,m.stock,[[-47,-12],[-11,-12],[-16,-22],[-22,-64],[-17,-71],
    [-50,-71],[-54,-65],[-38,-28]],24,2);
  box(action,m.gun,[-36,-70,0],[33,6,28],1.7);
  for(const s of sides) for(let j=0;j<6;j++)
    box(action,m.graphite,[-28-j*1.8,-28-j*6.4,s*14],[21,2.3,1.5],.6,[0,0,.14]);
  tube(action,m.gun,[[-25,-53,0],[-12,-51,0],[13,-44,0],[17,-33,0],[16,-9,0]],3.8);
  tube(action,m.metal,[[-2,-15,0],[-2,-24,0],[-6,-30,0],[-3,-32,0]],2.25);
  cylinder(action,m.gasket,[40,0,0],17,14,'x');
  cylinder(action,m.metal,[42,0,0],18,4,'x');
}

function receiver(g,m) {
  const frame=group(g,'Power cell and cooling jacket');
  cylinder(frame,m.gun,[157,0,0],16,225,'x',16,56);
  for(const x of [50,96,122,197,240,256,265])
    cylinder(frame,m.metal,[x,0,0],17.25,4,'x');
  box(frame,m.stock,[154,-13,0],[206,8,26],1.75);
  box(frame,m.gun,[142,14,0],[172,7,20],1.3);
  for(const s of sides) {
    const side=group(frame,'Receiver frame');
    side.scale.z=s;
    panel(side,m.gun,[[65,-6],[102,-7],[132,-14],[174,-15],[170,-22],[67,-16]],3,.85,[0,0,15]);
    box(side,m.metal,[111,-14,17],[82,2,2],.55);
    const rail=group(side,'Side rail',[202,-2,17]);
    box(rail,m.stock,[0,0,0],[81,25,10],1.7);
    box(rail,m.metal,[0,0,5],[72,17,3],1);
    box(rail,m.gun,[0,0,7],[68,12,2],.8);
    for(let j=0;j<14;j++)
      box(rail,m.graphite,[-30+j*4.5,0,8.8],[2,10,2],.4,[0,0,-.28]);
    for(const x of [72,104,156,211,234])
      insetScrew(side,m,[x,-11,x>160?23:17],'z',2.6);
  }
  const mag=group(frame,'Power pack',[189,-5,-21],[0,0,-.16]);
  box(mag,m.gun,[0,0,0],[52,38,34],2.8);
  box(mag,m.metal,[0,0,-17],[48,34,6],1.7);
  box(mag,m.stock,[0,-6,-27],[45,43,20],2);
  for(let i=0;i<4;i++) box(mag,m.metal,[i*9-14,-6,-37],[4,32,2],.5);
  // Underbarrel optical module with separate collars and an inset lens.
  cylinder(frame,m.metal,[147,-38,0],14,88,'x');
  cylinder(frame,m.alloy,[149,-38,0],14.2,57,'x');
  for(const x of [105,114,181,188]) cylinder(frame,m.gun,[x,-38,0],15,6,'x');
  cylinder(frame,m.stock,[101,-38,0],11.5,8,'x');
  cylinder(frame,m.graphite,[192,-38,0],10,4,'x');
  cylinder(frame,m.lens,[194,-38,0],7.3,1,'x');
  for(const x of [118,176]) box(frame,m.gun,[x,-22,0],[11,18,16],1.5);
  const sight=group(frame,'Range setting');
  panel(sight,m.gun,[[84,13],[93,24],[122,32],[225,31],[241,26],[252,14]],18,1);
  box(sight,m.metal,[177,32,0],[119,4,19],1);
  box(sight,m.stock,[176,34,0],[109,3,14],.86);
  panel(sight,m.stock,[[87,18],[108,42],[118,47],[128,45],[161,31],[163,16]],20,1);
  for(const s of sides) {
    const side=group(sight,'Sight dials');
    side.scale.z=s;
    tube(side,m.metal,[[101,35,11],[117,44,11],[126,43,11],[152,31,11]],1.6);
    for(const [x,y,r] of [[106,9,6.8],[124,22,8.3]]) {
      cylinder(side,m.gun,[x,y,15],r,13,'z');
      cylinder(side,m.metal,[x,y,22],r-.9,3,'z');
      cylinder(side,m.bolt,[x,y,24],r-3,2,'z');
      cylinder(side,m.recess,[x,y,25.2],r-4,1,'z');
      cylinder(side,m.light,[x,y,25.9],1.45,.65,'z');
    }
  }
  box(sight,m.metal,[57,18,0],[16,13,17],1);
  box(sight,m.gasket,[57,25,0],[12,5,13],.7);
  box(sight,m.alloy,[58,28,0],[5,1.6,10],.4);
}

function barrel(g,m) {
  const b=group(g,'Barrel');
  cylinder(b,m.gun,[353,0,0],14.5,190,'x');
  cylinder(b,m.metal,[359,0,0],13,201,'x');
  for(const x of [267,275,431,445,452]) cylinder(b,m.gun,[x,0,0],16.5,6,'x');
  for(let j=0;j<6;j++) {
    const rib=group(b,'Cooling vane',[0,0,0],[j*Math.PI/3,0,0]);
    box(rib,m.gun,[351,0,14.5],[199,9,5.8],1.05);
    box(rib,m.metal,[351,-3.7,17.3],[194,1.5,1],.38);
  }
  for(const s of sides) {
    const side=group(b,'Coupler');
    side.scale.z=s;
    panel(side,m.metal,[[239,-14],[290,-14],[298,-10],[297,-5],[246,-4]],4,.8,[0,0,18]);
    box(side,m.gun,[266,-9,21],[52,5,1],.35);
    insetScrew(side,m,[289,-9,22],'z',2);
    box(side,m.gun,[245,0,18],[4,30,5],.7);
  }
  box(b,m.stock,[349,18,0],[171,6,11],1);
  box(b,m.metal,[347,21,0],[165,1.6,6],.38);
  panel(b,m.gun,[[368,20],[373,32],[380,37],[456,37],[467,34],[466,31],[401,29],[390,19]],11,.65);
  box(b,m.metal,[422,36.4,0],[81,2.8,12],.6);
  for(const s of sides) {
    box(b,m.stock,[422,32.5,s*5.9],[72,2.5,1],.27);
    cylinder(b,m.bolt,[462,33,s*6],2.4,2,'z');
  }
  cylinder(b,m.metal,[451,0,0],15.3,11,'x');
  cylinder(b,m.recess,[457.5,0,0],13.7,3,'x');
  ring(b,m.alloy,[459,0,0],13.6,1.35,'x');
  cylinder(b,m.gun,[459.5,0,0],9.2,5,'x');
  cylinder(b,m.recess,[462.2,0,0],7.3,.8,'x');
  ring(b,m.metal,[462.7,0,0],7.4,.66,'x');
  for(let j=0;j<8;j++) {
    const a=j*Math.PI/4;
    cylinder(b,m.graphite,[459.3,Math.sin(a)*11,Math.cos(a)*11],1.35,1,'x',1.35,12);
  }
}

export function rifle(root,m) {
  const blaster=group(root,'DC-15A blaster rifle',[-54,766,161],[0,-.092,-.51]);
  stock(blaster,m);
  triggerGroup(blaster,m);
  receiver(blaster,m);
  barrel(blaster,m);
  return blaster;
}

// The common two-handed grip fixes the stock at the trigger hand and
// the forward handguard below the receiver at x=154, y=-38.
function carbine(g,m) {
  box(g,m.gun,[-73,1,0],[84,30,31],3);
  box(g,m.stock,[-106,1,0],[28,24,29],2.6);
  cylinder(g,m.metal,[138,2,0],17,196,'x');
  for(const x of [58,92,129,166,214,232]) cylinder(g,m.gun,[x,2,0],20,7,'x');
  box(g,m.gun,[159,20,0],[174,13,23],2.7);
  box(g,m.metal,[140,24,0],[57,13,17],2);
  cylinder(g,m.gun,[249,2,0],12,49,'x');
  cylinder(g,m.metal,[267,2,0],16,20,'x');
  cylinder(g,m.recess,[277.5,2,0],11,2,'x');
  panel(g,m.graphite,[[209,18],[218,45],[232,45],[237,18]],7,1);
  box(g,m.stock,[225,32,0],[7,15,11],.5);
  box(g,m.metal,[105,-27,0],[160,8,13],1.4);
  box(g,m.stock,[156,-36,0],[102,24,30],3);
  box(g,m.gun,[201,-24,0],[29,33,32],3);
  for(const s of sides) {
    box(g,m.graphite,[123,3,18*s],[90,18,6],1.1);
    for(let j=0;j<8;j++) box(g,m.gasket,[90+j*9,3,22*s],[5,13,2],.72);
    for(const x of [53,191]) cylinder(g,m.bolt,[x,5,20*s],4,5,'z');
  }
}

function westar(g,m) {
  panel(g,m.gun,[[-184,-62],[-159,-44],[-137,-15],[-145,19],[-112,18],[-110,-7],[-120,-44],[-134,-58]],23,1.8);
  box(g,m.gun,[-99,6,0],[129,27,23],2.2);
  box(g,m.graphite,[-88,-61,0],[173,8,15],1.4);
  box(g,m.gun,[85,1,0],[133,52,38],3.2);
  cylinder(g,m.metal,[155,4,0],15,135,'x');
  cylinder(g,m.gun,[250,5,0],12,110,'x');
  cylinder(g,m.metal,[297,5,0],14,26,'x');
  cylinder(g,m.recess,[311,5,0],10,3,'x');
  box(g,m.stock,[137,-32,0],[114,25,28],2.7);
  cylinder(g,m.gun,[80,-19,0],42,53,'z');
  for(const s of sides) {
    cylinder(g,m.metal,[80,-19,27*s],36,5,'z');
    ring(g,m.gun,[80,-19,s*30],31,2,'z');
    cylinder(g,m.graphite,[80,-19,s*31],9,4,'z');
    for(let j=0;j<8;j++) {
      const a=j*Math.PI/4;
      cylinder(g,m.gun,[80+21*Math.cos(a),-19+21*Math.sin(a),s*30],2.6,3,'z');
    }
  }
  box(g,m.graphite,[42,31,0],[60,22,20],1.5);
  cylinder(g,m.gun,[50,48,0],9,128,'x');
  for(const x of [-13,5,98,113]) cylinder(g,m.metal,[x,48,0],12,9,'x');
  cylinder(g,m.tinted,[118,48,0],9.5,3,'x');
}

function rotary(g,m) {
  box(g,m.stock,[-74,0,0],[69,45,39],5.4);
  cylinder(g,m.gun,[65,1,0],35,95,'x');
  cylinder(g,m.metal,[69,0,0],37,66,'x');
  box(g,m.stock,[153,-35,0],[113,26,29],3.5);
  box(g,m.gun,[143,13,0],[107,55,48],4);
  for(let i=0;i<6;i++) {
    const a=i*Math.PI/3;
    const tube=group(g,'Rotating barrel',[0,Math.sin(a)*28,Math.cos(a)*28]);
    cylinder(tube,m.metal,[300,0,0],8,255,'x');
    for(const x of [197,246,372,420]) cylinder(tube,m.gun,[x,0,0],10,14,'x');
    cylinder(tube,m.recess,[428,0,0],6,2,'x');
  }
  cylinder(g,m.gun,[305,0,0],10,242,'x');
  for(const x of [35,102,173,218,287,398]) {
    cylinder(g,m.gun,[x,0,0],38,13,'x');
    ring(g,m.metal,[x,0,0],38,2,'x');
  }
  tube(g,m.graphite,[[91,31,0],[115,57,0],[124,58,0],[181,58,0],[203,30,0]],6.6);
  box(g,m.gun,[157,58,0],[74,18,24],3.6);
  for(const s of sides) {
    for(let j=0;j<8;j++) box(g,m.gun,[46+j*7,0,s*36],[4,20,5],1);
    for(let j=0;j<5;j++) box(g,m.bolt,[124+j*8,17,s*24],[4,10,3],.6);
  }
}

export function sidearm(g,m) {
  const p=group(g,'DC-17 sidearm');
  panel(p,m.stock,[[-46,0],[-14,0],[-21,-66],[-49,-66],[-41,-24]],24,2);
  box(p,m.gun,[7,1,0],[148,32,24],3.8);
  box(p,m.graphite,[10,17,0],[129,10,22],1.6);
  cylinder(p,m.gun,[88,0,0],10,28,'x');
  cylinder(p,m.recess,[103,0,0],6,3,'x');
  box(p,m.gun,[-40,24,0],[15,7,17],1);
  for(const s of sides) {
    box(p,m.metal,[30,0,s*13],[59,7,3],.5);
    for(let j=0;j<4;j++) box(p,m.gasket,[-39+j*9,5,s*13],[4,19,3],.7,[0,0,.35]);
  }
  tube(p,m.graphite,[[-18,-41,0],[7,-39,0],[14,-30,0],[14,-9,0]],3.3);
}

export function armament(root,m,key,config={}) {
  if(key==='rps6')return rps6(root,m,config);
  if(key==='rifle') return rifle(root,m);
  if(['pistols','unarmed'].includes(key)) return group(root,'Sidearms');
  if(key==='dc17m') {
    const weapon=group(root,'DC-17m ICWS',[-26,741,184],[0,-.105,-.589]);
    dc17m(weapon,m);
    return weapon;
  }
  const weapon=group(root,'Primary • '+key,[-54,766,key==='rotary'?182:171],[0,-.092,-.51]);
  triggerGroup(weapon,m);
  ({carbine,rotary,westar})[key](weapon,m);
  return weapon;
}
