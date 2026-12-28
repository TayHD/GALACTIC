import {liftPack} from './jetPack.js';
import {cellPack,rocketPack,medicPack,engineerPack,signalPack,ammunitionPack} from './kitPacks.js';
import {rescuePack} from './rescueGear.js';
import {scoutRadio} from './scoutArmor.js';
import {group,box,loft,panel,patch,cylinder,ring,tube,surface,through,sides,tau,insetScrew,mix,clamp,signedPow} from './geometry.js';
import {katarnPack} from './commandoKit.js';

function crest(g,m,p,d,mat=m.graphite) {
  const seal=group(g,'Republic crest',p);
  ring(seal,mat,[0,0,0],d,.041*d,'z');
  cylinder(seal,mat,[0,0,.42],d*.22,2,'z');
  for(let j=0;j<8;j++){
    const spoke=group(seal,'Ray',[0,0,0],[0,0,j*tau/8]);
    box(spoke,mat,[0,d*.42,.47],[.098*d,.52*d,1.41],.45);
    box(spoke,mat,[0,d*.62,.47],[.25*d,.097*d,1.6],.41);
    surface(spoke,mat,9,2,(u,v)=>[d*(.78+v*.092)*Math.sin(u*.61-.3),d*(.78+v*.092)*Math.cos(u*.61-.3),1]);
  }
}

function supply(pack,m) {
  const top=m.duck;
  pack.scale.set(1.27,1.31,1.38);
  pack.position.set(0,806,-112);
  // The bowed pack front and its fabric flap use the same profile.
  const path=[[-89,34],[-83,46],[-63,60],[-35,69],[-9,72],[20,70],[47,65],[72,54],[87,41],[92,12]];
  function shell(u,v,d=0) {
    const [y,z]=through(path,v,.78), x=(u-.5)*142;
    return [x,y,z-6.4*(x/72)**2+d];
  }
  surface(pack,m.shell,32,45,(u,v)=>shell(u,v));
  for(const s of sides) {
    const half=group(pack,'Strut');half.scale.x=s;
    panel(half,m.armor,[[0,-88],[32,-88],[43,-81],[56,-58],[64,-24],[65,21],[60,48],[46,76],[28,91],[0,91]],12,1.66,[66,0,0],[0,-Math.PI/2,0]);
    const upper=[[0,88],[27,88],[48,76],[56,55],[62,24],[20,11],[0,9]];
    const lower=[[0,2],[20,5],[63,14],[61,-19],[52,-53],[37,-84],[0,-84]];
    for(const row of [upper,lower])panel(half,m.edging,row,12,2,[75,0,0],[0,-Math.PI/2,0]);
    for(const t of [0,1]) surface(half,m.armor,14,2,(u,v)=>{
      const [x,y,z]=shell(u*.5+.5,t);
      return [x,y,mix(-6,z,v)];
    });
  }
  box(pack,m.inlay,[0,0,-4],[138,174,22],6);
  const flap=(u,v,h=0)=>{
    const x=2*u-1;
    const [a,y,z]=shell(u,mix(.672-.045*(1-x*x),.995,v),4);
    const wrinkle=1.76*Math.sin(12*x+v*2)+1.4*Math.cos(7*x-v);
    return [a*(.94+v*.23),y+v*(6+wrinkle*.52)+h*.78,z+h+wrinkle+6*v+5*x*x];
  };
  surface(pack,top,50,24,(u,v)=>flap(u,v));
  for(const t of [0,1]) {
    tube(pack,top,Array.from({length:39},(_,i)=>flap(i/38,t)),2.22);
    tube(pack,top,Array.from({length:16},(_,i)=>flap(t,i/15)),2.11);
    surface(pack,top,40,2,(u,v)=>flap(u,t,-6*v));
    surface(pack,top,4,18,(u,v)=>flap(t,v,-6*u));
  }
  const p=flap(.5,.062,1);
  cylinder(pack,m.stock,p,4.85,5.4,'z');
  ring(pack,m.alloy,[p[0],p[1],p[2]+2.9],3.49,.56,'z');
  crest(pack,m,[0,-4,72.6],35);
}

