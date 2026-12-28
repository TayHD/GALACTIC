// Small equipment that leaves the pack: hand tools, thrown canisters and
// charges. Each one is built around the point where a game holds or sets it.
import {toolCase,wand} from './deckCrew.js';
import {group,box,panel,cylinder,ring,tube,loft,sides,tau,insetScrew} from './geometry.js';

// A faint lamp in the fluid. The display material is far too bright for a
// whole cylinder and would burn out to white.
export function bacta(m) {
  if(!m.bacta) {
    m.bacta=m.aqua.clone();
    m.bacta.color.setHex(0x0a5f78);
    m.bacta.emissive.setHex(0x0aa3c0);
    m.bacta.emissiveIntensity=.34;
    m.bacta.roughness=.12;
  }
  return m.bacta;
}

// Handle along +Y with the grip at the origin, flame along +Z.
function cutter(g,m) {
  cylinder(g,m.stock,[0,0,0],10.5,112,'y',10.5,20);
  for(let i=0;i<9;i++)cylinder(g,m.gun,[0,-46+i*11.5,0],11.8,4.4,'y',11.8,20);
  cylinder(g,m.alloy,[0,-60,0],11.6,8,'y',10.4,20);
  cylinder(g,m.metal,[0,-69,0],6,12,'y',6,14);
  ring(g,m.bolt,[0,-66,0],7,1.6,'y',16);
  loft(g,m.armor,[[56,12.6,12.6],[60,13.4,13.4],[68,13.4,13.4],[72,9.4,9.4],[112,9,9],[116,11.4,11.4],[124,11.4,11.4]],null,24);
  for(const y of [64,120])ring(g,m.gasket,[0,y,0],y<100?13.4:11.4,1,'y',24);
  // The gas line follows the shaft and enters the head from behind.
  tube(g,m.stock,[[0,54,-11],[0,70,-19],[0,104,-18],[0,130,-20],[0,139,-13]],3.6,false,8).userData.relief=null;
  const head=group(g,'Cutting head',[0,137,0]);
  box(head,m.gun,[0,0,2],[27,28,36],3);
  for(const s of sides) {
    cylinder(head,m.alloy,[s*14,0,-4],8,3,'x',7,18);
    insetScrew(head,m,[s*16,0,-4],'x',3.4);
  }
  panel(head,m.armor,[[-17,-6],[-12,13],[24,9],[24,-6]],21,2,[0,8,2],[0,-Math.PI/2,0]);
  for(const [z,r,q,mat] of [[25,9,9,m.metal],[34,7.4,6.6,m.gun],[46,5.4,3.8,m.metal]])cylinder(head,mat,[0,-2,z],q,z>40?14:10,'z',r,18);
  for(let i=0;i<3;i++)cylinder(head,m.bolt,[0,-2,24+i*5],9.8,2,'z',9.8,18);
  cylinder(head,m.light,[0,-2,53.6],2.6,2,'z',2,12);
  const lever=group(g,'Igniter',[0,42,12]);
  box(lever,m.metal,[0,-8,4],[7,42,3.4],1.2,[.1,0,0]);
  cylinder(lever,m.alloy,[0,13,1],3.4,13,'x',3.4,12);
}

