import {group,box,cylinder,panel,sides,ring,surface,tau} from '../model/geometry.js';
import {metal,bar} from '../machines/hardware.js';
import {depotMaterials,fastener,outline,up} from './fabrication.js';

// Millimetres in a local frame. Positive X carries the pin. The opposite
// end has two empty sleeves so any two copies can mate at the same pitch.
export const pitch=3600;
const half=pitch/2;
const lean=.197;

function barrierMaterials(m) {
  depotMaterials(m);
  m.cast=metal('Blast casting',0x5a5d65,.446,.52,1.32);
  m.face=metal('Ablative plate',0x776054,.416,.48,1.08);
  m.arc=metal('Forged shield',0x806556,.448,.5,1.12);
  m.shell=metal('Wall armor',0x665650,.453,.43,1.13);
}

// The wedge has a vertical rear bulkhead and one raked front surface.
// Keep the edges of every applique parallel to that surface.
function front(g,m,path,z,h,b) {
  return panel(g,m,path,h-2*b,b,undefined,undefined,(x,y,d)=>[x,y,z+d-lean*y]);
}
function wedge(g,m,path,z0,z1,b) {
  return panel(g,m,path,z1-z0-2*b,b,undefined,undefined,(x,y,d)=>{
    const t=.5+d/(z1-z0);
    return [x,y,z0+t*(z1-z0-lean*y)];
  });
}
function bow(x,w0,w1,y0,y1) {
  const points=[];
  for(let i=0;i<=16;i++) {
    const t=i/16;
    points.push([x*(w0*(1-t)+w1*t+283*t*(1-t)),y0*(1-t)+y1*t+327*t*(1-t)]);
  }
  return points;
}

function armor(wall,m) {
  const slab=group(wall,'Shield casting');
  const shape=[[-1625,48],[-1582,14],[1582,14],[1625,48],[1625,963],
    [1564,1044],[-1564,1044],[-1625,963]];
  wedge(slab,m.cast,shape,-134,154,12);
  const incline=group(slab,'Sloped plate');
  front(incline,m.shell,[[-1613,69],[-1564,27],[1564,27],[1613,69],
    [1613,949],[1550,1030],[-1550,1030],[-1613,949]],160,34,11);
  const arch=group(slab,'Outer arch');
  const path=[...bow(1,1594,913,41,960),...bow(-1,1594,913,41,960).reverse()];
  front(arch,m.trim,path,176,18,7);
  front(arch,m.face,path.map(([x,y])=>[x*.994,y*.985+6]),191,22,8);
  const shield=group(slab,'Central arch');
  const dome=(x,h,y)=>Array.from({length:41},(_,i)=>[x*Math.cos(i*Math.PI/40),y+h*Math.sin(i*Math.PI/40)]);
  front(shield,m.trim,dome(742,843,28),200,28,10);
  front(shield,m.arc,dome(727,825,34),218,29,9);
  const slope=-Math.atan(lean);
  // Keep the central wear plate clear. The six captive fasteners follow
  // the rolled edge just inside its reveal.
  for(const s of sides)for(const a of [.162,.679,1.23]) {
    const y=34+786*Math.sin(a);
    const lock=group(shield,'Shield stud',[s*691*Math.cos(a),y,232-lean*y],[slope,0,0]);
    fastener(lock,m,0,0,0,12);
  }
  // Two small curved shoes brace the arc near the ground.
  for(const s of sides) {
    const shoe=group(slab,'Front shoe',[s*1125,0,0]);
    const hood=[[-64,22],[-47,183],[-35,243],[-19,274],[0,286],
      [19,274],[35,243],[47,183],[64,22]];
    front(shoe,m.shell,hood,228,63,11);
    front(shoe,m.cast,hood.map(([x,y])=>[x*.73,y*.855+9]),259,22,7);
    const key=group(shoe,'Shoe anchor',[0,96,252],[slope,0,0]);
    fastener(key,m,0,0,0,18);
    const catchPlate=group(incline,'Lift recess',[s*1404,907,177-lean*907],[slope,0,0]);
    panel(catchPlate,m.cast,outline(123,46,15),5,3);
    panel(catchPlate,m.black,outline(96,22,8),3,1,[0,0,6]);
    box(catchPlate,m.rim,[0,6,9],[174,17,13],3);
    for(const sign of sides)fastener(catchPlate,m,sign*109,0,5.5,9);
    const lower=group(arch,'Clamping strip',[s*896,108,202-lean*108],[slope,0,0]);
    panel(lower,m.shell,outline(103,27,9),4,2);
    for(const k of [-1,0,1])box(lower,m.gun,[k*49,0,4],[26,11,3],1);
  }
  const rail=group(slab,'Crown rail',[0,1044,-82]);
  box(rail,m.trim,[0,0,0],[3115,38,124],8);
  box(rail,m.cast,[0,19,0],[2148,34,130],9);
  for(const s of sides) {
    box(rail,m.shell,[s*1294,14,0],[419,36,135],6);
    const strip=group(rail,'Rail lock',[s*1294,32,0],up);
    for(const end of sides)fastener(strip,m,end*151,0,0,13);
    for(let i=-2;i<=2;i++)box(strip,m.trim,[i*42,0,0],[18,78,5],2);
    const skid=group(slab,'Ground rail',[s*823,19,12]);
    box(skid,m.trim,[0,0,0],[1506,38,314],8);
    box(skid,m.cast,[0,24,116],[1484,26,123],6);
  }
}