function survival(p,m) {
  p.position.set(0,797,-108);
  const base=m.armor;
  for(const s of sides) {
    box(p,m.gasket,[s*38,2,-15],[31,162,34],6.2);
    box(p,m.edging,[s*38,8,-11],[38,89,27],4.1);
  }
  box(p,m.inlay,[0,0,8],[130,199,52],11);
  box(p,base,[0,0,33],[119,187,40],7);
  box(p,m.stripe,[0,18,54],[18,148,3],.73);
  for(const s of sides) {
    cylinder(p,m.stripe,[0,s*88,23],22.4,119,'x');
    const r=group(p,'Side rail');r.scale.x=s;
    for(const f of sides) {
      const block=group(r,'Strap housing',[0,0,0]);block.scale.y=f;
      panel(block,base,[[48,9],[68,9],[81,15],[66,99],[53,104],[48,104]],57,2.52,[0,0,16]);
      cylinder(block,m.gasket,[66,84,17],8,5,'x');
      cylinder(block,m.gun,[69,84,17],6.2,2,'x');
      ring(block,m.inlay,[70,84,17],6,.81,'x');
    }
    box(r,m.edging,[58,0,18],[19,12,51],1.98);
    const clamp=group(r,'Cartridge strap',[27,18+s*21,55]);
    box(clamp,m.shell,[0,0,0],[21,s===1?47:75,11],2.51);
    box(clamp,m.inlay,[0,7,6],[9,s===1?19:44,2],1);
  }
  const mast=group(p,'Polar beacon',[-60,93,11],[.19,0,.04]);
  cylinder(mast,m.inlay,[0,7,0],4.2,19);
  cylinder(mast,m.alloy,[0,71,0],1.5,114);
  cylinder(mast,m.edging,[0,128,0],3.8,16);
}

function desertPack(p,m) {
  p.position.set(0,802,-116);
  for(const s of sides) {
    box(p,m.glove,[s*41,1,-22],[28,128,51],4.68);
    box(p,m.edging,[s*41,4,-4],[34,107,28],2.56);
    for(const y of [-29,33])box(p,m.inlay,[s*41,y,-8],[36,13,25],1.43);
  }
  box(p,m.shell,[0,3,14],[131,135,42],3);
  cylinder(p,m.edging,[0,-54,16],23,136,'x');
  for(const s of sides) {
    cylinder(p,m.inlay,[s*68,-54,16],19,5,'x');
    cylinder(p,m.shell,[s*71,-54,16],17,3,'x');
    ring(p,m.moulding,[s*73,-54,16],16.8,.66,'x');
    for(let i=0;i<2;i++)box(p,m.edging,[s*66,45,7+i*13],[3,18,9],1);
  }
  box(p,m.edging,[0,71,16],[136,12,47],2);
  box(p,m.inlay,[-21,38,36],[65,42,3],.85);
  for(let i=0;i<2;i++)box(p,i?m.indigo:m.red,[-42+i*14,42,38],[8,23,2],.61);
  box(p,m.edging,[16,24,37],[18,52,6],1.5);
  box(p,m.moulding,[16,33,41],[12,2,2],.54);
  cylinder(p,m.edging,[16,48,39],10,7,'z');
  insetScrew(p,m,[16,48,44],'z',3.25);
  cylinder(p,m.armor,[51,21,40],9,111);
  for(const y of [-28,61,78])cylinder(p,m.inlay,[51,y,40],10,2.6);
  tube(p,m.edging,[[51,76,40],[49,101,39],[40,115,38],[25,121,35],[9,119,31],
    [-3,106,21],[-7,74,21]],4.6,false,12);
  for(const [x,z] of [[-7,21],[51,40]])cylinder(p,m.shell,[x,76,z],6.35,13);
}

