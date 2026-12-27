import {ExtrudeGeometry,Shape,Vector2,Path} from 'three';
import {group,mesh,cylinder,box,panel,sides,tau} from '../model/geometry.js';
import {cellMaterials,makeCell} from './cell.js';
import {curvedPlate,fastener,outline,plate,turned,up} from './fabrication.js';

// Millimetres. Keep the cap and the cartridge from each socket together.
// The cartridge is seated on its foot. Its brass pins face the sliding ram.
export const dockScale=2.3;
export const cradleAngle=28.5*Math.PI/180,ramTravel=20;
export const gripAngle=-Math.PI/2;

// The two shafts and the sliding contacts run in real openings. The
// allowance on each loop compensates for the bevel growing into the bore.
function housing(g,m,shape,depth,b,p,rot,holes) {
  const face=new Shape(shape.map(q=>new Vector2(...q)));
  for(const [x,y,r] of holes) {
    const path=new Path();
    path.absarc(x,y,r+b,0,tau,false);
    face.holes.push(path);
  }
  const geo=new ExtrudeGeometry(face,{depth:depth-2*b,bevelThickness:b,bevelSize:b,
    bevelEnabled:true,bevelSegments:2,curveSegments:20});
  return mesh(g,geo.translate(0,0,b-depth/2),m,p,rot);
}

function cradle(bay,m,loaded,tipped) {
  const cup=group(bay,'Tilting cradle',[0,36,54],[tipped?cradleAngle:0,0,0]);
  cylinder(cup,m.trim,[0,2,0],59,12,'y',61);
  cylinder(cup,m.gasket,[0,10,0],55,4);
  cylinder(cup,m.black,[0,11.8,0],33,.3);
  turned(cup,m.rim,[[52,5],[59,5],[62,8],[62,12],[58,15],[52,15],[52,5]]);
  turned(cup,m.blue,[[53,14],[60,12],[60,36],[58,39],[53,39],[53,14]]);
  const bore=group(cup,'Socket mouth');
  turned(cup,m.rim,[[53,34],[60.4,34],[60.4,37],[58,40],[53.5,40],[53,39]]);
  turned(bore,m.rim,[[53,39],[53,34]]);
  curvedPlate(cup,m.band,60.5,23.4,0,74,15,3,1);
  for(const d of sides) {
    const pin=group(cup,'Pivot pin',[d*53,0,0],[0,0,-d*tau/4]);
    cylinder(pin,m.bearing,[0,9.2,0],7,17.6);
    cylinder(pin,m.rim,[0,4.5,0],10.8,9);
    const sleeve=group(bay,'Pivot sleeve',[d*62.5,36,54],[0,0,-d*tau/4]);
    turned(sleeve,m.bearing,[[7.35,0],[13,0],[15,2],[15,19],[7.35,19],[7.35,0]]);
  }
  if(loaded) {
    const cell=makeCell(cup,m,[0,12,0]);
    const cap=cell.getObjectByName('Insulating cap');
    bay.add(cap);
    cap.position.set(0,196,-104);
    cap.rotation.x=-tau/4;
  }
}

function contact(bay,m,engaged) {
  // The brass pads are concentric with the two 12 mm offsets on makeCell.
  const port=group(bay,'Ram guide',[0,325,54]);
  turned(port,m.trim,[[33,0],[46,0],[49,3],[49,40],[33,40],[33,0]]);
  turned(port,m.rim,[[33,-2],[44,-2],[45,0],[45,1],[33,1],[33,-2]]);
  const ram=group(bay,'Contact ram',[0,302.5+(engaged?0:ramTravel),54]);
  cylinder(ram,m.silver,[0,19,0],25,29);
  cylinder(ram,m.trim,[0,7,0],31.5,6,'y',30);
  for(const d of sides) {
    cylinder(ram,m.gasket,[d*12,4,0],10,3);
    cylinder(ram,m.tab,[d*12,1.5,0],7,3,'y',7.8);
  }
}

function display(bay,m,loaded) {
  const panelFace=group(bay,'Charge panel',[0,395,112]);
  panel(panelFace,m.rim,outline(63,31,9),6,2);
  panel(panelFace,m.black,outline(57,26,7),2,1.6,[0,0,5]);
  panel(panelFace,m.liner,outline(40,14,4),1.5,1,[0,1,8]);
  for(let i=0;i<8;i++) {
    const on=loaded&&i<(bay.position.x<0?6:3);
    box(panelFace,on?m.signal:m.black,[(i-3.5)*9.4,1,10],[7.2,21,1.8],.72);
    box(panelFace,i%2?m.rim:m.ceramic,[(i-3.5)*9.4,-19,8],[2,i%2?2:4,1]);
  }
  for(const s of sides) {
    for(const d of sides)fastener(panelFace,m,s*50,d*18,7.54,3.6);
    cylinder(panelFace,s>0?(loaded?m.amber:m.black):m.ceramic,[s*50,0,8],3.4,3,'z',3,16);
  }
}

