import {rps6} from './specialWeapons.js';
import {rotary} from './rotary.js';
import {westar} from './westar.js';
import {dc17m} from './commandoKit.js';
import {group,box,panel,cylinder,ring,tube,sides,insetScrew} from './geometry.js';

// A shallow joint in a flat side, and a dark button. Both count as relief.
const scribe=(g,m,points,r=.62)=>tube(g,m.graphite,points,r,false,5,1);
const button=(g,m,[x,y,z],r=1.9)=>cylinder(g,m.graphite,[x,y,z],r,1.3,'z',r*.84,8);
// Flexible conduit. It is a part of its own, never a joint in a plate.
function conduit(g,m,points,r) {
  const line=tube(g,m.gasket,points,r,false,8,4);
  line.userData.relief=null;
  return line;
}

// Local X follows the bore. The arm and finger poses are defined around
// two reference grips in this same coordinate system.
function stock(g,m) {
  const butt=group(g,'Shoulder stock');
  butt.scale.y=.756;
  const profile=[[-181,-43],[-181,-20],[-182,0],[-185,23],[-190.7,48],[-176,45],
    [-164,39],[-141,27],[-121,20],[-104,16],[-81,15],[-73,11],[-73,-13],
    [-101,-13],[-123,-14],[-146,-19],[-164,-30],[-176,-40]];
  panel(butt,m.stock,profile,23,2);
  panel(butt,m.gun,[[-183,-42],[-183,-15],[-186,14],[-191.82,48],[-188,48],[-181,14],[-178,-12],[-179,-41]],25,1);
  for (const s of sides) {
    const side=group(butt,'Stock cheekpiece');
    side.scale.z=s;
    panel(side,m.gun,[[-178,-31],[-178,-8],[-180,11],[-186,43],[-150,25],
      [-129,17],[-95,11],[-95,-9],[-122,-10],[-146,-15],[-166,-22]],1,.85,[0,0,13]);
    panel(side,m.stock,[[-175,-26],[-175,0],[-181,37],[-151,23],[-136,17],[-110,11],
      [-110,-7],[-142,-11]],1,.6,[0,0,14]);
    tube(side,m.metal,[[-189,48,11],[-172,44,12],[-139,26,12],[-112,18,12],[-84,16,12]],1.1);
    insetScrew(side,m,[-106,0,14], 'z',2.2);
    // Lightening cut in the cheek, a sling slot and two cross bolts.
    scribe(side,m,[[-168,-15,14.9],[-168,4,14.9],[-172,24,14.9],[-151,15,14.9],[-134,8,14.9],[-120,5,14.9]]);
    scribe(side,m,[[-168,-15,14.9],[-143,-7,14.9],[-120,-4,14.9],[-120,5,14.9]]);
    box(side,m.recess,[-151,1,14.6],[14,5,1.2],.5);
    for(const [x,y] of [[-172,-21],[-176,29]])button(side,m,[x,y,14.8]);
  }
  // Ribbed recoil pad, set inside the steel butt plate.
  for(let i=0;i<9;i++)box(butt,m.gasket,[-185+(i>4?-.9*(i-4):0),-33+i*8.6,0],[5,5.2,21],1.1,[0,0,i>4?.1:0]);
  ring(butt,m.metal,[-139,-23,0],5.4,1.3,'z',18);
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
    // Side plate joints, a data plate and the pins of the trigger pack.
    scribe(side,m,[[-60,-5.4,17.6],[-60,4,17.6],[-34,4,17.6]]);
    scribe(side,m,[[-14,4,17.6],[2,4,17.6],[8,-1,17.6],[7,-7,17.6],[-60,-5.4,17.6]]);
    box(side,m.alloy,[-47,-1,17.4],[14,5,1],.3);
    for(let i=0;i<3;i++)box(side,m.recess,[-47,.8-i*1.7,18],[10,.7,.4],0);
    for(const [x,y] of [[-62,9],[4,9],[-8,-12],[-44,-12]])button(side,m,[x,y,17.1]);
    for(let i=0;i<5;i++)box(side,m.recess,[-58+i*4,14.4,14.6],[2,2.6,1.4],.3,[0,0,-.3]);
  }
  // Selector on the left, charging handle and port cover on the right.
  const selector=group(action,'Selector',[-9,-8,18],[0,0,.5]);
  cylinder(selector,m.metal,[0,0,0],3.6,2.6,'z',3.2,16);
  box(selector,m.metal,[5,0,1],[11,2.6,2],.7);
  const charge=group(action,'Charging handle',[-2,17,-16]);
  box(charge,m.recess,[-9,0,1],[34,3.4,2.4],.6);
  cylinder(charge,m.metal,[3,0,-3],2.4,9,'z',2,14);
  cylinder(charge,m.gasket,[3,0,-7.6],3.4,4,'z',3,14);
  for(const x of [-52,-40,-28,-16])box(action,m.graphite,[x,23.6,0],[2,1,12],.3);
  // Keep the trigger-hand socket fixed. Rake the heel behind the
  // fingers, then slope the shoe back down to the front swivel.
  const grip=group(action,'Rifle grip');
  panel(grip,m.stock,[[-46,-12],[-11,-12],[-14,-24],[-30,-61],
    [-26,-68],[-31,-74],[-36,-74],[-55,-61],[-55,-56],[-39,-23]],24,1.65);
  panel(grip,m.gun,[[-56,-60],[-53,-55],[-29,-66],[-27,-70],
    [-31,-75],[-36,-75],[-54,-64]],25,1.1);
  for(const s of sides) {
    panel(grip,m.gun,[[-36,-21],[-19,-21],[-34,-60],[-49,-53]],1,.65,[0,0,s*13.7]);
    for(let j=0;j<8;j++)
      box(grip,m.graphite,[-29-j*1.64,-24-j*3.98,s*15],[12,1.5,1.1],.42,[0,0,-.42]);
    for(const [x,y] of [[-50,-58],[-33,-70],[-57,-18],[-23,-18]])
      insetScrew(grip,m,[x,y,s*13.7],'z',2.35);
  }
  cylinder(action,m.gun,[-57,-17,0],6,27,'z');
  tube(action,m.gun,[[-20,-33,0],[-10,-36,0],[14,-36,0],[21,-33,0],[23,-26,0],[23,-12,0]],2.5);
  tube(action,m.metal,[[0,-15,0],[-2,-22,0],[-6,-28,0],[-3,-30,0]],2.05);
  cylinder(action,m.gasket,[40,0,0],17,14,'x');
  cylinder(action,m.metal,[42,0,0],18,4,'x');
}

