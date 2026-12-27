import {box,cylinder,group,mix,panel,ring,sides,surface,through} from '../model/geometry.js';
import {axial,bar,pivot,vent} from '../machines/hardware.js';
import {chine,fasteners,flange,rivet} from './chassis.js';
import {plating} from './panels.js';

function repulsor(g,m,z) {
  const h=group(g,'Outboard pod',[271,130,z],[0,Math.PI/2,0]);
  axial(h,m.under,[[-14,33],[-3,34],[7,31],[13,29]],34);
  ring(h,m.edge,[0,0,1],34,2.56,'z',36);
  axial(h,m.skin,[[6,31],[12,32],[20,30],[28,24],[32,17],[34,11],[35.2,5]],36);
  ring(h,m.under,[0,0,11],31.6,1.44,'z',36);
  cylinder(h,m.edge,[0,0,35],4,.4,'z',4,16);
  for(const s of sides) {
    rivet(h,m,[s*27,0,19],1.64,'z');
    box(h,m.bearing,[s*39,-13,-5],[7,19,9],1.75);
  }
}

function pontoon(g,m){
  const h=group(g,'Pontoon');
  // Sweep the rail from the fork at the stern to the narrow cockpit
  // neck. Keep the inside edge vertical along the loading platform.
  const stations=[
    [-832,176,230,94,122],[-768,156,254,80,162],[-683,152,277,69,183],
    [-592,152,279,67,188],[-449,152,279,67,188],[-318,152,279,67,188],
    [-184,152,279,67,188],[-50,152,279,67,188],[87,149,276,68,187],
    [221,139,259,71,184],[294,114,225,76,166],[355,99,182,84,149],[416,91,165,91,146]
  ];
  const section=[[.04,.824],[.253,.988],[.59,.968],[.86,.803],[1,.483],
    [.941,.219],[.728,.046],[.448,0],[.162,.03],[0,.23],[0,.665],[.04,.824]];
  const outer=(u,v)=>{
    const [z,x0,x1,y0,y1]=through(stations,u,.752);
    const [x,y]=through(section,v,.777);
    return [mix(x0,x1,x),mix(y0,y1,y),z];
  };
  surface(h,m.under,60,44,outer);
  const shell=plating(h,outer);
  const ribs=[.00234,.165,.237,.303,.405,.494,.592,.681,.82,.91,.998];
  for(let i=1;i<ribs.length;i++) {
    const start=ribs[i-1],end=ribs[i];
    const dark=i===3||i===7;
    for(const [a,b] of [[0,.185],[.19,.461],[.466,.738],[.742,.998]]) {
      shell.tile(dark||a===.466?m.edge:m.skin,start+.0015,end-.0015,a,b,3.57,8,11);
    }
  }
  for(const i of [1,3,6,9]) {
    const u=ribs[i];
    shell.tile(m.under,u-.005,u+.005,0,.733,4.11,2,26);
    shell.tile(m.edge,u-.0021,u+.0021,0,.733,5.27,1,26);
  }
  for(const v of [.111,.159,.437])shell.line(m.edge,.151,v,.912,v,3.9,1.15,32);
  for(const u of [0,1]){
    const [z,x0,x1,y0,y1]=through(stations,u);
    const cap=section.slice(0,-1).map(([x,y])=>[mix(x0,x1,x),mix(y0,y1,y)]);
    panel(h,m.edge,cap,4.5,1.62,[0,0,u?z-3.87:z+3.87]);
  }
  for(const z of [-590,-456,-322,-188,-54])repulsor(h,m,z);
  for(let j=0;j<5;j++) {
    const v=.743+j*.021;
    shell.tile(m.under,v,v+.009,.117,.287,4.44,3,6);
  }
  for(const z of [-685,-505,-325,-145,35,191]) {
    const pad=flange(h,m,[204,72,z],48,16,'-y',m.bearing,8);
    cylinder(pad,m.black,[0,0,12],32,8,'z',32,28);
    cylinder(pad,m.under,[0,0,16],22,4,'z',22,28);
  }
}

