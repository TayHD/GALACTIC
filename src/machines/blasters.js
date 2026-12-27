import {box,cylinder,group,loft,panel,ring,sides,signedPow,surface,tau,tube} from '../model/geometry.js';
import {bar,port} from './hardware.js';

// The local barrel runs along +X. All three blasters and the launcher
// keep the right grip, left support and muzzle in the same local frame.
export const grips={
  e5:{right:[-3,-72,0],left:[153,-21,0],rake:-.54},
  e5c:{right:[-3,-63,0],left:[148,-16,0],rake:-.57},
  e5s:{right:[-3,-34,0],left:[127,-9,0],rake:-.14},
  e60r:{right:[0,-53,0],left:[57,-49,0],rake:0}
};

function sleeve(g,mat,a,b,r,tip=r) {
  return cylinder(g,mat,[(a+b)*.5,0,0],r,b-a,'x',tip,36);
}
function fastener(g,m,x,y,z) {
  const sign=Math.sign(z);
  cylinder(g,m.black,[x,y,z],2.2,1.4,'z',2.2,14);
  cylinder(g,m.metal,[x,y,z+.8*sign],1.56,.62,'z',1.56,6);
  box(g,m.recess,[x,y,z+1.14*sign],[2.1,.52,.22],0,[0,0,.37]);
}

// One continuous outline per hole. Trace the outer cell, roll around
// its lip, then return along the inside wall. No dark decals on a solid
// tube. The cut margin follows the slot, never the cell boundary.
export function jacket(g,m,start,end,r,columns,rows,round=false) {
  const shell=group(g,'Slotted jacket');
  const step=(end-start)/columns,angle=tau/rows;
  const w=step*.373,h=round?w/r:angle*.25;
  for(let col=0;col<columns;col++)for(let row=0;row<rows;row++) {
    const center=start+step*(col+.5);
    const offsets=[];
    const patch=surface(shell,m.gun,32,4,(u,v,i,j)=>{
      const a=u*tau,c=Math.cos(a),s=Math.sin(a);
      const norm=Math.max(Math.abs(c),Math.abs(s));
      const edge=j===0||j===4;
      const bevel=j===1;
      const dx=edge?step*.5*c/norm:(w+(bevel?.64:0))*signedPow(c,round?1:.36);
      const da=edge?angle*.5*s/norm:(h+(bevel?.64/r:0))*signedPow(s,round?1:.42);
      const radius=[r,r,r-.74,r-2.5,r-2.5][j];
      const t=row*angle+da;
      offsets.push(edge?Math.max(Math.abs(dx)-w,(Math.abs(da)-h)*r):j===3?1.76:0);
      return [center+dx,radius*Math.sin(t),radius*Math.cos(t)];
    },{wrap:true});
    const cut=patch.geometry.attributes.cut;
    offsets.forEach((d,i)=>cut.setXY(i,d,32));
  }
  for(const x of [start,end]) {
    cylinder(g,m.gun,[x,0,0],r+.46,3.8,'x',r+.46,36);
    ring(g,m.bearing,[x,0,0],r-.3,1,'x',36);
  }
}

