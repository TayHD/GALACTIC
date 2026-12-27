import {group,box,cylinder,ring,tube,sides} from '../model/geometry.js';
import {formed} from '../machines/sheet.js';
import {axial,bar,shaft} from '../machines/hardware.js';
import {rivet,fasteners} from './chassis.js';
import {torrentEngine} from './torrentEngine.js';

export const sweep=.738;
const wingPoint=(x,y,t)=>[x,t,-y];
const keelPoint=(x,y,t)=>[t,-x,-y];

// The panel pattern lives in the flat blank. Both faces are visible in
// storage. Signs only select the face, never the style of the other bank.
function plating(g,m,point,thick) {
  function blank(mat,shape,h=thick,n=6) {
    formed(g,mat,shape,h,point,null,null,n);
  }
  function welt(mat,line,w=1.59,offset=1.46) {
    for(const side of sides) {
      const pts=line.map(([u,v])=>point(u,v,side*(thick/2+offset)));
      for(let i=1;i<pts.length;i++)shaft(g,mat,pts[i-1],pts[i],w*.5,w*.5,8);
    }
  }
  return {blank,welt};
}
function cannon(g,m) {
  const foot=group(g,'Blaster shoe',[577,1,-201]);
  box(foot,m.under,[0,4,0],[42,11,214],2.96);
  box(foot,m.edge,[0,14,-5],[34,16,176],2.56);
  for(const s of sides) {
    const cage=group(foot,'Gun cheek');
    cage.scale.x=s;
    bar(cage,m.bearing,[18,13,104],[18,23,-86],9,11,2.18);
    box(cage,m.bearing,[19,14,-78],[7,21,47],2.18);
    fasteners(cage,m,[22,15,-76],[22,12,81],8,1.74,'x');
    tube(cage,m.black,[[14,18,-70],[22,16,-57],[24,14,-17],[13,13,-4]],2.81,false,8);
  }
  const h=group(foot,'Tip blaster',[0,16,59]);
  axial(h,m.bearing,[[-179,7],[-166,11],[-153,13],[-127,13],[-119,16],[31,16],
    [45,13],[55,10],[69,8],[75,6.81],[160,5.41],[166,7.1],[211,7.1]],32);
  for(const z of [-154,-146,-17,24,39,48,60,71,132,153,172,205]) {
    const r=z< -127?14:z<37?17:z<47?14:z<59?11:z<76?8.5:z<160?6.46:7.73;
    ring(h,z===172?m.alloy:m.under,[0,0,z],r,1.28,'z',24);
  }
  box(h,m.bearing,[0,12,-36],[17,9,119],1.94);
  for(let i=0;i<11;i++)box(h,m.under,[0,16.27,-78+6*i],[12,1.84,3.32],.72);
  cylinder(h,m.black,[0,0,212],5.4,4,'z',5,24);
  ring(h,m.bearing,[0,0,214],6.77,1.51,'z',24);
  cylinder(h,m.recess,[0,0,215],4.89,1,'z',4.89,24);
}

