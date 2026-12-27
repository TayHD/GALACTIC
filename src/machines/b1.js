import {mountWeapon} from './droidWeapons.js';
import {observer} from './observer.js';
import {buildBlaster} from './blasters.js';
import {b1Legs,b1Arm} from './b1Limbs.js';
import {b1Head} from './b1Head.js';
import {group,box,cylinder,ring,loft,tube,sides,ellipsoid,surface,through,panel} from '../model/geometry.js';
import {lead,axial,linkage,pivot,bar,strut,port,vent,mast,shaft} from './hardware.js';
import {facets,onFacets} from './sheet.js';
import {dressing,groove,latch,over,raised,studs} from '../model/plates.js';

// Infantry and seated crew share the outer castings. Keep the existing
// seat and control anchors on vehicle crews.
export function trunk(g,m,standing=false) {
  const torso=group(g,'B1 torso');
  const h=group(torso,'Hip carriage');
  const {groove}=dressing(m);
  pivot(h,m,[0,559,-10],31,113,m.edge,0);
  for(const s of sides) {
    cylinder(h,m.under,[s*44,559,-10],34.6,7,'x');
    ring(h,m.edge,[s*39,559,-10],33,2.4,'x');
  }
  // Angular pelvis. The plate drops to a blunt point between the legs and
  // stops short of the turning drums.
  const saddle=(z,k,drop)=>[[-38*k,584,z],[-39*k,562,z],[-27*k,538,z],[0,527-drop,z],[27*k,538,z],[39*k,562,z],[38*k,584,z],[0,592,z]];
  const cradle=[saddle(-52,.62,-8),saddle(-46,.9,0),saddle(-14,1,2),saddle(22,.92,3),saddle(33,.62,-7)];
  facets(h,m.skin,cradle);
  for(const u of [2.5,3.5])groove(h,m,onFacets(cradle),t=>[u,1.1+1.8*t],8,.9);
  for(const [x,y] of [[-20,572],[20,572],[-11,544],[11,544]]) {
    cylinder(h,m.graphite,[x,y,33.4],2.1,1.8,'z',1.8,8);
    cylinder(h,m.graphite,[x,y,-52.4],2.1,1.8,'z',1.8,8);
  }
  for(const s of sides)tube(h,m.under,[[s*4,530,26.5],[s*23,542,26.5],[s*32,563,26.5],[s*31,582,26.5]],.9,false,6,2);
  if(!standing) {
    crewWaist(h,m);
    chest(torso,m);
    return torso;
  }
  const waist=group(torso,'Waist linkage');
  for(const side of sides) {
    const rail=x=>x*side;
    const a=[rail(14),627,-16];
    const c=[rail(58),649,-19];
    const d=[rail(67),707,-23];
    // The lower bearing crosses the narrow keel. Daylight is visible
    // through both halves of the yoke below the chest.
    tube(waist,m.skin,[a,[rail(34),628,-17],[rail(51),636,-18],c,[rail(64),672,-20],d],8.6,true,14,4);
    const sleeve=(from,to,r,mat)=>shaft(waist,mat,from,to,r,r,20);
    sleeve([rail(25),627,-16],[rail(35),628.4,-17],11,m.edge);
    sleeve([rail(63),668,-20],[rail(66),690,-21],11,m.edge);
    sleeve([rail(63.6),674,-20],[rail(64.6),680,-21],11.8,m.under);
    pivot(waist,m,d,14,19,m.edge,0);
    cylinder(waist,m.bearing,[rail(28),a[1],-16],14,8,'x');
  }
  pivot(waist,m,[0,627,-16],17,51,m.edge,0).name='Waist bearing';
  const keel=group(waist,'Keel');
  panel(keel,m.skin,[[-9,526],[20,539],[31,579],[24,691],[4,698],[-10,668],[-32,581],[-30,548]],31,2.6,[0,0,0],[0,Math.PI/2,0]);
  panel(keel,m.edge,[[-25,535],[-28,570],[-12,609],[-5,685],[8,685],[7,594],[-3,541]],20,1.45,[0,0,0],[0,Math.PI/2,0]);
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
  if(standing)loft(h,m.edge,[[644,53,45,0,-3,.39],[650,63,54,0,-4,.32],[664,66,55,0,-5,.32],[683,68,57,0,-6,.35],[729,72,58,0,-7,.35]],null,32);
  else {
    box(h,m.under,[0,639,46],[42,38,4],2,[-.076,0,0]);
    box(h,m.skin,[0,639,48],[37,35,3],1.6,[-.076,0,0]);
  }
  for(const s of sides) {
    bar(h,m.under,[s*49,standing?650:621,37],[s*(standing?59:70),704,42],1.6,2,.3);
    box(h,m.under,[s*60,675,47],[17,13,3],1.13);
    cylinder(h,m.bearing,[s*60,675,50],4,3,'z',3,12);
  }
  // Narrow the standing shell independently of the shoulder axle.
  const body=standing?group(h,'Chest shell'):h;
  if(standing)body.scale.set(.85,1,.94);
  // A curved front sheet, its lower edge falling away at the flanks.
  const taper=([x,y,z],{j})=>[x,y-(j<4?(4-j)*.251:0)*(
    Math.max(0,Math.min(32,(Math.abs(x)-54)*.88))+Math.max(0,5-z)*.16),z];
  loft(body,m.under,[[704,96,66,0,-5,.48],[712,98,68,0,-5,.46],[730,97,66,0,-6,.5],[744,94,60],[756,88,59]],taper,52);
  const front=loft(body,m.skin,[[711,98,68,0,-5,.46],[713,99,69,0,-5,.46],[722,99,69,0,-5,.46],[750,94,66,0,-5,.47],
    [779,88,61,0,-4,.5],[808,83,54,0,-4,.54],[829,80,44,0,-5,.62],[844,78,32,0,-6,.6],[852,76,21,0,-6,.6],[856,73,8,0,-6,.55]],taper,60);
  if(standing&&m.fine) {
    // Breast, flank and shoulder plates over one casting.
    const cast=over(front,60),step=[.03,.12];
    groove(body,m,cast,t=>[Math.PI*.5+(2*t-1)*.98,4.35],22,.95);
    groove(body,m,cast,t=>[-Math.PI*.5+(2*t-1)*.98,4.35],22,.95);
    for(const s of sides) {
      const a=[s*1.12,s*1.86].sort((x,y)=>x-y);
      raised(body,m.skin,cast,a,[2.35,4],{height:2.2,nu:8,nv:5,bevel:.09,cut:.16});
      studs(body,m,(u,r,d)=>cast(u,r,d+2.2),[[s*1.22,2.62],[s*1.76,2.62],[s*1.22,3.75],[s*1.76,3.75]],2.2,step);
      for(let i=0;i<4;i++)raised(body,m.under,(u,r,d)=>cast(u,r,d+2),[s*1.5-.17,s*1.5+.17],[2.78+i*.2,2.87+i*.2],{height:1.2,nu:2,nv:1,bevel:.2,cut:0});
      groove(body,m,cast,t=>[s*(.93-.05*t),1.6+2.75*t],8,.95);
      studs(body,m,cast,[[s*.86,1.75],[s*.5,1.75],[s*.8,4.1],[s*.62,6]],2.2,step);
      latch(body,m,cast,s*2.2,3.2,{w:15,h:9,options:step});
    }
  }
  // The shoulder axle is visible at the neck and at both arm sockets.
  cylinder(h,m.under,[0,815,-7],43,73,'x');
  cylinder(h,m.edge,[0,815,-7],44,62,'x');
  cylinder(h,m.skin,[0,815,-7],44.7,53,'x');
  for(const s of sides) {
    cylinder(h,m.under,[s*83,814,-7],39.5,18,'x');
    cylinder(h,m.bearing,[s*95,814,-7],35.3,19,'x');
    cylinder(h,m.under,[s*101,814,-7],40.7,9,'x');
    cylinder(h,m.skin,[s*105,814,-7],38.3,7,'x');
    tube(body,m.under,[[s*34,854,-9],[s*34,846,20],[s*34,831,36],[s*34,808,49],[s*31,792,53.2],[s*25,788,54]],1.32);
    tube(body,m.edge,[[s*76,719,58.86],[s*70,762,55],[s*66,784,49.8],[s*65,803,45.4]],.72);
  }
  tube(body,m.under,[[-28,788,54],[0,788,55],[28,788,54]],1.18);
  tube(body,m.under,[[0,788,54],[0,771,58.5],[0,755,60.5],[0,714,64]],.78);
  const access=group(body,'Access plate',[0,738,62],[-.104,0,0]);
  box(access,m.under,[0,0,.1],[48,49,3.1],2.4);
  box(access,m.skin,[0,.1,1.36],[46,47,2],2.23);
  const socket=group(body,'Data socket',[41,750,59],[-.117,.06,0]);
  cylinder(socket,m.edge,[0,0,4.5],9.42,9.5,'z');
  port(socket,m,[0,0,10],8,m.recess,'z',m.under);
  port(body,m,[-51,719,63],4,m.black);
  vent(body,m,[0,701,54],50,12,3,[0,0,0]);
  // Screws and a pull on the access plate, a key row beside the socket.
  for(const x of [-19,19])for(const y of [-20,20])cylinder(access,m.graphite,[x,y,2.6],1.8,1.4,'z',1.6,8);
  box(access,m.under,[0,-12,2.6],[17,5,1.4],.7);
  box(access,m.edge,[0,-13,3.6],[13,2,1.4],.6);
  for(let i=0;i<3;i++)box(access,m.under,[0,9+i*4,2.5],[22,1.5,1],.3);
  box(h,m.under,[0,754,-70],[100,116,10],2.1);
  box(h,m.edge,[0,755,-75],[91,104,10],2.4);
  vent(h,m,[0,773,-80.3],62,41,8,[0,Math.PI,0]);
}