function receiver(g,m) {
  const frame=group(g,'Power cell and cooling jacket',[25,0,0]);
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
    rail.scale.x=.58;
    box(rail,m.stock,[0,0,0],[81,25,10],1.7);
    box(rail,m.metal,[0,0,5],[72,17,3],1);
    box(rail,m.tinted,[0,0,7],[68,12,2],.8);
    for(let j=0;j<14;j++)
      box(rail,m.alloy,[-30+j*4.5,0,8.8],[2.7,3.5,2],.4,[0,0,-.28]);
    for(const x of [72,104,156,190,214])
      insetScrew(side,m,[x,-11,x>160?22:16.9],'z',2.6);
  }
  // Barrel bands get clamp lugs and the jacket a joint along its flank.
  for(const x of [96,122,197,240]) {
    box(frame,m.gun,[x,17.6,0],[5,4,9],.8);
    for(const s of sides)button(frame,m,[x,17.4,s*4.9],1.2);
  }
  for(const s of sides)for(const [a,b] of [[53,93],[99,119],[125,158]])
    scribe(frame,m,[[a,5,s*15.3],[(a+b)/2,5,s*15.3],[b,5,s*15.3]]);
  // Feed line from the pack, clipped under the track to the receiver.
  conduit(frame,m,[[199,-10,-20],[188,-19,-19],[168,-22,-15],[138,-22,-14],[104,-21,-14],[76,-17,-14],[62,-8,-14]],2.5);
  for(const x of [104,146,180])box(frame,m.metal,[x,-21.4,-14.6],[4,7,6.4],1);
  cylinder(frame,m.metal,[62,-8,-14],3.8,6,'x',3.4,14);
  const mag=group(frame,'Power pack',[225,-5,-21],[0,0,-.16]);
  mag.scale.set(.85,.88,.85);
  box(mag,m.gun,[0,0,0],[52,38,34],2.8);
  box(mag,m.metal,[0,0,-17],[48,34,6],1.7);
  box(mag,m.stock,[0,-6,-27],[45,43,20],2);
  for(let i=0;i<4;i++) box(mag,m.metal,[i*9-14,-6,-37],[4,32,2],.5);
  box(mag,m.gasket,[0,15.6,-27],[41,1.4,17],.4);
  box(mag,m.alloy,[-23.6,2,-24],[2,13,8],.6);
  for(const [x,y] of [[-20,11],[20,11],[-20,-24],[20,-24]])cylinder(mag,m.graphite,[x,y,-37],1.7,1.4,'z',1.5,8);
  // The lower rail continues beyond the parked optic to the cell catch.
  const track=group(frame,'Lower track');
  box(track,m.gun,[167,-19,0],[202,7,18],1.16);
  panel(track,m.gun,[[211,-19],[256,-19],[241,-34],[235,-34],[227,-28],[215,-28]],20,1);
  for(const s of sides) insetScrew(track,m,[220,-25,s*11],'z',2.1);
  // Optical tube in its parked position. The forward and rear sections
  // meet in a narrow collar beneath the slotted rail.
  const optic=group(frame,'DC-15A optical tube',[160,-44,0]);
  // A broad rear cell narrows through a shoulder to the smaller front lens.
  cylinder(optic,m.metal,[0,0,0],8.2,89,'x');
  cylinder(optic,m.metal,[-26,0,0],15.6,42,'x');
  cylinder(optic,m.alloy,[-27,0,0],15.9,25,'x');
  cylinder(optic,m.alloy,[1,0,0],15.4,12,'x',8.8);
  cylinder(optic,m.alloy,[21,0,0],8.8,6,'x',11.6);
  cylinder(optic,m.metal,[32,0,0],11.6,17,'x');
  for(const [x,r] of [[-47,15.6],[-13,16.1],[-7,15.9],[25,12.2],[40,12.2]])cylinder(optic,m.gun,[x,0,0],r,3.6,'x');
  cylinder(optic,m.gun,[44,0,0],9,12,'x');
  cylinder(optic,m.lens,[50,0,0],6.7,2,'x');
  ring(optic,m.metal,[51,0,0],7.4,1.2,'x');
  // Focus ring with cut grips.
  for(let i=0;i<12;i++) {
    const a=i*Math.PI/6;
    box(optic,m.gasket,[-41,Math.sin(a)*15.7,Math.cos(a)*15.7],[6,2.6,1.4],.4,[-a,0,0]);
  }
  ring(optic,m.graphite,[-50,0,0],13,1.49,'x');
  cylinder(optic,m.tinted,[-50,0,0],12.5,1.4,'x');

  box(frame,m.stock,[165,-35,0],[13,32,21],1.5);
  for(const s of sides) {
    box(frame,m.gun,[165,-39,s*11],[14,32,5],.8);
    insetScrew(frame,m,[165,-48,s*13.65],'z',2.7);
  }
  // Raked rear irons and a shallow ventilation bank behind the hood.
  panel(frame,m.gun,[[38,15],[45,26],[62,26],[62,15]],18,1);
  box(frame,m.gun,[81,19,0],[40,7,15],1.1);
  for(let i=0;i<4;i++)box(frame,m.metal,[71+6*i,21,0],[2.2,7.6,16],.6);
  for(let j=0;j<6;j++) {
    const x=185+j*9;
    box(frame,m.recess,[x,34,0],[5,2.8,15],.76);
  }
  const sight=group(frame,'Range setting',[71,0,0]);
  sight.scale.set(.815,1.03,1);
  panel(sight,m.gun,[[84,13],[93,24],[122,32],[247,32],[250,29],[250,14]],18,1);
  box(sight,m.metal,[184,32,0],[129,4,19],1);
  box(sight,m.stock,[176,34,0],[109,3,14],.86);
  panel(sight,m.stock,[[78,16],[105,42],[115,47],[130,47],[172,18],[172,14]],20,1);
  for(const s of sides) {
    const side=group(sight,'Sight dials');
    side.scale.z=s;
    tube(side,m.metal,[[116,43,11],[124,44,11],[137,34,11],[152,22,11]],1.6);
    insetScrew(side,m,[121,41,11.6],'z',4.47);
    box(side,m.recess,[114,30,12.2],[4.3,17,1.4],.55,[0,0,-.42]);
    for(const [x,y,r] of [[106,9,6.8],[124,22,8.3]]) {
      cylinder(side,m.gun,[x,y,15],r,13,'z');
      cylinder(side,m.metal,[x,y,22],r-.9,3,'z');
      cylinder(side,m.bolt,[x,y,24],r-3,2,'z');
      cylinder(side,m.recess,[x,y,25.2],r-4,1,'z');
      cylinder(side,m.light,[x,y,25.9],1.45,.65,'z');
    }
  }
  box(sight,m.stock,[53,21,0],[57,9,19],1.28);
  box(sight,m.metal,[57,22,0],[16,7,17],1);
  box(sight,m.gasket,[57,25,0],[12,5,13],.7);
  box(sight,m.alloy,[58,28,0],[5,1.6,10],.4);
}