// Flat on a surface at Y=0, keypad up.
function detpack(g,m) {
  box(g,m.gasket,[0,4,0],[96,8,82],3);
  for(const x of sides)for(const z of sides)cylinder(g,m.metal,[x*38,1.6,z*31],8,3.2,'y',8,16);
  // Six bricks between two white end caps.
  for(let i=0;i<3;i++)for(const z of sides) {
    box(g,m.stock,[-23+i*23,18,z*16.5],[21,22,30],3);
    box(g,m.bolt,[-23+i*23,18,z*32],[16,9,1.4],.5);
  }
  for(const s of sides) {
    panel(g,m.armor,[[-39,6],[39,6],[39,24],[32,33],[-32,33],[-39,24]],13,2.2,[s*43,0,0],[0,Math.PI/2,0]);
    for(const z of sides)cylinder(g,m.graphite,[s*50,14,z*28],2.6,1.8,'x',2.2,8);
    box(g,m.gun,[s*51,20,0],[4,8,30],1.4);
  }
  for(const z of [-20,20])box(g,m.duck,[0,29.6,z],[76,3,9],1);
  const pad=group(g,'Timer',[0,33,0]);
  box(pad,m.armor,[0,0,0],[46,11,38],2.4);
  box(pad,m.recess,[-7,5.8,-6],[25,1.6,16],.6);
  box(pad,m.light,[-7,6.4,-6],[20,1.4,7],.4);
  for(let i=0;i<3;i++)for(let j=0;j<2;j++)box(pad,m.gun,[-15+i*8,6.2,8+j*6.6],[6,2.4,4.6],.6);
  cylinder(pad,m.red,[15,6.6,9],4.6,4,'y',4,16);
  ring(pad,m.gun,[15,6,9],6.4,1.2,'y',18);
  cylinder(pad,m.gun,[16,7,-10],4,5,'y',3.4,14);
  cylinder(pad,m.metal,[16,21,-10],1.3,26,'y',1,8);
}

// The barrel points down local -Y. The palm closes around the origin.
function injector(g,m) {
  cylinder(g,m.armor,[0,16,0],10.5,36,'y',10.5,22);
  cylinder(g,bacta(m),[0,-14,0],8.4,26,'y',8.4,22);
  for(const s of [0,1,2])box(g,m.armor,[Math.sin(s*tau/3)*9,-14,Math.cos(s*tau/3)*9],[4,28,3],.9,[0,s*tau/3,0]);
  for(const y of [-1,-28])cylinder(g,m.gun,[0,y,0],11.2,4.4,'y',11.2,22);
  cylinder(g,m.metal,[0,-36,0],5.6,14,'y',2.6,16);
  cylinder(g,m.alloy,[0,-46,0],1,10,'y',.7,8);
  cylinder(g,m.gun,[0,37,0],8,7,'y',9,18);
  cylinder(g,m.bolt,[0,42,0],5.4,4,'y',4.8,16);
  box(g,m.gun,[0,14,11.4],[7,20,4],1.2);
}

function canister(g,m,charge=false) {
  cylinder(g,m.armor,[0,0,0],14.4,50,'y',14.4,24);
  for(const y of [-24,-9,9,22])cylinder(g,y===9||y===-9?m.graphite:m.gun,[0,y,0],15.2,4,'y',15.2,24);
  cylinder(g,m.gun,[0,-29,0],11,8,'y',13.6,22);
  loft(g,m.gun,[[25,13.8,13.8],[29,12,12],[35,8.6,8.6],[41,8,8]],null,22);
  for(let i=0;i<6;i++)cylinder(g,m.recess,[Math.sin(i*tau/6)*12.4,29,Math.cos(i*tau/6)*12.4],1.9,3,'y',1.9,8);
  tube(g,m.metal,[[0,41,2],[0,43,12],[0,34,18],[0,-8,17.4]],2.6,false,8).userData.relief=null;
  ring(g,m.alloy,[10,38,0],6,1.1,'z',18);
  if(charge)cylinder(g,m.aqua,[0,0,0],15,7,'y',15,24);
  else cylinder(g,m.edging,[0,0,0],15,7,'y',15,24);
}

// A reader held flat in the palm, screen along +Z.
function slicer(g,m) {
  box(g,m.gun,[0,0,0],[54,86,13],4);
  box(g,m.armor,[0,3,4],[50,76,9],3);
  box(g,m.recess,[0,17,8.6],[39,37,2],1);
  box(g,m.aqua,[0,17,9.4],[33,30,1.4],.5);
  for(let i=0;i<3;i++)for(let j=0;j<2;j++)box(g,m.gun,[-13+i*13,-13-j*10,8.8],[9,6.4,2.6],1);
  for(const x of [-14,0,14]) {
    cylinder(g,m.metal,[x,49,0],3.4,14,'y',3.4,12);
    cylinder(g,m.bolt,[x,57,0],1.8,6,'y',1.2,8);
  }
  for(const s of sides)box(g,m.stock,[s*27,-4,0],[4,54,15],1.4);
}

