import {group,box,panel,cylinder,ring,tube,sides,tau,mix} from '../model/geometry.js';
import {bar,axial,strut,barrel,vent,port,pivot,tooling} from '../machines/hardware.js';
import {rivet,flange,fasteners,chine,republicFinish} from './chassis.js';
import {plating} from './panels.js';
import {controls} from './cloneCrew.js';

// Mygeeto repulsorlift. The narrow cab stands proud of a pair of
// sloping glacis panels. Each facet has its own local panel coordinates.
function wedge(h,a,b,c,d) {
  return plating(h,(u,v)=>a.map((x,i)=>mix(mix(x,b[i],u),mix(c[i],d[i],u),v)));
}
function cab(g,m){
  const h=group(g,'Armored command pod');
  chine(h,m.edge,[[62,0,101,352,121,25,9],[343,0,82,372,119,24,24],[619,0,56,219,99,16,21],[728,0,56,205,91,14,19]]);
  chine(h,m.skin,[[154,0,244,425,111,18,11],[298,0,209,462,103,18,13],[483,0,169,434,93,16,14],[519,0,166,407,92,17,11]]);
  chine(h,m.oxide,[[452,0,153,402,89,13,13],[543,0,147,411,95,16,21],[729,0,188,331,94,17,21],[762,0,309,331,91,7,7]]);
  chine(h,m.panel,[[489,0,363,423,94,13,10],[554,0,368,418,100,18,12],[763,0,322,339,94,8,4]]);
  box(h,m.panel,[0,183,733],[185,314,24],5.4,[-.208,0,0]);
  const nose=group(h,'Viewport',[0,187,746],[-.208,0,0]);
  box(nose,m.oxide,[0,10,1],[155,223,27],4.39);
  box(nose,m.bearing,[0,33,16],[119,157,22],6.6);
  box(nose,m.edge,[0,32,26],[105,146,14],4.14);
  panel(nose,m.window,[[-44,85],[44,85],[35,8],[0,-22],[-35,8]],9,2.22,[0,0,36]);
  for(const s of sides) {
    fasteners(nose,m,[s*67,-79,15],[s*67,116,15],7,4.41);
    box(nose,m.panel,[s*33,124,16],[62,24,28],2.11);
    port(nose,m,[s*21,126,31],8,s===1?m.lens:m.window);
    const side=group(h,'Pilot window',[s*93,292,610],[0,s*Math.PI/2,0]);
    side.scale.x=s;
    panel(side,m.bearing,[[-103,9],[-96,-42],[83,-28],[87,91]],14,2.44);
    panel(side,m.window,[[-95,6],[-89,-35],[74,-22],[77,82]],8,1.51,[0,0,9]);
    bar(side,m.oxide,[-93,-49,15],[96,-37,15],13,13,1.5);
    box(h,m.edge,[s*102,376,383],[12,95,142],2.44,[0,s*-.054,0]);
    vent(h,m,[s*110,376,391],115,75,6,[0,s*1.516,0],m.bearing);
    bar(h,m.trim,[s*88,95,555],[s*88,91,697],13,16,2.09,[0,1,0]);
  }
  for(let i=-1;i<=1;i++)box(nose,m.under,[i*37,-67,17],[23,23,13],1.64);
  box(h,m.skin,[0,84,718],[166,115,13],2.32,[-.21,0,0]);
  flange(h,m,[0,454,342],58,12,'y',m.skin);
  return h;
}
function bow(g,m,s) {
  const h=group(g,'Glacis');
  h.scale.x=s;
  chine(h,m.under,[[62,188,102,370,151,102,22],[212,198,91,362,141,97,21],[602,186,68,198,93,29,14],[685,179,83,161,93,26,15]]);
  const front=wedge(h,[89,210,733],[313,156,683],[85,411,239],[246,408,182]);
  const face=wedge(h,[313,156,683],[421,165,116],[246,408,182],[251,410,110]);
  const lower=wedge(h,[280,26,596],[382,66,82],[313,155,683],[421,165,116]);
  for(const p of [front,face,lower]){
    p.tile(m.bearing,0,1,0,1,1,8,9,29);
    p.tile(m.skin,.011,.989,.009,.99,9,9,11,15);
  }
  front.tile(m.panel,.014,.988,.013,.136,11,10,3,4);
  front.tile(m.edge,.072,.107,.152,.977,12,2,8,6);
  front.tile(m.edge,.863,.886,.148,.967,11);
  front.line(m.under,.01,.551,.999,.551,9,1.12);
  front.line(m.edge,.971,.06,.971,.969,14,4.4);
  for(const u of [.16,.792])for(const v of [.071,.165,.516,.588,.92])rivet(h,m,front.sample(u,v,11),3.22,'y');
  const headlight=group(h,'Perimeter lamp',[276,202,680],[.271,.12,0]);
  box(headlight,m.edge,[0,0,0],[48,49,65],3.23);
  box(headlight,m.trim,[0,24,6],[56,11,81],1.75);
  port(headlight,m,[0,3,34],20,m.warning,'z',m.bearing);
  bar(h,m.edge,[97,409,221],[128,394,107],15,19,1.98,[0,1,0]);
  const eyes=group(h,'Cabling',[137,400,173]);
  box(eyes,m.under,[0,1,0],[75,41,122],2.22);
  for(const x of [-19,19]){
    cylinder(eyes,m.skin,[x,24,0],18,109,'z');
    port(eyes,m,[x,24,55],16,m.window,'z',m.edge);
  }
  face.line(m.edge,.63,.017,.63,.985,9.5,2.43);
  face.tile(m.panel,.675,.763,.014,.98,11,4,9,6);
  face.tile(m.edge,.426,.573,.032,.25,19,5,3);
  lower.tile(m.edge,.086,.132,.055,.971,17,3,6);
}
function repulsors(g,m,c) {
  const h=group(g,'Repulsorlift bank');
  for(const s of sides){
    const sponson=group(h,'Outboard bogies');
    sponson.scale.x=s;
    box(sponson,m.bearing,[243,89,-197],[204,73,1093],8);
    bar(sponson,m.under,[335,129,-721],[335,107,331],45,34,2.32,[1,0,0]);
    for(let j=0;j<9;j++){
      const z=-697+j*128;
      const shoe=group(sponson,'Ski',[277,84,z],[c.skis==='brake'?-.397:c.skis==='glide'?.011:-.209,0,0]);
      cylinder(shoe,m.edge,[0,0,0],43,56,'y',38,14);
      box(shoe,m.under,[0,-19,0],[179,24,78],2.48);
      box(shoe,m.bearing,[0,-34,0],[201,32,94],2.46);
      box(shoe,m.black,[0,-48,0],[219,17,97],1.69);
      for(let i=-1;i<=1;i++) {
        cylinder(shoe,m.metal,[i*68,-56,0],31,8,'y',28,18);
        ring(shoe,m.under,[i*68,-61,0],19,3,'y',16);
      }
      for(const x of [-101,101]){
        box(shoe,m.under,[x,-22,0],[24,48,85],1.57);
        for(const u of [-27,27])rivet(shoe,m,[x*1.12,-22,u],5,'x',m.pin);
      }
    }
  }
}
function sidePanel(g,m,s,c) {
  const h=group(g,'Aft sponson');
  h.scale.x=s;
  bar(h,m.bearing,[236,264,139],[241,263,-749],51,135,4.22,[1,0,0]);
  for(let j=0;j<5;j++){
    const z=149-j*179;
    const panel=wedge(h,[422,150,z],[422,150,z-176],[241,402,z],[241,402,z-176]);
    panel.tile(m.under,.003,.998,0,1,2,4,5,51);
    panel.tile(m.skin,.016,.98,.02,.985,12,4,5,19);
    if(j===0||j===1||j===3) {
      panel.tile(m.edge,.103,.911,.13,.796,18);
      panel.tile(m.skin,.128,.883,.148,.767,22,5,5,6);
      panel.tile(m.warning,.312,.718,.23,.303,24,4,2,4);
    }
    if(j===0||j===4)panel.tile(m.panel,.727,.985,.023,.973,15,3,4,6);
    for(const u of [.083,.923])for(const v of [.12,.638,.907])rivet(h,m,panel.sample(u,v,14),3.91,'x');
    const flap=group(h,'Sill rail',[409,161,z-87],[0,0,.61]);
    box(flap,m.edge,[0,0,0],[47,41,173],3.12);
    fasteners(flap,m,[18,3,-64],[18,3,64],4,4,'x');
    const hinge=group(h,'Sponson hinge',[256,396,z-84]);
    cylinder(hinge,m.bearing,[0,0,0],23,161,'z');
    for(const d of [-47,0,47])cylinder(hinge,m.edge,[0,0,d],26,37,'z');
  }
  const cargo=group(h,'Field crate',[369,292,-579],[0,0,.615]);
  box(cargo,m.under,[0,0,0],[63,172,237],5.23);
  box(cargo,m.oxide,[16,0,0],[55,164,224],4.32);
  for(const z of [-79,-26,26,79])box(cargo,m.panel,[41,0,z],[11,142,44],1.53);
  for(const z of [-91,0,91])box(cargo,m.trim,[8,0,z],[89,177,11],1.41);
  box(cargo,m.trim,[47,0,0],[12,13,236],1.54);
  const post=group(h,'Lateral turret',[397,244,-112]);
  pivot(post,m,[-12,0,0],86,132,m.edge,2);
  const yaw=group(post,'Side driver',[0,0,0],[c.aim==='high'?-.132:-.019,c.aim==='wide'?.235:.018,0]);
  chine(yaw,m.trim,[[-163,50,-28,19,39,8,9],[-39,54,-51,49,59,13,11],[55,51,-41,46,57,16,11],[179,32,-17,19,42,8,7],[252,24,-11,12,32,6,3]]);
  pivot(yaw,m,[87,6,0],52,41,m.skin,2);
  box(yaw,m.warning,[87,35,-89],[38,14,68],2.21,[0,0,-.292]);
  const gun=group(yaw,'Side cannon',[26,-29,-16]);
  axial(gun,m.bearing,[[-35,39],[151,31],[188,19],[304,17],[517,15]],32);
  for(const z of [120,191,261,406])cylinder(gun,m.under,[0,0,z],z===120?35:23,26,'z');
  barrel(gun,m,[0,0,433],571,13,m.gun,1.27);
  cylinder(gun,m.bearing,[0,0,599],15,95,'z');
}