function grip(g,m,heavy=false) {
  const part=group(g,'Raked grip');
  const k=heavy?.86:1;
  part.scale.y=k;
  if(!heavy) {
    // Swept toe continues into the front bow. Keep the claw centred
    // on the same narrow waist, with a clear opening above the shoe.
    panel(part,m.stock,[[-16,-30],[29,-30],[24,-42],[19,-50],[15,-54],[12,-64],[15,-79],
      [21,-88],[28,-93],[38,-96],[42,-97],[30,-103],[14,-110],
      [-2,-113],[-18,-114],[-27,-112],[-39,-98],[-39,-91],[-32,-82],
      [-19,-67],[-13,-58],[-10,-49],[-11,-42]],21,1.65);
    tube(part,m.gun,[[15,-98,0],[41,-98,0],[51,-94,0],[57,-86,0],[58,-77,0],[58,-34,0]],2.65);
    panel(part,m.metal,[[25,-34],[39,-35],[34,-39],[30,-47],[26,-65],[24,-65],[26,-48],[21,-39]],6,.8);
    for(const s of sides) {
      const z=s*12.6;
      panel(part,m.black,[[-7,-45],[7,-42],[11,-61],[-19,-103],[-32,-93],[-10,-62]],.86,.58,[0,0,z]);
      for(let i=0;i<9;i++) box(part,m.gun,[-23+3.04*i,-93+i*4.1,z+s*.78],[13,.96,.8],.29,[0,0,-.64]);
      for(const [x,y] of [[-3,-52],[-21,-108],[8,-105]])fastener(part,m,x,y,s*12.5);
      cylinder(part,m.gun,[58,-34,z],7.3,5,'z',7.3,20);
      cylinder(part,m.bearing,[58,-34,z+s*3],4.9,2,'z',4.9,18);
    }
    return;
  }
  panel(part,m.stock,[[-15,-29],[28,-29],[19,-51],[13,-71],[-8,-107],[-25,-109],[-39,-94],[-13,-55]],21,1.8);
  panel(part,m.gun,[[-36,-92],[-21,-105],[14,-99],[11,-106],[-7,-113],[-24,-113],[-40,-96]],22,1.2);
  tube(part,m.gun,[[8,-102,0],[42,-93,0],[57,-89,0],[61,-76,0],[61,-35,0]],3.1);
  tube(part,m.metal,[[34,-34,0],[26,-46,0],[22,-66,0]],2.7);
  for(const side of sides) {
    const z=side*11;
    panel(part,m.black,[[-7,-46],[8,-48],[13,-69],[-12,-100],[-28,-92]],1.1,.65,[0,0,z]);
    for(let i=0;i<10;i++)box(part,m.gun,[-16+2*i,-92+i*4,z+side*1.5],[14,1.85,.91],.35,[0,0,-.45]);
    fastener(part,m,-9,-50,z+side*1.4);
    fastener(part,m,-20,-104,z+side*1.4);
    cylinder(part,m.gun,[61,-34,z],7.3,5,'z',7.3,20);
    cylinder(part,m.bearing,[61,-34,z+side*3],4.9,2,'z',4.9,18);
  }
}

function action(g,m,heavy=false) {
  const body=group(g,'Receiver');
  grip(body,m,heavy);
  sleeve(body,m.gun,-65,99,17);
  if(!heavy) {
    // The round breech remains visible above the trigger mechanism.
    panel(body,m.gun,[[-65,-15],[60,-15],[60,-24],[15,-33],[-38,-30],[-65,-25]],23,1.2);
    box(body,m.black,[-7,17,0],[52,7,23],1.2);
  } else {
    panel(body,m.gun,[[-59,-18],[-46,15],[57,16],[75,-7],[62,-33],[22,-37],[-39,-32]],33,1.65);
    box(body,m.black,[4,18,0],[104,7,28],1.08);
  }
  for(const side of sides) {
    const z=side*20;
    box(body,m.metal,[41,-9,z],[43,24,6],1.55);
    box(body,m.gun,[-5,-14,z],[51,32,10],1.91);
    if(!heavy&&side<0) {
      // Cell latch on the reverse face under the cylindrical breech.
      panel(body,m.bearing,[[-40,-16],[-29,-8],[15,-8],[15,-25],[-29,-25]],3,1,[0,0,z-6]);
      box(body,m.gun,[3,-16,z-7],[24,15,2],1.2);
      // The cell stands off the left side of the receiver.
      box(body,m.gun,[31,-7,z-9],[34,19,21],1.6);
      box(body,m.bearing,[31,-7,z-20],[30,15,2.4],.9);
      for(const x of [23,31,39])box(body,m.black,[x,-7,z-21.4],[3.2,10,1],.4);
    } else box(body,m.bearing,[-5,-16,z+5.7*side],[43,19,3],1.4);
    for(const x of [-17,-4,9])box(body,m.black,[x,-2,z+5.2*side],[5,6,2],.71);
    for(const x of [23,57])for(const y of [-17,-1])fastener(body,m,x,y,z+side*3);
    bar(body,m.bearing,[-27,-29,z],[66,-34,z],4.3,4,.74);
    fastener(body,m,62,-34,z+side*2);
  }
  if(heavy) {
    box(body,m.gun,[0,-13,36],[46,23,33],1.48);
    box(body,m.black,[0,-13,52],[43,20,3],1.17);
    box(body,m.metal,[0,-13,54],[36,12,2],.95);
    for(const x of [-13,-9,-5])box(body,m.gun,[x,-13,55],[2.3,10,1],.41);
  }
  const sight=group(body,'Sight mount');
  if(!heavy) box(sight,m.bearing,[2,19,0],[20,12,28],1.42);
  box(sight,m.gun,[5,heavy?30:29,0],[29,heavy?29:25,34],1.75);
  box(sight,m.bearing,[-20,29,0],[11,21,31],1.18);
  for(const s of sides) {
    box(sight,m.metal,[4,31,17*s],[25,22,2],.8);
    for(const x of [-4,12])fastener(sight,m,x,23,18*s);
  }
}

