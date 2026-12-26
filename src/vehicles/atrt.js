import {group,loft,panel,box,cylinder,ring,tube,sides,ellipsoid,mix,tau,V} from '../model/geometry.js';
import {barrel,axial,bar,linkage,pivot,port,mast,strut,shaft,tooling,metal,vent} from '../machines/hardware.js';
import {rivet,fasteners,chine,republicFinish,flange} from './chassis.js';
import {controls} from './cloneCrew.js';

// AT-RT, based on the two elevations on the Umbara production sheet.
// Each foot is a flat heel, a hinged middle toe and two broad outer spurs.
function toes(g,m,pos,s) {
  const h=group(g,'Pedal',pos,[0,s*.097,0]);
  chine(h,m.skin,[[-97,0,5,39,37,9,3],[-72,0,4,56,56,9,4],[-31,0,4,68,52,8,4],[40,0,4,63,47,9,4],
    [76,0,6,47,35,11,5],[126,0,18,36,23,7,4]]);
  box(h,m.black,[0,6,-5],[89,11,141],3.52);
  for(const d of sides) {
    const spur=group(h,'Outer toe',[d*48,0,0],[0,d*.086,0]);
    chine(spur,m.under,[[-39,0,4,43,24,7,3],[34,0,3,52,34,7,3],[109,0,3,46,31,6,3],[157,0,4,29,24,8,2],[183,0,7,17,18,3,2]]);
    chine(spur,m.skin,[[-38,0,18,52,21,8,5],[43,0,22,61,33,12,3],[108,0,20,51,31,12,3],
      [151,0,11,34,24,7,5],[181,0,9,21,17,4,3]]);
    for(let j=0;j<8;j++)box(spur,m.black,[0,4,5+18*j],[49-j,7,11],1);
    panel(spur,m.trim,[[-103,45],[-128,28],[-131,22],[-20,31],[4,48],[-54,52]],7,1.7,[d*29,0,-1],[0,Math.PI/2,0]);
    pivot(spur,m,[0,48,48],22,68,m.under,1);
    bar(h,m.edge,[d*34,94,-5],[d*52,52,46],16,18,2);
    bar(h,m.skin,[d*42,93,9],[d*66,50,51],13,11,1.67);
    rivet(spur,m,[d*35,29,95],3.2,'x');
  }
  pivot(h,m,[0,58,113],22,47,m.edge,0);
  bar(h,m.under,[0,74,34],[0,58,116],28,33,2.46);
  bar(h,m.edge,[0,94,31],[0,79,114],9,13,2.42);
  const middle=group(h,'Middle toe',[0,58,115],[.468,0,0]);
  chine(middle,m.edge,[[0,0,-17,18,16,4,6],[39,0,-18,14,14,6,4],[93,0,-11,5,10,4,2],[111,0,-6,3,8,3,2]]);
  for(let i=0;i<5;i++)box(middle,m.under,[0,14-i,25+9*i],[18,4,5],1.2);
  pivot(h,m,[0,84,0],32,98,m.skin,2);
  pivot(h,m,[0,87,19],22,63,m.under,1);
  return h;
}

function member(g,m,label,a,b,r,enamel=false) {
  const [h,l]=linkage(g,label,a,b);
  const top=l-28;
  const link=loft(h,m.under,[[0,r*.75,r],[22,r*.96,r*1.12,0,0,.55],[64,r*.55,r*.73,0,0,.56],
    [top-47,r*.53,r*.78,0,0,.51],[top,r*.73,r*1.17,0,0,.55],[l,r*.63,r]],null,24);
  const contour=[[-.944*r,14],[-r,47],[-.619*r,68],[-.612*r,top-43],[-.984*r,top-16],[-r*.77,l],
    [r*.81,l],[r,top-18],[r*.685,top-46],[r*.733,57],[r*.942,27],[r*.742,11]];
  for(const d of sides) {
    const edge=group(h,'Forged face',[d*r*.693,0,0],[0,Math.PI/2,0]);
    panel(edge,m.skin,contour,r*.38,1.5);
    panel(edge,enamel?m.oxide:m.under,[[-.386*r,39],[-.463*r,top-15],[r*.385,top-32],[r*.31,55]],7,1.18,[0,0,d*r*.21]);
    panel(edge,enamel?m.panel:m.edge,[[-.29*r,48],[-.357*r,top-22],[.286*r,top-36],[r*.18,63]],6,1.31,[0,0,d*r*.29]);
    for(const y of [47,top-27])rivet(edge,m,[0,y,d*r*.395],3.95);
  }
  box(h,m.bearing,[0,47,0],[1.9*r,11,2.23*r],2.39);
  box(h,m.bearing,[0,l-52,0],[1.81*r,13,2.13*r],2.24);
  strut(h,m,[0,31,-r*.948],[0,l-32,-r*1.01],r*.327,.53,m.edge);
  tube(h,m.black,[[r*.427,21,r*.66],[r*.527,63,r*.68],[r*.417,l-65,r*.741],[r*.3,l-29,r*.99]],3.12);
}

