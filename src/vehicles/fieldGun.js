import {group,panel,box,cylinder,ring,tube,sides,tau,mix,V} from '../model/geometry.js';
import {axial,bar,metal,pivot,port,shaft,strut,tooling} from '../machines/hardware.js';
import {curvedPlate} from '../props/fabrication.js';
import {turned} from '../field/hardware.js';
import {displayScale} from '../model/vehicleScale.js';
import {chine,fasteners,flange,rivet,working} from './chassis.js';
import {lap} from './lapped.js';
import {access,faceOf,louvers,openBay,plate,rail,screws,skinOf} from './dress.js';

// J-1 pattern gun on a dug-in mount. One unit is 5 mm. The head turns about
// the mount and the tube elevates about the same point, 2.08 m up. Shots
// leave 2.36 m down the bore. A seated B1 stands its feet on the crew deck.
export const gunMeters=.005;
export const bore={pivot:416,muzzle:472,recoil:34,crew:[0,108,-410]};
const display=1.9,buried=110;

function materials(m) {
  tooling(m,0x8b877c,0xa29d90,0x3d4044,.36);
  m.trim=metal('Separatist enamel',0x445a80,.43,.34,1.3);
  m.patch=metal('Grey service panel',0x9a9890,.46,.24,1.2);
  m.deck=metal('Nonskid deck',0x45464a,.88,.12,1.1);
  m.stripe=metal('Gunnery stripe',0xa8683a,.47,.28,1.3);
  m.pad=metal('Rubber seat pad',0x24262a,.84,.02,.7);
  m.screen=metal('Target screen',0xe58a35,.33,.12,.14,0xf07a1c);
  m.deck.userData.matter='recess';
  m.bolt=m.edge;
}

// A lifted surface from any point function. The normal comes from the
// neighbours, turned away from the bore axis.
function curved(raw,center) {
  const p=(u,v)=>V(...raw(u,v)),e=.004;
  return (u,v,d=0)=>{
    const a=Math.min(1-e,Math.max(e,u)),b=Math.min(1-e,Math.max(e,v));
    const n=p(a+e,b).sub(p(a-e,b)).cross(p(a,b+e).sub(p(a,b-e))).normalize();
    const q=p(u,v);
    if(n.dot(p(a,b).sub(V(...center)))<0)n.negate();
    return q.addScaledVector(n,d).toArray();
  };
}

// The hunched hood. u runs from the stern to the brow and v over the back
// from the right skirt to the left one.
export const stern=-212,brow=208;
export const hood=curved((u,v)=>{
  const z=mix(stern,brow,u),t=Math.max(0,(-70-z)/(-70-stern)),q=Math.sqrt(1-(.9*t)**2);
  const f=Math.max(0,(z-60)/(brow-60)),k=Math.min(1,Math.max(0,(-60-z)/80));
  const w=112*(.35+.65*q)*(1-.13*f),top=-10+95*q-7*f,low=mix(-26,-80,k*k*(3-2*k));
  const c=-Math.cos(Math.PI*v),s=Math.sin(Math.PI*v);
  return [w*Math.sign(c)*Math.abs(c)**.75,low+(top-low)*Math.abs(s)**.7,z];
},[0,-30,-40]);

