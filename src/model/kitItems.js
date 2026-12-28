// Small equipment that leaves the pack: hand tools, thrown canisters and
// charges. Each one is built around the point where a game holds or sets it.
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

const builders={cutter,detpack,injector,slicer,smoke:(g,m)=>canister(g,m),emp:(g,m)=>canister(g,m,true)};
export const kitItems=Object.keys(builders);
export function kitItem(parent,m,key,position,rotation) {
  const g=group(parent,'Kit item • '+key,position,rotation);
  builders[key](g,m);
  return g;
}
