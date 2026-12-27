import {box,cylinder,group,panel,ring,sides,tube} from '../model/geometry.js';
import {metal} from '../machines/hardware.js';
import {inventoryTag,rim,screw,translate,tray,turned} from './hardware.js';

const turn=Math.PI/2;
const angles=[turn,0,0];

function finish(m){
  m.porcelain=metal('Medical enamel',0xe2e4df,.271,.22,.61);
  m.steelBand=metal('Cooler belt',0x737d83,.289,.75,.87);
  m.readout=metal('Control glass',0x10171e,.176,.493,.18);
  m.ice=metal('Supply tube',0x84a8b4,.314,.44,.58);
  m.collar=metal('Blue anodized end',0x678794,.342,.521,.69);
  m.blueLED=metal('Cyan display',0x67bcd8,.264,.09,.17,0x28ceea);
  m.redLED=metal('Red display',0xe04836,.265,.13,.18,0xee2516);
}

function rectangle(g,mat,w,h,r,depth,p){
  const plate=group(g,'Beaded panel',p,angles);
  const a=Math.min(1.57,depth*.38);
  tray(plate,mat,[[-depth/2,w-a,h-a,r-a*.5],[-depth/2+a,w,h,r],
    [depth/2-a,w,h,r],[depth/2,w-a*2,h-a*2,r-a]]);
  return plate;
}

// A narrow luminous status line in a rounded black glass insert.
// The characters are raised traces with their own emissive material.
function display(g,m) {
  const frame=group(g,'Cooler display',[0,281,275]);
  rectangle(frame,m.dark,622,74,23,4,[0,0,0]);
  rectangle(frame,m.readout,616,70,21,4,[0,0,2.6]).name='Display glass';
  for(const [j,x] of [-261,-223,-201,-201,-201].entries()){
    const y=j<2?0:18*(j-3);
    cylinder(frame,m.frame,[x,y,4.7],7,1,'z',6,16);
    cylinder(frame,j?m.redLED:m.opticGlow,[x,y,5.3],4.4,1,'z',3.72,16);
  }
  for(const s of sides){
    const line=group(frame,'Pulse strip',[0,0,5.23]);
    line.scale.x=s;
    const stroke=points=>tube(line,m.blueLED,points.map(([x,y])=>[x,y,0]),1.69,false,6,1);
    stroke([[94,26],[101,20],[101,-20],[94,-26]]);
    stroke([[84,-19],[84,19],[77,12],[72,15],[59,15],[45,6],[45,-6],[59,-15],[72,-15],[77,-12],[84,-19]]);
    stroke([[37,-18],[37,18],[26,18],[26,-18],[37,-18]]);
    stroke([[16,12],[16,-12]]);
    stroke([[26,9],[0,9]]);
    stroke([[26,-9],[0,-9]]);
  }
  for(let i=0;i<3;i++)box(frame,m.blueLED,[127+i*12,15,5.14],[5,16,2],.65);
}

function contacts(g,m) {
  const face=group(g,'End connector',[0,187,1]);
  rectangle(face,m.edge,235,68,28,10,[0,0,0]);
  rectangle(face,m.frame,221,56,23,8,[0,0,4.5]);
  rectangle(face,m.dark,207,44,19,3,[0,0,8.45]);
  for(const d of sides){
    const plug=group(face,'Coupler',[79*d,0,9]);
    cylinder(plug,m.edge,[0,0,1],20,9,'z',20,28);
    ring(plug,m.frame,[0,0,6],16,2,'z',32);
    cylinder(plug,m.seal,[0,0,6],13,2.38,'z',13,24);
    cylinder(plug,m.bearing,[0,0,7.5],8,1.55,'z',7.5,8);
    for(let j=0;j<6;j++){
      const t=j*Math.PI/3;
      cylinder(plug,m.dark,[9*Math.sin(t),9*Math.cos(t),8.4],1.95,1.57,'z',2,8);
    }
  }
  for(let i=-3;i<=3;i++)box(face,m.frame,[i*13,0,11],[8,32,5],1.51);
  for(const d of sides)screw(face,m,[52*d,0,10],4.59,d*.78);
}

function edgeCurve(y,top=false) {
  const sections=[];
  for(let j=0;j<=10;j++){
    const a=turn*j/10;
    const r=62*(1-Math.sin(a));
    sections.push([y+(top?1:-1)*62*Math.cos(a),1000-2*r,542-2*r,82-r]);
  }
  return top?sections.reverse():sections;
}

function faces(g,m,y,h) {
  for(const d of sides){
    const a=group(g,'Cooler face',[0,0,271*d],[0,d<0?Math.PI:0,0]);
    rectangle(a,m.steelBand,803,h,26,2.55,[0,y,0]);
    rectangle(a,m.porcelain,798,h-4,24,2.6,[0,y,1.5]);
    const b=group(g,'Cooler end',[500*d,0,0],[0,d*turn,0]);
    rectangle(b,m.steelBand,348,h,24,2.55,[0,y,0]);
    rectangle(b,m.porcelain,343,h-4,22,2.6,[0,y,1.5]);
    if(y<270)contacts(b,m);
    if(y<270&&d<0)inventoryTag(a,m,[235,134,3.66],1.67);
  }
}

