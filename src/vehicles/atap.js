import {group,box,cylinder,panel,loft,ring,ellipsoid,tube,sides,surface,tau,mix,V} from '../model/geometry.js';
import {axial,bar,barrel,shaft,strut,linkage,pivot,port,vent,metal,tooling} from '../machines/hardware.js';
import {rivet,fasteners,flange,chine,republicFinish} from './chassis.js';
import {pad,yoke,bearing} from './walker.js';
import {driverBattery} from './atte.js';

// AT-AP. Local coordinates are measured against the starboard elevation.
// The pair of large rear feet and the light forward brace are independent.
function leg(g,m,s,offset){
  const h=group(g,s===1?'Port leg':'Starboard leg');
  h.scale.x=s;
  const heel=[129,0,-117+offset],knee=[118,121,-165+offset*.65],hip=[113,263,-199];
  pad(h,m,heel,.625,.099);
  const ankle=[heel[0],91,heel[2]];
  yoke(h,m,knee,hip,.526);
  bar(h,m.under,ankle,knee,19,34,2.46);
  for(const side of sides) {
    const dx=side*9;
    const low=[heel[0]+dx,83,heel[2]+6],high=[knee[0]+dx,118,knee[2]];
    bar(h,m.skin,low,high,9,14,1.75);
    strut(h,m,[heel[0]+dx,84,heel[2]-7],[knee[0]+dx,107,knee[2]-10],4,.36,m.edge);
  }
  pivot(h,m,ankle,17,31,m.edge,1);
  bearing(h,m,knee,21.61,21);
  bearing(h,m,hip,36.8,24,'drive').rotation.x=-.618;
  for(const z of [-185,-152,-126])bar(h,m.bearing,[61,211,-59],[99,258,z],14,19,1.8);
  bar(h,m.edge,[63,207,-59],[99,245,-192],16,7,1.67);
  bar(h,m.skin,[63,224,-68],[99,266,-192],16,7,1.46);
  pivot(h,m,[84,263,-196],26,47,m.edge,2);
  tube(h,m.black,[[65,219,-84],[86,216,-143],[87,232,-165],[104,239,-186]],4.3);
}
function third(g,m,fold) {
  const h=group(g,'Forward stabilizer');
  const hip=[0,183,-74],knee=fold?[0,139,-145]:[0,118,14],ankle=fold?[0,152,-166]:[0,73,19];
  if(fold){
    const folded=group(h,'Retracted foot',ankle,[.941,0,0]);
    pad(folded,m,[0,-70,0],.454);
  }else pad(h,m,[0,0,19],.454);
  yoke(h,m,knee,hip,.327);
  bearing(h,m,knee,15.7,16);
  bearing(h,m,hip,16.8,27);
  pivot(h,m,ankle,12.71,22,m.skin,2);
  strut(h,m,ankle,knee,10.56,.49,m.under);
  bar(h,m.bearing,hip,[0,217,-87],43,37,3);
  pivot(h,m,[0,212,-87],23,46,m.under,2);
}
function housing(g,m) {
  const h=group(g,'Assault pod');
  chine(h,m.under,[[-202,0,232,275,38,9,7],[-183,0,216,293,65,13,12],[-126,0,201,301,86,21,14],
    [-61,0,211,298,88,17,9],[14,0,225,278,69,12,13],[49,0,228,256,59,9,7]]);
  box(h,m.bearing,[0,211,-132],[131,24,106],5.62);
  for(let i=0;i<8;i++)box(h,m.under,[0,198,-177+i*13],[87,9,9],1.23);
  box(h,m.edge,[0,271,-199],[124,61,41],4.31);
  const rear=group(h,'Engine grille',[0,269,-222],[0,Math.PI,0]);
  box(rear,m.under,[0,0,0],[108,49,14],2.1);
  box(rear,m.skin,[0,0,5],[103,46,13],1.76);
  vent(rear,m,[0,1,13],67,29,7,undefined,m.edge);
  for(const s of sides){
    for(const y of [-14,14])port(rear,m,[41*s,y,13],6,m.under,'z',m.edge);
    box(rear,m.bearing,[48*s,41,0],[7,47,6],1.1);
    bar(rear,m.under,[47*s,41,4],[47*s,52,-47],8,7,1.4,[0,1,0]);
  }
  box(rear,m.skin,[0,52,-4],[113,17,29],2.4);
  for(let i=-5;i<=5;i++)box(rear,m.edge,[i*9,55,11],[4,19,8],.84,[-.38,0,0]);
  for(const s of sides) {
    const a=group(h,'Cheek armor');
    a.scale.x=s;
    chine(a,m.skin,[[-149,55,223,311,34,11,12],[-101,57,219,318,36,14,8],[-28,58,224,301,34,9,16],
      [18,57,226,283,33,14,9],[62,55,228,256,32,9,7],[77,53,232,248,30,5,4]]);
    const side=group(a,'Side armor',[89,256,-51],[0,Math.PI*.5,0]);
    side.rotateX(-.276);
    const face=[[-120,-8],[-68,37],[-4,52],[93,62],[99,40],[56,-58],[22,-58],[-5,-18]];
    panel(side,m.edge,face,8,1.42);
    panel(side,m.skin,face.map(([x,y])=>[x*.967,y*.948]),5,1.16,[0,0,5]);
    panel(side,m.trim,[[-106,-7],[-63,34],[-6,47],[-37,-11]],3,.93,[0,0,9]);
    const lid=group(side,'Side hatch',[19,0,11],[0,0,-.03]);
    panel(lid,m.edge,[[4,49],[62,46],[40,-12],[-22,-12]],4,.77);
    panel(lid,m.skin,[[6,46],[58,43],[38,-9],[-18,-9]],3,.78,[0,0,3]);
    panel(lid,m.under,[[6,26],[42,26],[33,-1],[-6,-1]],2,.68,[0,0,6]);
    panel(lid,m.black,[[7,21],[36,21],[31,4],[2,4]],2,.4,[0,0,7]);
    box(lid,m.edge,[-1,30,8],[16,16,7],1.85);
    panel(lid,m.trim,[[-22,-16],[35,-16],[18,-48],[-3,-48]],9,.67);
    fasteners(side,m,[-64,28,12],[77,47,12],9,1.97);
    box(side,m.under,[25,-40,19],[15,4,6],.64);
    box(side,m.edge,[26,-52,13],[24,9,10],1.53);
    // Slim maintenance cover, waist rail and forward service panels.
    bar(a,m.bearing,[87,235,-49],[86,239,67],3,6,.93,[0,1,0]);
    bar(a,m.trim,[87,242,-42],[87,245,65],5,7,.86,[0,1,0]);
    const slope=group(a,'Upper cheek',[55,285,10],[.478,0,0]);
    box(slope,m.edge,[0,0,0],[57,8,126],2.03);
    box(slope,m.skin,[0,4,0],[53,6,121],1.89);
    if(s>0)flange(slope,m,[0,8,11],19,6,'y',m.skin,8);
    else box(slope,m.olive,[0,9,9],[22,3,71],1.12);
    for(let x of [-22,22])fasteners(slope,m,[x,7,-43],[x,7,48],6,1.44,'y');
    const chin=group(a,'Fender',[52,236,76]);
    box(chin,m.edge,[0,0,0],[62,14,19],1.83);
    box(chin,m.under,[0,0,9],[47,9,7],1.43);
    for(const x of [-25,25])box(chin,m.trim,[x,-3,9],[6,19,5],.89);
  }

  chine(h,m.skin,[[-159,0,269,315,44,11,8],[-93,0,263,330,47,14,11],[-16,0,267,319,33,10,8],[28,0,259,289,29,6,7]]);
  for(const s of sides) {
    const w=group(h,'Slit window',[s*78,311,-122],[0,s*1.284,0]);
    panel(w,m.edge,[[-25,-7],[33,-6],[19,13],[-18,13]],9,1.21);
    panel(w,m.window,[[-19,-3],[27,-3],[16,9],[-15,9]],9,.94,[0,0,4]);
    bar(w,m.trim,[2,-5,10],[6,10,10],2,2,.65);
  }
  return h;
}