// A bored sleeve with separate normals at the two shoulders.
function sleeve(g,m,y,h,r,bore) {
  const tube=group(g,'Hinge sleeve',[0,y,0]);
  const d=h/2;
  const contour=[[bore+3,-d],[r-11,-d],[r,7-d],[r,15-d],[r+2,18-d],[r+2,30-d],[r,33-d],
    [r,d-33],[r+2,d-30],[r+2,d-18],[r,d-15],[r,d-7],[r-11,d],[bore+3,d],[bore,d-5],
    [bore,5-d],[bore+3,-d]];
  for(let j=1;j<contour.length;j++) {
    surface(tube,[5,9,15].includes(j)?m.rim:m.cast,40,1,(u,v)=>{
      const [r,level]=contour[j-1+v];
      return [r*Math.sin(u*tau),level,r*Math.cos(u*tau)];
    },{wrap:true});
  }
  return tube;
}

function coupler(wall,m,s) {
  const joint=group(wall,s>0?'Pin station':'Sleeve station',[half*s,0,-168]);
  const root=group(joint,'Hinge leaves');
  for(const [y,h] of s>0?[[540,406]]:[[205,240],[875,240]]) {
    box(root,m.cast,[-s*160,y,0],[213,h-47,124],13);
    box(root,m.rim,[-s*162,y,1],[135,h*.46,142],10);
    if(s<0)sleeve(root,m,y,h,89,42);
    else {
      cylinder(root,m.trim,[0,y,0],91,h,'y',91,40);
      for(const t of sides) {
        cylinder(root,m.cast,[0,y+t*158,0],96,75,'y',96,40);
        ring(root,m.rim,[0,y+t*124,0],94,4,'y',38);
      }
    }
  }
  const strip=group(wall,'End reinforcement',[s*1554,538,-129]);
  box(strip,m.trim,[0,0,-19],[180,966,102],24);
  box(strip,m.cast,[0,-14,-72],[137,902,47],12);
  if(s>0) {
    cylinder(joint,m.pin,[0,540,0],36,978,'y',36,36);
    for(const t of sides) {
      cylinder(joint,m.trim,[0,540+t*489,0],73,42,'y',68,32);
      cylinder(joint,m.rim,[0,540+t*513,0],54,17,'y',52,12);
      cylinder(joint,m.gun,[0,540+t*523,0],24,8,'y',22,6);
    }
  }
}

