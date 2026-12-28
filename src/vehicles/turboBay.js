import {group,box,panel,cylinder,tube,sides} from '../model/geometry.js';
import {bar,port,pivot} from '../machines/hardware.js';
import {chine,fasteners,flange,rivet} from './chassis.js';
import {bumper,wheelbase} from './turboGear.js';
import {doorway,keelRails} from './turboHull.js';
import {sheet,rect} from './turboPlate.js';

// The keel is a drive-in hold. Its sill sits at axle height, so the rear
// door makes a shallow ramp. The troop deck above opens on both flanks.
export const hold={floor:94,roof:352,half:142,aft:-846,bulkhead:190};
export const deck={floor:410,roof:768,aft:-62,bow:213,half:217};
export const crateSize=60;
export const cargoPlaces=[];
for(let i=0;i<7;i++)for(const s of [1,-1])cargoPlaces.push([s*105,hold.floor+7,-784+i*66]);
export const seats=[];
for(let i=0;i<6;i++)for(const s of [1,-1])seats.push({p:[s*114,hold.floor+31,-286+i*66],yaw:-s*Math.PI/2});
for(let i=0;i<6;i++)for(const s of [1,-1])seats.push({p:[-165+i*66,deck.floor+31,s>0?191:-40],yaw:s>0?Math.PI:0});

// Side door 90° down to a level sill. The rear leaf reaches the ground.
export const sideAngle=open=>open?-Math.PI/2:0;
export const rampAngle=open=>open?-1.891:0;
export const ladderAngle=open=>open?Math.PI/2:0;
export const ladderTravel=123;

function seat(g,m,{p,yaw},burnt){
  const h=group(g,'Troop seat',p,[0,yaw,0]);
  const cloth=burnt?m.char:m.seat;
  box(h,cloth,[0,0,2],[41,6,33],2);
  box(h,cloth,[0,35,-14],[41,59,6],2);
  box(h,m.under,[0,-4,1],[45,4,37]);
  for(const s of sides){
    box(h,m.under,[s*24,22,-9],[4,71,7]);
    bar(h,m.webbing,[s*13,62,-10],[s*7,9,-8],4,1.6,.4);
  }
  box(h,m.under,[0,72,-14],[45,7,9],1.3);
}

// Crates drop between four shoes. Lashing rings sit at the aisle edge.
function cargoPlace(g,m,[x,y,z]){
  const h=group(g,'Cargo place',[x,y,z]);
  box(h,m.deck,[0,-3,0],[63,4,62]);
  for(const s of sides)for(const t of sides){
    box(h,m.under,[s*30,2,t*31.5],[13,11,3],.7);
    if(s*x>0)box(h,m.under,[s*32,2,t*25],[3,11,13],.7);
  }
  tube(h,m.scuffed,[[-Math.sign(x)*31,0,-5],[-Math.sign(x)*37,3,0],[-Math.sign(x)*31,0,5]],1.7,false,6);
}