function marinePack(p,m) {
  p.position.set(0,799,-110);
  const top=group(p,'Thermal hood');
  box(top,m.gasket,[0,29,-15],[159,139,69],9);
  box(top,m.graphite,[0,32,4],[177,123,91],8);
  // A rolled top cap narrows into the pair of canister mounts. Curving
  // the skin around the upper corners keeps the front free of box seams.
  const rows=[[-24,42,77],[-16,59,80],[59,79,82],[78,83,79],
    [91,81,68],[98,73,48],[99,70,20],[95,68,-21]];
  const cover=(u,v,lift=0)=>{
    const [y,w,z]=through(rows,v);
    const x=u*2-1;
    const bend=clamp((Math.abs(x)-.59)/.41);
    return [x*w,y-5.22*x*x+lift*Math.sin(v*1.91),z-4*x*x-11*bend*bend+lift*Math.cos(v*1.91)];
  };
  const line=(a,b,n,mat,r)=>tube(top,mat,Array.from({length:n+1},(_,i)=>cover(mix(a[0],b[0],i/n),mix(a[1],b[1],i/n),1.15)),r,false,6,1);
  for(const d of [0,-4.6])surface(top,d?m.inlay:m.shell,30,26,(u,v)=>cover(u,v,d));
  for(const s of [0,1]) {
    surface(top,m.edging,22,2,(u,v)=>cover(s,u,-4.6*v));
    surface(top,m.edging,22,2,(u,v)=>cover(u,s,-4.6*v));
    line([.081+.838*s,.045],[.081+.838*s,.92],26,m.inlay,.91);
  }
  line([.032,.094],[.969,.094],24,m.inlay,1.13);
  line([.031,.687],[.966,.687],24,m.edging,2.1);
  for(const s of sides) {
    const bracket=group(p,'Power cell',[s*92,26,9],[0,0,s*-.112]);
    box(bracket,m.armor,[0,0,0],[36,99,73],6.1);
    box(bracket,m.edging,[0,6,37],[31,65,5],2);
    box(bracket,m.inlay,[0,17,39],[25,31,5],1.23);
    cylinder(bracket,m.gasket,[s*16,12,4],16.4,6,'x',15,22);
    cylinder(bracket,m.moulding,[s*20,12,4],12,5,'x',12,24);
    ring(bracket,m.alloy,[s*22,12,4],9.3,.86,'x',28);
    for(const y of [-22,24])insetScrew(bracket,m,[0,y,41],'z',2.45);
  }
  cylinder(p,m.gun,[0,-37,22],15,184,'x',15,34);
  for(const x of [-89,-46,46,89])cylinder(p,m.inlay,[x,-37,22],15.41,5,'x',15.41,24);
  for(const s of sides) {
    cylinder(p,m.graphite,[s*94,-37,22],13,6,'x',13,22);
    const pocket=group(p,'Lower case',[s*25,-79,12],[-.092,.122*s,0]);
    box(pocket,m.inlay,[0,0,0],[48,61,53],5.6);
    box(pocket,m.shell,[0,1,23],[45,56,12],3);
    box(pocket,m.edging,[0,16,31],[44,17,5],1.49);
    box(pocket,m.gasket,[0,13,34],[26,8,2],.85);
    for(const x of [-8,0,8])box(pocket,m.alloy,[x,13,35],[5,6,3],.77);
  }
}
function twinArc(p,m) {
  p.position.y=765;
  p.scale.y=.907;
  const frame=group(p,'ARC twin pod frame',[0,13,0]);
  box(frame,m.gasket,[0,0,-5],[193,192,75],6);
  box(frame,m.inlay,[0,0,37],[161,178,18],3.1);
  box(frame,m.gun,[0,9,47],[116,157,13],4);
  box(frame,m.edging,[0,32,67],[64,255,42],4);
  box(frame,m.shell,[0,22,87],[34,231,8],2);
  cylinder(frame,m.shell,[0,157,65],29,68);
  loft(frame,m.shell,[[186,29],[204,25],[235,8],[239,3]],([x,y,z])=>[x,y,z+65],38);
  cylinder(frame,m.gun,[0,185,65],30,7);
  for(const s of sides) {
    const pod=group(frame,'ARC outrigger',[114*s,0,38]);
    box(pod,m.edging,[0,0,0],[56,177,58],6);
    cylinder(pod,m.graphite,[0,92,0],24,31);
    loft(pod,m.shell,[[107,22],[114,22],[131,11],[135,5]],null,32);
    for(let j=-1;j<=1;j++) {
      box(pod,m.inlay,[0,39*j,29],[48,33,7],1.4,[0,0,-s*.5]);
      box(pod,m.shell,[0,39*j,32],[43,29,4],.83,[0,0,-s*.5]);
    }
    box(pod,m.graphite,[-s*33,4,-14],[23,132,18],1.28);
  }
}
function arcPack(p,m,early) {
  // The aerial and tank rise to the underside of the shoulder wings.
  p.position.y=803;
  p.scale.set(1.07,1.17,1);
  const cap=early?m.shell:m.gun;
  const main=early?m.stripe:m.gasket;
  // Rails bridge the gap between the flat pack and curved shoulder blades.
  for(const s of sides) {
    box(p,m.moulding,[42*s,4,-24],[22,117,54],3.6);
    box(p,m.lining,[42*s,4,-14],[27,131,11],1.8);
    for(const y of [-46,54])box(p,m.edging,[42*s,y,-21],[30,15,38],1.92);
    box(p,m.inlay,[49*s,-12,-27],[22,20,39],1.72);
  }
  box(p,m.lining,[-7,0,9],[132,174,48],5);
  box(p,main,[-39,0,39],[86,167,33],4);
  box(p,m.stock,[-38,0,56],[72,150,4],1.42);
  cylinder(p,m.gun,[-49,42,60],21,12,'z');
  ring(p,m.bolt,[-49,42,66],17.3,2.04,'z');
  cylinder(p,m.canvas,[-49,42,66],15,3,'z');
  for(const y of [34,56])box(p,early?m.moulding:m.canvas,[-16,y,61],[17,18,7],1.8);
  box(p,early?m.graphite:m.canvas,[-40,-32,61],[56,65,9],2.2);
  if(early) {
    for(const y of [-44,-58])box(p,m.moulding,[-49,y,66],[33,11,5],1.03);
    box(p,m.moulding,[-23,-42,66],[11,41,5],1.03);
    cylinder(p,m.alloy,[-34,-17,66],5.6,4,'z');
  }
  if(!early)for(const s of sides)for(const k of sides) box(p,m.glove,[-39+s*14,-31+k*14,66],[24,24,6],2);
  const tubeBox=group(p,'Pressure cylinder',[28,1,47]);
  cylinder(tubeBox,m.stock,[0,0,0],15,142);
  loft(tubeBox,cap,[[-89,10],[-86,15],[-76,20],[-55,21],[-44,18],[-37,13]]);
  loft(tubeBox,cap,[[-4,17],[-2,18],[79,18],[85,16],[86,14]]);
  for(const y of [-73,-50,64]) cylinder(tubeBox,m.gasket,[0,y,0],y<0?20.63:18.35,1.5);
  const aerial=group(p,'ARC signal tube',[67,3,22]);
  cylinder(aerial,m.stock,[0,7,0],11,167);
  cylinder(aerial,cap,[0,94,0],15,37);
  cylinder(aerial,m.moulding,[0,102,0],15.5,1.83);
  tube(aerial,m.gun,[[0,-62,0],[0,-77,0],[7,-84,0],[11,-86,0]],10.86);
  if(!early) {
    for(let i=0;i<6;i++) cylinder(tubeBox,m.graphite,[0,17+i*6,0],18.51,1.8);
    cylinder(aerial,m.alloy,[0,131,1],2,43);
  }
}
function jet(p,m) {
  p.position.y=799;
  p.scale.x=.95;
  box(p,m.gasket,[0,7,15],[159,154,56],7);
  panel(p,m.shell,[[-79,48],[-72,86],[0,123],[72,86],[79,48]],43,3,[0,0,11]);
  for(const s of sides) {
    const j=group(p,'Booster',[s*79,4,23]);
    cylinder(j,m.gun,[0,0,1],17,158);
    const shoulder=([x,y,z],{j,c,s:i})=>[x,y+(j>1?9*s*i:0),z];
    loft(j,m.armor,[[-70,15],[-66,21],[42,20],[59,19]],shoulder);
    // The stamped outer cover has two sloping ends and a narrow return.
    const cover=group(j,'Booster cover',[0,-4,0],[0,.07*s,0]);
    const cheek=[[-16,43],[-6,59],[11,66],[16,56],[16,-29],[8,-57],[-11,-63],[-16,-52]];
    for(const [mat,depth,n] of [[m.gun,14,1.067],[m.edging,17,1],[m.armor,20,.94]]) {
      panel(cover,mat,cheek.map(([x,y])=>[x*s*n,y*n]),4,1,[0,0,depth],null,
        (x,y,z)=>[x,y,z-.009*x*x-.0019*(y-2)*x*s]);
    }
    for(const y of [-42,42])insetScrew(cover,m,[3*s,y,23],'z',2.13);
    cylinder(j,m.metal,[0,71,0],16.54,28);
    cylinder(j,m.alloy,[0,81,0],17,4.22);
    for(const y of [-71,-61,60])ring(j,m.graphite,[0,y,0],y<0?19:17,1.43);
    loft(j,m.stripe,[[85,16],[90,13.7],[98,9],[105,1]]);
    cylinder(j,m.gun,[0,-76,0],11.2,26);
    const bell=group(j,'Exhaust',[0,-84,0],[0,0,s*.15]);
    loft(bell,m.metal,[[-42,17],[-40,17.26],[-34,15.5],[-20,12.7],[-4,8],[2,9]]);
    cylinder(bell,m.recess,[0,-42,0],14,2.36);
    ring(bell,m.alloy,[0,-42,0],15.1,1.09);
    cylinder(bell,m.red,[0,-34,0],15.8,1.8);
    ring(bell,m.gun,[0,-3,0],8.52,1.4);
    cylinder(j,m.graphite,[s*19,-55,0],5,13,'x',5,16);
    insetScrew(j,m,[s*26,-55,0],'x',4.45);
    box(p,m.inlay,[44*s,1,45],[20,139,8],3);
    box(p,m.stock,[42*s,2,49],[16,121,6],2);
  }
  loft(p,m.stripe,[[-77,32,32,0,45],[-75,34,34,0,45],[62,29,29,0,43],[106,26,26,0,43]]);
  cylinder(p,m.gun,[0,106,43],26,8);
  loft(p,m.stripe,[[110,25,25,0,43],[127,20,20,0,43],[144,12,12,0,43],[151,2,2,0,43]]);
  cylinder(p,m.edging,[0,72,43],29.6,4);
  box(p,m.shell,[0,19,75],[24,173,10],3.43,[-.039,0,0]);
  cylinder(p,m.graphite,[0,-77,45],25,12);
  cylinder(p,m.metal,[0,-85,45],17,7);
  ring(p,m.alloy,[0,-89,45],15,1.8);
  for(const y of [-61,53,81]) {
    const bracket=group(p,'Casing band',[0,y,43]);
    ring(bracket,m.alloy,[0,0,0],y<0?33:29,1.2);
    insetScrew(bracket,m,[0,0,36-y*.039],'z',2.23);
  }
}
function attenuator(p,m) {
  // The center channel stays open almost to the belt. Both streamlined
  // housings narrow just below the shoulder joint before curving inward.
  p.position.set(0,818,-115);
  box(p,m.gasket,[0,11,-15],[103,155,44],8.4);
  box(p,m.inlay,[0,12,-7],[117,182,32],11);
  const throat=group(p,'Exposed power cell',[0,-5,33]);
  cylinder(throat,m.gasket,[0,4,0],13.88,180);
  cylinder(throat,m.alloy,[0,4,0],14.41,175);
  cylinder(throat,m.bolt,[0,2,5],13.3,153);
  for(const y of [-74,-64,43,68]) {
    cylinder(throat,m.gun,[0,y,5],13.75,4.38);
    ring(throat,m.alloy,[0,y+2.48,5],13.16,.8);
  }
  for(const s of sides) {
    const h=group(p,'Paired boosters');h.scale.x=s;
    const profile=[[-113,39,2,8],[-108,46,4,14],[-92,56,6,31],[-65,69,6,37],
      [-6,79,4,42],[41,85,1,43],[77,82,-3,41],[101,70,-5,36],[108,57,-6,27],[111,42,-8,19]];
    const point=(u,t,d=0)=>{
      const [y,w,z,b]=through(profile,t,.636);
      const lip=.082*clamp(1-u*6);
      const x=mix(15,w,u);
      const ridge=1-.291*u-.54*u**3;
      return [x,y+(3.2*u-6*u*u)*t,z+d+(ridge+lip)*b];
    };
    const wing=group(h,'Booster fairing');
    surface(wing,m.armor,25,45,(u,v)=>point(u,v));
    for(const i of [0,1]) {
      surface(wing,m.edging,25,5,(u,v)=>{
        const [x,y,z]=point(u,i);
        return [x,y,mix(z,-12,v)];
      });
      surface(wing,i?m.armor:m.moulding,6,45,(u,v)=>{
        const [x,y,z]=point(i,v);
        return [x,y,mix(z,-12,u)];
      });
      tube(wing,m.edging,Array.from({length:38},(_,j)=>point(i,j/37,.63)),1.79,false,7,1);
    }
    surface(wing,m.inlay,23,39,(u,v)=>{
      const [x,y]=point(u,v);
      return [x,y,-12];
    });
    const edge=(u,v,d=0)=>point(.271+.318*v+.26*u,.18+.68*v,d);
    surface(wing,m.shell,7,31,(u,v)=>edge(u,v,1.54));
    for(const u of [0,1])tube(wing,m.inlay,Array.from({length:25},(_,i)=>edge(u,i/24,1.58)),.65,false,5,1);
    for(const v of [.257,.715])insetScrew(wing,m,edge(.53,v,1.78),'z',2.07);
    const exhaust=group(wing,'Booster exhaust',[31,-108,14],[0,0,-.16]);
    cylinder(exhaust,m.gun,[0,0,0],11.6,19,'y',12.39,24);
    cylinder(exhaust,m.recess,[0,-10,0],10.5,3,'y',10.5,24);
    ring(exhaust,m.alloy,[0,-11,0],9.94,1.14);
    cylinder(exhaust,m.gasket,[0,-11,0],6.95,3,'y');
  }
  for(const s of sides) {
    const plug=group(p,'Center latch',[0,s*94,s>0?22:15],[0,0,0]);
    box(plug,m.edging,[0,0,0],[31,27,25],3.4);
    box(plug,m.shell,[0,0,9],[23,23,15],2.3);
    box(plug,m.moulding,[0,0,17],[12,3,3],.78);
  }
}