// Six cells in a carrying frame. It stands on Y=0 and opens upward.
function ammoPack(g,m) {
  box(g,m.stock,[0,41,0],[148,70,92],5);
  for(const s of sides) {
    panel(g,m.armor,[[-48,2],[48,2],[52,12],[52,66],[40,82],[-40,82],[-52,66],[-52,12]],15,2.6,[s*74,0,0],[0,Math.PI/2,0]);
    for(const z of sides)for(const y of [15,64])cylinder(g,m.graphite,[s*82,y,z*34],2.8,1.8,'x',2.4,8);
    // Grip in a recess at both ends.
    box(g,m.recess,[s*81.4,42,0],[2,24,50],1);
    tube(g,m.gun,[[s*82,42,-24],[s*90,42,-19],[s*90,42,19],[s*82,42,24]],3.6,false,8).userData.relief=null;
    box(g,m.metal,[s*84,72,0],[6,12,26],1.6);
  }
  box(g,m.bolt,[0,78,0],[134,7,80],2);
  box(g,m.gun,[0,82,0],[122,4,17],1.4);
  for(let i=0;i<3;i++)for(const s of sides) {
    const x=(i-1)*42;
    cylinder(g,m.recess,[x,82,s*24],16.5,2,'y',16.5,24);
    cylinder(g,m.alloy,[x,86,s*24],13.6,10,'y',13.6,24);
    cylinder(g,m.metal,[x,92.4,s*24],12.4,4,'y',9,24);
    ring(g,m.gun,[x,84,s*24],14.8,1.6,'y',24);
  }
  for(const s of sides) {
    for(const x of [-42,0,42]) {
      box(g,m.gun,[x,40,s*46.6],[33,48,3.4],1.4);
      box(g,m.edging,[x,49,s*48.4],[24,17,2.4],.9);
      box(g,m.recess,[x,28,s*48.6],[24,6,2],.6);
    }
    for(const x of [-21,21])box(g,m.metal,[x,41,s*48],[5,62,5],1);
  }
}

// Rally beacon. It stands on three legs at Y=0, a lit cage over a pale
// column. Folded, the legs close around the column for the ride on a pack.
export function beacon(g,m,folded=false) {
  const lift=folded?0:81.6;
  cylinder(g,m.gun,[0,lift+12,0],19,24,'y',22,28);
  cylinder(g,m.armor,[0,lift+72,0],17,98,'y',17,28);
  for(const y of [32,92,112])ring(g,m.gasket,[0,lift+y,0],17,1,'y',28);
  box(g,m.gun,[0,lift+66,16],[17,46,9],2);
  box(g,m.aqua,[0,lift+76,21],[11,13,1.6],.5);
  for(let i=0;i<3;i++)cylinder(g,m.bolt,[0,lift+50+i*7,21],2,2,'z',2,8);
  for(let i=0;i<3;i++) {
    const hub=group(g,'Beacon leg',[0,lift+14,0],[0,i*tau/3,0]);
    box(hub,m.gun,[0,0,22],[15,17,12],2);
    cylinder(hub,m.alloy,[0,0,27],5.4,18,'x',5.4,14);
    const leg=group(hub,'Beacon strut',[0,0,27],[folded?.03:2.28,0,0]);
    box(leg,m.armor,[0,56,0],[11,96,9],2.4);
    box(leg,m.gun,[0,112,0],[7,34,6],1.4);
    cylinder(leg,m.stock,[0,133,0],9,9,'x',9,16);
  }
  // The mast slides out of the column when the beacon is set.
  const mast=folded?0:150;
  if(mast) {
    cylinder(g,m.metal,[0,lift+121+mast*.25,0],12,mast*.5,'y',12,22);
    cylinder(g,m.alloy,[0,lift+121+mast*.75,0],8.6,mast*.5,'y',8.6,20);
    cylinder(g,m.gun,[0,lift+121+mast*.5,0],14,9,'y',13,22);
  }
  const head=group(g,'Beacon lamp',[0,lift+121+mast,0]);
  cylinder(head,m.gun,[0,4,0],22,8,'y',24,28);
  cylinder(head,bacta(m),[0,34,0],14,54,'y',14,24);
  for(let i=0;i<6;i++)box(head,m.armor,[Math.sin(i*tau/6)*19,34,Math.cos(i*tau/6)*19],[6,56,5],1.2,[0,i*tau/6,0]);
  ring(head,m.gun,[0,34,0],20,2.2,'y',28);
  loft(head,m.armor,[[61,24,24],[64,26,26],[70,26,26],[76,19,19],[78,9,9]],null,28);
  cylinder(head,m.metal,[0,88,0],2.4,22,'y',1.6,10);
}

