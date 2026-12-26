import {group,box,cylinder,ring,tube,panel,loft,surface,ellipsoid,V,sides,tau,clamp} from '../model/geometry.js';
import {bar,barrel,axial,strut,shaft,pivot,port,linkage,vent,metal,tooling} from '../machines/hardware.js';
import {flange,rivet,fasteners,chine,republicFinish} from './chassis.js';
import {controls} from './cloneCrew.js';

// AV-7 deployed on individual, telescoping outriggers. All four swivel
// brackets face their corresponding firing spade in plan view.
function brace(g,m,angle,reach) {
  const h=group(g,'Outrigger',[0,0,0],[0,angle,0]);
  const knee=[0,293,reach],heel=[0,107,reach+84];
  const rail=group(h,'Slide rail',[0,263,97]);
  const len=reach-98;
  box(rail,m.bearing,[0,0,len*.48],[101,64,len],6.1);
  for(const s of sides){
    box(rail,m.under,[s*49,0,len*.46],[18,71,len*.927],2.03);
    box(rail,m.edge,[s*58,0,len*.58],[9,46,len*.72],1.81);
    bar(rail,m.bearing,[s*61,-14,len*.442],[s*61,-14,len*.791],8,7,1.31,[0,1,0]);
    strut(rail,m,[s*39,32,38],[s*49,29,len-13],7.7,.331,m.edge);
  }
  chine(rail,m.skin,[[55,0,16,55,63,12,8],[132,0,12,58,63,11,9],[len-77,0,17,57,61,11,9],[len-36,0,11,51,53,7,11]]);
  for(const d of sides)fasteners(rail,m,[d*39,58,91],[d*39,58,len-77],7,3.41,'y');
  box(rail,m.under,[0,58,len*.64],[59,4,41],2);
  for(let j=0;j<4;j++)box(rail,m.alloy,[0,61,len*.64+8*j-12],[49,5,3],.6);
  const [leg,l]=linkage(h,'Firing spade',heel,knee);
  box(leg,m.under,[0,l*.5,0],[102,l,59],8);
  loft(leg,m.skin,[[5,43,31,0,0,.418],[21,51,39,0,0,.328],[l-42,54,45,0,0,.417],[l-17,49,39,0,0,.41],[l,41,33,0,0,.352]],null,24);
  panel(leg,m.edge,[[-41,18],[40,18],[44,l-34],[33,l-19],[-33,l-19],[-44,l-34]],9,2,[0,0,42],[-.032,0,0]);
  box(leg,m.under,[0,l*.5,51],[63,l-75,12],6,[.034,0,0]);
  box(leg,m.skin,[0,l*.5,56],[56,l-81,10],4.8,[.034,0,0]);
  for(const s of sides) {
    bar(leg,m.edge,[s*49,29,-28],[s*54,l-38,-26],7,29,1.85);
    strut(leg,m,[s*39,l-23,-46],[s*32,-27,-38],13,.521,m.bearing);
    fasteners(leg,m,[s*35,38,51],[s*35,l-43,53],4,3);
  }
  pivot(h,m,knee,47,118,m.edge,2);
  pivot(h,m,heel,36,88,m.bearing,1);
  for(const s of sides){
    const t=group(h,'Fluke',[s*31,0,heel[2]],[0,0,s*.026]);
    chine(t,m.bearing,[[-86,0,0,11,21,3,3],[-39,0,0,37,27,7,6],[-12,0,0,48,24,8,4],[12,0,0,47,21,7,3],[71,0,0,19,17,5,4]]);
    for(const d of sides)bar(t,m.skin,[s*5,8,d*61],[0,94,0],31,27,3.75);
    pivot(t,m,[0,63,0],21,34,m.edge,0);
    bar(t,m.under,[0,74,0],[0,112,-5],31,26,2.37);
  }
}

