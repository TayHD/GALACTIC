import {box,cylinder,group,panel,sides} from '../model/geometry.js';
import {hinge,inventoryTag,liftMark,screw,slide,tray,turned} from './hardware.js';

const half=Math.PI/2;
const ridge=x=>50-.0986*x;
const facing=(x,y,z)=>[x,y,z+ridge(x)];
const pinAngle=Math.atan(.0986);

// Form the two sides separately so the crease in the center runs from
// the lower shoe all the way to the crown. The opening goes through the
// armor. Nothing is painted into the scene behind it.
function cheek(h,m,s){
  const g=group(h,'Screen half');
  g.scale.x=s;
  const face=(name,mat,outline,z,t,b=1.9)=>{
    const p=panel(g,mat,outline,t,b,[0,0,z],undefined,facing);
    p.name=name;
    // Save the pre-bevel corners for the matched camera checks.
    p.userData.outline=outline.map(([x,y])=>facing(x,y,t/2+b));
    return p;
  };
  const frame=[[1,86],[147,86],[147,107],[337,107],[383,157],[417,282],
    [413,301],[490,1206],[498,1221],[505,1413],[459,1700],[246,1768],
    [1,1768],[1,1547],[335,1547],[365,1474],[374,1416],
    [363,1345],[325,1272],[1,1272]];
  face('Shield core',m.dark,frame,-36,44,1.38);
  const outside=[[1.92,91],[144,91],[144,993],[504,1415],[457,1698],
    [246,1767],[1.92,1767],[1.92,1559],[343,1559],[377,1477],[386,1415],
    [374,1340],[331,1261],[1.92,1261]];
  face('Upper flange',m.paint,outside,-7,12,2.26);
  face('Window gasket',m.seal,[[1.66,1546],[334,1546],[365,1471],[374,1416],
    [363,1347],[325,1273],[1.66,1273],[1.66,1261],[330,1261],[375,1341],
    [386,1415],[376,1477],[342,1559],[1.66,1559]],-13,20,1.8);
  face('Sill',m.edge,[[2,1261],[329,1261],[354,1216],[259,1216],[239,1226],[2,1226]],-1,3,1.31);
  face('Sloping wing',m.paint,[[153,162],[378,162],[414,279],[408,300],
    [486,1207],[495,1223],[502,1399],[153,989]],-8,13,2.51);
  face('Wing bead',m.cover,[[179,284],[380,284],[457,1164],[445,1232],[179,928]],-.83,3,1.6);
  face('Wing inset',m.paint,[[187,295],[373,295],[449,1163],[440,1215],[187,923]],1.71,2.53,1.33);
  face('Upper return',m.cover,[[3,1728],[205,1728],[454,1663],[458,1694],[244,1763],[3,1763]],.1,3,1.47);
  face('Lower ferrule',m.frame,[[151,101],[338,101],[382,159],[150,159]],-9,15,1.98);
  face('Toe cap',m.cover,[[159,124],[322,124],[357,154],[159,154]],0,4,1.21);
  for(const [x,y] of [[42,1616],[412,1481],[402,1332],[211,904],[222,324],[346,324],[422,1149],[108,177]]){
    const nut=group(g,'Countersink',[x,y,ridge(x)+(y>310&&x>160&&y<1160?4.5:1.3)],[0,pinAngle,0]);
    screw(nut,m,[0,0,0],6.41,x*.04);
  }
  // The side rail is a wear strip with separate contact pads. Keep
  // the wide central stem plain, with no division badge or unit livery.
  for(let i=0;i<3;i++) {
    const y=1165-21*i,x=454-11*i;
    face('Wear indicator',i===2?m.caution:m.frame,
      [[x,y-7],[x+26,y-7],[x+27,y+3],[x+1,y+3]],.625,2,.44);
  }
  const back=group(g,'Back cheek',[0,0,-.7]);
  const plate=(pts,z,mat)=>panel(back,mat,pts,7,1.74,[0,0,z],undefined,facing);
  plate([[17,108],[336,108],[394,278],[450,900],[413,909],[20,909]],-60,m.cover);
  plate([[31,133],[328,133],[378,278],[427,881],[398,900],[31,900]],-65,m.frame);
  plate([[46,153],[316,153],[361,288],[408,868],[385,896],[46,896]],-69,m.cover);
  for(let i=0;i<5;i++) {
    const y=291+67*i;
    plate([[74,y],[292+i*5,y],[306+i*5,y+13],[94,y+13]],-74,m.frame);
  }
  plate([[20,1662],[380,1662],[403,1687],[235,1750],[20,1750]],-61,m.frame);
}

