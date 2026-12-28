import {box,cylinder,group,panel,ring,sides} from '../model/geometry.js';
import {hinge,inventoryTag,liftMark,quadrant,rim,screw,tray} from './hardware.js';

function skin(g,m) {
  const disc=group(g,'Hub cover');
  cylinder(disc,m.dark,[0,0,3],130,9,'z',129,64);
  cylinder(disc,m.edge,[0,0,9],123,9,'z',119,64).name='Hub bevel';
  cylinder(disc,m.cover,[0,0,13.5],118,4.6,'z',116,64);
  ring(disc,m.frame,[0,0,13],117.5,1.21,'z',64);
  for(const x of sides)for(const y of sides){
    const p=group(g,'Quarter plate');p.scale.set(x,y,1);
    panel(p,m.frame,quadrant(313,312,133,7),9,2.25,[0,0,4]);
    panel(p,m.edge,quadrant(310,309,136,10),6,2.16,[0,0,10]);
    panel(p,m.paint,quadrant(307,306,139,13),3,1.39,[0,0,13.84]);
    for(const [u,v] of [[291,290],[52,290],[291,48]]){
      screw(p,m,[u,v,16.33],4.8,.43*x-.68*y);
    }
  }
}

// Vents, a stock plate and a power socket on the two plain sides, and
// a tool hatch low on the back.
function fittings(face,m,i) {
  const louver=(x,y,w,h,n)=>{
    const g=group(face,'Louver bank',[x,y,17]);
    box(g,m.edge,[0,0,0],[w,h,3],1);
    box(g,m.dark,[0,0,1.2],[w-9,h-9,1.6]);
    for(let j=0;j<n;j++)box(g,m.frame,[0,(j-(n-1)/2)*(h-14)/n,3],[w-10,(h-14)/n*.5,4],.7,[.5,0,0]);
  };
  const hatch=(x,y,w,h)=>{
    const g=group(face,'Access panel',[x,y,16.6]);
    box(g,m.dark,[0,0,0],[w,h,2.4],.8);
    box(g,m.cover,[0,0,1.8],[w-5,h-5,3],1.1);
    for(const a of sides)for(const b of sides)screw(g,m,[a*(w/2-9),b*(h/2-9),3.4],3.4,.6*a);
    box(g,m.dark,[0,0,3.6],[w*.42,15,1.6],.6);
    cylinder(g,m.edge,[0,0,6],3,w*.36,'x',3,12);
  };
  if(i%2) {
    louver(-205,120,104,92,5);
    hatch(205,-140,104,116);
    louver(205,150,96,60,3);
    const socket=group(face,'Power socket',[-206,-150,16.6]);
    box(socket,m.dark,[0,0,0],[92,74,3],1.2);
    for(const d of sides) {
      cylinder(socket,m.edge,[d*20,4,3],14,5,'z',13,20);
      cylinder(socket,m.dark,[d*20,4,5.6],9,1.6,'z',9,16);
    }
    box(socket,m.caution,[0,-26,2],[64,7,1.6],.4);
  } else {
    if(i===0)louver(-205,-150,110,76,4);
    else { hatch(-205,-150,112,92); louver(205,-150,110,76,4); }
  }
}

