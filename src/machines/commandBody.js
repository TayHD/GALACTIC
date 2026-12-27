import {group,panel,loft,box,cylinder,ring,sides} from '../model/geometry.js';
import {formed} from './sheet.js';
import {pivot,bar,shaft,port,vent} from './hardware.js';

export function core(g,m,superior) {
  const h=group(g,'Neck and clavicles');
  cylinder(h,m.black,[0,superior?952:969,-9],superior?17:14,superior?102:98);
  for(let k=0;k<6;k++)cylinder(h,m.bearing,[0,933+14*k,-9],superior?19:15,5);
  const width=superior?30:24;
  for(const s of sides) {
    shaft(h,m.under,[s*width,933,15],[s*(width+1),1013,12],6.2);
    shaft(h,m.pin,[s*width,949,15],[s*(width+1),998,13],5.15);
    shaft(h,m.black,[s*width,950,-21],[s*width,1010,-24],6);
  }
  pivot(h,m,[0,superior?976:1011,-10],20,61,m.bearing,0);
  const hip=group(g,'Pelvic cradle',[0,superior?596:630,0]);
  cylinder(hip,m.bearing,[0,46,0],49,34);
  cylinder(hip,m.black,[0,62,0],44,18);
  if(!superior) {
    cylinder(h,m.edge,[0,967,0],39,12);
    const t=group(g,'Command chassis',[0,805,-5]);
    t.scale.set(.795,.98,1.015);
    loft(t,m.edge,[[2,115,71,0,2,.26],[9,119,74,0,2,.26],[68,124,75,0,1,.32],[98,119,71,0,-5,.42],
      [135,103,64,0,-11,.56],[160,88,56,0,-12,.62],[165,78,46,0,-9,.54]],null,40);
    // Raised panels wrap from the lower chest to the back.
    for(const s of sides) {
      const path=[[-75,4],[-79,69],[-68,114],[-43,153],[-30,165],[16,164],[43,151],[64,127],[73,93],[79,53],[77,4]];
      panel(t,m.skin,path,30,1.6,[s*89,0,0],[0,Math.PI/2,0],
        (x,y,z)=>[x,y,z-s*Math.max(0,y-102)*.269]);
      pivot(t,m,[s*125,113,-3],34,38,m.edge,1);
      panel(t,m.skin,[[s*111,5],[s*121,8],[s*120,68],[s*101,75],[s*96,43],[s*14,43],[s*14,11]],8,1.5,[0,0,77]);
      box(t,m.under,[s*112,26,-2],[17,31,148],2.27);
      box(t,m.edge,[s*85,51,80],[13,6,2],.52);
      cylinder(t,m.pin,[s*98,57,83],3.1,2,'z',3.1,12);
    }
    panel(t,m.skin,[[-80,4],[-86,48],[86,48],[80,4]],11,1.6,[0,0,76]);
    box(t,m.under,[0,6,83],[59,15,5],1.24);
    vent(t,m,[0,9,86],52,11,2,undefined,m.alloy);
    panel(t,m.edge,[[-57,0],[-64,98],[-44,158],[44,158],[64,101],[57,0]],17,2.4,[0,0,-73]);
    port(t,m,[0,105,-84],30,m.bearing,'-z',m.under);
    vent(t,m,[0,42,-84],80,43,6,[0,Math.PI,0],m.edge);
    cylinder(t,m.under,[0,-6,0],80,21);
    const belly=group(g,'Abdominal heat sink',[0,736,-8]);
    loft(belly,m.under,[[-76,38,40,0,0,.42],[-34,44,43,0,0,.39],[-19,57,44,0,0,.42],[51,57,41,0,0,.53]],null,32);
    for(const y of [-18,14,45])box(belly,m.bearing,[0,y,-3],[138,26,103],5);
    pivot(belly,m,[0,6,-44],19,157,m.edge,0);
    const screen=group(belly,'Fin plate',[0,-6,59],[.187,0,0]);
    panel(screen,m.black,[[-37,-83],[37,-83],[56,77],[54,82],[-54,82],[-56,77]],16,1.7);
    for(let j=-3;j<=3;j++) {
      bar(screen,m.alloy,[j*11,-79,10],[j*17,76,10],8.36,20,1.25);
      box(screen,m.bearing,[j*17,63,19],[5,13,5],1);
    }
    box(screen,m.bearing,[0,73,2],[123,14,24],1.35);
    box(screen,m.under,[0,-79,2],[77,11,21],1.5);
    cylinder(hip,m.edge,[0,0,0],55,78,'x',55,36);
    panel(hip,m.skin,[[-49,36],[-24,67],[38,67],[53,33],[53,-33],[32,-54],[-22,-54],[-49,-32]],70,2.2,[0,0,0],[0,Math.PI/2,0]);
  } else {
    const t=group(g,'Command chassis',[0,774,0]);
    t.scale.set(1.019,1.035,1);
    for(const s of sides) {
      const shaft=group(t,'Shoulder axle',[s*164,107,0]);
      cylinder(shaft,m.black,[0,0,0],14.2,62,'x');
      cylinder(shaft,m.bearing,[-s,0,0],17,10,'x');
    }
    pivot(t,m,[0,107,0],31,288,m.alloy,1);
    loft(t,m.under,[[1,85,54,0,2,.42],[21,117,62,0,4,.46],[64,122,66,0,2,.58],
      [108,95,61,0,-3,.56],[136,73,50,0,-5,.5]],null,32);
    box(t,m.bearing,[0,137,0],[103,22,84],3.22);
    for(const s of sides) {
      // The two dark horizontal cutouts are actual gaps in the breast plate.
      const section=[[44,10],[105,18],[126,30],[128,74],[100,110],[67,136],[29,141],[29,85],[40,81],[89,76],[89,65],[44,61]];
      const curve=(x,y,z)=>[x,y,z-.0125*Math.max(0,y-83)**2-.00323*x*x];
      formed(t,m.skin,section.map(([x,y])=>[x*s,y]),56,curve,[0,0,58]);
      formed(t,m.edge,[[46,13],[47,60],[89,66],[126,59],[124,27],[104,19]].map(([x,y])=>[x*s,y]),9,curve,[0,0,85]);
      formed(t,m.black,[[19,-2],[42,1],[43,61],[90,67],[87,76],[32,84],[17,76]].map(([x,y])=>[x*s,y]),23,curve,[0,0,69]);
      box(t,m.alloy,[s*25,143,17],[11,33,63],1.72);
      pivot(t,m,[s*76,22,-23],33,45,m.skin,0);
      box(t,m.edge,[s*65,-22,-5],[22,46,58],2.41);
      bar(t,m.bearing,[s*73,24,36],[s*73,-43,-13],16,27,2.3);
      for(let k=0;k<3;k++)box(t,m.under,[s*72,58+8*k,-59],[54,4,4],.94,[0,-s*.322,0]);
    }
    loft(t,m.skin,[[-8,12,15,0,61,.4],[-6,22,28,0,59,.43],[0,28,34,0,57,.42],
      [74,28,36,0,57,.41],[85,29,35,0,55,.42],[126,32,30,0,32,.36],[145,30,22,0,19,.38]],null,24);
    box(t,m.under,[0,133,49],[37,13,7],.8,[.495,0,0]);
    box(t,m.edge,[0,60,-53],[123,160,31],4);
    port(t,m,[0,64,-74],31,m.under,'-z',m.skin);
    for(const k of [-8,121])box(t,m.bearing,[0,k,-69],[131,12,4],1.17);
    const waist=group(t,'Abdominal heat sink');
    cylinder(waist,m.bearing,[0,-105,-3],34,51);
    ring(waist,m.black,[0,-110,-3],33,3);
    loft(waist,m.black,[[-96,38,37],[-87,51,47],[-63,57,62],[-10,67,72],[30,79,66]],null,32);
    for(let k=-2;k<=2;k++)box(waist,m.bearing,[k*20,-34,64-k*k*3],[15,110-Math.abs(k)*14,17],1.39,[.17,.13*k,0]);
    for(let k=0;k<3;k++)box(waist,m.alloy,[0,-39-21*k,-32],[132,13,62],2.1);
    cylinder(hip,m.black,[0,7,0],24,240,'x');
    loft(hip,m.bearing,[[-36,27,33],[-28,51,41],[18,83,65],[45,68,54],[53,49,46]],null,30);
    formed(hip,m.skin,[[-93,41],[-53,52],[0,37],[53,52],[93,41],[84,23],[28,-26],[0,-39],[-28,-26],[-85,23]],20,
      (x,y,z)=>[x,y,z-.327*Math.abs(x)+y*.15],[0,0,56]);
    formed(hip,m.edge,[[-41,33],[0,26],[41,33],[19,-19],[0,-33],[-19,-19]],7,(x,y,z)=>[x,y,z-.32*Math.abs(x)+y*.144],[0,0,68]);
  }
}