function diveRig(p,m) {
  p.position.set(0,753,-139);
  box(p,m.gasket,[0,44,-15],[139,220,84],12);
  p.scale.set(1.063,1.057,1);
  box(p,m.inlay,[0,11,-2],[168,282,69],11);
  const main=group(p,'Hydrojet housing');
  const profile=[[-99,131],[-83,160],[83,160],[101,131],[97,-44],[70,-164],
    [59,-176],[-59,-176],[-71,-164],[-100,-44]];
  panel(main,m.edging,profile,86,5,[0,0,12]);
  panel(main,m.armor,profile.map(([x,y])=>[.934*x,.971*y]),40,5,[0,0,39]);
  const intake=[[-57,-46],[57,-46],[55,-85],[34,-153],[-34,-153],[-55,-85]];
  panel(main,m.inlay,intake,6,2.5,[0,0,61]);
  panel(main,m.graphite,intake.map(([x,y])=>[x*.92,(y+95)*.937-95]),4,1.24,[0,0,66]);
  for(const x of [-36,-12,12,36]) {
    panel(main,m.edging,[[-7,-46],[7,-46],[1,-114],[0,-117]],5,.81,[x,0,70],[0,0,-x*.0032]);
  }
  box(p,m.inlay,[0,51,60],[67,122,11],3.2);
  box(p,m.moulding,[0,48,63],[62,116,8],2);
  panel(p,m.shell,[[-33,101],[33,101],[33,80],[8,59],[7,-8],[-7,-8],[-8,59],[-33,80]],4,1.32,[0,0,68]);
  for(const s of sides) {
    for(let j=0;j<4;j++)cylinder(p,j===1?m.aqua:m.gun,[s*20,47-j*13,67],3.31,3,'z',3.31,12);
    cylinder(p,m.gasket,[s*53,149,5],13.28,18);
    const side=group(p,'Thruster fairing');side.scale.x=s;
    panel(side,m.armor,[[73,102],[162,115],[190,104],[190,46],[103,-22],[68,-13]],35,4,[0,0,6]);
    panel(side,m.edging,[[87,90],[156,101],[162,47],[104,1],[90,-2]],6,2.1,[0,0,24]);
    crest(side,m,[126,58,29],21);
    for(const i of [-1,1]) {
      cylinder(side,m.gasket,[183,73+i*28,6],38,14);
      cylinder(side,m.armor,[183,73+i*28,6],39,11);
    }
    const thruster=group(side,'Dive thruster',[183,0,6]);
    const sections=[[-212,19],[-199,33],[-188,34],[118,34],[159,34],[211,34],[224,32],[234,26],[241,17],[245,7],[246,.5]];
    loft(thruster,m.armor,sections,null,56);
    for(const y of [122,-188]) {
      cylinder(thruster,m.gun,[0,y,0],34.4,6);
      ring(thruster,m.edging,[0,y-4,0],34.5,1.81);
      ring(thruster,m.edging,[0,y+4,0],34.5,1.81);
    }
    panel(thruster,m.shell,[[21,208],[33,197],[41,173],[44,98],[43,87],[37,104],[25,116]],5,1.45,[14,0,0],[0,-1.05,0]);
    // Outer fin slopes back from the rounded nose. A cuff surrounds
    // the gap between the pressure tube and the rotating vane housing.
    const blade=group(thruster,'Stabilizer',[0,0,0],[0,-.35,0]);
    panel(blade,m.armor,[[28,205],[49,188],[62,165],[70,94],[67,81],[55,103],[28,114]],6,1.62);
    tube(blade,m.edging,[[36,192,3],[47,175,3],[55,155,3],[61,119,3]],1.3,false,6,3);
    cylinder(thruster,m.gun,[0,-224,0],18,39);
    cylinder(thruster,m.inlay,[0,-217,0],22,6);
    cylinder(thruster,m.armor,[0,-247,0],34,39,'y',32,48);
    for(const y of [-230,-264])ring(thruster,m.edging,[0,y,0],32.4,2);
    cylinder(thruster,m.gun,[0,-266,0],31,4);
    cylinder(thruster,m.graphite,[0,-268,0],25,3);
    for(let i=0;i<6;i++) {
      const r=group(thruster,'Jet vane',[0,-269,0],[0,tau*i/6,0]);
      box(r,m.alloy,[15,0,0],[18,2.5,5],.56,[.3,0,0]);
    }
    cylinder(thruster,m.inlay,[0,-270,0],8,6);
  }
}