function base(g,m){
  tray(g,m.porcelain,[...edgeCurve(92),[217,1000,542,82],[241,1000,542,82],
    [248,995,537,80],[248,941,483,58],[242,937,479,55],[104,937,479,55],
    [79,925,467,51],[71,898,440,46]],10).name='Insulated tub';
  rim(g,m.steelBand,[[236,998,540,81],[239,1006,548,85],[322,1006,548,85],
    [325,998,540,81],[325,934,476,55],[320,927,469,53],[238,927,469,53]],10).name='Reinforcing belt';
  for(const y of [238,319])rim(g,m.edge,[[y,998,540,80],[y,1009,551,85],
    [y+3,1012,554,86],[y+6,1007,549,83],[y+6,998,540,80]],10);
  rim(g,m.seal,[[324,989,531,79],[328,989,531,79],[328,940,482,58],[324,939,481,58]],10);
  faces(g,m,168,143);
  for(const side of sides){
    const broad=group(g,'Cooler side',undefined,[0,side===1?0:Math.PI,0]);
    display(broad,m);
    for(const s of sides)for(let i=-1;i<=1;i++){
      const fin=group(broad,'Insulator foot',[s*279+i*81,0,235]);
      panel(fin,m.cover,[[-19,3],[10,3],[21,60],[-4,64],[-19,40]],26,1.32,undefined,[0,-turn,0]);
      box(fin,m.seal,[0,2,-4.5],[26,4,28],1.44);
    }
  }
}

function lid(g,m,c){
  const moves={seat:[0,0,0],raise:[0,286,0],clear:[0,286,-606],open:[0,-308,-606]};
  const joint=translate(g,'Cooler lid',[0,328,0],'lid',moves[c.lid],{...moves,issue:moves.open});
  const cover=group(joint,'Insulated lid',[0,-328,0]);
  tray(cover,m.frame,[[308,885,427,47],[311,893,435,48],[336,893,435,48]]);
  tray(cover,m.porcelain,[[328,992,534,78],[332,1000,542,82],[467,1000,542,82],
    ...edgeCurve(477,true)],10).name='Cooler crown';
  faces(cover,m,404,151);
  return cover;
}

function flask(holder,m){
  const pack=group(holder,'Cylindrical pack',undefined,angles);
  turned(pack,m.ice,[[-188,55],[-181,64],[-173,68],[173,68],[181,64],[188,55]],48);
  for(const s of sides){
    const end=group(pack,'Insulated end',[0,s*106,0],[s<0?Math.PI:0,0,0]);
    turned(end,m.collar,[[-2,67],[0,72],[2,73],[74,73],[78,70],[80,66]],48);
    turned(end,m.steelBand,[[-4,67],[-4,69],[-2,72],[1,72],[2,67]],48,true);
    turned(end,m.cover,[[79,55],[80,60],[87,60],[89,58]],48).name='End button';
    ring(end,m.edge,[0,58,0],73,1,'y',48);
    ring(end,m.steelBand,[0,65,0],73,1,'y',48);
  }
  const gauge=group(pack,'Pack reader',[0,0,-67],[0,Math.PI,0]);
  rectangle(gauge,m.frame,58,133,13,12,[0,0,0]);
  rectangle(gauge,m.readout,46,118,8,3,[0,0,6]);
  for(let j=0;j<6;j++)box(gauge,j<4?m.blueLED:m.frame,[0,-35+14*j,8],[26,8,2],.86);
}

function interior(g,m){
  tray(g,m.packing,[[68,905,447,45],[90,922,464,49],[268,922,464,49],
    [273,913,455,47],[273,870,412,34],[269,862,404,32],[113,862,404,32],
    [106,840,382,25]]);
  for(const x of [-382,-210,-38,134,306])
    box(g,m.seal,[x,183,0],[13,157,399],2.2);
  for(const s of sides)box(g,m.frame,[0,273,218*s],[466,4,19],1.8);
  for(const x of [-296,-124])for(const z of [-158,158])
    box(g,m.seal,[x,109,z],[112,11,55],2.43);
  for(const x of [48,220])for(const s of sides){
    box(g,m.frame,[x,170,s*98],[152,129,182],2.39);
    box(g,m.cover,[x,236,s*98],[145,12,176],2.42);
    box(g,m.paint,[x,242,s*98],[128,5,161],2.25);
    for(const z of [-37,37])
      box(g,m.waterBand,[x,245,s*98+z],[134,4,12],1);
    box(g,m.frame,[x,245,s*98],[61,4,28],1);
  }
}

export function medChest(g,m,c){
  finish(m);
  m.waterBand=metal('Pack seal',0x75a1ad,.475,.21,.63);
  base(g,m);
  const cover=lid(g,m,c);
  if(c.load==='empty')return;
  interior(g,m);
  const packed=c.load==='inside';
  for(let j=0;j<2;j++){
    const p=packed?[-296+172*j,188.5,0]:[-246+193*j,613,-37-21*j];
    const holder=translate(packed?g:cover,'Vial carrier',p,'pack_'+(j+1),[0,0,0],
      {issue:[0,j?0:240,0]});
    const aligned=group(holder,'Pack axis',undefined,[0,packed?0:.109,0]);
    flask(aligned,m);
  }
}