function carbine(g,m) {
  const h=group(g,'E-5 blaster rifle');
  action(h,m);
  for(const [start,end,r,mat] of [[-130,-119,17,m.bearing],[-119,-115,14.8,m.black],[-115,-78,15,m.gun],
    [-99,-72,19,m.bearing],[-74,-35,16.7,m.gun],[68,92,17.6,m.gun],[91,104,14.6,m.black],[104,221,11.5,m.black]]) {
    sleeve(h,mat,start,end,r);
  }
  sleeve(h,m.black,-114,-111,15.4);
  sleeve(h,m.bearing,-67,-40,17.65);
  box(h,m.gun,[-88,18,0],[18,9,13],1.3);
  port(h,m,[-130,0,0],13,m.black,'-x',m.gun);
  jacket(h,m,108,202,20.2,4,10);
  const muzzle=group(h,'Muzzle');
  sleeve(muzzle,m.gun,202,209,21.8);
  sleeve(muzzle,m.bearing,209,226,17.2,10.7);
  for(let i=0;i<8;i++) {
    const vent=group(muzzle,'Muzzle flute',[0,0,0],[i*tau/8,0,0]);
    box(vent,m.recess,[217,14.5,0],[11,1.6,4.4],.68,[0,0,-.36]);
  }
  sleeve(muzzle,m.gun,225,235,12.6);
  sleeve(muzzle,m.black,231,234,13.15);
  sleeve(muzzle,m.metal,233,255,7.8);
  port(muzzle,m,[255,0,0],7.8,m.recess,'x',m.gun);
  const tube=group(h,'Raised tube',[0,30,0]);
  sleeve(tube,m.black,-121,222,4.56);
  for(const [a,b,r,mat] of [[-126,-105,5.5,m.bearing],[-66,-29,5.8,m.gun],[39,91,5.9,m.metal],
    [104,209,7.6,m.gun],[221,229,7.8,m.gun]])sleeve(tube,mat,a,b,r);
  // Two short bridge saddles, clear of the receiver in between.
  box(tube,m.gun,[74,-10,0],[28,10,18],1.2);
  for(const x of [-91,-81,65,83,225]) {
    const stub=x===65||x===83;
    box(tube,m.gun,[x,stub?-9:-5,0],[7,stub?8:28,18],1.34);
    for(const s of sides)fastener(tube,m,x,stub?-9:-3,s*9);
  }
  const rail=group(h,'Lower rail');
  panel(rail,m.gun,[[101,-21],[161,-21],[161,-42],[121,-42],[121,-49],[101,-37]],22,1.29);
  box(rail,m.black,[181,-30,0],[53,15,20],1.23);
  for(const s of sides) for(const y of [-25,-32]) box(rail,m.metal,[181,y,s*10],[49,2,2],.6);
  box(rail,m.gun,[206,-25,0],[6,34,26],1);
  for(const x of [150,177])box(rail,m.bearing,[x,-28,0],[5,22,26],1);
  for(const s of sides) {
    for(const x of [121,143])fastener(rail,m,x,-33,s*12);
    box(rail,m.metal,[155,-31,13*s],[9,23,2],.72);
    for(let i=0;i<9;i++)box(rail,m.gun,[155,-40+i*2.25,14*s],[9,1,1.2],.25);
  }
  return h;
}