function shell(head,m) {
  const g=group(head,'Gun hood'),s=skinOf(hood,5),{reverse}=s;
  const U=[0,.27,.49,.7,.86,1],W=[0,.17,.37,.63,.83,1];
  for(let i=0;i<5;i++)for(let j=0;j<5;j++) {
    // The tube rises through the open middle of the brow.
    if((i>2&&j===2)||(i===4&&j%4===0))continue;
    const cell=[U[i],U[i+1],W[j],W[j+1]];
    lap(g,m.under,hood,cell,{lift:1,gap:.1,n:5,m:5,reverse});
    lap(g,m.black,(u,v,d)=>hood(u,v,-1-d),cell,{lift:1,gap:.1,n:5,m:5,reverse:!reverse});
    lap(g,j%2&&i>1?m.trim:i===1&&j===2?m.edge:m.skin,hood,cell,{lift:5,gap:2,n:8,m:7,reverse});
    screws(g,m,s,cell,.6,2.3);
  }
  // Second layer: grey plates on the blue shoulders, then the fittings.
  // The red lamps on the brow mark the front from above.
  for(const [a,b] of [[.19,.35],[.65,.81]]) {
    plate(g,m.skin,s,[.51,.57,a+.01,b-.01],3);
    plate(g,m.patch,s,[.3,.385,a+.01,b-.01],3);
    louvers(g,m,s,[.395,.475,a+.01,b-.01],4,false);
    plate(g,m.stripe,s,[.72,.745,a,b],2.6);
    plate(g,m.under,s,[.9,.975,a+.035,b-.035],2.4);
    plate(g,m.hot,s,[.915,.96,a+.05,b-.05],4);
    plate(g,m.patch,s,[.755,.845,a+.015,b-.015],2.6);
  }
  for(const [a,b] of [[.03,.15],[.85,.97]]) {
    access(g,m,s,[.51,.6,a,b],m.patch);
    louvers(g,m,s,[.62,.69,a,b],4);
    access(g,m,s,[.3,.47,a,b],m.skin);
    plate(g,m.edge,s,[.72,.84,a,b],2.6);
  }
  louvers(g,m,s,[.06,.23,.42,.58],7,false);
  access(g,m,s,[.05,.24,.2,.34],m.patch);
  access(g,m,s,[.05,.24,.66,.8],m.patch);
  rail(g,m,s,[.52,.385],[.68,.385]);
  rail(g,m,s,[.52,.615],[.68,.615]);
  // Crest over the recoil well, with the aiming optic at its front.
  const crest=group(g,'Crest housing');
  chine(crest,m.under,[[-112,0,66,84,15,4,3],[-76,0,74,98,17,5,3],[34,0,78,100,16,5,3],[62,0,78,92,13,4,3]]);
  chine(crest,m.trim,[[-104,0,84,92,11,3,2],[-72,0,92,103,13,3,2],[22,0,94,105,12,3,2],[46,0,90,98,9,3,2]]);
  for(const z of [-62,-34,-6])box(crest,m.black,[0,105,z],[15,2,8],.6);
  port(crest,m,[0,88,63],7,m.lens,'z',m.edge);
  // Closed stern with the exhaust and a pull ring.
  const back=group(g,'Stern plate'),rim=[...Array(25).keys()].map(i=>hood(0,i/24,4)).map(([x,y])=>[x,y]);
  panel(back,m.edge,rim,7,1.6,[0,0,stern-3]);
  panel(back,m.skin,rim.map(([x,y])=>[x*.8,(y+22)*.8-22]),4,1.4,[0,0,stern-9]);
  flange(back,m,[0,-18,stern-14],27,7,'-z',m.edge,8);
  const exhaust=group(back,'Exhaust port',[0,-18,stern-18],[0,Math.PI,0]);
  cylinder(exhaust,m.under,[0,0,0],20,8,'z',18,28);
  cylinder(exhaust,m.recess,[0,0,4.4],15,1,'z',15,28);
  for(let i=-2;i<=2;i++)box(exhaust,m.bearing,[0,i*5.6,5.6],[27-Math.abs(i)*4,2.2,3],.6);
  for(const x of sides) {
    port(back,m,[x*44,-44,stern-12],7,x>0?m.amber:m.hot,'-z',m.edge);
    tube(back,m.gun,[[x*20,-34,stern-13],[x*30,-58,stern-17],[x*44,-66,stern-14],[x*56,-70,stern-2]],3.2,false,8);
  }
}