// Held level at the eyes: lenses look along +Z, both palms on the drums.
function binoculars(g,m) {
  loft(g,m.stock,[[-46,16,13],[-43,21,19],[-14,23,21],[34,23,21],[40,20,18]].map(([z,w,h])=>[z,w*2.6,h,0,0,.52]),null,48).rotation.x=Math.PI/2;
  for(let i=-3;i<=3;i++)box(g,m.graphite,[i*13,21,-4],[6,3,50],1);
  const visor=group(g,'Lens hood',[0,0,40]);
  box(visor,m.armor,[0,2,5],[126,44,19],6);
  box(visor,m.recess,[0,-1,14],[94,27,4],2);
  for(const s of sides) {
    cylinder(visor,m.gun,[s*25,-1,16],14,7,'z',14,26);
    cylinder(visor,m.lens,[s*25,-1,19.6],11.4,2,'z',11.4,24);
    ring(visor,m.alloy,[s*25,-1,19.8],12.4,1.2,'z',26);
    cylinder(g,m.gun,[s*22,-2,-54],13,20,'z',11,24);
    cylinder(g,m.gasket,[s*22,-2,-65],14.4,6,'z',14.4,24);
    cylinder(g,m.gun,[s*61,0,-2],14,52,'z',14,24);
    for(let i=0;i<4;i++)cylinder(g,m.graphite,[s*61,0,-20+i*12],15,4,'z',15,24);
    insetScrew(visor,m,[s*55,14,15],'z',3);
  }
  box(g,m.gun,[0,25,12],[34,8,27],2);
  cylinder(g,m.bolt,[-8,30,12],3.6,4,'y',3,12);
  cylinder(g,m.metal,[7,31,12],6,7,'y',5.4,16);
}

function thermal(g,m) {
  const ball=[],r=24;
  for(let i=0;i<=16;i++) {
    const a=-Math.PI/2+i*Math.PI/16,q=Math.max(.6,Math.cos(a)*r);
    ball.push([Math.sin(a)*r,q,q]);
  }
  loft(g,m.alloy,ball,null,36);
  ring(g,m.gun,[0,0,0],r-.6,2,'y',40);
  for(let i=0;i<4;i++) {
    const a=i*tau/4;
    tube(g,m.gasket,Array.from({length:12},(_,k)=>{
      const b=.12+k*.115;
      return [Math.sin(a)*Math.cos(b)*(r+.2),Math.sin(b)*(r+.2),Math.cos(a)*Math.cos(b)*(r+.2)];
    }),.7,false,5,1);
  }
  for(let i=-1;i<=1;i++)cylinder(g,m.light,[i*6,0,r],2,2.4,'z',2,10);
  tube(g,m.metal,[[0,22,-13],[0,29,-8],[0,30.5,2],[0,26,13]],4,false,8).userData.relief=null;
  cylinder(g,m.red,[0,19,16],4.2,3,'y',3.6,14);
}

const builders={toolCase,wand,ammoPack,beacon,binoculars,thermal,cutter,detpack,injector,slicer,smoke:(g,m)=>canister(g,m),emp:(g,m)=>canister(g,m,true)};
export const kitItems=Object.keys(builders);
export function kitItem(parent,m,key,position,rotation) {
  const g=group(parent,'Kit item • '+key,position,rotation);
  builders[key](g,m);
  return g;
}