function specialistPack(p,m) {
  p.position.set(0,813,-121);
  box(p,m.gasket,[0,2,3],[86,181,26],5.1);
  box(p,m.edging,[0,51,7],[100,77,30],7);
  const cell=group(p,'Recessed cell',[0,-29,27]);
  cylinder(cell,m.moulding,[0,0,0],12,121);
  cylinder(cell,m.inlay,[0,1,0],12.5,76);
  for(const y of [-55,-45,-39,43,48,56])cylinder(cell,m.graphite,[0,y,0],13,3.2);
  for(const s of sides) {
    const half=group(p,'Tapered pack fin');
    half.scale.x=s;
    loft(half,m.armor,[
      [-111,3,6,30,20],[-107,8,10,30,21],[-94,15,17,31,20],
      [-64,18,19,33,18],[40,22,22,36,15],[67,22,22,36,14],
      [84,20,21,34,13],[99,13,18,27,13],[109,5,11,18,13]
    ],null,52);
    box(half,m.edging,[9,72,22],[16,73,21],3.5);
    box(half,m.inlay,[9,58,33],[12,24,2],1);
    tube(half,m.shell,[[16,36,25],[17,13,25],[17,-49,25],[19,-91,24]],1.1);
    box(half,m.moulding,[49,40,9],[10,53,25],3);
  }
  box(p,m.gun,[0,87,28],[29,34,11],2.2);
  box(p,m.shell,[0,87,32],[26,31,13],2.32);
}

