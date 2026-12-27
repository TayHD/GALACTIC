import {box,cylinder,group,loft,panel,ring,sides,tau,tube} from '../model/geometry.js';
import {axial,bar,pivot,port,vent} from '../machines/hardware.js';
import {chine,fasteners,rivet} from './chassis.js';
import {cloneCrew} from './cloneCrew.js';
import {breechDress,visionBlocks} from './saberDress.js';

function bearing(g,m) {
  // Broad concentric rings step down to the small horizontal spindle.
  cylinder(g,m.under,[211,0,0],91,37,'x',91,56);
  cylinder(g,m.skin,[231,0,0],88,31,'x',81,56);
  cylinder(g,m.trim,[249,0,0],81,23,'x',63,56);
  cylinder(g,m.edge,[263,0,0],62,9,'x',53,52);
  ring(g,m.under,[257,0,0],66,1.49,'x');
  ring(g,m.edge,[235,0,0],85,3.68,'x');
  ring(g,m.bearing,[268,0,0],44,4.36,'x');
  cylinder(g,m.bearing,[276,0,0],41,38,'x',39);
  for(let j=0;j<14;j++)rivet(g,m,[256,68*Math.sin(tau*j/14),68*Math.cos(tau*j/14)],3.08,'x');
}

function breech(g,m) {
  const carrier=group(g,'Heavy breech');
  chine(carrier,m.edge,[[-125,0,-31,41,39,6,7],[-97,0,-32,46,42,5,6],
    [-29,0,-34,46,42,5,4],[21,0,-54,46,42,4,9],[52,0,-51,46,41,6,8]]);
  box(carrier,m.skin,[0,46,-36],[74,7,164],2.3);
  box(carrier,m.trim,[0,50,-31],[64,3,134],1.47);
  fasteners(carrier,m,[-28,51,5],[28,51,5],4,2.19,'y');
  const cheek=group(carrier,'Breech plate',[42,0,0],[0,Math.PI/2,0]);
  panel(cheek,m.trim,[[-51,44],[121,44],[121,-32],[55,-33],[31,-57],
    [-34,-57],[-51,-42]],5,2);
  box(cheek,m.panel,[34,21,5],[168,44,4],1.49);
  box(cheek,m.oxide,[34,1,7],[163,5,2],.81);
  fasteners(cheek,m,[-41,36,8],[109,36,8],5,2.6);
  fasteners(cheek,m,[-22,-39,5],[19,-39,5],3,2.35);
  const ends=group(carrier,'Breech service panel',[0,5,-128],[0,Math.PI,0]);
  box(ends,m.panel,[0,0,0],[69,62,6],2.15);
  vent(ends,m,[0,0,3.14],57,51,9,undefined,m.bearing);
  for(const d of sides)fasteners(ends,m,[d*29,-21,6],[d*29,19,6],3,2.33);
  box(carrier,m.under,[0,-1,52],[72,73,16],3.49);
  cylinder(carrier,m.bearing,[0,0,64],31,19,'z');
  cylinder(carrier,m.under,[0,0,158],24,179,'z',23);
  cylinder(carrier,m.trim,[0,0,94],31,29,'z',28);
  // Six separate cooling blocks hang from a rail over the recoil sleeve.
  box(carrier,m.under,[0,22,163],[29,17,146],2);
  for(let j=0;j<6;j++){
    const z=101+25*j;
    panel(group(carrier,'Cooling block',[0,0,z]),m.skin,[[-28,-34],[19,-34],[29,-24],[29,31],[21,38],[-21,38],[-29,31]],11,1.7);
    box(carrier,m.edge,[0,40,z],[31,3,9],.8);
  }
  breechDress(carrier,m);
  cylinder(carrier,m.edge,[0,0,242],28,29,'z',25,32);
  ring(carrier,m.under,[0,0,251],24,2.43,'z');
}