// Round magazine on the flank, turned by a worm on its lower edge.
function magazine(head,m,s) {
  const g=group(head,'Loading drum',[s*100,-46,-8]);
  g.scale.set(s,1.24,1.24);
  cylinder(g,m.under,[16,0,0],50,40,'x',50,44);
  cylinder(g,m.edge,[12,0,0],57,12,'x',57,44).name='Drum rim';
  cylinder(g,m.skin,[34,0,0],54,24,'x',54,44);
  cylinder(g,m.edge,[48,0,0],56,6,'x',52,44);
  cylinder(g,m.recess,[51.4,0,0],46,1.6,'x',46,40);
  ring(g,m.bearing,[53,0,0],47,3.2,'x',44);
  for(let i=0;i<10;i++) {
    const a=(i+.5)*tau/10,y=33*Math.cos(a),z=33*Math.sin(a);
    cylinder(g,m.gun,[53,y,z],8.4,5,'x',8,18);
    cylinder(g,i%5?m.bearing:m.stripe,[56.4,y,z],5.4,3,'x',4.4,14);
  }
  for(let i=0;i<16;i++) {
    const a=i*tau/16;
    box(g,m.under,[34,55*Math.cos(a),55*Math.sin(a)],[17,4,7],1,[a,0,0]);
  }
  const spoke=group(g,'Drum clamp',[60,0,0],[.72,0,0]);
  box(spoke,m.trim,[0,0,0],[7,104,15],2);
  box(spoke,m.edge,[4,0,0],[3,82,7],1);
  for(const d of sides) {
    box(spoke,m.under,[-4,d*49,0],[13,10,20],1.6);
    rivet(spoke,m,[5,d*45,0],3.4,'x');
  }
  cylinder(g,m.edge,[62,0,0],15,12,'x',13,28);
  cylinder(g,m.under,[69,0,0],9,4,'x',8,6);
  // Worm drive below the wheel.
  shaft(g,m.bearing,[28,-56,-36],[28,-56,36],7,7,16);
  for(let j=-4;j<=4;j++)cylinder(g,m.edge,[28,-56,j*7],8.6,2.4,'z',8.6,16);
  for(const d of sides)box(g,m.under,[18,-54,d*40],[34,18,9],1.6);
}

function head(root,m) {
  const h=group(root,'Gun head',[0,bore.pivot,0]);
  cylinder(h,m.bearing,[0,-137,0],122,18,'y',122,56);
  cylinder(h,m.edge,[0,-124,0],140,12,'y',134,56);
  for(let i=0;i<24;i++) {
    const a=(i+.5)*tau/24;
    rivet(h,m,[131*Math.sin(a),-117.4,131*Math.cos(a)],3.2,'y');
  }
  box(h,m.under,[0,-110,-18],[198,16,256],3);
  box(h,m.skin,[0,-103,112],[150,12,20],2);
  for(const s of sides) {
    const x=s*98,cheek=group(h,'Side cheek');
    box(cheek,m.under,[s*86,-60,-20],[20,92,244],3);
    const c=[[x,-106,-142],[x,-106,102],[x,-14,102],[x,-14,-142]];
    const low=faceOf(c,[s,0,0],.6),top=faceOf(c,[s,0,0],4);
    for(const cell of [[0,.27,0,1],[.27,.79,0,1],[.79,1,0,1]])plate(cheek,m.skin,low,cell,3.4);
    openBay(cheek,m,top,[.025,.245,.12,.88]);
    louvers(cheek,m,top,[.815,.975,.42,.9],4);
    access(cheek,m,top,[.815,.975,.1,.36],m.patch);
    // Trunnion block, its cap and the elevating ram.
    box(cheek,m.edge,[s*70,-10,0],[17,76,72],3);
    cylinder(cheek,m.bearing,[s*63,0,0],30,8,'x',30,32);
    fasteners(cheek,m,[s*70,29,-28],[s*70,29,28],4,3,'y');
    strut(cheek,m,[s*68,-98,-104],[s*66,-34,-24],8,.42,m.edge);
    magazine(h,m,s);
    tube(cheek,m.gun,[[s*70,-92,96],[s*78,-84,122],[s*96,-88,128],[s*106,-104,100],[s*96,-120,62]],5,false,9);
    // Lamp and ranging optic below the brow.
    box(cheek,m.under,[s*84,-44,110],[30,34,18],3);
    port(cheek,m,[s*84,-38,120],9,s>0?m.lens:m.amber,'z',m.edge);
    box(cheek,m.under,[s*84,-68,112],[34,16,16],2.4);
    box(cheek,m.hot,[s*84,-68,120.5],[27,8,2.4],1);
  }
  shell(h,m);
  return h;
}