function mount(g,m) {
  const h=group(g,'Turntable');
  cylinder(h,m.bearing,[0,227,0],211,59,'y',205,60);
  cylinder(h,m.edge,[0,273,0],208,45,'y',193,58);
  cylinder(h,m.under,[0,324,0],187,76,'y',176,56);
  ring(h,m.black,[0,313,0],182,8);
  for(let i=0;i<32;i++){
    const r=group(h,'Tooth',[0,0,0],[0,i*tau/32,0]);
    box(r,m.metal,[0,313,185],[14,27,13],2);
    rivet(r,m,[0,350,150],5.53,'y');
  }
  box(h,m.under,[0,384,0],[194,131,301],12);
  cylinder(h,m.bearing,[0,362,0],158,268,'x',158,56);
  for(let i=-3;i<=3;i++){
    cylinder(h,m.edge,[i*29,362,0],174,23,'x',174,64);
    ring(h,m.under,[i*29+11,362,0],172,3.7,'x',60);
  }
  for(const s of sides){
    const trunnion=group(h,'Recoil hood',[s*125,0,0],[0,s*Math.PI/2,0]);
    cylinder(trunnion,m.skin,[0,381,5],169,73,'z',161,54);
    cylinder(trunnion,m.under,[0,381,44],128,11,'z',121,42);
    cylinder(trunnion,m.skin,[0,381,51],122,13,'z',117,44);
    box(trunnion,m.skin,[0,304,38],[288,155,61],16);
    panel(trunnion,m.edge,[[-96,228],[96,228],[89,366],[61,414],[0,459],[-61,414],[-89,366]],22,2.37,[0,0,69]);
    panel(trunnion,m.oxide,[[-76,233],[76,233],[73,356],[46,405],[0,437],[-46,405],[-73,356]],11,2.21,[0,0,82]);
    cylinder(trunnion,m.panel,[0,379,89],62,11,'z',62,38);
    box(trunnion,m.black,[0,283,88],[128,115,11],13.6);
    for(let j=-1;j<=1;j++){
      cylinder(trunnion,m.alloy,[42*j,282,98],11,105);
      box(trunnion,m.bearing,[42*j,232,99],[29,18,31],2.03);
    }
    for(const d of sides) {
      fasteners(trunnion,m,[d*105,234,69],[d*105,361,69],5,3.41);
      tube(trunnion,m.edge,[[d*133,241,64],[d*149,322,48],[d*129,416,41],[d*79,497,40]],5.3);
    }
  }
  return h;
}