function grip(w,m,c,front) {
  const g=group(w,'Carry handle',[0,264,39]);
  for(const d of sides) {
    const plate=group(g,'Bearing tab',[d*92,0,-19]);plate.scale.x=d;
    box(plate,m.frame,[0,0,-1],[42,51,10],2);
    box(plate,m.cover,[1,0,2],[37,46,10],2);
    for(const s of sides)box(plate,m.frame,[s*15,0,14],[5.25,22,19],1.13);
    cylinder(plate,m.dark,[0,0,19],11,36,'x',13,24);
    cylinder(plate,m.edge,[18,0,19],10,3,'x',9,24);
    for(const y of [-17,17])screw(plate,m,[0,y,7],3.2,-.69);
  }
  const handle=hinge(g,'Bail',[0,0,0],front?'handle_front':'handle_back',
    'x',c.handles==='out'?0:71,{carry:0,secure:71,open:71});
  for(const d of sides) {
    const arm=group(handle,'Bail shoulder',[d*92,0,0],[0,Math.PI/2,0]);
    panel(arm,m.frame,[[-47,-10],[-47,10],[-3,12],[5,8],[5,-8],[-4,-12]],17,1.45);
    box(handle,m.edge,[d*91,0,44],[28,25,21],1.54);
    cylinder(handle,m.bearing,[d*76,0,44],12,8,'x',12,22);
  }
  cylinder(handle,m.dark,[0,0,44],10,165,'x',10,24);
  for(const d of sides)for(let j=0;j<4;j++)
    ring(handle,m.frame,[d*(59-j*6),0,44],9.9,.96,'x',22);
}

function latch(w,m,open,d) {
  const g=group(w,'Surface latch',[d*235,300,18]);
  box(g,m.dark,[0,0,0],[47,48,11],2.2);
  box(g,m.edge,[0,2,5],[41,35,6],1.67);
  for(const x of sides)screw(g,m,[x*18,-17,5.5],3.64,x*.5);
  cylinder(g,m.bearing,[0,8,14.5],7.7,52,'x',7.7,24);
  const tab=hinge(g,'Latch tab',[0,8,14.5],d>0?'latch_l':'latch_r','x',open?127:0,
    {carry:0,secure:0,open:127});
  box(tab,m.frame,[0,21,3],[25,49,8],2.1);
  box(tab,m.brick,[0,22,7],[25,27,4],1.4);
  for(let j=0;j<3;j++)box(tab,m.brick,[0,14+j*5.7,9],[21,2.4,2],.65);
  // The tongue moves out of the strike before turning down.
  box(tab,m.frame,[0,47.5,-7],[29,7,25],1.17);
}

function liner(h,m,c) {
  const g=group(h,'Cargo liner');
  tray(g,m.packing,[[33,603,603,17],[535,603,603,17],[542,593,593,15],
    [542,558,558,12],[535,548,548,12],[65,548,548,12]]);
  box(g,m.seal,[0,66,0],[536,3,536],1.41);
  for(let j=-6;j<=6;j++)box(g,m.packing,[j*40,68,0],[28,5,534],2.29);
  if(c.inside==='dividers') {
    box(g,m.frame,[0,292,0],[16,463,552],2.35);
    for(const s of sides){
      const x=s*142;
      box(g,m.packing,[x,283,0],[272,436,21],2.46);
      box(g,m.frame,[x,499,0],[271,12,24],2.32);
      box(g,m.caution,[x,505,0],[47,2,20],.81);
      for(const z of sides){
        box(g,m.dark,[s*273,484,z*16],[8,63,52],1.14);
        box(g,m.seal,[s*271,505,z*19],[12,34,11],1.28);
      }
    }
    for(const z of sides)box(g,m.caution,[0,523,z*251],[18,6,43],1.42);
  }
}