function gunTube(head,m) {
  const g=group(head,'Gun tube');
  // Breech, kept short so its heel clears the hood and floor at full travel.
  box(g,m.under,[0,0,-34],[92,66,142],7);
  box(g,m.edge,[0,31,-34],[62,8,112],2.4);
  box(g,m.skin,[0,-32,-34],[74,6,118],2);
  cylinder(g,m.edge,[0,0,-107],31,10,'z',28,32);
  cylinder(g,m.bearing,[0,0,-114],19,8,'z',17,24);
  bar(g,m.stripe,[-22,0,-118],[22,0,-118],8,6,1.6);
  for(const s of sides) {
    cylinder(g,m.edge,[s*51,0,0],24,12,'x',24,32);
    box(g,m.trim,[s*46.6,4,-62],[3,30,56],1.2);
    for(let j=0;j<4;j++)box(g,m.black,[s*47.4,4,-80+j*12],[3,22,5],.8);
  }
  axial(g,m.bearing,[[34,40],[62,40],[68,36],[134,35.5],[140,33],[300,31],[436,28]],48);
  for(const [a,b,r,r2,mat] of [[36,46,44,44,m.edge],[60,70,44,41,m.edge],[128,140,41,38,m.edge],
    [144,204,37,36,m.skin],[208,214,38,38,m.under],[218,292,35.5,34.5,m.trim],[296,302,37,37,m.under],
    [306,384,34,33,m.skin],[388,396,36,36,m.edge]])cylinder(g,mat,[0,0,(a+b)/2],r,b-a,'z',r2,44).name=mat===m.trim?'Barrel sleeve':'Barrel band';
  const collar=group(g,'Fluted collar');
  for(let i=0;i<16;i++) {
    const f=group(collar,'Flute',[0,0,0],[0,0,i*tau/16]);
    box(f,i%2?m.under:m.skin,[0,38.4,99],[i%2?7:11,i%2?5:9,56],1.4);
  }
  for(let i=0;i<8;i++) {
    const f=group(g,'Barrel fluting',[0,0,0],[0,0,(i+.5)*tau/8]);
    box(f,m.edge,[0,35.4,174],[9,5,48],1.2);
    box(f,m.black,[0,34.6,345],[8,3,62],.8);
    rivet(f,m,[0,35.6,312],2.4,'y');
    rivet(f,m,[0,35.4,378],2.4,'y');
  }
  // Muzzle ring with a real bore behind it.
  const end=group(g,'Muzzle ring',[0,0,0],[Math.PI/2,0,0]);
  turned(end,m.edge,[[400,28],[404,42],[446,42],[454,36],[472,36],[472,24],[466,22]],44);
  turned(end,m.recess,[[380,22],[466,22]],36);
  cylinder(g,m.recess,[0,0,381],22,2,'z',22,36);
  cylinder(g,m.under,[0,0,425],42,5,'z',43,44);
  for(let i=0;i<8;i++) {
    const f=group(g,'Muzzle lug',[0,0,0],[0,0,i*tau/8]);
    box(f,m.skin,[0,42,436],[13,8,17],1.8);
    box(f,m.skin,[0,42,411],[13,8,10],1.8);
  }
  // Recuperators, their yoke and the charge leads.
  for(const s of sides) {
    const h=group(g,'Recoil cylinder',[s*21,-43,0]);
    cylinder(h,m.under,[0,0,100],10,132,'z',10,20);
    for(const z of [42,92,150])cylinder(h,m.edge,[0,0,z],12,9,'z',12,20);
    cylinder(h,m.bearing,[0,0,184],5.4,40,'z',5.4,16);
    tube(g,m.copper??m.bearing,[[s*40,22,30],[s*48,34,58],[s*44,38,116],[s*30,32,150]],3.4,false,8);
    tube(g,m.gun,[[s*44,-14,30],[s*54,-22,64],[s*50,-28,120],[s*36,-22,152]],4,false,8);
  }
  box(g,m.edge,[0,-41,205],[62,14,10],2.4);
  bar(g,m.edge,[0,-42,205],[0,-32,205],24,10,2);
  return g;
}