function barrel(g,m) {
  const b=group(g,'Barrel',[87,0,0]);
  b.scale.x=.812;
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
  // Vent slots between the vanes and a bolted collar at each end.
  for(let j=0;j<6;j++) {
    const row=group(b,'Vent row',[0,0,0],[(j+.5)*Math.PI/3,0,0]);
    for(let i=0;i<6;i++)box(row,m.recess,[284+i*26,0,14.3],[16,2.8,1],.7);
    for(const x of [271,448])cylinder(row,m.graphite,[x,0,16.4],1.5,1.6,'z',1.3,8);
  }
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
  blaster.userData.trigger=[11,0,0];
  triggerGroup(group(blaster,'Rifle action',blaster.userData.trigger),m);
  cylinder(blaster,m.gun,[63,0,0],15.7,26,'x');
  receiver(blaster,m);
  barrel(blaster,m);
  return blaster;
}

// The common two-handed grip fixes the stock at the trigger hand and
// the forward handguard below the receiver at x=154, y=-38.
function carbine(g,m) {
  // The folded stock doubles back under the jacket. Its hinge sits
  // behind the trigger, leaving an open triangle over the front shoe.
  const breech=group(g,'Stepped receiver');
  box(breech,m.gun,[-73,1,0],[83,29,30],2.6);
  box(breech,m.metal,[-105,-2,0],[27,21,28],2);
  box(breech,m.graphite,[-98,12,0],[34,9,30],1.4);
  panel(breech,m.gun,[[-69,15],[-51,18],[0,18],[27,21],[47,19],[48,13],[-69,12]],23,.87);
  box(breech,m.stock,[-22,21,0],[86,4,12],.76);
  box(breech,m.gun,[40,4,0],[62,36,38],2.8);
  for(const s of sides) {
    const side=group(breech,'Vent plate');
    side.scale.z=s;
    box(side,m.metal,[41,7,20],[62,26,5],1.37);
    box(side,m.stock,[39,8,22.8],[52,17,1.5],.58);
    for(let i=0;i<8;i++) {
      const x=17+6.5*i;
      box(side,m.recess,[x,8,23.7],[3.5,13,1.28],1,[0,0,-.16]);
      box(side,m.metal,[x+1.9,8,24],[1.08,13,1.3],.36,[0,0,-.16]);
    }
    box(side,m.graphite,[-76,2,15],[35,8,5],.86);
    insetScrew(side,m,[-90,-4,16],'z',2.7);
  }

  const jacket=group(g,'Fluted jacket');
  cylinder(jacket,m.gun,[148,1,0],16,162,'x');
  for(let i=0;i<12;i++) {
    const rail=group(jacket,'Cooling rib',[0,1,0],[i*Math.PI/6,0,0]);
    box(rail,m.metal,[148,0,16],[150,3.7,2.9],1);
  }
  for(const [x,r,w,mat] of [[72,19,6,m.stock],[77,18.7,4,m.metal],
    [220,18,5,m.metal],[230,19.5,14,m.gun],[239,20,5,m.metal],[250,19,17,m.gun],
    [260,19.4,4,m.metal],[267,15,9,m.gun],[273,13.8,5,m.metal]]) {
    cylinder(jacket,mat,[x,1,0],r,w,'x');
  }
  cylinder(jacket,m.recess,[276,1,0],10.7,1.7,'x');
  ring(jacket,m.gun,[276,1,0],11.7,1.42,'x');
  ring(jacket,m.metal,[277,1,0],7.5,.67,'x');
  for(const s of sides) {
    tube(jacket,m.metal,[[227,14,s*12],[226,24,s*11],[230,35,s*7],
      [238,39,s*5],[246,38,s*5],[254,31,s*7],[261,14,s*11]],1.66,false,10);
    box(jacket,m.stock,[140,1,s*16],[49,14,5],1.53);
    for(const x of [126,152]) {
      cylinder(jacket,m.gun,[x,1,s*19],6.4,4,'z');
      cylinder(jacket,m.bolt,[x,1,s*21.4],4,1.7,'z');
    }
    insetScrew(jacket,m,[139,1,s*19],'z',3.3);
  }
  box(jacket,m.graphite,[245,23,0],[4,9,4],1.2);
  const rail=group(g,'Folded shoulder rail');
  for(const s of sides) {
    panel(rail,m.gun,[[28,-14],[38,-13],[60,-20],[258,-18],[263,-27],
      [246,-30],[58,-30],[39,-27]],4,1,[0,0,s*12]);
    panel(rail,m.metal,[[142,-38],[252,-27],[263,-25],[262,-42],
      [244,-44],[149,-47]],5,1.2,[0,0,s*11.6]);
    cylinder(rail,m.gun,[249,-33,s*14],8,5,'z');
    cylinder(rail,m.bolt,[249,-33,s*17],4.6,2,'z');
    insetScrew(rail,m,[43,-21,s*15],'z',4.2);
  }
  box(rail,m.stock,[201,-43,0],[116,6,26],1.65,[0,0,.04]);
  box(rail,m.gun,[145,-42,0],[5,12,31],.93);
  box(rail,m.gun,[260,-34,0],[8,20,29],1.34);
}