function cover(h,m,c) {
  for(const s of sides) {
    const x=s*208;
    for(const d of sides)box(h,m.frame,[x+d*25,623,-342],[10,61,15],2.32);
    box(h,m.frame,[x,608,-341],[56,29,15],2.41);
    cylinder(h,m.dark,[x,655,-349],12,73,'x',12,24);
    for(const d of sides) cylinder(h,m.edge,[x+d*31,655,-349],14,12,'x',14,24);
  }
  const hingeGroup=hinge(h,'Supply lid',[0,655,-349],'lid','x',c.lid==='open'?-103:0,
    {carry:0,secure:0,open:-103});
  const lid=group(hingeGroup,'Stacking cap',[0,-655,349]);
  tray(lid,m.frame,[[654,637,637,14],[657,647,647,15],[693,647,647,15],
    [698,639,639,13],[698,609,609,11],[696,607,607,10]]);
  tray(lid,m.paint,[[657,645,645,15],[660,651,651,16],[690,651,651,16],[696,643,643,15],
    [697,605,605,12],[692,595,595,11]]);
  // The index recess locates the four feet on the crate above.
  for(const s of sides)for(const d of sides) {
    const p=group(lid,'Stack locator',[s*274,699,d*274]);
    box(p,m.dark,[0,0,0],[59,3,59],1.38);
    box(p,m.seal,[0,1.39,0],[52,2,52],.96);
  }
  for(const s of sides) {
    const x=s*208;
    box(lid,m.frame,[x,665,-331],[37,22,34],2.21);
    cylinder(lid,m.cover,[x,655,-349],14,38,'x',14,24);
    box(lid,m.frame,[s*235,666,328],[47,21,10],1.5);
    box(lid,m.edge,[s*235,674,335],[44,6,14],1.77);
    box(lid,m.frame,[s*295,697,0],[14,3.4,420],1.08);
  }
  // Four thick quarter plates and a hub follow the side faces. The cap's
  // own frame is the seam between them.
  const top=group(lid,'Cap plating',[0,696,0],[-Math.PI/2,0,0]);
  for(const x of sides)for(const y of sides) {
    const p=group(top,'Quarter plate');p.scale.set(x,y,1);
    panel(p,m.paint,quadrant(246,246,93,8),5.4,1.3,[0,0,3]);
    box(p,m.edge,[176,128,6.8],[9,196,2.4],.8);
    for(const [u,v] of [[233,233],[22,233],[233,22]])screw(p,m,[u,v,6.4],5,x*.4);
    box(p,m.caution,[212,206,7],[34,10,1.6],.5);
  }
  cylinder(top,m.edge,[0,0,3.5],78,8,'z',75,40);
  cylinder(top,m.brick,[0,0,6.8],30,2.4,'z',29,6);
  for(const s of sides)for(let j=-2;j<=2;j++)box(top,m.dark,[s*95,j*13+(s>0?150:-150),7],[72,5,1.4],.4);
  box(lid,m.packing,[0,650.5,0],[576,10,576],2.23);
  for(let j=-4;j<=4;j++)box(lid,m.seal,[j*59,645,0],[43,5,516],1.94);
  for(const s of sides)box(lid,m.edge,[s*283,644,0],[8,11,549],1.53);
}

export function supplyCube(g,m,c) {
  tray(g,m.frame,[[9,624,624,19],[18,642,642,23],[635,642,642,23],
    [642,634,634,19],[642,604,604,13],[637,596,596,11],[37,596,596,11]]);
  rim(g,m.edge,[[636,633,633,18],[641,645,645,18],[649,645,645,18],
    [651,638,638,15],[651,592,592,14],[647,588,588,13],[640,588,588,13]]);
  rim(g,m.seal,[[649,631,631,15],[653,631,631,15],[654,625,625,12],
    [654,604,604,10],[651,601,601,10]]);
  for(let i=0;i<4;i++){
    const w=group(g,'Corner station',[0,326,0],[0,i*Math.PI/2,0]);
    const face=group(w,'Cargo face',[0,0,320]);
    skin(face,m);
    if(i===0||i===2)grip(face,m,c,i===0);
    fittings(face,m,i);
    if(i===0) {
      inventoryTag(face,m,[220,-249,17.42],1.47);
      for(const d of sides)latch(face,m,c.lid==='open',d);
    }
    if(i===1||i===3) {
      for(let k=0;k<2;k++)liftMark(face,m.decal,[-247,223+29*k,17.06],27);
      box(face,m.brick,[-240,-289,16.65],[85,14,1.1],.32);
    }
    box(w,m.dark,[274,-314,274],[56,18,56],1.49);
    box(w,m.seal,[274,-322,274],[48,8,48],1.72);
  }
  liner(g,m,c);
  cover(g,m,c);
}