function brace(wall,m,x,folded) {
  const mount=group(wall,'Brace hanger',[x,84,-323]);
  for(const s of sides) {
    const bracket=group(mount,'Stirrup',[s*119,0,0],[0,-Math.PI/2,0]);
    panel(bracket,m.cast,[[-42,-16],[-12,-43],[159,-43],[184,-18],
      [184,202],[126,202],[41,45],[-28,36]],42,9);
    cylinder(mount,m.rim,[s*141,0,0],55,33,'x',55,32);
    cylinder(mount,m.trim,[s*162,0,0],38,15,'x',38,12);
    cylinder(mount,m.bearing,[s*172,0,0],22,10,'x',22,6);
  }
  cylinder(mount,m.pin,[0,0,0],29,311,'x',29,32);
  const foot=group(mount,'Folding brace',[0,0,0],[folded?Math.PI/2:0,0,0]);
  sleeve(foot,m,0,155,62,33).rotation.z=-Math.PI/2;
  for(const s of sides) {
    box(foot,m.cast,[s*52,-7,-242],[45,99,399],10);
    box(foot,m.rim,[s*52,39,-225],[29,17,295],5);
  }
  box(foot,m.trim,[0,-37,-225],[89,31,344],5);
  box(foot,m.cast,[0,-18,-443],[168,117,174],20);
  box(foot,m.gasket,[0,-73,-443],[162,22,158],6);
  for(const s of sides)cylinder(foot,m.rim,[s*51,42,-441],15,9,'y',15,8);
  box(foot,m.gun,[0,40,-443],[57,10,119],3);
  for(const s of sides)box(foot,m.band,[0,45,-443+s*23],[43,4,19],1);
}

function back(wall,m,folded) {
  const tray=group(wall,'Rear bulkhead',[0,526,-134],[0,Math.PI,0]);
  panel(tray,m.trim,outline(1435,448,66),15,6);
  panel(tray,m.cast,outline(1398,418,65),13,6,[0,0,17]);
  for(const s of sides) {
    box(tray,m.trim,[0,s*378,39],[2724,54,53],10);
    box(tray,m.rim,[0,s*378,61],[2672,13,22],5);
    const rack=group(tray,'Leg recess',[s*1030,0,26]);
    box(rack,m.trim,[0,0,0],[317,692,25],10);
    for(const t of sides)box(rack,m.rim,[t*140,0,18],[24,664,30],6);
    for(const t of sides)for(const a of sides)
      fastener(rack,m,t*140,a*291,33,8);
    for(const t of sides)fastener(tray,m,s*1306,t*289,29.4,14);
    for(const t of sides)
      bar(tray,m.shell,[s*219,0,33],[s*841,t*332,33],84,55,9);
    brace(wall,m,1030*s,folded);
  }
  const caseBack=group(tray,'Backplate',[0,0,36]);
  panel(caseBack,m.trim,outline(248,331,56),39,11);
  panel(caseBack,m.shell,outline(220,294,49),24,10,[0,0,37]);
  for(const s of sides)for(const t of sides)fastener(caseBack,m,s*174,t*249,59,14);
  box(caseBack,m.trim,[0,235,58],[178,52,13],5);
  box(caseBack,m.amber,[0,235,65],[113,12,5],1);
  for(let i=-2;i<=2;i++) {
    box(caseBack,m.black,[0,i*61,58],[335,39,11],4);
    box(caseBack,m.cast,[0,i*61+6,66],[329,19,27],5,[.21,0,0]);
  }
}

export function barricade(model,m,config) {
  barrierMaterials(m);
  const base=group(model,'Barricade');
  base.scale.setScalar(.25);
  const linked=config.layout!=='single';
  const first=group(base,'Wall panel',linked?[-half,0,168]:[0,0,0]);
  armor(first,m);
  for(const s of sides)coupler(first,m,s);
  back(first,m,config.feet==='up');
  let joint;
  if(linked) {
    joint=group(base,'Corner pivot',[0,0,0],[0,config.layout==='corner'?Math.PI/2:0,0]);
    const next=first.clone();
    next.position.x=half;
    joint.add(next);
  }
  return {head:first,weapon:joint||first.getObjectByName('Folding brace')};
}