function rails(g,m) {
  // Twin runners below the sill support the frame even with the cage off.
  const h=group(g,'Cradle guide');
  box(h,m.under,[95,179,-239],[40,20,902],2);
  box(h,m.bearing,[95,187,-239],[28,10,897],1);
  for(const x of [78,112])box(h,m.pin,[x,190,-239],[4,7,890],.76);
  for(let j=0;j<12;j++){
    const z=-636+72*j;
    box(h,m.bearing,[143,177,z],[43,7,42],.66);
    fasteners(h,m,[125,182,z],[159,182,z],3,2,'y',m.black);
  }
  for(const z of [-598,-240,118]) {
    box(h,m.edge,[79,64,z],[141,33,55],2.3);
    bar(h,m.bearing,[25,96,z],[64,37,z],14,41,1.42);
    bar(h,m.plate,[143,85,z],[145,37,z],14,41,1.42);
    box(h,m.plate,[116,32,z],[167,12,48],1.35);
    box(h,m.black,[111,31,z],[144,9,51],.9);
  }
  const rear=group(h,'Rear access',[79,122,-697],[0,Math.PI,0]);
  box(rear,m.edge,[0,0,0],[132,71,20],2.2);
  vent(rear,m,[0,0,11],118,42,7,[0,0,0],m.bearing);
  for(const y of [-27,27])fasteners(rear,m,[-48,y,12],[48,y,12],5,1.73);
}

function flank(g,m) {
  const side=group(g,'Control deck rail');
  const points=[[168,102,200],[145,175,244],[111,246,390],[108,249,436],[105,149,471]];
  for(let i=1;i<points.length;i++)bar(side,m.edge,points[i-1],points[i],10,11,1.47,[1,0,0]);
  for(const [x,y,z] of points.slice(1,-1))pivot(side,m,[x,y,z],7.5,12,m.edge,0);
  bar(side,m.skin,[133,123,305],[122,172,391],19,24,1.63);
  bar(side,m.bearing,[152,119,316],[139,116,534],39,22,1.85,[0,1,0]);
  bar(side,m.light,[153,126,354],[153,126,497],9,32,1.48,[1,0,0]);
  for(const z of [365,492,547])box(side,m.edge,[151,126,z],[44,26,23],2);
  const cheek=group(g,'Forward float');
  const prow=(u,v)=>{
    const [z,lo,hi,b,t]=through([[501,37,173,76,181],[544,41,174,73,186],[591,38,156,81,181],
      [639,34,114,89,152],[674,27,61,106,136]],u);
    const [x,y]=through([[.005,.016],[.55,.014],[.95,.16],[1,.44],[.82,.76],[.31,1],[0,.96],[.005,.016]],v,.4);
    return [mix(lo,hi,x),mix(b,t,y),z];
  };
  const base=(u,v)=>prow(u,1-v);
  surface(cheek,m.under,32,28,base);
  const shell=plating(cheek,base);
  for(const [lo,hi] of [[.001,.248],[.253,.644],[.649,.998]]) {
    for(const [a,b] of [[.002,.324],[.329,.607],[.614,.823],[.829,.999]]){
      shell.tile(a>.8?m.edge:m.skin,lo,hi,a,b,2.55,9,7);
    }
  }
  for(const u of [0,1]){
    const pts=Array.from({length:18},(_,i)=>prow(u,i/18).slice(0,2));
    panel(cheek,m.edge,pts,6,1.14,[0,0,u?673:503]);
  }
}

export function carrierHull(g,m) {
  const h=group(g,'Steering sled');
  chine(h,m.under,[[-701,0,74,165,166,10,14],[-656,0,71,177,171,11,12],[193,0,76,177,170,11,12],
    [247,0,77,158,147,12,11],[326,0,80,127,114,11,9],[496,0,77,126,127,8,11],[541,0,82,133,132,11,10],
    [635,0,92,121,81,9,7],[733,0,106,134,49,6,6],[795,0,112,141,28,6,5]]);
  box(h,m.bearing,[0,174,-242],[302,10,901],2);
  for(let j=-2;j<=2;j++)box(h,m.black,[j*22,179,-236],[13,3,858]);
  for(let i=0;i<9;i++) {
    const z=-616+98*i;
    box(h,m.bearing,[0,69,z],[201,14,76],2.3);
    for(const x of [-28,0,28])box(h,m.black,[x,62,z],[14,6,66],1);
  }
  for(const s of sides){
    const side=group(h,'Chassis flank');
    side.scale.x=s;
    pontoon(side,m);
    rails(side,m);
    flank(side,m);
  }
}