// The mechanical visor is parked below the line of sight. Tracks run
// outside the clear aperture, including when the shutter is half way up.
function shutter(g,m,c) {
  const track=group(g,'Shutter guides');
  for(const s of sides){
    const guide=group(track,'Guide rail',[s*424,1260,-73]);
    box(guide,m.frame,[0,3,14],[51,712,47],2.5);
    // The running surface faces the slider across 0.4 mm of clearance.
    box(guide,m.dark,[-28*s,-5,-6],[21,681,54],1.37);
    box(guide,m.edge,[-37*s,-5,-14],[6.2,683,50],1.28).name='Guide land';
    box(guide,m.frame,[-30*s,-5,-40.6],[29,683,4],1.12);
    box(guide,m.edge,[-32*s,-5,24.7],[35,683,4],.93);
    box(guide,m.cover,[0,2,-12],[34,629,15],2.36);
    for(const y of [-269,0,269]){
      const strap=group(guide,'Rail strap',[0,y,-28],[0,Math.PI,0]);
      box(strap,m.frame,[0,0,-2],[46,43,25],2);
      screw(strap,m,[0,0,11],8,y*.02);
    }
    box(track,m.frame,[s*397,1641,-48],[82,58,58],2.4);
    box(track,m.seal,[s*374,1608,-57],[36,10,34],1.39);
  }
  const y={open:0,low:137,closed:323};
  const screen=slide(g,'Sliding visor',[0,1084,-71],'visor','y',y[c.window],
    {open:0,low:137,closed:323,pack:323,stand:0});
  box(screen,m.dark,[0,0,0],[740,336,26],2.5).name='Visor plate';
  box(screen,m.cover,[0,0,14],[736,321,14],2.41);
  box(screen,m.paint,[0,0,21],[704,276,10],2.47);
  box(screen,m.frame,[0,0,-17],[637,259,22],2.43);
  box(screen,m.cover,[0,0,-25],[614,244,12],2.44);
  for(const s of sides){
    box(screen,m.frame,[s*370,0,12],[26,321,15],2.4);
    for(const sy of sides){
      box(screen,m.edge,[s*348,sy*127,-19],[71,75,41],2.5);
      box(screen,m.seal,[s*361,sy*126,-33],[34,52,24],2.25);
      cylinder(screen,m.edge,[s*362,sy*126,-46],16,6,'z',16,18);
      cylinder(screen,m.frame,[s*362,sy*126,-50],9,4,'z',9,6);
    }
  }
  const rail=group(screen,'Shutter grip',[0,63,-34],[0,Math.PI,0]);
  for(const s of sides)box(rail,m.frame,[s*142,0,24],[39,54,61],2.4);
  cylinder(rail,m.edge,[0,0,49],18,319,'x',18,26);
  cylinder(rail,m.seal,[0,0,49],19,225,'x',19,26);
  for(const s of sides)liftMark(rail,m.caution,[s*214,4,-3.52],49);
  inventoryTag(rail,m,[-149,-120,-2.27],2.8);
  for(let i=-3;i<=3;i++)box(screen,m.frame,[i*22,98,26],[12,26,2],.78);
}

// Both hinge sleeves have a through-bore, with clearance on the pin.
function sleeve(g,m,x,width,r){
  const h=group(g,'Knuckle',[x,0,0],[0,0,-half]);
  const w=width/2;
  turned(h,m,[[-w,18.25],[-w,r-2],[2-w,r],[w-2,r],[w,r-2],[w,18.25]],32,true);
}

