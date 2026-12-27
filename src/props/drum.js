import {box,cylinder,group,panel,sides,tau} from '../model/geometry.js';
import {metal} from '../machines/hardware.js';
import {curvedPlate,depotMaterials,fastener,indicator,outline,turned,up} from './fabrication.js';

export const drumScale=1.22;
export const drumSeat=588,unlock=Math.PI/8;
export const lidRest=[615,28,36],plugRest=[164,31,0];
export const plugSeat=[0,9,0];

function drumMaterials(m) {
  depotMaterials(m);
  m.steel=metal('Rolled steel',0x434955,.404,.59,1.05);
  m.coat=metal('Drum jacket',0x37455d,.384,.46,1.28);
  m.oxide=metal('Clamp inlay',0x99563b,.444,.38,1.31);
  m.cast=metal('Crimp',0x596377,.32,.71,1.12);
}

function vessel(g,m) {
  const base=group(g,'Drum base');
  // The last 11 mm of the sole rest on the raised rim of a second
  // sealed drum. Keep both handle recesses inside the contact circle.
  turned(base,m.gasket,[[207,0],[256,0],[260,4],[260,12],[249,20],
    [198,20],[198,5],[207,0]],80);
  cylinder(base,m.trim,[0,24,0],244,26,'y',253,72);
  cylinder(base,m.steel,[0,10,0],193,8,'y',200,72);
  const seal=group(base,'Bottom seal',[0,6,0],[Math.PI/2,0,0]);
  cylinder(seal,m.trim,[0,0,1],96,4,'z',92,44);
  cylinder(seal,m.bearing,[0,0,3],51,3,'z',48,12);
  for(let i=0;i<8;i++)fastener(seal,m,151*Math.sin(i*tau/8),151*Math.cos(i*tau/8),0,6);
  // The wall returns down the inside of the shell. The lid and the port
  // can both be removed without revealing the back of an exterior skin.
  turned(g,m.steel,[[231,26],[249,26],[254,54],[254,462],[266,476],
    [266,572],[254,584],[237,584],[234,578],[234,50],[226,37],[231,26]],80);
  cylinder(g,m.liner,[0,37,0],234,12,'y',230,80);
  turned(g,m.rim,[[192,42],[206,42],[201,47],[195,47],[192,42]],64);
  for(const [y,h,r] of [[32,13,256],[101,15,263],[208,11,261],[298,12,263]]) {
    const hoop=group(g,'Body hoop',[0,y,0]);
    turned(hoop,m.cast,[[246,0],[r-4,0],[r,4],[r,h-4],[r-4,h],[246,h],[246,0]],80);
  }
  for(let i=0;i<12;i++) {
    const a=i*tau/12;
    curvedPlate(g,m.coat,254,205,a,130,184,8,2);
    curvedPlate(g,m.trim,252,72,a,129,55,7,1.5);
    const bay=group(g,'Base socket',[0,72,0],[0,a,0]);
    if(i%3===0) {
      const gauge=indicator(bay,m,[0,0,256],.68);
      gauge.rotation.z=Math.PI/2;
    } else {
      for(const s of sides)fastener(bay,m,s*45,0,251.4,5);
    }
  }
  const band=group(g,'Upper shell');
  turned(band,m.trim,[[249,445],[272,445],[278,451],[278,460],[270,469],
    [270,574],[274,578],[274,583],[268,586],[252,586],[252,460],[249,445]],80);
  for(let i=0;i<8;i++) {
    const a=i*tau/8;
    curvedPlate(band,m.coat,270,522,a,205,107,9,2).name='Shoulder panel';
    curvedPlate(band,m.black,275,516,a,152,59,7,1.8);
    curvedPlate(band,m.oxide,279,516,a,139,47,6,1.5);
    for(const side of sides) {
      const rivet=group(band,'Sleeve stud',[0,516,0],[0,a+side*.202,0]);
      fastener(rivet,m,0,0,282,6);
    }
  }
  turned(g,m.gasket,[[238,582],[255,582],[255,587],[238,587],[238,582]],80);
}

