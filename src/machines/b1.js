import {mountWeapon} from './droidWeapons.js';
import {buildBlaster} from './blasters.js';
import {b1Legs,b1Arm} from './b1Limbs.js';
import {b1Head} from './b1Head.js';
import {group,box,cylinder,ring,loft,tube,sides,ellipsoid,surface,through,panel} from '../model/geometry.js';
import {axial,linkage,pivot,bar,strut,port,vent,mast} from './hardware.js';

// Infantry and seated crew share the outer castings. Keep the existing
// seat and control anchors on vehicle crews.
export function trunk(g,m,standing=false) {
  const torso=group(g,'B1 torso');
  const h=group(torso,'Hip carriage');
  pivot(h,m,[0,559,-10],31,113,m.edge,0);
  for(const s of sides) {
    cylinder(h,m.under,[s*44,559,-10],34.6,7,'x');
    ring(h,m.edge,[s*39,559,-10],33,2.4,'x');
  }
  if(!standing) {
    crewWaist(h,m);
    chest(torso,m);
    return torso;
  }
  const waist=group(torso,'Waist linkage');
  const join=676;
  for(const side of sides) {
    const rail=x=>x*side;
    const a=[rail(14),627,-16];
    const c=[rail(66),join-13,-21];
    const d=[rail(68),join+31,-23];
    // The lower bearing crosses the narrow keel. Daylight is visible
    // through both halves of the yoke below the chest.
    bar(waist,m.skin,a,c,17,19,1.9);
    bar(waist,m.edge,c,d,17,21,1.7);
    pivot(waist,m,d,14,19,m.edge,0);
    cylinder(waist,m.bearing,[rail(28),a[1],-16],14,8,'x');
  }
  pivot(waist,m,[0,627,-16],17,51,m.edge,0).name='Waist bearing';
  panel(waist,m.skin,[[-9,526],[20,539],[31,579],[24,join+15],[4,join+22],[-10,join-8],[-32,581],[-30,548]],31,2.6,[0,0,0],[0,Math.PI/2,0]);
  panel(waist,m.edge,[[-25,535],[-28,570],[-12,609],[-5,join+9],[8,join+9],[7,594],[-3,541]],20,1.45,[0,0,0],[0,Math.PI/2,0]);
  const shell=group(torso,'Chest casting',[0,54,0]);
  shell.scale.x=.84;
  chest(shell,m,true);
  return torso;
}

function crewWaist(h,m) {
  for(const s of sides) {
    // Two bowed braces leave a clear gap on either side of the spine.
    tube(h,m.skin,[[48*s,557,-14],[72*s,591,-28],[91*s,632,-31],[90*s,679,-36],[77*s,704,-41]],9.6,false,14);
    pivot(h,m,[s*81,688,-40],17,21,m.edge,1);
  }
  box(h,m.edge,[0,600,-9],[29,70,49],2.05);
  panel(h,m.skin,[[-8,529],[21,549],[26,618],[38,661],[8,671],[-13,617],[-35,580],[-33,551]],33,3,[0,0,0],[0,Math.PI/2,0]);
  panel(h,m.edge,[[-26,535],[-30,569],[-18,592],[-5,645],[15,645],[12,599],[3,568],[-5,535]],20,1.45,[0,0,0],[0,Math.PI/2,0]);
  loft(h,m.edge,[[598,23,29,0,0,.48],[609,39,38,0,0,.36],[623,57,49,0,-5,.4],[683,79,57,0,-6,.35],[729,85,58,0,-7,.35]],null,32);
}

