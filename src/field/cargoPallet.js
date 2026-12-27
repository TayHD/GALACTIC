import {box,cylinder,group,panel,sides,tube} from '../model/geometry.js';
import {hinge,inventoryTag,liftMark,rim,screw,tray,turned} from './hardware.js';

// An open cell at each corner of the 136 mm grid. The wide landing on
// each rib carries the small rubber feet of a supply crate.
function grate(g,m) {
  const border=group(g,'Drain frame');
  rim(border,m.frame,[[110,572,572,9],[113,582,582,12],[198,582,582,12],
    [202,574,574,9],[202,542,542,6],[112,542,542,6]]);
  for(const i of [-3,-1,1,3])for(const j of [-3,-1,1,3]){
    const grille=group(border,'Open cell',[i*68,0,j*68]);
    rim(grille,m.dark,[[110,129,129,6],[114,136,136,4],[194,136,136,4],
      [196,129,129,5],[196,77,77,4],[187,66,66,5],
      [117,66,66,5],[110,79,79,5]],3);
    rim(grille,m.caution,[[193,135,135,4],[200,135,135,4],[202,131,131,4],
      [202,84,84,4],[199,77,77,4],[193,72,72,5],[193,86,86,4]],3);
  }
}

// Underside has separate corner and mid-span shoes. Both pairs of fork
// channels cross below the deck and remain open from both directions.
function shoe(g,m,corner) {
  const pad=group(g,corner?'Corner shoe':'Center shoe',[corner?659:0,0,659]);
  const w=corner?346:540;
  tray(pad,m.seal,[[0,w-35,311,27],[6,w-23,323,26],[17,w-23,323,26]]);
  tray(pad,m.frame,[[12,w-28,318,29],[22,w-8,338,36],[92,w-8,338,36],
    [104,w,346,39],[120,w+10,356,41]]);
  tray(pad,m.edge,[[14,w-23,323,27],[19,w-10,336,30],[27,w-10,336,30]]);
  for(const a of corner?[0,Math.PI/2]:[0]){
    const face=group(pad,'Fork guide',undefined,[0,a,0]);
    box(face,m.dark,[0,63,168],[w-108,52,6],2.36);
    box(face,m.cover,[0,63,171],[w-116,45,5],2.1);
    for(const s of sides)screw(face,m,[s*(w/2-75),63,174],6.2,s*.59);
    if(corner){
      for(let j=-1;j<=1;j++)box(face,j===1?m.brick:m.frame,[j*34,63,174],[15,33,2],.44,[0,0,-.41]);
    }else{
      inventoryTag(face,m,[0,63,174],1.54);
      for(const s of sides)liftMark(face,m.decal,[s*124,63,174],37);
    }
  }
  for(const s of sides)box(pad,m.dark,[s*(w/2-41),1,0],[14,2,204],.42);
}

function shackle(g,m,c,j) {
  const well=group(g,'Anchor pocket',[0,182,812]);
  box(well,m.seal,[0,-19,-33],[206,7,101],2.1);
  for(const s of sides) {
    const p=group(well,'Keeper',[s*87,0,0]);
    box(p,m.edge,[0,0,0],[28,34,33],2.05);
    cylinder(p,m.dark,[0,0,0],17,31,'x',17,20);
    cylinder(p,m.frame,[0,0,0],10,33.2,'x',10,20);
    box(p,m.frame,[0,0,-48],[22,19,70],2.47);
  }
  cylinder(well,m.dark,[0,0,0],5,149,'x',5,20);
  const eye=hinge(well,'Tie-down eye',[0,0,0],'eye_'+(j+1),'x',
    c.eyes==='up'?90:0,{up:90,flat:0});
  turned(eye,m.frame,[[-70,11],[-69,12],[69,12],[70,11],[70,5.6],[-70,5.6]],24,true).rotateZ(Math.PI/2);
  turned(eye,m.caution,[[-44,13],[44,13],[44,11],[-44,11]],24,true).rotateZ(Math.PI/2);
  tube(eye,m.edge,[[-58,0,-5.6],[-58,0,-34],[-49,0,-54],[-32,0,-63],[0,0,-64],
    [32,0,-63],[49,0,-54],[58,0,-34],[58,0,-5.6]],10.5,false,14,5);
}