function leg(g,m,s,offset) {
  const h=group(g,s<0?'Right striding leg':'Left striding leg');
  const hip=[s*134,632,71];
  const top=[s*167,562,-139+offset*.24];
  const knee=[s*176,311,-253+offset*.74];
  const ankle=[s*162,84,-105+offset];
  toes(h,m,[s*162,0,-105+offset],s);
  member(h,m,'Pastern',ankle,knee,26,true);
  member(h,m,'Lower strut',knee,top,25,true);
  member(h,m,'Upper cantilever',top,hip,35,true);
  for(const [p,r,w] of [[knee,42,68],[top,44,79],[hip,58,86]]) {
    pivot(h,m,p,r,w,m.skin,2);
    const [x,y,z]=p;
    ring(h,m.under,[x+s*w*.541,y,z],r*.732,2,'x',32);
    flange(h,m,[x+s*(w*.5+r*.121),y,z],r*.48,7,s<0?'-x':'x',m.edge,6);
  }
  cylinder(h,m.under,[s*99,632,71],47,67,'x');
  cylinder(h,m.bearing,[s*107,632,71],55,22,'x');
  strut(h,m,[s*133,602,39],[s*91,766,-26],12.8,.44);
  return h;
}

function cockpit(g,m,c) {
  const h=group(g,'Open cockpit');
  // Seat and engine bay
  chine(h,m.under,[[-252,0,653,776,43,11,12],[-214,0,608,804,69,21,18],[-132,0,585,855,71,22,19],
    [-68,0,587,852,55,11,10],[106,0,583,825,56,16,27],[176,0,603,810,64,24,22],[265,0,612,729,44,10,11]]);
  chine(h,m.skin,[[-255,0,681,783,51,11,19],[-218,0,661,819,69,15,11],[-112,0,627,830,74,18,18],[-70,0,614,827,57,15,21],[72,0,611,815,51,15,18],[182,0,612,739,62,19,18]]);
  cylinder(h,m.bearing,[0,628,73],66,177,'x');
  for(const s of sides) {
    const bay=group(h,'Auxiliary equipment',[s*99,761,-156]);
    box(bay,m.under,[0,0,0],[88,123,155],12.3);
    chine(bay,m.skin,[[-96,0,-42,61,36,12,11],[-57,0,-59,67,48,13,14],[44,0,-68,63,49,14,13],[81,0,-54,43,36,11,17]]);
    box(bay,m.bearing,[s*44,0,0],[13,84,128],5.65);
    for(let j=0;j<8;j++)box(bay,m.edge,[s*51,-9,-48+j*14],[7,49,8],1.56,[-.041,0,0]);
    if(c.stowage==='canisters')for(let i=-1;i<=1;i++) {
      const can=group(bay,'Canister',[s*24,72,i*39],[-.124,0,-s*.073]);
      cylinder(can,m.metal,[0,32,0],17.1,111);
      cylinder(can,m.bearing,[0,82,0],17.4,19);
      cylinder(can,m.alloy,[0,95,0],13.5,8);
      ring(can,m.edge,[0,9,0],17,2);
    }
    box(bay,m.under,[s*29,66,1],[49,33,125],4.22);
    box(bay,m.edge,[s*34,67,0],[49,23,136],3.73);
    for(const z of [-51,51])rivet(bay,m,[s*60,68,z],3.47,'x');
    const pedal=group(h,'Footrest',[s*103,692,60],[0,s*.097,0]);
    box(pedal,m.under,[0,0,0],[89,12,133],2.77);
    for(let j=0;j<5;j++)box(pedal,m.bearing,[0,7,-45+22*j],[83,3,13],1.17);
    box(pedal,m.skin,[s*44,29,-51],[12,81,34],2.43,[-.203,0,0]);
  }
  port(h,m,[0,706,-256],34,m.recess,'-z',m.under);
  vent(h,m,[0,766,-259],53,38,5,[0,Math.PI,0]);
  box(h,m.edge,[0,660,-241],[67,13,33],2);
  for(const d of sides)box(h,m.oxide,[d*29,797,-232],[21,9,12],1.79);
  const seat=group(h,'Straddle seat',[0,846,-26]);
  box(seat,m.under,[0,-17,0],[98,38,231],11);
  box(seat,m.black,[0,0,-4],[101,22,199],9.45);
  box(seat,m.black,[0,43,-102],[101,101,22],6.7,[-.287,0,0]);
  box(seat,m.skin,[0,31,-127],[123,128,27],7.4,[-.326,0,0]);
  box(seat,m.edge,[0,91,-153],[137,27,89],6.61);
  for(const d of sides)mast(seat,m,[d*44,102,-164],d<0?248:202,2.11,m.under);
  const dash=group(h,'Control panel',[0,960,161],[.417,0,0]);
  box(dash,m.bearing,[0,0,0],[114,184,32],5);
  box(dash,m.black,[0,0,-19],[94,167,12],4.32);
  box(dash,m.window,[0,25,-27],[82,82,7],2.14);
  for(const d of sides)for(let j=0;j<3;j++)box(dash,j===2?m.amber:m.bearing,[d*(12+13*j),-49,-29],[8,23,6],1.72);
  box(dash,m.edge,[0,81,-22],[148,49,42],4);
  for(let j=-3;j<4;j++)box(dash,m.under,[j*15,79,-44],[11,21,5],1.52);
  return controls(h,m,c,{position:[0,903,-44],scale:.611,lean:.204,grip:[192,223,363],
    knee:[150,-61,215],foot:[162,-334,122],toe:.088},[0,1035,187]);
}