function chest(h,m,standing=false) {
  if(standing)loft(h,m.edge,[[613,51,46,0,-4,.39],[619,73,54,0,-4,.32],[634,76,55,0,-5,.32],[683,79,57,0,-6,.35],[729,85,58,0,-7,.35]],null,32);
  box(h,m.under,[0,639,46],[42,38,4],2,[-.076,0,0]);
  box(h,m.skin,[0,639,48],[37,35,3],1.6,[-.076,0,0]);
  for(const s of sides) {
    bar(h,m.under,[s*49,621,37],[s*70,704,42],1.6,2,.3);
    box(h,m.under,[s*60,675,47],[17,13,3],1.13);
    cylinder(h,m.bearing,[s*60,675,50],4,3,'z',3,12);
  }
  // A curved front sheet, its lower edge falling away at the flanks.
  const taper=([x,y,z],{j})=>[x,y-(j<4?(4-j)*.251:0)*(
    Math.max(0,Math.min(32,(Math.abs(x)-54)*.88))+Math.max(0,5-z)*.16),z];
  loft(h,m.under,[[704,96,66,0,-5,.48],[712,98,68,0,-5,.46],[730,97,66,0,-6,.5],[744,94,60],[756,88,59]],taper,52);
  loft(h,m.skin,[[711,98,68,0,-5,.46],[713,99,69,0,-5,.46],[722,99,69,0,-5,.46],[750,94,66,0,-5,.47],
    [779,88,61,0,-4,.5],[808,83,54,0,-4,.54],[829,80,44,0,-5,.62],[844,78,32,0,-6,.6],[852,76,21,0,-6,.6],[856,73,8,0,-6,.55]],taper,60);
  // The shoulder axle is visible at the neck and at both arm sockets.
  cylinder(h,m.under,[0,815,-7],43,73,'x');
  cylinder(h,m.edge,[0,815,-7],44,62,'x');
  cylinder(h,m.skin,[0,815,-7],44.7,53,'x');
  for(const s of sides) {
    cylinder(h,m.under,[s*83,814,-7],39.5,18,'x');
    cylinder(h,m.bearing,[s*95,814,-7],35.3,19,'x');
    cylinder(h,m.under,[s*101,814,-7],40.7,9,'x');
    cylinder(h,m.skin,[s*105,814,-7],38.3,7,'x');
    tube(h,m.under,[[s*34,854,-9],[s*34,846,20],[s*34,831,36],[s*34,808,49],[s*31,792,53.2],[s*25,788,54]],1.32);
    tube(h,m.edge,[[s*76,719,58.86],[s*70,762,55],[s*66,784,49.8],[s*65,803,45.4]],.72);
  }
  tube(h,m.under,[[-28,788,54],[0,788,55],[28,788,54]],1.18);
  tube(h,m.under,[[0,788,54],[0,771,58.5],[0,755,60.5],[0,714,64]],.78);
  const access=group(h,'Access plate',[0,738,62],[-.104,0,0]);
  box(access,m.under,[0,0,.1],[48,49,3.1],2.4);
  box(access,m.skin,[0,.1,1.36],[46,47,2],2.23);
  const socket=group(h,'Data socket',[41,750,59],[-.117,.06,0]);
  cylinder(socket,m.edge,[0,0,4.5],9.42,9.5,'z');
  port(socket,m,[0,0,10],8,m.recess,'z',m.under);
  port(h,m,[-51,719,63],4,m.black);
  vent(h,m,[0,701,54],50,12,3,[0,0,0]);
  box(h,m.under,[0,754,-70],[100,116,10],2.1);
  box(h,m.edge,[0,755,-75],[91,104,10],2.4);
  vent(h,m,[0,773,-80.3],62,41,8,[0,Math.PI,0]);
}

// The receiver is a tall chamfered casting with an inset spine, a
// stepped lower plug and separate whip sockets, not part of the head.
function receiver(b,m) {
  const shell=group(b,'Receiver casing');
  panel(shell,m.skin,[[0,-123],[0,101],[31,119],[57,118],[75,91],[76,-77],[43,-119]],136,3.2,[0,0,0],[0,Math.PI/2,0]);
  box(shell,m.under,[0,2,-76],[89,171,7],2.21);
  box(shell,m.edge,[0,1,-79],[82,164,6],1.92);
  box(shell,m.skin,[0,22,-82],[72,119,4],1.62);
  vent(shell,m,[0,94,-76],60,19,3,[0,Math.PI,0]);
  box(shell,m.under,[0,-80,-74],[61,21,8],2);
  for(const s of sides) {
    const rail=group(shell,'Receiver rail',[s*66,0,-39]);
    box(rail,m.skin,[0,12,0],[17,174,57],2.45);
    box(rail,m.edge,[0,54,0],[22,22,59],2.1);
    box(rail,m.under,[0,44,0],[21,5,53],1.12);
    cylinder(rail,m.edge,[0,87,0],19,18,'x');
    for(const y of [-58,32])box(rail,m.bearing,[0,y,-29],[9,5,4],.61);
    const x=s*48;
    cylinder(shell,m.edge,[x,111,-43],11,23);
    ring(shell,m.under,[x,123,-43],9.5,1.8);
    mast(b,m,[x,123,-43],s>0?193:120,2.9);
  }
}