// Keep the sight line above the bore and leave clearance around the
// trigger finger. The carried pair use the same grip as the single prop.
export function sidearm(g,m) {
  const p=group(g,'DC-17 sidearm');
  const slide=group(p,'Sidearm slide');
  const grip=group(p,'Sidearm grip');
  panel(grip,m.gun,[[-53,-4],[-9,-4],[-7,-24],[-13,-39],[-21,-73],[-23,-78],
    [-56,-78],[-55,-68],[-42,-26],[-43,-15]],22,1.8);
  panel(grip,m.stock,[[-43,-23],[-18,-26],[-16,-33],[-25,-73],[-54,-73]],25,1.1);
  panel(grip,m.graphite,[[-54,-71],[-20,-71],[-18,-78],[-23,-81],[-57,-79]],27,1.1);
  box(grip,m.gasket,[-38,-80.2,0],[34,2,22],.56);
  const guard=[[0,-7],[4,-8],[30,-9],[32,-14],[32,-35],[31,-38],
    [27,-37],[25,-34],[19,-33],[-13,-33],[-15,-30],[22,-30],[28,-27],[28,-14],[21,-11],[0,-10]];
  panel(grip,m.metal,guard,9,.85);
  tube(grip,m.graphite,[[9,-8,0],[6,-13,0],[4,-19,0],[5,-24,0],[10,-27,0]],1.96);
  // Lower frame and pencil-thin inset under the upper body.
  panel(slide,m.gun,[[-52,8],[84,8],[83,-4],[79,-8],[37,-8],[30,-11],[-46,-10],[-53,-6]],27,1.36);
  box(slide,m.recess,[14,5.2,0],[137,4.6,31],.71);
  panel(slide,m.stock,[[-54,7],[-54,22],[-43,34],[-34,37],[37,37],[41,34],
    [64,34],[74,22],[84,20],[84,7]],30,1.54);
  for(const s of sides) {
    const skin=group(slide,'Slide shoulder');
    skin.scale.z=s;
    panel(skin,m.metal,[[-52,7],[-52,19],[81,19],[84,17],[84,7]],2,.67,[0,0,16.45]);
    panel(skin,m.recess,[[-10,25],[-6,31],[55,31],[61,25]],1.8,.37,[0,0,15.93]);
    tube(skin,m.metal,[[-10,24.4,16.9],[61,24.4,16.9]],.63,true);
    tube(skin,m.graphite,[[-6,31.6,16.75],[55,31.6,16.75]],.61,true);
    panel(skin,m.graphite,[[-53,0],[-53,2],[40,2],[46,-3],[-49,-3]],2,.46,[0,0,13.75]);
    // Three rear diagonal flutes separated by unbroken slide surface.
    for(let j=0;j<3;j++) {
      const x=-40+j*9;
      panel(skin,m.recess,[[x-4,9],[x+5,31],[x+9,31],[x,9]],3.1,.37,[0,0,16.3]);
      tube(skin,m.metal,[[x+.5,10,18],[x+9,30,17]],.62);
    }
    for(const [x,y] of [[-12,22],[-12,17],[28,-6],[58,-4],[77,14]])insetScrew(skin,m,[x,y,y>8?17.5:14],'z',2.1);
    const cheek=group(grip,'Grip inset');cheek.scale.z=s;
    cylinder(cheek,m.gun,[-31,-44,12.5],6.6,1.7,'z');
    ring(cheek,m.graphite,[-31,-44,13.36],6.3,.59,'z');
    insetScrew(cheek,m,[-44,-67,13]);
    insetScrew(cheek,m,[-22,-33,13]);
  }
  panel(slide,m.graphite,[[44,-7],[62,-7],[58,-13],[51,-15],[46,-13]],16,1);
  box(slide,m.metal,[-6,37.6,0],[66,1.5,9],.53);
  box(slide,m.graphite,[57,35.6,0],[4.6,3.6,13],.74);
  // Short emitter with stepped lip, concentric knurled rear dial.
  const muzzle=group(p,'Sidearm emitter',[84,7,0]);
  cylinder(muzzle,m.stock,[4,0,0],7.6,10,'x');
  cylinder(muzzle,m.alloy,[9.6,0,0],6.4,2.3,'x');
  cylinder(muzzle,m.recess,[10.9,0,0],5.43,.91,'x');
  const dial=group(p,'Rear adjuster',[-54,5,0]);
  cylinder(dial,m.metal,[-3.5,0,0],10.8,8,'x');
  cylinder(dial,m.gun,[-10,0,0],13,8,'x');
  cylinder(dial,m.stock,[-14.2,0,0],11.6,1,'x');
  for(let j=0;j<32;j++) {
    const rib=group(dial,'Adjuster rib',[0,0,0],[Math.PI*j/16,0,0]);
    box(rib,m.graphite,[-10,13,0],[6.2,1.23,1],.26);
  }
  p.userData.grip=[-34,-43,0];
  return p;
}

export function armament(root,m,key,config={}) {
  if(key==='rotary')return rotary(root,m);
  if(key==='rps6')return rps6(root,m,config);
  if(key==='rifle') return rifle(root,m);
  if(['pistols','unarmed'].includes(key)) return group(root,'Sidearms');
  if(key==='dc17m'||key==='dc17mSniper') {
    const long=key==='dc17mSniper';
    const weapon=group(root,long?'DC-17m marksman':'DC-17m ICWS',[-26,741,184],[0,-.105,long?-.491:-.589]);
    dc17m(weapon,m,long);
    return weapon;
  }
  const weapon=group(root,'Primary • '+key,[-54,766,171],[0,-.092,-.51]);
  if(key==='westar')westar(weapon,m);
  else {
    triggerGroup(weapon,m);
    carbine(weapon,m);
  }
  return weapon;
}