// Local +Z points out along the leg. The thigh rises to a high knee behind
// the split greave and the claw is staked through its middle.
function leg(root,m,angle) {
  const g=group(root,'Mount leg',[0,0,0],[0,angle,0]);
  const hip=[0,150,116],knee=[0,232,212],ankle=[0,38,238];
  bar(g,m.under,hip,knee,48,44,4);
  for(const s of sides) {
    bar(g,m.skin,[s*27,156,120],[s*27,234,208],9,48,2.4);
    bar(g,m.bearing,[s*13,222,220],[s*13,46,240],10,18,2);
    strut(g,m,[s*20,122,134],[s*22,92,226],6,.45,m.edge);
    tube(g,m.gun,[[s*17,164,112],[s*22,206,150],[s*18,218,196],[s*17,150,228],[s*14,60,232]],3.2,false,8);
  }
  pivot(g,m,hip,30,72,m.edge,2);
  pivot(g,m,knee,25,72,m.edge,2);
  bar(g,m.under,knee,ankle,17,26,2);
  pivot(g,m,ankle,15,46,m.bearing,1);
  const shield=group(g,'Leg greave',[0,150,256],[-.1,0,0]);
  for(const s of sides) {
    const h=group(shield,'Split greave');
    h.scale.x=s;
    const shape=[[4,-84],[22,-98],[42,-60],[49,26],[34,92],[16,106],[4,96]];
    panel(h,m.under,shape,6,1.4,[0,0,-3],[0,.2,0]);
    panel(h,m.skin,shape.map(([x,y])=>[x*.88+2,y*.94]),5,1.6,[0,0,4],[0,.2,0]);
    panel(h,m.trim,[[8,38],[38,32],[30,76],[14,86],[8,80]],3,1,[0,0,9.4],[0,.2,0]);
    box(h,m.stripe,[23,18,5],[28,7,3],.8,[0,.2,0]);
    for(let j=0;j<3;j++)box(h,m.black,[22,-14-j*13,4.6],[22,5,3],.8,[0,.2,0]);
    for(const [x,y] of [[13,-76],[34,-52],[40,20]])rivet(h,m,[x,y,9-x*.2],2.6);
  }
  const foot=group(g,'Claw foot',[0,0,240]);
  cylinder(foot,m.under,[0,12,0],34,20,'y',30,12);
  cylinder(foot,m.edge,[0,24,0],27,8,'y',20,12);
  for(let i=0;i<3;i++) {
    const toe=group(foot,'Toe',[0,0,0],[0,(i-1)*1.25,0]);
    chine(toe,m.skin,[[18,0,2,24,13,4,2],[38,0,0,17,11,4,2],[56,0,-6,5,5,2,1]]);
    rivet(toe,m,[0,20,27],2.6,'y');
  }
  shaft(foot,m.bearing,[0,-90,8],[0,30,8],6,8,14);
  box(foot,m.under,[0,-44,8],[34,70,7],1.6);
  return g;
}

// Armor between the legs. Each side opens on different equipment.
function skirt(root,m,angle,kind) {
  const g=group(root,'Mount armor',[0,0,0],[0,angle,0]);
  box(g,m.under,[0,40,146],[176,240,26],4);
  const c=[[-90,-8,166],[90,-8,166],[80,176,154],[-80,176,154]],out=[0,.07,1];
  const low=faceOf(c,out,-3),top=faceOf(c,out,1.4);
  for(const cell of [[0,.32,0,.62],[.32,.68,0,.62],[.68,1,0,.62],[0,.5,.62,1],[.5,1,.62,1]]) {
    plate(g,m.under,low,cell,1,{gap:.2,n:1,m:1});
    plate(g,m.skin,low,cell,4.4,{gap:1.8});
  }
  plate(g,m.trim,top,[.03,.47,.67,.93],3);
  plate(g,m.trim,top,[.53,.97,.67,.93],3);
  plate(g,m.stripe,top,[.05,.45,.72,.76],6);
  if(kind==='front') {
    access(g,m,top,[.35,.65,.08,.55],m.patch);
    louvers(g,m,top,[.04,.28,.1,.52],5,false);
    louvers(g,m,top,[.72,.96,.1,.52],5,false);
  } else if(kind==='power') {
    openBay(g,m,top,[.03,.29,.06,.56]);
    openBay(g,m,top,[.35,.65,.06,.56]);
    access(g,m,top,[.72,.96,.08,.54],m.patch);
  } else {
    louvers(g,m,top,[.35,.65,.08,.55],7);
    openBay(g,m,top,[.71,.97,.06,.56]);
    access(g,m,top,[.04,.28,.08,.54],m.patch);
  }
  screws(g,m,top,[.53,.97,.67,.93],3.6,2.6);
  // Two lifting eyes along the crown.
  for(const s of sides) {
    const eye=group(g,'Lifting ring',[s*62,184,146]);
    box(eye,m.edge,[0,0,0],[18,14,16],2);
    ring(eye,m.bearing,[0,12,0],7,2,'x',20);
  }
}