function bow(g,m,c) {
  const h=group(g,'Prow');
  chine(h,m.under,[[101,0,705,824,45,9,16],[154,0,690,989,53,21,16],[204,0,682,1025,61,18,12],
    [258,0,684,958,66,17,14],[298,0,697,896,62,17,16],[331,0,862,888,72,7,8]]);
  const hood=group(h,'Instrument cover',[0,975,260],[-.934,0,0]);
  box(hood,m.skin,[0,0,-1],[154,228,28],3.32);
  box(hood,m.edge,[0,21,15],[102,152,13],2.29);
  box(hood,m.trim,[0,21,25],[93,145,11],2.37);
  box(hood,m.panel,[0,28,31],[78,110,2],.66);
  box(hood,m.skin,[0,106,12],[160,44,44],5);
  for(const s of sides) {
    box(hood,m.under,[s*59,-8,11],[5,133,12],1.82);
    fasteners(hood,m,[s*68,-84,14],[s*68,65,14],4,3.4);
    const wall=group(h,'Leg deflector');
    wall.scale.x=s;
    panel(wall,m.skin,[[-169,840],[-152,1025],[-215,1026],[-339,898],[-290,686],[-137,742],[-125,810]],
      18,3.39,[64,0,0],[0,Math.PI/2,0]);
    const wing=group(wall,'Wing',[85,808,240],[0,.916,0]);
    // The swept side shields protect the rider's lower legs.
    const fin=[[-34,64],[172,122],[87,-55],[-14,-102]];
    panel(wing,m.edge,fin,14,2.2);
    panel(wing,m.skin,fin.map(([x,y])=>[(x-53)*.936+53,y*.94]),9,1.89,[0,0,10]);
    panel(wing,m.panel,[[13,11],[118,71],[76,-18],[12,-42]],4,1.1,[0,0,16]);
    box(wing,m.trim,[39,-46,22],[41,32,11],1.68,[-.14,0,-.228]);
    for(const [x,y] of [[-20,49],[147,101],[78,-43],[0,-76]])rivet(wing,m,[x,y,18],4);
    // Rear brace between shield and chassis.
    bar(wall,m.under,[54,744,151],[145,804,157],21,23,1.8);
    strut(wall,m,[51,867,215],[131,845,176],9.74,.42,m.bearing);
  }
  const face=group(h,'Instrument face',[0,791,314],[.193,0,0]);
  const shape=[[-78,108],[78,108],[64,-107],[32,-107],[31,-53],[25,-38],[12,-29],[-12,-29],[-25,-38],[-31,-53],[-32,-107],[-64,-107]];
  panel(face,m.skin,shape,21,3);
  panel(face,m.edge,[[-55,87],[55,87],[43,18],[-42,18]],8,1.53,[0,0,13]);
  for(const s of sides){
    box(face,m.black,[s*41,55,18],[6,37,5],1.34,[0,0,-s*.016]);
    box(face,m.black,[s*21,29,19],[29,11,6],1.44);
    fasteners(face,m,[s*55,-95,13],[s*58,8,13],5,2.3);
  }
  box(face,m.under,[0,2,12],[43,15,7],2.12);
  box(face,m.lens,[0,2,17],[35,7,3],1.08);
  cylinder(h,m.bearing,[0,686,291],25,126);
  for(let j=0;j<4;j++)cylinder(h,m.metal,[0,712-22*j,291],27,9);
  const gun=group(h,'Chin gun',[0,611,289],[c.aim==='down'?.232:-.039,0,0]);
  pivot(gun,m,[0,9,0],37,105,m.edge,2);
  box(gun,m.under,[0,4,42],[66,53,83],4.6);
  for(let j=0;j<4;j++)box(gun,m.bearing,[0,2,38+j*13],[71,59,7],2.21);
  for(const k of c.turret==='single'?[0]:sides) {
    const r=k?11.1:13.6;
    const mount=group(gun,'Gun tube',[k*24,0,56]);
    cylinder(mount,m.gun,[0,0,51],1.32*r,98,'z');
    barrel(mount,m,[0,0,78],k?193:245,r,m.metal,1.16);
    cylinder(mount,m.edge,[0,0,127],r*1.17,34,'z');
    for(const z of [31,46,55,154,218])ring(mount,m.bearing,[0,0,z],r*1.14,r*.14,'z',18);
  }
  return gun;
}

export function atrt(g,m,c) {
  republicFinish(tooling(m,0xb5b6b0,0x888b88,0x53585a,.409));
  const head=cockpit(g,m,c)?.helmet;
  const weapon=bow(g,m,c);
  for(const s of sides)leg(g,m,s,c.stance==='stride'?s*84:0);
  return {head:head||g,weapon};
}