function recoiler(g,m,c) {
  const a=c.bearing==='level'?-.046:c.bearing==='high'?-.501:-.231;
  const h=group(g,'AV-7 barrel',[0,594,0],[a,0,0]);
  box(g,m.under,[0,497,-2],[146,113,181],19);
  pivot(h,m,[0,-28,-34],73,267,m.bearing,2);
  // Receiver with separate sliding breech, rear vent and trunnion straps.
  chine(h,m.bearing,[[-248,0,-61,59,92,15,23],[-206,0,-88,96,109,31,12],[43,0,-92,98,106,27,23],[151,0,-73,75,87,18,17]]);
  box(h,m.under,[0,5,-237],[162,131,45],7.81);
  vent(h,m,[0,5,-263],139,96,10,[0,Math.PI,0],m.edge);
  for(const s of sides) {
    const side=group(h,'Breech plate',[s*108,0,-26],[0,s*Math.PI/2,0]);
    box(side,m.skin,[0,14,0],[302,121,17],8);
    box(side,m.under,[0,17,9],[261,79,17],7.55);
    for(const x of [-88,88])box(side,m.bearing,[x,16,23],[55,53,14],2.46);
    for(let i=-1;i<=1;i++)box(side,m.edge,[0,16+22*i,17],[144,12,14],1.3);
    for(const x of [-103,103])bar(side,m.under,[x,81,-34],[x,-51,25],31,11,1.8);
    fasteners(side,m,[-126,-36,12],[126,-36,12],11,4);
  }
  const sight=group(h,'Range unit',[0,114,-36]);
  cylinder(sight,m.bearing,[0,0,0],24,122,'z');
  cylinder(sight,m.skin,[0,0,26],25,61,'z');
  port(sight,m,[0,0,62],21,m.black,'z',m.edge);
  for(const x of [-43,43])bar(h,m.under,[x,76,-104],[x,86,43],16,24,2.04,[0,1,0]);
  axial(h,m.gun,[[87,63],[154,61],[222,52],[315,61],[470,58],[774,54],[861,51],[1054,44],[1172,37],[1201,36]],48);
  for(const [z,r,w,material] of [[138,79,42,m.bearing],[176,74,21,m.edge],[238,73,21,m.edge],[282,68,69,m.skin],[324,74,18,m.oxide],[359,67,41,m.bearing],
    [407,69,37,m.skin],[447,65,25,m.edge],[487,66,31,m.bearing],[629,65,249,m.skin],[771,63,16,m.oxide],[808,62,53,m.skin],[835,65,15,m.edge],
    [1019,51,17,m.edge],[1041,48,29,m.skin],[1061,47,12,m.under],[1134,44,132,m.skin]]){
    cylinder(h,material,[0,0,z],r,w,'z',r,41);
  }
  for(let i=0;i<14;i++){
    const slot=group(h,'Cooling flute',[0,0,0],[0,0,tau*i/14]);
    box(slot,m.bearing,[0,62,205],[17,15,76],2.4);
    box(slot,m.bearing,[0,51,927],[11,11,167],1.94,[.03,0,0]);
    box(slot,m.gun,[0,44,1146],[9,6,106],1.76);
  }
  for(const d of sides) {
    box(h,m.edge,[d*31,59,591],[13,15,133],2.41);
    box(h,m.bearing,[d*31,66,594],[7,8,121],1.73);
  }
  cylinder(h,m.black,[0,0,1202],38,11,'z');
  ring(h,m.bearing,[0,0,1206],40,4,'z',44);
  ring(h,m.under,[0,0,1209],31,2.91,'z',43);
  cylinder(h,m.recess,[0,0,1211],27,4,'z');
  return h;
}

function station(g,m,c) {
  const h=group(g,'Operator station',[-228,432,-58]);
  box(h,m.bearing,[49,-18,-29],[167,21,202],7.17);
  box(h,m.under,[0,31,-48],[81,84,103],7);
  box(h,m.black,[0,67,-41],[96,23,81],6.74);
  box(h,m.skin,[0,88,-89],[101,125,21],5.2,[-.092,0,0]);
  box(h,m.bearing,[0,93,-77],[87,101,16],4.36,[-.123,0,0]);
  for(const x of [-44,44])box(h,m.under,[x,9,41],[42,11,56],1.92);
  bar(h,m.under,[0,7,54],[0,157,81],34,33,3.61);
  box(h,m.skin,[0,149,77],[82,48,47],4.22,[-.17,0,0]);
  box(h,m.window,[0,159,53],[61,25,8],2.44,[-.17,0,0]);
  for(let j=-2;j<=2;j++)box(h,j===-1?m.amber:m.black,[j*12,139,51],[7,6,4],.76);
  for(const z of [-65,41])strut(h,m,[37,-7,z],[123,-98,z],11,.32,m.edge);
  return controls(h,m,c,{position:[0,108,-45],scale:.288,lean:.21,grip:[127,176,327],knee:[119,-39,245],foot:[139,-326,217],look:-.078},[0,158,75]);
}
export function av7(g,m,c) {
  republicFinish(tooling(m,0xcdc6b6,0x9f9a90,0x4e4c47,.393));
  const h=group(g,'Gun platform',[0,0,-295]);
  for(const s of sides)for(const d of sides)brace(h,m,Math.atan2(s,c.stance==='spread'?d*.76:d*1.16),c.stance==='spread'?562:524);
  mount(h,m);
  const gun=group(h,'Traversing mount',[0,0,0],[0,c.bearing==='sweep'?.4:0,0]);
  const weapon=recoiler(gun,m,c),crew=station(gun,m,c);
  return {head:crew?.helmet||gun,weapon};
}