function column(root,m) {
  const g=group(root,'Gun mount');
  cylinder(g,m.under,[0,-20,0],158,180,'y',150,40);
  cylinder(g,m.under,[0,150,0],132,180,'y',124,48);
  cylinder(g,m.edge,[0,80,0],150,12,'y',138,48);
  cylinder(g,m.edge,[0,206,0],146,10,'y',150,56);
  cylinder(g,m.under,[0,236,0],140,56,'y',138,56);
  for(let i=0;i<12;i++) {
    const a=i*tau/12;
    curvedPlate(g,i%3?m.skin:m.trim,142,236,a,66,44,9,2);
    for(const d of sides) {
      const f=group(g,'Collar bolt',[0,236,0],[0,a+d*.18,0]);
      rivet(f,m,[0,0,152],2.6);
    }
  }
  cylinder(g,m.edge,[0,266,0],144,12,'y',136,56);
  ring(g,m.black,[0,272,0],128,3,'y',56);
  for(let i=0;i<16;i++) {
    const f=group(g,'Turning gear',[0,0,0],[0,(i+.5)*tau/16,0]);
    box(f,m.bearing,[0,193,137],[13,14,12],1.6);
  }
  for(const a of [tau/8,3*tau/8,5*tau/8,7*tau/8])leg(g,m,a);
  skirt(g,m,0,'front');
  skirt(g,m,tau/4,'power');
  skirt(g,m,-tau/4,'service');
  for(const [a,b] of [[.44,.62],[-.44,-.62]])for(const r of [118,126])
    tube(g,m.gun,[a,mix(a,b,.5),b].map((q,i)=>[r*1.15*Math.sin(q),[150,186,200][i],r*1.15*Math.cos(q)]),4.4,false,8);
  station(g,m);
  return g;
}