function chamber(bay,m) {
  panel(bay,m.liner,outline(66,139,14),12,3,[0,177,-22]);
  panel(bay,m.black,outline(61,129,9),3,2,[0,177,-13]);
  for(const d of sides) {
    box(bay,m.rim,[d*41,182,-7],[12,218,5],1.4);
    for(const i of sides)fastener(bay,m,d*41,182+i*94,-4.6,4.5);
    for(let j=-3;j<=3;j++)box(bay,m.trim,[d*41,182+j*21,-4],[10,6,2],.5);
  }
  for(let i=0;i<16;i++)box(bay,m.bearing,[0,90+i*12,-9],[54,6,3],1);
  // Magnetic parking boss, recessed inside the loose insulator.
  const back=group(bay,'Cap dock',[0,196,-104],[-tau/4,0,0]);
  cylinder(back,m.trim,[0,-6,0],59,9);
  cylinder(back,m.rim,[0,-1,0],55,2);
  cylinder(back,m.gasket,[0,2,0],39.9,8);
  cylinder(back,m.black,[0,6,0],31,2);
  for(const y of [85,292]) {
    const vents=group(bay,'Rear exhaust',[0,y,-97],[0,Math.PI,0]);
    panel(vents,m.black,outline(63,27,7),4,2);
    for(let i=-2;i<=2;i++)
      box(vents,m.cap,[0,i*9,5],[105,4,11],1.3,[.34,0,0]);
    for(const s of sides)fastener(vents,m,s*58,0,4,4);
  }
}

function support(body,m,s) {
  const shoe=group(body,'Charging skid',[s*173,0,0]);
  plate(shoe,m.gasket,11,118,5,4,8,1);
  plate(shoe,m.trim,12,119,6,14,16,2).name='Lower sill';
  const cheek=group(shoe,'Side cheek',[0,0,0],[0,s*tau/4,0]);
  housing(cheek,m.blue,outline(110,164,22),22,3,[0,177,0],null,[[-s*54,-141,12]]);
  panel(cheek,m.trim,outline(70,138,13),4,2,[0,178,11]);
  panel(cheek,m.rim,outline(59,122,12),3,1.5,[0,178,16]);
  panel(cheek,m.black,outline(53,116,10),2,1,[0,178,19]);
  for(let i=0;i<10;i++) {
    const x=9*(i-4.5);
    box(cheek,m.bearing,[x,178,23],[3.8,204,12],1.4);
  }
  for(const sign of sides) {
    box(cheek,m.blue,[0,178+sign*71,26],[140,17,10],2);
    for(const d of sides)fastener(cheek,m,d*62,178+sign*71,31,4.8);
    for(const d of sides)fastener(cheek,m,d*91,178+sign*135,11,6);
  }
  cylinder(cheek,m.trim,[-s*54,36,12],19,8,'z');
  cylinder(cheek,m.bearing,[-s*54,36,17],14,4,'z');
  fastener(cheek,m,-s*54,36,19,9);
  const trim=group(shoe,'Front strip',[0,182,113]);
  panel(trim,m.trim,outline(7,112,3),2,1);
  box(trim,m.band,[0,12,2.2],[8,140,1.5],.6);
  for(const d of sides)fastener(trim,m,0,d*101,2,3.6);
}

function casing(body,m) {
  const trunk=group(body,'Rear block',[0,0,-61]);
  plate(trunk,m.trim,169,50,14,19,23,4);
  plate(trunk,m.blue,164,36,11,183,316,3);
  plate(trunk,m.rim,164,38,9,45,9,1);
  plate(body,m.trim,26,117,8,15,14,3);
  plate(body,m.gasket,19,111,9,4,8,1);
  housing(body,m.blue,outline(106,153,10),52,3,[0,177,0],[0,tau/4,0],[[-54,-141,12]]);
  housing(body,m.trim,outline(172,108,24),114,4,[0,384,0],up,[[-98,-54,34],[98,-54,34]]).name='Contact housing';
  plate(body,m.blue,184,116,25,454,42,5).name='Charger roof';
  plate(body,m.rim,179,112,21,475,5,1).name='Roof plate';
  const face=group(body,'Central spar',[0,0,110]);
  panel(face,m.trim,outline(16,155,8),7,2,[0,181,0]);
  panel(face,m.rim,outline(12,124,7),3,1.5,[0,176,6]);
  box(face,m.black,[0,176,9],[17,190,3],1.4);
  for(let j=0;j<11;j++)box(face,m.liner,[0,96+j*16,12],[12,7,5],1.2);
  for(const y of [41,65,290,316])fastener(face,m,0,y,y===41||y===316?5:9,6);
  for(const s of sides)support(body,m,s);
}