// The flat lands around the grating and the four broad shoulders share
// the same bearing plane. Reflective strips are recessed below it.
function surfacePlates(g,m) {
  panel(g,m.frame,[[297,554],[554,297],[708,297],[722,311],[722,674],[674,722],[311,722],[297,708]],
    9,2,[0,195.5,0],[Math.PI/2,0,0]);
  const landing=group(g,'Bearing plate',[0,0,471]);
  tray(landing,m.dark,[[189,577,210,8],[196,577,210,8],[199,571,204,7]],3);
  for(const s of sides){
    box(landing,m.frame,[0,196,s*79],[566,12,41],2.42);
    box(landing,m.frame,[s*264,196,0],[42,12,116],2.42);
  }
  // Flush outer runner under the outboard crate feet. A continuous
  // 120 mm land carries both a 2 x 2 load and the empty pallet above.
  const ledge=group(g,'Outer runner',[0,0,655]);
  tray(ledge,m.frame,[[189,410,137,8],[198,410,137,8],[202,402,129,6]],3);
  for(const side of sides){
    const pad=group(ledge,'Pawl',[side*230,0,0]);
    tray(pad,m.dark,[[189,46,139,6],[200,46,139,6],[202,42,135,5]],3);
    box(ledge,m.frame,[side*272,196,0],[33,12,132],2.46);
  }
  box(landing,m.packing,[0,199,0],[436,6,68],2.25);
  rim(landing,m.edge,[[196,481,113,6],[199,481,113,6],[202,476,108,5],
    [202,449,81,4],[198,445,77,3],[196,454,86,4]],3);
  const slant=group(g,'Reflector',[0,0,0],[Math.PI/2,0,0]);
  panel(slant,m.frame,[[311,337],[342,307],[546,307],[307,546]],10,2,[0,0,-192.76]);
  panel(slant,m.dark,[[319,395],[399,319],[511,319],[319,511]],6,1,[0,0,-196.82]);
  panel(slant,m.paint,[[341,421],[421,341],[464,341],[341,464]],2,1,[0,0,-199.88]);
}

function rail(g,m) {
  for(const side of sides){
    const edge=group(g,'Load rim');
    edge.scale.x=side;
    panel(edge,m.frame,[[113,726],[739,726],[786,774],[786,818],[112,818]],
      30,2,[0,181,0],[Math.PI/2,0,0]);
    box(edge,m.caution,[427,196,794],[619,9,23],1.22);
    box(edge,m.paint,[411,196,751],[569,9,14],1.24).name='Rail stripe';
    for(let x=207;x<740;x+=169)box(edge,m.frame,[x,200,794],[26,3,24],.9,[0,.53,0]);
    box(edge,m.dark,[427,141,858],[604,38,4],1.69);
    box(edge,m.caution,[429,144,859],[572,25,3],1.27);
    box(edge,m.frame,[426,144,860],[224,28,4],1.14);
    for(let x=353;x<519;x+=42)box(edge,m.paint,[x,144,862],[19,19,2],.68,[0,0,.56]);
    for(const x of [145,707])screw(edge,m,[x,144,861],7,.28);
  }
}

export function cargoPallet(g,m,c) {
  rim(g,m.frame,[[115,1614,1614,67],[118,1656,1656,72],[134,1710,1710,89],
    [142,1720,1720,93],[157,1720,1720,93],[166,1702,1702,85],
    [166,580,580,12],[115,580,580,12]]).name='Deck chassis';
  rim(g,m.dark,[[164,1474,1474,20],[188,1474,1474,20],[190,1466,1466,18],
    [190,580,580,9],[164,580,580,9]]);
  rim(g,m.edge,[[161,1714,1714,86],[180,1714,1714,86],[194,1686,1686,76],
    [194,1666,1666,66],[189,1656,1656,61],[163,1656,1656,61]]);
  grate(g,m);
  for(let i=0;i<4;i++){
    const side=group(g,'Fork face',undefined,[0,i*Math.PI/2,0]);
    shoe(side,m,true);
    shoe(side,m,false);
    rail(side,m);
    surfacePlates(side,m);
    shackle(side,m,c,i);
  }
}