export function saberCannon(g,m,s,c) {
  const side=group(g,'Gun sponson',[0,246,-508]);
  side.scale.x=s;
  bearing(side,m);
  const gun=group(side,'Heavy laser',[322,0,0],[c.aim==='rise'?-.153:0,0,0]);
  breech(gun,m);
  const bore=group(gun,'Laser barrel',[0,0,214]);
  axial(bore,m.bearing,[[0,20],[96,19],[101,16.5],[430,15.5],[436,20],[449,20],[455,16],[520,16.5]],36,null,false);
  for(const z of [58,82,441,466,484])ring(bore,m.under,[0,0,z],z<90?19.6:z===441?20:16.4,2,'z');
  // The muzzle fork opens above and below. The liner ends inside it.
  axial(bore,m.gun,[[516,17],[524,22.5],[560,22.5],[566,19],[592,14],[592,10.5],[556,10.3]],32,null,false);
  cylinder(bore,m.black,[0,0,586],10.6,3,'z');
  for(const s of sides){
    panel(bore,m.gun,[[552,-12],[623,-12],[635,-6],[635,6],[623,12],[552,12]],8,1.5,[s*18,0,0],[0,-Math.PI/2,0]);
    box(bore,m.black,[s*23,0,594],[2,8,46],.6);
  }
  return gun;
}

function lid(g,m,open) {
  const hatch=group(g,'Lid hinge',[0,19,-105],[open?-1.661:0,0,0]);
  pivot(hatch,m,[0,0,0],10.4,83,m.edge,1);
  const cap=group(hatch,'Cupola lid',[0,0,105]);
  loft(cap,m.panel,[[-2,99],[3,104],[6,104],[13,94],[23,69],[28,27]],null,56);
  cylinder(cap,m.under,[0,-4,0],87,7);
  ring(cap,m.edge,[0,3,0],102,2.03);
  ring(cap,m.oxide,[0,21,0],67,3.87);
  cylinder(cap,m.edge,[0,-8,0],77,6);
  cylinder(cap,m.under,[0,-11,0],64,5);
  ring(cap,m.bearing,[0,-13,0],49,3.7);
  for(const d of sides) {
    box(cap,m.edge,[d*19,3,-90],[11,12,39],1.34);
    box(cap,m.edge,[d*17,-16,0],[12,13,17],1.31);
    fasteners(cap,m,[d*23,26,-20],[d*23,26,20],3,2.62,'y');
  }
  cylinder(cap,m.black,[0,-22,0],4,51,'x');
  for(let i=0;i<12;i++)rivet(cap,m,[86*Math.sin(i*tau/12),16,86*Math.cos(i*tau/12)],2.55,'y');
}