// Crew deck, seat and fire control. Every solid here keeps the envelope the
// game already fits a seated B1 into, so add nothing between the side guards.
function station(root,m) {
  const g=group(root,'Crew station');
  box(g,m.under,[0,40,-168],[124,150,70],4);
  box(g,m.under,[0,40,-332],[176,236,262],4);
  box(g,m.deck,[0,164,-332],[194,12,274],2.4);
  for(const x of [-78,78])for(let j=0;j<7;j++)box(g,m.bearing,[x,170,-452+j*40],[22,1.6,14],.6);
  for(const s of sides) {
    const x=s*89,c=[[x,-74,-460],[x,-74,-204],[x,152,-204],[x,152,-460]];
    const low=faceOf(c,[s,0,0],-2),top=faceOf(c,[s,0,0],2);
    for(const cell of [[0,.5,.3,1],[.5,1,.3,1],[0,1,0,.3]])plate(g,m.skin,low,cell,4,{gap:1.8});
    access(g,m,top,[.05,.45,.58,.93],m.patch);
    louvers(g,m,top,[.06,.44,.36,.52],6);
    openBay(g,m,top,[.56,.94,.38,.9]);
    plate(g,m.stripe,top,[.03,.97,.2,.25],2);
    // Side guard beside the seat.
    box(g,m.under,[s*83,222,-374],[13,102,170],3);
    const q=s*90,d=[[q,174,-454],[q,174,-294],[q,270,-294],[q,270,-454]],guard=faceOf(d,[s,0,0],-.6);
    plate(g,m.skin,guard,[0,1,0,1],3.4,{gap:1});
    plate(g,m.trim,faceOf(d,[s,0,0],2.6),[.08,.92,.52,.88],2.4);
    louvers(g,m,faceOf(d,[s,0,0],1.4),[.12,.5,.12,.44],5);
    bar(g,m.bearing,[s*88,166,-448],[s*88,272,-236],13,14,2);
    rail(g,m,faceOf(d,[s,0,0],2.6),[.1,.94],[.9,.94],7);
  }
  const back=[[80,-74,-463],[-80,-74,-463],[-80,152,-463],[80,152,-463]];
  const low=faceOf(back,[0,0,-1],-3),top=faceOf(back,[0,0,-1],1);
  for(const cell of [[0,.5,.28,1],[.5,1,.28,1],[0,1,0,.28]])plate(g,m.skin,low,cell,4,{gap:1.8});
  access(g,m,top,[.06,.44,.36,.9],m.trim);
  louvers(g,m,top,[.56,.94,.62,.92],5,false);
  access(g,m,top,[.56,.94,.34,.56],m.patch);
  for(const s of sides)port(g,m,[s*72,-20,-465],6,m.hot,'-z',m.edge);
  // Seat on a sprung post.
  box(g,m.edge,[0,176,-406],[88,10,84],2.4);
  cylinder(g,m.under,[0,210,-406],30,62,'y',26,24);
  for(let j=0;j<5;j++)ring(g,m.bearing,[0,190+j*10,-406],31,3,'y',28);
  for(const s of sides)strut(g,m,[s*38,182,-440],[s*36,258,-376],6,.42,m.edge);
  box(g,m.under,[0,264,-406],[104,18,92],3);
  for(let j=0;j<4;j++)box(g,m.pad,[0,282,-446+j*23],[100,18,21],4);
  // Fire control. The grip recess faces the seat.
  box(g,m.under,[0,272,-304],[132,186,48],4);
  const f=[[62,190,-329],[-62,190,-329],[-62,300,-329],[62,300,-329]],front=faceOf(f,[0,0,-1],-1.2);
  louvers(g,m,front,[.08,.92,.08,.42],8);
  box(g,m.black,[0,296,-328],[96,26,4],1.4);
  box(g,m.edge,[0,336,-328],[150,56,22],4);
  box(g,m.black,[0,337,-339],[92,38,2],1);
  box(g,m.screen,[-18,338,-340],[48,28,1.6],.6);
  for(let i=0;i<4;i++)for(let j=0;j<2;j++)box(g,(i+j)%3?m.edge:m.amber,[17+i*8,330+j*13,-340],[5,7,2],.6);
  for(const s of sides)cylinder(g,s>0?m.stripe:m.edge,[s*60,338,-340],8,4,'z',7,18);
  box(g,m.amber,[0,362,-338],[54,5,5],1);
  const lee=faceOf([[-62,190,-279],[62,190,-279],[62,356,-279],[-62,356,-279]],[0,0,1],-1);
  plate(g,m.skin,lee,[0,1,0,1],3.4,{gap:1});
  plate(g,m.trim,faceOf([[-62,190,-279],[62,190,-279],[62,356,-279],[-62,356,-279]],[0,0,1],2),[.1,.9,.55,.9],2.4);
  louvers(g,m,faceOf([[-62,190,-279],[62,190,-279],[62,356,-279],[-62,356,-279]],[0,0,1],2),[.12,.88,.12,.46],7);
  for(const s of sides)tube(g,m.gun,[[s*52,186,-290],[s*60,176,-262],[s*56,160,-222],[s*50,120,-196]],5,false,9);
}

export function fieldGun(model,m,config) {
  materials(m);
  // The mount goes 0.55 m into the ground. On the turntable it stands on that
  // buried end, and the datum puts exports back at ground level.
  const datum=[0,buried*display,0];
  const root=group(model,'Gun emplacement',datum);
  root.scale.setScalar(display);
  displayScale(model,gunMeters,display,datum);
  column(root,m);
  const top=head(root,m),barrel=gunTube(top,m);
  top.rotation.y=config.aim==='slew'?-.62:0;
  barrel.rotation.x=config.aim==='high'?-.45:config.aim==='low'?.31:0;
  working(root,'Loading drum','Fluted collar','Muzzle lug','Turning gear','Recoil cylinder');
  return {head:top,weapon:barrel};
}