export function keel(g,m,{condition}){
  const wreck=condition==='wreck';
  const h=group(g,'Keel');
  const {floor,roof,half,aft,bulkhead}=hold;
  // Solid nose carries the power plant. The hold shell starts behind it.
  chine(h,m.keel,[[bulkhead,0,74,404,163,8,14],[668,0,74,404,163,8,18],[805,0,103,392,141,12,24]]);
  const mid=(aft+bulkhead)/2,len=bulkhead-aft;
  box(h,m.keel,[0,79,mid],[326,14,len],2);
  box(h,m.deck,[0,floor-5,mid],[half*2,6,len-2]);
  box(h,m.under,[0,377,mid],[326,46,len],2);
  for(const s of sides){
    box(h,m.keel,[s*156,226,mid],[14,281,len],2);
    box(h,m.lining,[s*145.5,226,mid],[6,257,len-6]);
    box(h,m.scuffed,[s*62,floor-1,mid],[7,3,len-10]);
    // Lashing rails and light strips run the length of the hold.
    for(const y of [178,264])box(h,m.under,[s*140,y,mid],[5,8,len-26],1);
    box(h,m.lampGlow,[s*117,348,mid],[9,4,len-90],1);
    for(let i=0;i<7;i++)box(h,m.rib,[s*139,226,-812+i*160],[7,254,13],1);
    // Service panels in the outer face, in the gaps between the wheels.
    for(let i=0;i<4;i++){
      const z=(wheelbase[i]+wheelbase[i+1])/2;
      const p=group(h,'Keel panel',[s*164,203,z],[0,s*Math.PI/2,0]);
      panel(p,m.under,rect(-55,55,-61,48),5,1.3);
      panel(p,m.edge,[[-46,-52],[46,-52],[46,14],[29,31],[-46,31]],4,1.1,[0,0,4]);
      for(let j=0;j<4;j++)box(p,m.black,[-8,-38+j*11,6.7],[56,4,2]);
      for(const x of [-39,39])rivet(p,m,[x,-45,6],2.8);
    }
  }
  // Forward bulkhead with the ladder up to the troop deck.
  box(h,m.lining,[0,226,bulkhead-3],[half*2,257,6]);
  for(const s of sides)box(h,m.scuffed,[s*19,226,bulkhead-16],[4,250,5],1);
  for(let i=0;i<10;i++)box(h,m.scuffed,[0,113+i*25,bulkhead-16],[36,4,5]);
  box(h,m.under,[0,353,bulkhead-33],[71,6,61],1.5);
  for(const s of sides)port(h,m,[s*91,302,bulkhead-9],13,m.lampGlow,'-z',m.under);
  for(const place of cargoPlaces)cargoPlace(h,m,place);
  for(const place of seats.slice(0,12))seat(h,m,place,wreck);
  keelRails(h,m);
  bumper(h,m,806,1);
  bumper(h,m,-846,-1);
  bow(h,m);
  // Door jamb with a rolled seal and two lamps over the ramp.
  for(const s of sides){
    box(h,m.edge,[s*131,222,aft-4],[23,269,17],2);
    box(h,m.warning,[s*121,222,aft-13],[3,233,2]);
    port(h,m,[s*99,363,aft-7],9,m.lamp,'-z',m.under);
  }
  box(h,m.edge,[0,357,aft-4],[284,13,17],2);
  return h;
}

function bow(g,m){
  const p=group(g,'Bow frame',[0,232,808]);
  panel(p,m.under,rect(-124,124,-112,112),9,1.5);
  panel(p,m.keel,[[-72,-101],[72,-101],[88,-79],[88,92],[-88,92],[-88,-79]],8,1.5,[0,0,7]);
  flange(p,m,[0,26,15],36,12,'z',m.bearing,8);
  for(let i=0;i<5;i++)box(p,m.black,[0,-83+i*13,12],[131,6,3]);
  for(const s of sides){
    box(p,m.bearing,[s*105,0,8],[15,197,7],1.4);
    const eye=group(p,'Tow eye',[s*105,-85,16]);
    cylinder(eye,m.bearing,[0,0,0],15,13,'x',15,20);
    cylinder(eye,m.black,[0,0,0],7,14,'x',7,16);
  }
}

export function rampDoor(g,m,open){
  const {aft}=hold;
  const h=group(g,'Loading ramp',[0,91,aft-9],[rampAngle(open),0,0]);
  box(h,m.under,[0,126,0],[232,249,9],1.5);
  sheet(h,m.keel,[[-116,5],[116,5],[116,232],[98,250],[-98,250],[-116,232]],[],7,1.2,[0,0,-7]);
  panel(h,m.under,[[-83,31],[83,31],[83,132],[62,153],[-62,153],[-83,132]],5,1.4,[0,0,-12]);
  panel(h,m.panel,rect(-74,74,171,183),3,.8,[0,0,-12]);
  for(const s of sides){
    pivot(h,m,[s*77,0,0],13,53,m.bearing,0);
    box(h,m.bearing,[s*102,142,-13],[13,166,6],1.4);
    for(const y of [73,207])box(h,m.under,[s*105,y,-18],[17,23,7],1.5);
    box(h,m.trim,[s*113,126,5],[5,245,8],1);
  }
  flange(h,m,[0,92,-15],31,10,'-z',m.bearing,8);
  // Grouser bars are welded across the walking face.
  box(h,m.deck,[0,126,5],[220,243,2]);
  for(let i=0;i<13;i++)box(h,m.scuffed,[0,17+i*18,7],[204,4,4]);
  box(h,m.scuffed,[0,248,1],[190,7,9],1.5);
  return h;
}