// The shoulder end has a widening heel, a narrow neck and a separate
// butt pad. Loft along +X so the silhouette changes in both projections.
function heavyBlaster(g,m) {
  const h=group(g,'E-5C blaster');
  action(h,m,true);
  const stock=group(h,'Flared stock');
  const walnut=m.stock.clone();
  walnut.name='Dark stock inlay';
  walnut.color.setHex(0x644937);
  walnut.roughness=.47;
  walnut.metalness=.08;
  loft(stock,walnut,[[-208,37,15,25,0,.6],[-202,38,16,25,0,.62],[-191,36.5,15.6,24,0,.65],
    [-139,21,13,13,0,.75],[-121,17,12,10,0,.9],[-103,15,12,7,0,.94],[-78,13,11,5,0,.9],
    [-65,13,11,5,0,.88]],null,28).rotateZ(-Math.PI/2);
  box(stock,m.black,[-212,-25,0],[9,75,31],3,[0,0,-.05]);
  for(let j=0;j<9;j++)box(stock,m.gun,[-217,-52+7*j,0],[1.7,3,26],.63,[0,0,-.05]);
  sleeve(h,m.bearing,-89,-59,14);
  sleeve(h,m.gun,-74,-37,16);
  sleeve(h,m.metal,-66,-62,17);
  sleeve(h,m.gun,73,163,23);
  sleeve(h,m.black,87,326,12);
  for(const x of [78,89,146,155])sleeve(h,m.bearing,x-2,x+2,23.6);
  jacket(h,m,160,311,26.7,5,10);
  const muzzle=group(h,'Muzzle');
  sleeve(muzzle,m.gun,311,317,27.3);
  sleeve(muzzle,m.black,317,337,26.7,13);
  for(let i=0;i<10;i++) {
    const slot=group(muzzle,'Muzzle flute',[0,0,0],[tau*i/10,0,0]);
    box(slot,m.recess,[325,21.42,0],[15,2.1,6],.76,[0,0,-.59]);
  }
  sleeve(muzzle,m.bearing,336,349,11.7);
  sleeve(muzzle,m.gun,348,353,12.81);
  port(muzzle,m,[353,0,0],12,m.recess,'x',m.black);
  const rail=group(h,'Raised tube',[0,33,0]);
  sleeve(rail,m.gun,-90,153,4.8);
  sleeve(rail,m.bearing,-41,-34,6);
  sleeve(rail,m.metal,52,65,6);
  box(rail,m.gun,[-54,-9,0],[9,25,15],1.4);
  box(rail,m.bearing,[47,-8,0],[9,20,13],1.2);
  box(h,m.gun,[131,-24,0],[105,13,27],1.7);
  box(h,m.bearing,[190,-30,0],[63,11,23],1.1);
  for(let i=0;i<10;i++)box(h,m.black,[180+i*3.5,-32,0],[2.1,9,24],.65);
  for(const x of [101,214])ring(h,m.bearing,[x,-36,0],5.5,1.4,'z',18);
  return h;
}

function marksman(g,m) {
  const h=group(g,'E-5s sniper rifle');
  const stock=group(h,'Open stock');
  // Keep both openings through the stock and grip clear.
  panel(stock,m.stock,[[-106,9],[-99,14],[-48,14],[-19,4],[53,8],[65,-15],[-88,-15],[-82,-49],[-88,-58],[-101,-48]],22,1.72);
  panel(stock,m.stock,[[-97,-43],[-32,-43],[-17,-12],[-1,-17],[-17,-59],[-88,-59]],20,1.66);
  box(stock,m.black,[-104,-19,0],[8,60,24],2.4,[0,0,-.09]);
  for(let j=0;j<7;j++)box(stock,m.gun,[-107.5+.6*j,-43+j*7,0],[3,3,20],.68,[0,0,-.09]);
  const grip=group(h,'Raked grip');
  panel(grip,m.gun,[[-13,-11],[10,-11],[17,-31],[-6,-53],[-19,-47]],19,1.36);
  tube(grip,m.gun,[[0,-50,0],[34,-49,0],[42,-45,0],[46,-14,0]],3);
  tube(grip,m.bearing,[[27,-16,0],[21,-26,0],[15,-30,0]],2.41);
  const receiver=group(h,'Receiver');
  panel(receiver,m.gun,[[21,-17],[42,16],[80,16],[97,24],[172,27],[203,41],[244,41],[272,13],[272,-9],[209,-9],[191,-26],[153,-26],[143,-10],[55,-10],[51,-20]],31,1.57);
  box(receiver,m.black,[119,-25,0],[151,7,24],1.33);
  box(receiver,m.gun,[66,-15,0],[21,23,31],1.11);
  for(const s of sides) {
    panel(receiver,m.bearing,[[85,8],[97,19],[135,19],[146,9],[144,-7],[91,-7]],3,1.12,[0,0,s*16]);
    panel(receiver,m.metal,[[201,-4],[204,36],[240,37],[263,14],[263,-4]],3,1.22,[0,0,s*16]);
    box(receiver,m.gun,[189,3,s*17],[54,12,4],1.22);
    box(receiver,m.black,[236,14,s*19],[14,7,3],1.22);
    box(receiver,m.hot,[236,14,s*20.3],[8,2.5,1],.43);
    for(const [x,y] of [[92,5],[132,5],[211,30],[254,3],[64,-9]])fastener(receiver,m,x,y,s*18);
    for(let j=0;j<6;j++)box(receiver,m.black,[96+j*5,10,19*s],[2.2,11,1.45],.47,[0,0,.42]);
  }
  const sight=group(h,'Optical sight',[119,51,0]);
  sleeve(sight,m.metal,0,125,6.8);
  sleeve(sight,m.gun,0,30,10.3);
  sleeve(sight,m.gun,54,74,10.32);
  sleeve(sight,m.gun,96,125,9.1);
  for(const x of [4,26,58,69,102,121])sleeve(sight,m.bearing,x,x+2,10.79);
  port(sight,m,[0,0,0],9.6,m.lens,'-x',m.black);
  port(sight,m,[125,0,0],9.1,m.tinted,'x',m.gun);
  for(const x of [29,94])box(sight,m.gun,[x,-15,0],[13,25,16],1.52);
  cylinder(sight,m.bearing,[64,10,0],8,7,'y',8,24);
  const barrel=group(h,'Exposed barrel');
  sleeve(barrel,m.black,267,477,6.7);
  sleeve(barrel,m.metal,269,459,7.4);
  sleeve(barrel,m.gun,268,279,8.4);
  sleeve(barrel,m.gun,451,478,7.9);
  const muzzle=group(h,'Muzzle');
  sleeve(muzzle,m.gun,470,509,9.9);
  sleeve(muzzle,m.bearing,509,516,10,6);
  port(muzzle,m,[515,0,0],6.5,m.black,'x',m.gun);
  panel(muzzle,m.gun,[[474,8],[484,22],[495,19],[495,8]],9,1.3);
  for(let i=0;i<6;i++) {
    const fin=group(muzzle,'Inset fin',[489,0,0],[tau*i/6,0,0]);
    box(fin,m.recess,[0,9,0],[34,2.6,6],.75);
    box(fin,m.hot,[0,10.34,0],[30,.9,2.3],.36);
  }
  return h;
}