function mount(g,m,twin,rise) {
  const fixed=group(g,'Turret post',[0,0,150]);
  box(fixed,m.under,[0,3,0],[89,9,59],4.15);
  box(fixed,m.trim,[0,7,0],[90,6,53],2.07);
  for(const d of sides){
    box(fixed,m.bearing,[d*39,20,0],[12,32,24],1.72);
    bar(g,m.under,[d*31,5,104],[d*31,4,139],15,8,2.38);
  }
  const cradle=group(fixed,'Mantlet',[0,31,0],[rise?-.207:0,0,0]);
  pivot(cradle,m,[0,0,0],15,88,m.edge,1);
  // The notched shield is cut through around the two sleeves. The
  // armor stays fixed on the post while the receiver tilts through it.
  const shield=group(fixed,'Splinter plate',[0,31,-26],[-.138,0,0]);
  const cheek=twin?[[30,-22],[64,-22],[64,67],[29,86],[16,74],[6,64],[0,62],
    [0,26],[29,26],[33,20],[33,-11]]:
    [[29,-21],[64,-21],[65,79],[40,117],[0,72],[0,28],[22,28],[30,21],[30,-14]];
  for(const d of sides){
    const side=group(shield,'Shield half');
    side.scale.x=d;
    panel(side,m.edge,cheek,8,1.85);
    panel(side,m.skin,cheek.map(([x,y])=>[x*.969,y*.973]),4,1.32,[0,0,5]);
    fasteners(side,m,[55,-12,8],[55,59,8],4,2.96);
    bar(side,m.under,[45,57,-5],[41,4,-4],9,12,1.43);
  }
  box(cradle,m.bearing,[0,0,11],[54,33,54],3.97);
  box(cradle,m.edge,[0,0,36],[54,35,16],2.53);
  for(const d of twin?sides:[0]) {
    const tube=group(cradle,'Turret tube',[d*15,0,20]);
    if(twin) {
      axial(tube,m.bearing,[[0,11],[25,13],[36,12],[46,7],[120,6],[137,5.9],[138,5],[138,3.6],
        [131,3.5]],26,null,false);
      cylinder(tube,m.black,[0,0,132],4,2,'z');
      for(const z of [25,31,37])ring(tube,m.black,[0,0,z],12,1.76,'z');
      cylinder(tube,m.gun,[0,0,102],7.5,37,'z',6.31);
    } else {
      axial(tube,m.under,[[0,18],[32,18],[45,16],[50,12],[81,11],[85,8.2],
        [125,7.3],[128,6.4],[128,4.81],[112,4.64]],30,null,false);
      for(const z of [25,31,37,46])ring(tube,m.edge,[0,0,z],z<45?17.5:14,2.31,'z');
      cylinder(tube,m.bearing,[0,0,116],8.34,17,'z');
      cylinder(tube,m.black,[0,0,119],5,2,'z');
    }
  }
  box(cradle,m.under,[0,21,12],[19,18,15],1.84);
  port(cradle,m,[0,25,21],8,m.window);
}

function basket(g,m) {
  // Sling and stirrups hang from the inner lip of the rotating ring.
  const h=group(g,'Gunner seat');
  box(h,m.bearing,[0,-95,-26],[93,11,42],4.1);
  box(h,m.black,[0,-85,-23],[84,12,44],4);
  box(h,m.black,[0,-45,-49],[87,76,14],4,[-.153,0,0]);
  for(const d of sides){
    bar(h,m.bearing,[d*45,-95,-29],[d*67,4,-52],10,12,1.73);
    bar(h,m.under,[d*42,-96,-19],[d*48,-187,23],7,8,1.16);
    box(h,m.bearing,[d*31,-186,47],[42,7,64],2.14);
    for(let i=0;i<6;i++)box(h,m.black,[d*31,-183.35,23+10*i],[36,1.82,5],.78);
  }
}

export function saberTurret(g,m,c) {
  const h=group(g,'Gun ring',[0,370,-500],[0,c.aim==='traverse'?.532:0,0]);
  loft(h,m.bearing,[[-1,90],[-1,111],[7,111],[7,100],[14,100],[14,89],[0,89]],null,56,false);
  ring(h,m.under,[0,5,0],111,3.77);
  const crew=c.crew!=='sealed'&&c.crew!=='empty';
  visionBlocks(h,m);
  lid(h,m,c.crew!=='sealed');
  mount(h,m,c.turret==='twin',c.aim==='rise');
  const scale=1.85*1669/(1125*8.2);
  const grip=[119,301,305];
  const seat=[0,-60,0];
  basket(h,m);
  if(crew)cloneCrew(h,c,{position:seat,scale,helmet:c.crew,lean:.026,grip,
    seat:true,knee:[92,-108,201],foot:[93,-365,141],toe:.02});
  for(const s of sides) {
    const handle=group(h,'Trigger grip',[s*grip[0]*scale,seat[1]+grip[1]*scale,grip[2]*scale]);
    cylinder(handle,m.black,[0,0,0],3.4,24,'x');
    cylinder(handle,m.bearing,[s*11,0,0],4.1,3,'x');
    tube(handle,m.under,[[-s*12,0,0],[-s*21,-4,6],[-s*22,-24,11],[-s*22,-38,27]],3.27);
  }
  return h;
}