export function fieldPack(root,m,type,config) {
  const p=group(root,'Backpack • '+type,[0,792,-121],[0,Math.PI,0]);
  if(type==='radio') {
    p.position.set(0,826,config.body==='scout'?-101:-127);
    scoutRadio(p,m);
  } else if(type==='specialist')specialistPack(p,m);
  else if(['katarn','tech','demo'].includes(type)) {
    p.position.set(0,846,-116);
    p.scale.set(1.061,1.185,1);
    katarnPack(p,m,type);
  } else if(type==='jet') jet(p,m);
  else if(type==='lift')liftPack(p,m);
  else if(type==='scuba') diveRig(p,m);
  else if(type==='marine')marinePack(p,m);
  else if(type==='snow')survival(p,m);
  else if(type==='sand')desertPack(p,m);
  else if(type==='marshal')attenuator(p,m);
  else if(type==='twinArc') twinArc(p,m);
  else if(type==='arc'||type==='earlyArc') arcPack(p,m,type==='earlyArc');
  else if(type==='medic'||type==='bomb')rescuePack(p,m,type,root);
  else if(type==='cells')cellPack(p,m);
  else if(type==='stretcher')medicPack(p,m);
  else if(type==='signal')signalPack(p,m,config.antenna==='folded');
  else if(type==='ammunition')ammunitionPack(p,m);
  else if(type==='tools')engineerPack(p,m);
  else if(type==='rockets')rocketPack(p,m,config);
  else supply(p,m);
  return p;
}