function collar(part,m) {
  const drum=group(part,'Clamp casting');
  turned(drum,m.trim,[[261,-74],[271,-74],[286,-57],[286,-47],[301,-40],
    [301,39],[289,50],[273,58],[261,58],[261,-74]],80);
  for(const [y,h] of [[-56,12],[42,10]]) {
    turned(drum,m.cast,[[276,y],[292,y],[296,y+4],[296,y+h-3],[293,y+h],[276,y+h],[276,y]],80);
  }
  const grip=group(part,'Grip blocks');
  for(let i=0;i<32;i++) {
    const a=i*tau/32;
    curvedPlate(grip,m.steel,309,0,a,50,92,24,5);
    if(i%8===0) {
      for(const y of [-26,-8,10,28])curvedPlate(grip,m.rim,321,y,a,36,7,4,1.3);
    } else {
      curvedPlate(grip,m.trim,321,0,a,32,64,4,1.6);
    }
  }
}

function port(part,m) {
  cylinder(part,m.gasket,[0,-10,0],53,21,'y',54,48);
  cylinder(part,m.black,[0,-20,0],44,2,'y',45,32);
  cylinder(part,m.steel,[0,-.5,0],68,4,'y',69,48);
  cylinder(part,m.band,[0,3,0],65,5,'y',62,12);
  cylinder(part,m.black,[0,5.6,0],38,2,'y',37,12);
  const valve=group(part,'Service key',[0,5.5,0],up);
  panel(valve,m.cast,outline(45,11,7),4,2,[0,0,2]);
  for(const s of sides) {
    fastener(valve,m,s*31,0,6,5);
    box(valve,m.ceramic,[0,s*47,0],[13,7,1.6],.7);
  }
}

function cover(lid,m,access) {
  turned(lid,m.coat,[[58,-7],[213,-7],[219,-1],[263,0],[271,5],[271,14],[263,22],
    [245,22],[239,16],[239,10],[76,10],[74,5],[58,5],[58,-7]],80);
  turned(lid,m.cast,[[219,-28],[226,-28],[230,-24],[230,3],[219,3],[219,-28]],80);
  turned(lid,m.rim,[[58,3],[85,3],[85,11],[82,14],[77,14],[73,6],[58,6],[58,3]],64);
  for(let i=0;i<12;i++) {
    // Stagger the fasteners so the loose plug can sit flat at +X.
    const a=(i+.5)*tau/12;
    fastener(group(lid,'Cover rivet',[221*Math.sin(a),10,221*Math.cos(a)],up),m,0,0,0,6);
  }
  for(const s of sides) {
    const hand=group(lid,'Lifting recess',[0,10,s*156],up);
    panel(hand,m.black,outline(109,31,17),2,1.5);
    panel(hand,m.gasket,outline(82,22,11),2,1,[0,0,2]);
    box(hand,m.cast,[0,0,6],[181,16,10],2);
    for(const t of sides)fastener(hand,m,t*95,0,2.5,6);
  }
  const free=access==='port';
  const bung=group(lid,'Service plug',free?plugRest:plugSeat,[0,free?tau/4:0,0]);
  port(bung,m);
}

export function drum(model,m,config) {
  const root=group(model,'Supply drum');
  root.scale.setScalar(drumScale);
  return supplyDrum(root,m,config);
}

export function supplyDrum(root,m,config) {
  drumMaterials(m);
  const body=group(root,'Vessel');
  vessel(body,m);
  const open=config.access==='open';
  collar(group(root,'Lock ring',[0,385,0],[0,open?unlock:0,0]),m);
  const lid=group(root,'Drum lid',open?lidRest:[0,drumSeat,0]);
  cover(lid,m,config.access);
  return {head:body,weapon:lid};
}