function launcher(g,m) {
  const h=group(g,'E-60R launcher');
  const tube=group(h,'Launch tube');
  sleeve(tube,m.gun,-311,227,22.8);
  sleeve(tube,m.bearing,-322,-304,13,23.1);
  port(tube,m,[-321,0,0],13,m.black,'-x',m.gun);
  for(const x of [-297,-246,-240,-33,57,148])sleeve(tube,m.bearing,x-2,x+2,23.65);
  const stop=group(h,'Rear fairing');
  panel(stop,m.gun,[[-299,-16],[-236,-17],[-267,-75],[-295,-75]],19,1.77);
  panel(stop,m.gun,[[-303,18],[-284,41],[-240,41],[-227,18]],28,1.45);
  for(const s of sides) {
    for(let i=0;i<5;i++)box(stop,m.black,[-285+6*i,30,15*s],[3.5,12,2],.73,[0,0,.48]);
    for(const x of [-288,-270])fastener(stop,m,x,-61,s*11);
    box(stop,m.bearing,[-269,-35,s*10],[32,9,2],.96);
  }
  const muzzle=group(h,'Muzzle');
  sleeve(muzzle,m.black,150,227,24.2);
  for(let j=0;j<8;j++) {
    const insert=group(muzzle,'Emitter insert',[188,0,0],[tau*j/8,0,0]);
    box(insert,m.gun,[0,22.5,0],[72,4,13],1.91);
    box(insert,m.recess,[0,24.5,0],[66,2,9],.91);
    box(insert,m.hot,[0,25.27,0],[62,1.1,5],.43);
  }
  sleeve(muzzle,m.bearing,221,231,25.3);
  sleeve(muzzle,m.gun,231,242,24.7,17.6);
  port(muzzle,m,[241,0,0],17.2,m.recess,'x',m.bearing);
  const rail=group(h,'Sight rail');
  panel(rail,m.gun,[[-144,19],[-135,35],[-37,39],[-29,33],[65,33],[76,21]],26,1.34);
  box(rail,m.black,[14,17,0],[121,18,56],1.74);
  for(const s of sides) {
    box(rail,m.bearing,[9,16,s*28],[93,14,3],1.27);
    for(const x of [-32,49])fastener(rail,m,x,16,s*30);
  }
  for(let i=0;i<8;i++)box(rail,m.bearing,[-126+8*i,35,0],[4.1,7,25],.82);
  box(rail,m.gun,[138,36,0],[181,6,18],1.34);
  box(rail,m.metal,[179,27,0],[89,10,16],1.22);
  for(const x of [137,220,48])box(rail,m.bearing,[x,30,0],[5,14,16],.8);
  box(h,m.gun,[27,-25,0],[92,13,25],1.48);
  for(const [x,y] of [[0,-53],[57,-49]]) {
    const handle=group(h,'Launcher grip',[x,y,0]);
    box(handle,m.stock,[0,2,0],[20,49,19],1.74);
    box(handle,m.gun,[0,-20,0],[25,6,23],1.56);
    for(let i=0;i<6;i++)box(handle,m.black,[0,-13+i*6,0],[21,3.2,20],.66);
  }
  return h;
}

export const buildBlaster=(g,m,type)=>({e5:carbine,e5c:heavyBlaster,e5s:marksman,e60r:launcher})[type](g,m);