function doorFace(face,m,w,tall){
  sheet(face,m.skin,[[-w/2,5],[w/2,5],[w/2,tall-15],[w/2-15,tall],[-w/2+15,tall],[-w/2,tall-15]],[],8,1.3);
  panel(face,m.panel,rect(-w/2+4,w/2-4,34,56),3,.8,[0,0,5]);
  panel(face,m.edge,[[-w/2+16,72],[21,72],[37,88],[37,tall-13],[-w/2+16,tall-13]],4,1.2,[0,0,6]);
  box(face,m.window,[-41,120,9],[82,17,4],1);
  box(face,m.trim,[-41,132,9],[90,4,8],1);
  for(const x of [-93,12])for(const y of [79,tall-20])rivet(face,m,[x,y,9],2.8);
}

export function sideDoor(side,m,open,ladderOut=open,outside=doorFace){
  const {z0,z1,y0,y1}=doorway,zc=(z0+z1)/2,w=z1-z0-6,tall=y1-y0-6;
  const h=group(side,'Side door',[238,y0-3,zc],[0,0,sideAngle(open)]);
  const face=group(h,'Leaf',[0,0,0],[0,Math.PI/2,0]);
  outside(face,m,w,tall);
  box(face,m.under,[0,tall/2,-6],[w-9,tall-11,5],1);
  // Folded out, this face is the boarding step.
  box(h,m.deck,[-9.5,tall/2,0],[2,tall-20,w-22]);
  for(let i=0;i<7;i++)box(h,m.scuffed,[-11,24+i*21,0],[3,4,w-38]);
  for(const z of [-77,77])pivot(group(h,'Leaf hinge',[4,0,z],[0,Math.PI/2,0]),m,[0,0,0],10,47,m.bearing,0);
  const ladder=group(h,'Boarding ladder',[13,tall-5,-78],[0,0,ladderAngle(ladderOut)]);
  let stage=ladder;
  for(let i=0;i<3;i++){
    if(i)stage=group(stage,'Ladder stage '+(i+1),[2,ladderOut?-ladderTravel:0,0]);
    const half=21-i*3;
    for(const s of sides)box(stage,i?m.pin:m.bearing,[0,-69,s*half],[4,138,4],.7);
    for(let j=0;j<5;j++)box(stage,m.scuffed,[0,-14-j*25,0],[3,4,half*2]);
  }
  pivot(group(ladder,'Ladder hinge',[0,0,0],[0,Math.PI/2,0]),m,[0,0,0],6,50,m.under,0);
  return h;
}

export function troopDeck(g,m,{condition}){
  const h=group(g,'Troop deck');
  const {floor,roof,aft,bow,half}=deck,zc=(aft+bow)/2,len=bow-aft;
  box(h,m.under,[0,floor-9,zc],[466,16,len+19],1.5);
  box(h,m.deck,[0,floor-1,zc],[half*2-3,4,len]);
  for(const s of sides){
    box(h,m.scuffed,[s*199,floor+1,67],[29,3,216]);
    // Lining stops at the door posts and joins the jamb lintel.
    const lintel=doorway.y1+9;
    box(h,m.lining,[s*(half-3),(lintel+roof)/2,zc],[6,roof-lintel,len]);
    box(h,m.lining,[s*(half-3),(floor+lintel)/2,(aft+doorway.z0-5)/2],[6,lintel-floor,6]);
    box(h,m.lining,[s*(half-3),(floor+lintel)/2,(bow+doorway.z1+5)/2],[6,lintel-floor,bow-doorway.z1-5]);
  }
  box(h,m.lining,[0,roof,zc],[half*2,5,len]);
  for(const [z,s] of [[aft,1],[bow,-1]]){
    box(h,m.lining,[0,(floor+roof)/2,z],[half*2,roof-floor,6]);
    for(let i=0;i<7;i++)box(h,m.rib,[-198+i*66,(floor+roof)/2,z+s*5],[8,roof-floor-8,7]);
    box(h,m.under,[0,floor+129,z+s*18],[409,7,27],1.4);
    fasteners(h,m,[-186,floor+176,z+s*4],[186,floor+176,z+s*4],7,3);
  }
  for(const z of [18,127])box(h,m.lampGlow,[0,roof-4,z],[290,5,13],1);
  // Overhead grab rails along the way out.
  for(const z of [36,108])tube(h,m.scuffed,[[-189,floor+159,z],[189,floor+159,z]],3.3,false,8);
  for(const x of [-171,0,171])for(const z of [36,108])bar(h,m.under,[x,floor+159,z],[x,roof,z],4,4,.6);
  box(h,m.edge,[0,floor+2,72],[77,4,74],1.4);
  box(h,m.scuffed,[0,floor+5,72],[27,3,7],.8);
  for(const place of seats.slice(12))seat(h,m,place,condition==='wreck');
  return h;
}