function outboard(g,m) {
  const wing=group(g,'Torrent blade');
  const {blank,welt}=plating(wing,m,wingPoint,15);
  blank(m.skin,[[33,66],[221,67],[324,71],[423,74],[463,87],[598,92],[605,98],
    [605,284],[594,299],[521,312],[401,345],[324,357],[188,369],[135,371],[135,343],
    [42,342],[33,337]]);
  blank(m.panel,[[34,93],[139,94],[149,221],[180,261],[210,268],[232,357],[136,362],[136,342],[38,340]],16.27);
  blank(m.trim,[[55,191],[83,193],[84,308],[53,304]],17.23);
  blank(m.panel,[[553,99],[597,103],[599,283],[556,293]],16.27);
  welt(m.oxide,[[38,93],[139,94],[149,221],[180,261],[210,268],[232,357]],2.35);
  welt(m.edge,[[150,352],[198,358],[396,336],[588,294]],3.39);
  welt(m.edge,[[37,68],[329,72],[423,76],[463,88],[594,95]],3.6);
  const lines=[
    [[156,69],[247,129],[368,137],[404,159],[483,162],[511,177],[593,177]],
    [[175,99],[225,107],[411,113],[464,131],[585,142]],
    [[238,95],[286,189],[288,303],[304,345]],
    [[301,245],[378,241],[475,223],[505,195],[546,194]],
    [[333,341],[335,270],[537,243],[544,300]],
    [[42,295],[113,291],[187,361]],
    [[102,66],[102,114],[148,163],[149,219],[218,274]],
    [[495,98],[493,126],[553,142],[555,291]]
  ];
  for(const line of lines)welt(m.under,line,1.56);
  welt(m.bearing,[[244,129],[372,138],[402,159],[519,163],[553,179]],3.65);
  welt(m.edge,[[244,135],[368,144],[402,165],[519,169]],2.34);
  // Six thermal slots on the trailing edge. The stepped lip and
  // shallow slot covers move with the skin and never the fixed deck.
  for(let i=0;i<6;i++) {
    const x=233+16.7*i;
    blank(m.oxide,[[x,290-i],[x+9,289-i],[x+9,349-i],[x,350-i]],16.4,3);
    blank(m.panel,[[x+1,297-i],[x+8,296-i],[x+8,342-i],[x+1,343-i]],17.21,3);
  }
  for(const s of sides){
    for(const [x,z,h] of [[447,268,31],[474,264,37],[501,260,29],[100,110,21]]){
      const h1=group(wing,'Blade access',[x,s*7.64,-z],[0,-.09,0]);
      box(h1,m.bearing,[0,0,0],[17,1.54,h],1);
      box(h1,m.trim,[0,.73*s,0],[14.5,1.38,h-2.7],.71);
      rivet(h1,m,[0,1.71*s,.34*h],1.11,'y');
    }
    for(const [a,b,n] of [[[74,83],[407,91],14],[[237,220],[537,187],12],[[341,329],[562,288],8]]) {
      fasteners(wing,m,wingPoint(...a,9.02*s),wingPoint(...b,9.02*s),n,1.14,'y');
    }
    for(const z of [-94,-179,-316]){
      bar(wing,m.edge,[36,10*s,z],[75,8*s,z],7,8,1.67);
      box(wing,m.bearing,[59,9*s,z],[12,4,9],1.5);
    }
  }
}
export function torrentBank(g,m,c,s) {
  const side=group(g,'Torrent bank',[230*s,0,0]);side.scale.x=s;
  const hinge=group(side,'Swept wing',[0,0,0],[0,0,c.wings==='up'?Math.PI/2:-sweep]);
  torrentEngine(hinge,m,c);
  outboard(hinge,m);
  cannon(hinge,m);
}

export function torrentFin(g,m,c) {
  const pivot=group(g,'Fin axle',[0,-5,-360],[c.wings==='up'?Math.PI:0,0,0]);
  const h=group(pivot,'Keel fin',[0,5,360]);
  const {blank,welt}=plating(h,m,keelPoint,19);
  blank(m.trim,[[3,347],[9,373],[87,380],[113,385],[119,367],[125,366],[131,421],[249,389],[311,356],
    [397,297],[523,217],[529,206],[529,88],[378,85],[371,113],[317,113],[310,84],[109,79],[97,84],[92,139],[88,307],[47,329]]);
  blank(m.panel,[[131,399],[135,411],[223,383],[320,340],[399,292],[524,211],
    [525,96],[480,95],[476,215],[399,257],[331,306],[225,348],[132,370]],20.22);
  welt(m.bearing,[[102,90],[308,94]],2.64);
  welt(m.under,[[136,395],[135,359],[234,329],[269,279],[302,278],[319,124]],1.88);
  welt(m.under,[[109,146],[136,185],[181,243],[183,344]],1.91);
  welt(m.under,[[232,105],[228,314],[242,373]],1.81);
  welt(m.under,[[384,143],[429,169],[478,168]],1.81);
  welt(m.oxide,[[136,377],[216,351],[363,285],[475,217],[480,94]],2.56);
  welt(m.edge,[[109,79],[309,84]],4.54);
  welt(m.edge,[[378,85],[527,89]],4.54);
  welt(m.bearing,[[389,97],[512,99]],2.64);
  for(const s of sides) {
    fasteners(h,m,[s*10,-114,-115],[s*10,-308,-117],9,1.31,'x');
    fasteners(h,m,[s*10,-394,-124],[s*10,-461,-124],4,1.36,'x');
    for(const z of [-143,-208])bar(h,m.edge,[s*11,-307,z],[s*28,-338,z],6,14,1.68);
    for(const y of [-451,-460])box(h,m.bearing,[s*10,y,-198],[2,5,14],.73);
  }
  cylinder(pivot,m.bearing,[0,0,0],21,31,'x',21,36);
  cylinder(pivot,m.edge,[0,0,0],13,47,'x',13,32);
  torrentEngine(h,m,c,true);
}