function carryBar(g,m,c){
  const seat=group(g,'Carry bar seat',[0,795,-89]);
  box(seat,m.frame,[0,0,18],[558,124,56],2.44);
  box(seat,m.cover,[0,0,-2],[532,93,21],2.49);
  const bar=hinge(seat,'Carry hoop',[0,0,-45],'bar','x',c.handle==='up'?90:0,
    {stand:0,pack:90,grip:90});
  for(const s of sides){
    const x=s*187;
    box(seat,m.frame,[x+s*36,0,-33],[37,68,60],2.45);
    cylinder(seat,m.edge,[x+s*22,0,-45],17,86,'x',17,28);
    cylinder(seat,m.dark,[x+61*s,0,-45],15,12,'x',15,6);
    sleeve(bar,m.bearing,x,29,29);
    box(bar,m.frame,[x,-86,0],[26,130,34],2.42);
    cylinder(bar,m.cover,[x,-149,0],23,38,'x',23,32);
    cylinder(bar,m.dark,[s*201,-149,0],12,16,'x',12,6);
  }
  cylinder(bar,m.edge,[0,-149,0],18,352,'x',18,28);
  cylinder(bar,m.seal,[0,-149,0],19.2,314,'x',19.2,28);
  for(let i=-6;i<=6;i++)cylinder(bar,m.frame,[i*24,-149,0],19.7,3,'x',19.7,22);
}

function cleat(g,m,s){
  const side=group(g,'Foot cleat');
  side.scale.x=s;
  panel(side,m.frame,[[146,47],[320,47],[383,160],[151,160]],106,2.33,[0,0,-4]);
  panel(side,m.cover,[[159,53],[313,53],[370,154],[156,154]],28,2.38,[0,0,46]);
  box(side,m.cover,[234,57,91],[183,14,190],2.49);
  box(side,m.frame,[219,65,131],[49,9,81],1.28).name='Lock seat';
  box(side,m.dark,[219,70,131],[38,5,75],1);
  cylinder(side,m.edge,[219,73,145],14,5,'y',12,8).name='Shoe bolt';
  cylinder(side,m.dark,[219,76,145],7,3,'y',7,6);
  for(let i=0;i<4;i++)box(side,m.frame,[375,60,117-i*60],[94,6,13],1.85);
  const frame=group(side,'Foot hinge',[0,55,-153]);
  box(frame,m.frame,[292,-11,46],[41,81,85],2.49);
  cylinder(frame,m.frame,[292,0,0],29,42,'x',29,28);
  cylinder(frame,m.edge,[251,0,0],17,127,'x',17,28);
  cylinder(frame,m.dark,[314,0,0],16,7,'x',16,6);
}

function sole(g,m,c) {
  const base=group(g,'Stand',[0,0,32]);
  tray(base,m.frame,[[7,851,284,9],[9,873,314,13],[54,873,314,13],[58,864,310,11]])
    .name='Shoe plate';
  for(const s of sides){
    box(base,m.seal,[s*326,5,0],[190,10,281],1.79);
    cleat(g,m,s);
  }
  panel(g,m.frame,[[-148,58],[148,58],[141,83],[-141,83]],234,2.21,[0,0,67]);
  panel(g,m.dark,[[-143,76],[143,76],[143,129],[-143,129]],118,1.91,[0,0,-18]);
  panel(g,m.cover,[[-132,80],[132,80],[112,91],[-112,91]],112,1.95,[0,0,114]);
  const arm=hinge(g,'Folding platform',[0,55,-153],'platform','x',c.foot==='up'?90:0,
    {stand:0,pack:90,fold:90});
  for(const s of sides){
    sleeve(arm,m.cover,s*223,62,27);
    box(arm,m.frame,[s*222,-6,-62],[56,37,82],2.38);
    box(arm,m.seal,[s*187,-50,-363],[84,10,78],1.73);
  }
  const pad=group(arm,'Heel pad',[0,-31,0],[half,0,0]);
  panel(pad,m.frame,[[-268,-64],[268,-64],[236,-405],[226,-416],[-226,-416],[-236,-405]],28,2.5);
  panel(pad,m.cover,[[-249,-82],[249,-82],[217,-394],[-217,-394]],15,2.26,[0,0,-14]);
  panel(pad,m.dark,[[-238,-92],[238,-92],[204,-376],[-204,-376]],5,1.57,[0,0,-23]);
  for(let i=0;i<8;i++)box(pad,m.frame,[0,-107-36*i,-27],[428-9*i,22,7],2.44);
}

export function blastScreen(g,m,c) {
  for(const s of sides)cheek(g,m,s);
  shutter(g,m,c);
  carryBar(g,m,c);
  sole(g,m,c);
}