function spineGun(g,m) {
  const h=group(g,'Axial cannon',[0,294,34],[.027,0,0]);
  box(h,m.under,[0,0,-33],[49,33,88],3.55);
  ring(h,m.alloy,[0,0,238],6.1,1.56,'z',28);
  axial(h,m.bearing,[[-23,15,17,0,0,.52],[16,15,17,0,0,.61],[44,13,12],[63,11,11],[183,6],[221,5]],32);
  cylinder(h,m.edge,[0,0,207],5.72,39,'z');
  cylinder(h,m.bearing,[0,0,226],7,19,'z');
  cylinder(h,m.black,[0,0,236],5,3,'z');
  for(const z of [29,36,178,204])ring(h,m.under,[0,0,z],z<40?13:6.4,1.51,'z',20);
  for(const d of sides) {
    box(h,m.under,[d*12,0,69],[3,7,37],1.02);
    box(h,m.skin,[d*21,-23,-19],[7,33,91],1.51);
  }
  const pod=group(g,'Chin cannon',[0,216,1]);
  pivot(pod,m,[0,0,0],14,33,m.bearing,1);
  barrel(pod,m,[0,0,8],102,3.51,m.bearing,1.31);
  return h;
}
export function atap(g,m,c){
  republicFinish(tooling(m,0xb8b9b2,0x91958f,0x44474a,.402));
  m.olive=metal('Service panel',0x686c4c,.516,.387,1.281);
  const h=group(g,'Assault walker');
  h.scale.setScalar(3.078);
  for(const s of sides)leg(h,m,s,c.stance==='staggered'?s*26:0);
  third(h,m,c.support==='stowed');
  housing(h,m);
  const forward=spineGun(h,m);
  const turret=group(h,'Upper battery',[0,321-870*.356,-89-237*.351]);
  turret.scale.set(.351,.356,.351);
  const battery=driverBattery(turret,{...m,panel:m.skin,oxide:m.edge},c);
  return {weapon:forward,head:battery.head};
}