function inlet(body,m) {
  const panelFace=group(body,'Power inlet',[0,387,-112],[0,Math.PI,0]);
  panel(panelFace,m.blue,outline(144,39,13),6,3);
  panel(panelFace,m.trim,outline(138,32,10),3,2,[0,0,7]);
  for(const s of sides) {
    box(panelFace,m.black,[s*88,0,11],[72,43,5],2);
    for(let i=-3;i<=3;i++) {
      box(panelFace,m.rim,[s*88+i*9,0,14],[4,36,6],1,[0,-.21,0]);
    }
    for(const d of sides)fastener(panelFace,m,s*128,d*19,10.6,5);
  }
  const plug=group(panelFace,'Power socket',[0,0,10],[-up[0],0,0]);
  cylinder(plug,m.black,[0,2,0],32,5);
  turned(plug,m.rim,[[25,2],[33,2],[33,11],[30,14],[25,14],[25,2]]);
  turned(plug,m.gasket,[[21,4],[25.5,4],[25.5,10],[21,10],[21,4]]);
  for(let j=0;j<3;j++) {
    const a=j*tau/3;
    cylinder(plug,m.tab,[11*Math.sin(a),8,11*Math.cos(a)],4.5,9,'y',4,16);
  }
}

function crown(body,m) {
  const top=group(body,'Service panel',[0,477,42],up);
  panel(top,m.trim,outline(138,36,12),3,1.5);
  panel(top,m.blue,outline(115,31,9),3,1.5,[0,0,4]);
  for(const s of sides) {
    for(const d of sides)fastener(top,m,s*126,d*19,3.2,4.5);
    cylinder(top,m.trim,[s*83,0,8],22,4,'z');
    cylinder(top,m.rim,[s*83,0,11],18,4,'z',17,12);
    cylinder(top,m.black,[s*83,0,13],12,2,'z',12,12);
    box(top,m.rim,[s*83,0,14],[16,5,3],.7);
    const cheek=group(body,'Upper guard',[s*176,385,0],[0,s*tau/4,0]);
    panel(cheek,m.blue,outline(75,38,9),8,2);
    panel(cheek,m.trim,outline(65,30,7),4,2,[0,0,9]);
    box(cheek,m.band,[0,0,13],[86,11,2],.8);
    for(const d of sides)fastener(cheek,m,d*54,0,13,5);
  }
  panel(top,m.trim,outline(47,20,5),3,1.5,[0,0,8]);
  for(let j=-2;j<=2;j++)box(top,m.black,[0,j*7,11],[72,4.3,2],.7);
  for(let i=0;i<6;i++)
    cylinder(body,m.rim,[26*Math.sin(i*tau/6),392+26*Math.cos(i*tau/6),113],3.8,4,'z',3.4,12);
  cylinder(body,m.rim,[0,392,113],19,5,'z',19,12);
  cylinder(body,m.black,[0,392,116],15,3,'z',15,12);
  cylinder(body,m.band,[0,392,119],11,6,'z',10,16);
  box(body,m.trim,[0,392,122],[3,14,1.5],.42,[0,0,-.38]);
}

function carry(body,m) {
  const grip=group(body,'Bail',[0,498,2],[gripAngle,0,0]);
  cylinder(grip,m.rim,[0,95,0],11,274,'x');
  cylinder(grip,m.gasket,[0,95,0],14,172,'x');
  for(let j=-7;j<=7;j++)cylinder(grip,m.trim,[j*11,95,0],14.5,4,'x',14.5,24);
  for(const s of sides) {
    const bracket=group(body,'Bail support',[s*130,498,2],[0,0,-s*tau/4]);
    for(const d of sides) {
      const lug=group(bracket,'Bail lug',[0,d*15,0]);
      turned(lug,m.trim,[[7.4,-6],[17,-6],[17,6],[7.4,6],[7.4,-6]]);
      box(lug,m.trim,[s*18,0,0],[13,12,38],2);
    }
    cylinder(grip,m.silver,[s*130,0,0],7,45,'x',7,22);
    const arm=group(grip,'Bail arm',[s*130,0,0],[0,tau/4,0]);
    panel(arm,m.cap,outline(13,61,7),13,1.6,[0,47,0]);
    box(arm,m.trim,[0,49,0],[12,46,17],2);
    for(const d of sides)cylinder(arm,m.rim,[0,95,d*8],12,3,'z');
  }
}

export function charger(model,m,config) {
  cellMaterials(m);
  const body=group(model,'Field charger');
  body.scale.setScalar(dockScale);
  casing(body,m);
  crown(body,m);
  inlet(body,m);
  carry(body,m);
  for(const s of sides) {
    const bay=group(body,'Charging bay',[s*98,0,0]);
    const loaded=config.load==='full'||config.load==='service'||(config.load==='one'&&s<0);
    const tipped=config.load==='service'&&s<0;
    chamber(bay,m);
    display(bay,m,loaded);
    contact(bay,m,loaded&&!tipped);
    cradle(bay,m,loaded,tipped);
  }
  return {head:body,weapon:body.getObjectByName('Bail')};
}