// The receiver flares from a chamfered heel into a rounded upper lid.
// The two sockets share a shoulder on the left of the central cover.
function receiver(b,m) {
  const shell=group(b,'Receiver casing');
  // Full rounded ends and parallel faces. The depth stays constant between
  // them, so the profile reads as a capsule and not a wedge.
  const body=[[-110,58,8,0,-38,.55],[-107,68,20,0,-38,.5],[-99,76,29,0,-38,.46],[-86,81,35,0,-38,.43],
    [-68,82.5,37,0,-38,.42],[10,83.5,37.5,0,-38,.42],[84,84,37.5,0,-38,.42]];
  const can=over(loft(shell,m.skin,body,null,52),52),step=[.03,.1];
  loft(shell,m.under,[[83,82,36,0,-38,.42],[88,82,36,0,-38,.42]],null,52);
  loft(shell,m.skin,[[87,84,37.5,0,-38,.42],[98,83,36,0,-38,.45],[110,78,29,0,-38,.5],
    [119,70,18,0,-38,.56],[126,58,6,0,-38,.6]],null,52);
  for(const s of sides) {
    // Two raised tanks flank the spine. Paired slots cut the outer corner.
    loft(shell,m.skin,[[-91,9,4,s*59,-72],[-86,14,9,s*59,-72],[-76,16,11,s*59,-72],[70,16,11,s*59,-72],
      [79,14,9,s*59,-72],[83,9,4,s*59,-72]],null,24);
    for(const y of [-60,54])loft(shell,m.edge,[[y-4,17,12,s*59,-72],[y+4,17,12,s*59,-72]],null,24);
    for(const y of [12,31])box(shell,m.black,[s*80.4,y,-44],[7,9,34],1.6);
    // Flank hatch below the slots, a joint around the can and clamp screws.
    const a=[s*1.2,s*1.95].sort((x,y)=>x-y);
    raised(shell,m.skin,can,a,[3.95,4.82],{height:2,nu:7,nv:5,bevel:.09,cut:.15});
    studs(shell,m,(u,r,d)=>can(u,r,d+2),[[s*1.29,4.05],[s*1.86,4.05],[s*1.29,4.72],[s*1.86,4.72]],2.1,step);
    groove(shell,m,can,t=>[s*(.7+1.62*t),5.62],16,.95);
    latch(shell,m,can,s*2.36,5.94,{w:9,h:15,options:step});
    for(const y of [-60,54])for(const x of [-9,9])cylinder(shell,m.graphite,[s*59+x,y,-83.6],2,1.8,'z',1.8,8);
    for(let i=0;i<5;i++)box(shell,m.under,[s*59,-28+i*8,-83.2],[13,2.4,1.4],.5);
    // Leads from the receiver into the back of the chest.
    lead(b,m,[[s*62,-82,-14],[s*66,-104,2],[s*56,-106,24],[s*46,-88,38]],4.2);
  }
  // The saddle bridges the gap to the back of the shoulder drum.
  box(shell,m.edge,[0,69,8],[94,45,49],5,[.38,0,0]);
  box(shell,m.edge,[0,-24,-2],[91,58,16],3.2);
  const cover=group(shell,'Spine cover',[0,0,-74],[0,Math.PI,0]);
  const shape=[[-29,-65],[-29,20],[-39,33],[-39,87],[39,87],[39,33],[29,20],[29,-65]];
  panel(cover,m.under,shape,5,1.22);
  panel(cover,m.skin,shape,3,.84,[0,0,2.56]);
  panel(cover,m.edge,[[-29,0],[29,0],[19,-30],[-19,-30]],6,1.2,[0,-65,-2],[.64,0,0]);
  box(cover,m.edge,[0,-34,4.4],[36,22,3],1);
  box(cover,m.under,[0,-34,6],[28,14,1.4],.5);
  for(let i=0;i<4;i++)box(cover,m.edge,[0,-38.4+i*3,6.8],[22,1.3,1],.3);
  for(const [x,y] of [[-24,-58],[24,-58],[-24,14],[24,14],[-34,40],[34,40],[-34,81],[34,81]])
    cylinder(cover,m.graphite,[x,y,4.6],2.2,1.8,'z',2,8);
  for(const y of [-8,8])tube(cover,m.gasket,[[-28,y,4.2],[0,y,4.2],[28,y,4.2]],.85,false,5,1);
  // Carry handle on two standoffs over the spine cover.
  tube(cover,m.edge,[[-17,40,6],[-17,43,13],[-15,56,15],[-9,62,15],[9,62,15],[15,56,15],[17,43,13],[17,40,6]],3.6,true,10,3);
  for(const s of sides) {
    const x=s>0?49:67;
    cylinder(shell,m.edge,[x,123,-37],6,7);
    ring(shell,m.under,[x,126,-37],5,1.17);
    mast(b,m,[x,126,-37],s>0?190:117,1.82);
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
  const {viewer,wrist}=observer(g,m);
  for(const s of sides)b1Arm(g,m,s,wrist(s),[s*.82,-.64,.57],s>0&&c.tool==='cutter',shoulders);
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
  m.fine=true;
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