function platform(g,m,c){
  const h=group(g,'Troop compartment');
  chine(h,m.under,[[-818,0,156,351,282,42,35],[-729,0,88,338,354,121,26],[-552,0,75,327,352,112,22],[131,0,68,329,351,123,36],[421,0,61,282,279,81,26]]);
  chine(h,m.edge,[[-812,0,231,393,203,46,34],[-739,0,169,391,315,115,23],[158,0,161,399,322,121,17],[324,0,191,397,197,89,18]]);
  const door=group(h,'Rear embarkation ramp',[0,247,-817],[0,Math.PI,0]);
  box(door,m.bearing,[0,4,0],[394,219,11],3.13);
  box(door,m.skin,[0,4,12],[374,208,21],3.29);
  box(door,m.panel,[0,83,24],[374,43,8],1.81);
  for(let j=-3;j<=3;j++)box(door,m.edge,[0,j*18-8,23],[325,9,11],1.6);
  for(const s of sides) {
    pivot(door,m,[137*s,-104,10],18,94,m.edge,0);
    box(door,m.edge,[s*229,16,-14],[56,174,39],2.31);
    vent(door,m,[s*231,19,7],42,124,10);
    port(door,m,[s*229,97,1],19,m.hot);
    box(h,m.skin,[s*153,402,-284],[182,34,932],4.91);
    for(const z of [-663,-456,-263,-62,126]) {
      fasteners(h,m,[s*86,417,z],[s*229,417,z],6,3.36,'y');
      box(h,m.edge,[s*156,418,z-15],[147,5,4],.59);
    }
  }
  box(h,m.bearing,[0,398,-281],[147,28,1004],4.62);
  for(const s of sides) {
    box(h,m.under,[s*57,418,-273],[17,24,975],1.56);
    bar(h,m.alloy,[s*34,416,-738],[s*34,416,179],11,15,1.35,[1,0,0]);
  }
  for(let j=0;j<25;j++)box(h,m.edge,[0,417,-734+j*36],[71,12,12],1.65);
  for(const s of sides)for(const i of [0,1]) {
    const a=c.aim==='wide'?1.55+i*.8:c.aim==='rear'?2.04+i*.88:1.03+i*1.092;
    const cup=group(h,'Point defense',[s*157,423,-349-235*i],[0,s*a,0]);
    cylinder(cup,m.under,[0,-1,0],81,15);
    cylinder(cup,m.skin,[0,15,0],76,24,'y',56,36);
    ring(cup,m.edge,[0,21,0],62,4);
    pivot(cup,m,[0,44,4],34,94,m.bearing,2);
    const gun=group(cup,'Laser',[0,49,0],[c.aim==='high'?-.339:-.103,0,0]);
    chine(gun,m.panel,[[-66,0,-13,43,52,7,11],[6,0,-27,36,57,13,14],[56,0,-18,19,31,7,6]]);
    barrel(gun,m,[0,0,44],168,11,m.edge,1.15);
    for(let k=0;k<4;k++)cylinder(gun,m.skin,[0,0,69+13*k],15,8,'z',15,20);
    for(const x of [-54,54])panel(gun,m.oxide,[[-48,-13],[-61,44],[41,24],[32,-13]],9,1.67,[x,1,-7],[0,-1.571,0]);
  }
}
function main(g,m,c) {
  const h=group(g,'Gun carriage',[0,422,17],[0,c.turret==='slew'?-.511:0,0]);
  cylinder(h,m.bearing,[0,2,0],119,27);
  cylinder(h,m.edge,[0,24,0],107,27,'y',84,42);
  for(let i=0;i<16;i++)rivet(h,m,[Math.sin(i*tau/16)*103,19,Math.cos(i*tau/16)*103],4,'y');
  for(const x of [-61,61])box(h,m.under,[x,64,0],[28,93,94],3.07);
  pivot(h,m,[0,108,0],29,162,m.edge,2);
  const holder=group(h,'Crew saddle',[0,1,-145]);
  box(holder,m.bearing,[0,23,24],[135,23,175],3.72);
  box(holder,m.edge,[0,39,-16],[69,33,84],3.87);
  box(holder,m.black,[0,58,-26],[71,12,75],3.45);
  box(holder,m.skin,[0,66,-65],[82,99,16],3.61,[-.24,0,0]);
  box(holder,m.bearing,[0,104,42],[92,37,28],2.87);
  bar(holder,m.under,[0,39,45],[0,111,44],18,21,2.01);
  for(const x of [-32,32])box(holder,m.bearing,[x,12,65],[22,15,48],1.78);
  const rider=controls(holder,m,c,{position:[0,78,-29],scale:.176,lean:.206,grip:[141,193,341],knee:[123,-68,242],foot:[151,-314,249],look:-.071},[0,111,42]);
  const gun=group(h,'Mass driver',[0,125,0],[c.turret==='high'?-.404:c.turret==='level'?-.014:-.14,0,0]);
  chine(gun,m.under,[[-93,0,-33,28,46,9,7],[-51,0,-37,41,49,12,7],[99,0,-42,47,57,15,9],[154,0,-31,28,32,8,4]]);
  for(const s of sides) {
    const cheek=group(gun,'Mantlet',[s*53,0,38],[0,s*Math.PI/2,0]);
    cheek.scale.x=s;
    panel(cheek,m.skin,[[-86,69],[-22,39],[71,36],[84,23],[79,-28],[-53,-37]],17,2.14);
    panel(cheek,m.panel,[[-82,66],[-22,34],[22,32],[23,21],[-76,44]],6,1.12,[0,0,10]);
    for(const y of [-21,21])fasteners(cheek,m,[-43,y,10],[54,y,10],5,3);
  }
  box(gun,m.trim,[0,44,28],[94,13,117],2.44);
  cylinder(gun,m.under,[0,0,119],34,91,'z');
  barrel(gun,m,[0,0,151],749,17,m.black,1.212);
  for(const [z,r,w,mat] of [[157,39,22,m.edge],[202,32,79,m.panel],[253,28,18,m.oxide],[388,24,106,m.edge],[448,27,14,m.bearing],[681,22,115,m.bearing],[867,24,31,m.edge]])cylinder(gun,mat,[0,0,z],r,w,'z');
  for(let j=0;j<6;j++)cylinder(gun,m.under,[0,0,335+18*j],26,6,'z');
  return {head:rider?.helmet||holder,weapon:gun};
}
export function utat(g,m,c){
  republicFinish(tooling(m,0xc8c6c0,0x969693,0x56585a,.413));
  const h=group(g,'Repulsor transport',[0,c.skis==='brake'?32:26,-59]);
  cab(h,m);
  platform(h,m,c);
  for(const s of sides){bow(h,m,s);sidePanel(h,m,s,c)}
  repulsors(h,m,c);
  return main(h,m,c);
}