export function backpack(g,m,config) {
  if(config.pack==='none') return;
  const standing=config.machine==='b1';
  const b=group(g,'Dorsal receiver',[0,standing?820:745,-77]);
  if(standing&&config.pack==='receiver')return receiver(b,m);
  if(config.pack==='command') {
    box(b,m.skin,[0,12,-9],[61,99,21],2.4);
    mast(b,m,[17,52,-17],standing?293:366,2.87,m.skin,[-.02,0,0]);
    return;
  }
  const rocket=config.pack==='jet';
  panel(b,m.skin,[[0,-54],[0,53],[42,62],[68,46],[64,-42],[19,-63]],104,2.35,[0,0,0],[0,Math.PI/2,0]);
  box(b,m.under,[0,4,-68],[99,93,9],1.75);
  box(b,m.edge,[0,3,-72],[88,81,8],2.31);
  box(b,m.skin,[0,11,-76],[79,62,6],1.52);
  vent(b,m,[0,-26,-77],65,12,3,[0,Math.PI,0]);
  for(const s of sides) {
    box(b,m.edge,[s*52,4,-29],[12,84,41],1.6);
    box(b,m.under,[s*58,9,-31],[4,42,24],1.37);
    cylinder(b,m.edge,[s*62,9,-31],8,5,'x');
    if(!rocket) continue;
    const thruster=group(b,'Jet module',[s*69,16,-38],[-.101,0,-s*.04]);
    loft(thruster,m.edge,[[-88,22],[-69,13],[-59,12],[-51,15],[40,16],[59,14],[70,8]],null,32);
    cylinder(thruster,m.skin,[0,8,0],19,80);
    for(const y of [-41,-33,47]) cylinder(thruster,m.under,[0,y,0],18.21,4);
    ring(thruster,m.bearing,[0,-88,0],20,1.89);
    port(thruster,m,[0,-87,0],19,m.black,'-y',m.gun);
  }
  if(rocket) return;
  mast(b,m,[34,43,-44],313,2.9);
  mast(b,m,[-33,47,-41],155,2.4);
  for(const s of sides) {
    cylinder(b,m.edge,[33*s,53,-44],13.5,20,'y');
    cylinder(b,m.skin,[33*s,77,-44],11,31,'y');
  }
}
function survey(g,m,c,shoulders) {
  // B1 squad leader, carrying its rifle on a dorsal hardpoint.
  const viewer=group(g,'Electrobinoculars',[0,1041,225],[.018,0,0]);
  box(viewer,m.gun,[0,3,0],[138,52,69],6.31);
  box(viewer,m.bearing,[0,14,3],[121,46,66],4.33);
  box(viewer,m.black,[0,38,4],[49,6,28],2);
  box(viewer,m.metal,[0,13,35],[21,31,12],2.26);
  port(viewer,m,[0,20,42],8,m.tinted,'z',m.bearing);
  for(const s of sides){
    const scope=group(viewer,'Lens pod',[s*43,0,0]);
    cylinder(scope,m.gun,[0,-2,0],31,99,'z');
    cylinder(scope,m.stock,[0,0,-39],24,32,'z');
    port(scope,m,[0,0,-58],21,m.recess,'-z',m.bearing);
    for(const z of [32,43,51])ring(scope,m.bearing,[0,0,z],31,2.68,'z',25);
    port(scope,m,[0,-2,54],30,m.lens,'z',m.black);
    box(viewer,m.skin,[s*80,0,-8],[16,54,42],2.26);
    box(viewer,m.edge,[s*87,0,-24],[17,51,22],2.22);
    for(const y of [-17,0,17]){
      box(viewer,m.skin,[s*78,y,18],[18,12,33],2.12,[0,s*-.097,0]);
      box(viewer,m.skin,[s*69,y,31],[11,12,18],1.88,[0,s*-.667,0]);
      cylinder(viewer,m.under,[s*85,y,9],4,9,'x',4,12);
    }
    b1Arm(g,m,s,[s*92,1037,196],[s*.82,-.64,.57],s>0&&c.tool==='cutter',shoulders);
  }
  const pad=c.pack==='jet'||c.pack==='receiver'?-201:c.pack==='command'?-149:-132;
  const mount=group(g,'Rifle carrier',[0,801,pad],[0,0,1.786]);
  const bracket=group(mount,'Locking cradle');
  box(bracket,m.under,[0,0,36],[66,48,44],2.12);
  box(bracket,m.edge,[0,0,26],[72,54,13],2.16);
  for(const s of sides)box(bracket,m.bearing,[s*23,0,14],[13,55,21],1.8);
  buildBlaster(mount,m,'e5');
  return {weapon:viewer};
}
export function b1(g,m,config) {
  const standing=config.machine==='b1';
  const shoulders=standing?[112,868,-7]:undefined;
  const head=standing?b1Head(g,m,config,[0,1035,61],config.weapon==='binocs'?0:.09,.433):b1Head(g,m,config);
  trunk(g,m,standing);
  backpack(g,m,config);
  b1Legs(g,m,standing?{
    knee:s=>[s*87,327,38+s*31],ankle:s=>[s*95,62,-39+s*58],yaw:.121
  }:null);
  if(config.weapon==='binocs')return {head,...survey(g,m,config,shoulders)};
  const rocket=config.weapon==='e60r';
  const heavy=config.weapon==='e5c';
  const {weapon,right,left}=mountWeapon(g,m,config.weapon,rocket?[-111,939,196]:heavy?[-78,714,219]:[-72,709,191],rocket?[0,-1.43,.027]:[.032,-.453,heavy?-.151:-.238]);
  b1Arm(g,m,-1,right,undefined,false,shoulders);
  b1Arm(g,m,1,left,undefined,config.tool==='cutter',shoulders);
  return {head,weapon};
}
