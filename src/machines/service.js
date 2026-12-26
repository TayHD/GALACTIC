import {group,box,loft,panel,cylinder,ring,ellipsoid,tube,sides,tau,V,mix} from '../model/geometry.js';
import {linkage,bar,axial,pivot,port,shaft,vent,strut,tooling,metal,mast} from './hardware.js';
import {joint} from './b1Limbs.js';
import {flange,rivet,chine} from '../vehicles/chassis.js';

// The three specialist chassis share powered joints and grippers.
function knuckle(g,m,point,r,mat=m.edge) {
  ellipsoid(g,m.under,point,[r,r,r],undefined,20);
  pivot(g,m,point,r*.766,r*1.835,mat,1);
}
function ram(g,m,a,b,r,mat=m.skin) {
  const [body,l]=linkage(g,'Actuator',a,b);
  cylinder(body,m.bearing,[0,l*.5,0],r*.741,l,'y',r*.68,19);
  loft(body,mat,[[r*.44,.9*r],[r*1.03,r*1.078],[l*.671,r],[l*.79,r*.767]],null,19);
  cylinder(body,m.pin,[0,l*.786,0],r*.66,l*.381,'y',r*.66,16);
  for(const [h,ro] of [[r*1.7,1.076],[l*.7,1.034],[l*.779,.971],[l-r,1.219]]) {
    cylinder(body,h===l-r?mat:m.under,[0,h,0],ro*r,.245*r,'y',ro*r,18);
  }
  return body;
}
function clampHand(g,m,position,rot,pinch=1,scale=1) {
  const h=group(g,'Articulated gripper',position,rot);
  h.scale.setScalar(scale);
  cylinder(h,m.under,[0,0,12],14,33,'z');
  cylinder(h,m.skin,[0,0,23],19,19,'z',17,18);
  pivot(h,m,[0,0,32],17,48,m.edge,1);
  for(const s of sides) {
    const arm=group(h,'Pincer',[0,0,32],[s*.061,s*pinch*.395,0]);
    bar(arm,m.skin,[s*14,0,0],[s*22,0,27],12,13,1.44,[0,1,0]);
    cylinder(arm,m.bearing,[s*22,0,27],8,15,'y',8,16);
    bar(arm,m.edge,[s*22,0,27],[s*12,0,53],10,12,1.62,[0,1,0]);
    box(arm,m.under,[s*9,0,51],[9,16,7],1.32);
    rivet(arm,m,[s*22,8,27],4,'y',m.skin);
  }
  return h;
}
function colors(m,skin,edge,base) {
  tooling(m,skin,edge,base,.514);
  m.blue=metal('Inspection light',0xb3ecff,.17,.26,.097,0x69d8ff);
  m.blue.emissiveIntensity=2.197;
  m.ice=metal('Sensor glass',0x125983,.226,.47,.17,0x0e4655);
  m.ice.emissiveIntensity=.306;
  m.glint=metal('Optical coating',0x276781,.127,.622,.02,0x0b262f);
  return m;
}
function pkPedals(h,m,c){
  for(const s of sides){
    const g=group(h,'PK leg',[s*82,0,0]);
    const offset=c.gait==='offset'?s*57:0;
    const hip=[0,358,0],knee=[0,267,19+offset*.5],foot=[s*12,64,-11+offset];
    knuckle(g,m,hip,36);
    cylinder(g,m.bearing,[0,365,0],27,69,'x',27,28);
    ram(g,m,knee,hip,23,m.edge);
    knuckle(g,m,knee,28);
    const [calf,l]=linkage(g,'Ankle shaft',foot,knee);
    cylinder(calf,m.under,[0,l*.5,0],26,l);
    cylinder(calf,m.skin,[0,l*.49,0],29,l*.814);
    for(const y of [44,59,l-36,l-21])ring(calf,m.bearing,[0,y,0],29,4.66,'y',24);
    for(const j of sides){
      panel(calf,m.skin,[[j*18,27],[j*39,34],[j*62,l-64],[j*39,l-55],[j*27,l-91]],38,1.88,[0,0,-4]);
      strut(calf,m,[j*28,l-34,-28],[j*36,39,-21],8,.317,m.edge);
    }
    box(calf,m.edge,[0,l*.491,29],[19,l*.58,15],1.98);
    const ankle=group(g,'Boot',foot,[0,s*.171,0]);
    pivot(ankle,m,[0,0,0],35,91,m.skin,2);
    chine(ankle,m.edge,[[-42,0,-62,-21,42,9,8],[17,0,-62,-18,51,9,4],[103,0,-61,-39,48,6,7]]);
    for(const t of [-1,0,1]) {
      chine(ankle,m.skin,[[13,t*27,-52,1,12,4,5],[58,t*32,-64,-9,15,4,6],[112,t*34,-64,-31,16,4,6]]);
      cylinder(ankle,m.under,[t*34,-26,74],9,27,'x',8,12);
    }
  }
}
function pkCab(g,m,c) {
  const h=group(g,'PK torso');
  pivot(h,m,[0,362,0],41,168,m.edge,2);
  loft(h,m.under,[[331,71,45],[364,79,56],[423,82,59],[454,77,69],[496,97,78],[554,121,84],[593,129,82],[618,101,58],[628,49,47]],null,34);
  loft(h,m.skin,[[399,64,49],[418,81,68],[457,81,71],[489,87,81],[521,101,89],[567,129,91],[592,137,89],[605,127,81],[619,88,67],[638,53,45]],
    ([x,y,z],{c})=>[x,y+Math.max(0,c)*11,z],42);
  for(const s of sides){
    const t=group(h,'Chassis bracket');
    t.scale.x=s;
    bar(t,m.edge,[56,410,54],[83,604,63],12,12,1.93);
    box(t,m.edge,[84,571,68],[22,49,27],3.56,[0,.13,-.116]);
    port(t,m,[64,571,76],11,m.under);
    port(t,m,[65,544,75],9,s<0?m.ice:m.amber);
    strut(t,m,[122,575,-21],[61,393,-18],12,.41,m.bearing);
    box(t,m.bearing,[108,557,41],[23,26,19],1.64);
  }
  box(h,m.under,[0,555,87],[16,114,11],2.02);
  box(h,m.edge,[0,538,93],[9,52,6],1.11);
  vent(h,m,[0,586,91],57,21,3);
  box(h,m.edge,[0,527,-81],[119,142,22],6.3);
  vent(h,m,[0,549,-94],89,66,7,[0,Math.PI,0]);
  port(h,m,[0,477,-92],22,m.under,'-z',m.bearing);
  // Segmented neck bends forward under the one-eyed head.
  const apron=group(h,'Lower shield',[0,351,62],[.068,0,0]);
  panel(apron,m.edge,[[-88,87],[-47,47],[-29,-113],[26,-113],[46,48],[88,87]],12,2.3);
  panel(apron,m.skin,[[-81,89],[-36,52],[-25,-105],[21,-105],[38,47],[81,89]],9,2.18,[0,0,9]);
  for(const x of [-18,18])for(const y of [-76,-23,38])rivet(apron,m,[x,y,14],3.51);
  box(apron,m.bearing,[0,-28,15],[6,129,6],1.47);
  const rod=[0,657,-19],tip=[0,702,33];
  pivot(h,m,[0,628,0],34,66,m.skin,1);
  pivot(h,m,rod,24,64,m.bearing,2);
  bar(h,m.under,rod,tip,43,29,4);
  pivot(h,m,tip,28,66,m.edge,2);
  const head=group(h,'Range eye',[0,763,55],[c.gaze==='load'?.406:.117,c.gaze==='side'?.66:.157,0]);
  axial(head,m.skin,[[-122,16],[-118,38],[-99,62],[-66,79],[-28,88],[16,87],[40,82],[68,71],[83,63]],53);
  for(const [z,r,th,mat] of [[-56,84,3,m.edge],[-47,86,2.77,m.bearing],[61,75,5,m.bearing],[84,61,5,m.edge]])ring(head,mat,[0,0,z],r,th,'z',46);
  cylinder(head,m.under,[0,0,91],62,29,'z',56,46);
  for(const z of [88,96,102])ring(head,m.edge,[0,0,z],57,3.68,'z',44);
  port(head,m,[0,0,109],51,m.ice,'z',m.bearing);
  port(head,m,[0,0,127],23,m.blue,'z',m.under);
  pivot(head,m,[0,-11,-21],27,181,m.edge,2);
  box(head,m.edge,[0,-65,-21],[59,29,68],6);
  for(let i=-2;i<=2;i++)box(head,m.under,[i*14,85-i*i*1.4,-2],[6,7,59],1.91);
  return head;
}
function spare(h,m,c) {
  const load=group(h,'Recovery load',[0,446,152],[.143,.051,.057]);
  if(c.load==='motor') {
    pivot(load,m,[0,0,0],65,202,m.edge,2);
    for(let u=0;u<10;u++){
      const bar=group(load,'Stator',[0,0,0],[u*tau/10,0,0]);
      box(bar,m.bearing,[0,63,0],[166,19,29],1.87);
      box(bar,m.alloy,[0,76,0],[138,9,19],1.42);
    }
    for(const x of [-67,1,67])ring(load,m.edge,[x,0,0],72,6,'x',39);
  } else {
    m.fallen=metal('Recovered droid metal',0xcbab7d,.475,.326,1.56);
    cylinder(load,m.fallen,[0,0,0],67,194,'x',61,32);
    for(const x of [-101,-77,14,72,101])cylinder(load,m.bearing,[x,0,0],73,10,'x',72,33);
    for(const s of sides) {
      flange(load,m,[s*109,0,0],59,14,s<0?'-x':'x',m.fallen,9);
      port(load,m,[s*124,0,0],26,m.black,s<0?'-x':'x',m.edge);
    }
    for(let j=0;j<8;j++){
      const pod=group(load,'Armature',[0,0,0],[j*tau/8,0,0]);
      box(pod,m.fallen,[-25,66,0],[68,9,34],1.86);
      box(pod,m.under,[-27,69,0],[28,7,8],1.49);
      box(pod,m.fallen,[44,60,0],[42,17,47],2.44);
    }
  }
  return load;
}
export function pk(g,m,c){
  colors(m,0xa6abae,0x757980,0x47494f);
  const h=group(g,'Recovery unit');
  pkPedals(h,m,c);
  const head=pkCab(h,m,c);
  const work=c.load!=='empty';
  const weapon=work?spare(h,m,c):h;
  for(const s of sides) {
    const a=[s*115,567,0],w=work?[155*s,449,103]:[s*171,295,59];
    const e=joint(a,w,124,168,[s*.845,-.77,-.421]);
    knuckle(h,m,a,33);
    knuckle(h,m,e,22);
    ram(h,m,a,e,21.3);
    ram(h,m,e,w,18.7);
    knuckle(h,m,w,19);
    clampHand(h,m,w,work?[.151,-s*.583,1.48]:[1.329,s*.12,0],work?.85:.175);
    const [fore,l]=linkage(h,'Arm brace',e,w);
    box(fore,m.skin,[0,l*.48,-15],[51,l*.516,22],5.7);
    box(fore,m.bearing,[0,l*.42,-27],[17,l*.31,3],1.15);
  }
  return {head,weapon};
}

function evHead(g,m,c) {
  const h=group(g,'Medical sensor',[0,1003,19],[c.look==='table'?.461:.106,c.look==='turn'?-.536:.231,-.077]);
  const shape=(height,w,d,z)=>[height,w,d,0,z,.84];
  loft(h,m.under,[shape(-39,73,86,29),shape(-14,81,97,32),shape(-2,83,99,31),shape(8,79,93,32)]);
  loft(h,m.skin,[shape(-2,83,103,31),shape(15,84,107,31),shape(47,77,103,33),shape(77,65,88,34),
    shape(96,41,68,33),shape(107,17,51,34),shape(109,8,28,34)]);
  loft(h,m.bearing,[shape(-51,39,76,32),shape(-45,68,89,29),shape(-26,74,96,33),shape(-21,81,99,31),shape(-15,84,102,31)]);
  loft(h,m.edge,[shape(-55,37,73,37),shape(-48,72,87,34),shape(-44,75,89,32)]);
  ellipsoid(h,m.skin,[0,34,-72],[63,65,58]);
  box(h,m.edge,[0,81,-41],[43,37,76],4.41,[.244,0,0]);
  box(h,m.bearing,[0,106,-46],[13,26,24],2.14);
  mast(h,m,[0,119,-46],52,1.39,m.under,[-.18,0,0]);
  for(const s of sides) {
    tube(h,m.edge,[[82*s,0,47],[78*s,37,46],[65*s,76,44],[43*s,96,42],[18*s,107,42],[0,109,42]],2.06);
    tube(h,m.under,[[83*s,1,44],[79*s,37,43],[66*s,76,40],[43*s,97,39],[17*s,107,39],[0,109,39]],1.36);
    for(const i of [0,1]) {
      const x=s*(32+14*i);
      const p=group(h,'Diagnostic pinlight',[x,-8.5,i===0?124:118],[0,s*(.382+i*.156),0]);
      port(p,m,[0,0,0],6.52,m.blue,'z',m.under);
    }
    port(h,m,[s*57,42,-89],19,m.under,s===1?'x':'-x',m.edge);
  }
  if(c.aux==='scope') {
    const glass=group(h,'Enlarging lens',[-62,34,109],[.033,-.29,0]);
    cylinder(glass,m.bearing,[0,0,1],36,28,'z');
    ring(glass,m.skin,[0,0,17],33,4.14,'z',32);
    port(glass,m,[0,0,18],32,m.ice,'z',m.edge);
    ellipsoid(glass,m.glint,[0,0,29],[18.51,18.51,9.34]);
    ring(glass,m.bearing,[0,0,31],17.91,1.53,'z',28);
    box(glass,m.under,[-2,4,-22],[18,68,53],5.77);
  }
  return h;
}
function evBody(h,m) {
  pivot(h,m,[0,511,0],51,178,m.skin,1);
  loft(h,m.edge,[[465,46,37],[488,86,62],[524,103,75],[541,99,74],[559,83,68]],null,41);
  box(h,m.under,[0,533,61],[165,34,31],3.66);
  for(const s of sides) {
    box(h,m.skin,[s*69,541,66],[21,47,34],2.38);
    port(h,m,[s*54,532,79],9,m.black);
  }
  cylinder(h,m.bearing,[0,631,0],32,163);
  for(let j=0;j<8;j++)cylinder(h,j%3===0?m.under:m.bearing,[0,563+18*j,0],37,9,'y',37,27);
  for(const s of sides)strut(h,m,[s*61,531,34],[s*66,745,33],16,.437,m.under);
  loft(h,m.under,[[687,103,71],[702,133,86],[796,124,81],[852,106,72],[891,69,67],[906,47,51]]);
  const shape=([x,y,z],{c,v})=>[x,y+54*Math.max(c,0)**3*Math.max(0,1-v*1.81),z];
  loft(h,m.skin,[[684,121,81],[693,139,94],[722,131,94],[781,122,91],[828,113,86],[854,101,79],[869,79,72],[898,54,57]],shape);
  panel(h,m.edge,[[-66,39],[-31,-58],[33,-58],[62,39]],13,3,[0,831,77],[-.158,0,0]);
  box(h,m.bearing,[0,779,88],[57,78,13],6,[.073,0,0]);
  vent(h,m,[0,769,95],43,52,7);
  for(const s of sides) {
    for(let i=0;i<3;i++)box(h,m.under,[s*(48+13*i),763,86-8*i],[5,62,6],2.31,[0,s*.37,s*.224]);
    tube(h,m.edge,[[0,854,79],[s*61,872,57],[s*79,884,4],[s*56,887,-54],[0,892,-66]],6);
    pivot(h,m,[s*118,835,1],39,51,m.edge,1);
  }
  cylinder(h,m.under,[0,916,0],36,87);
  for(let i=0;i<4;i++)ring(h,m.bearing,[0,901+12*i,0],37-i*1.5,3.33,'y',31);
  pivot(h,m,[0,949,2],36,83,m.skin,1);
  box(h,m.bearing,[0,783,-84],[137,137,77],6.46);
  vent(h,m,[0,746,-124],109,49,7,[0,Math.PI,0]);
  flange(h,m,[0,817,-124],45,12,'-z',m.skin,9);
}
function evLegs(h,m,c) {
  for(const s of sides){
    const z=s*(c.look==='table'?56:24);
    const a=[s*69,516,-6],k=[s*92,251,z+31],b=[s*114,52,z-15];
    const [leg,L]=linkage(h,'Thigh ram',k,a);
    loft(leg,m.skin,[[17,28],[52,32],[101,36],[198,47],[227,48],[L,31]],null,26);
    for(let j=0;j<6;j++) {
      cylinder(leg,m.bearing,[0,54+14*j,0],35+j,8,'y',35+j,22);
    }
    box(leg,m.edge,[0,169,39],[24,63,19],3,[.072,0,0]);
    for(const x of [-14,14])bar(leg,m.under,[x,138,42],[x,211,47],6,7,1.21);
    knuckle(h,m,k,31);
    ram(h,m,b,k,19.7,m.skin);
    strut(h,m,[s*94,213,z+7],[s*127,76,z-32],9,.611,m.bearing);
    const foot=group(h,'Pedal',b,[0,s*.123,0]);
    pivot(foot,m,[0,0,0],26,69,m.edge,1);
    box(foot,m.bearing,[0,-31,4],[68,39,88],3.17);
    box(foot,m.edge,[0,-35,-44],[69,33,38],2.42);
    for(const j of [-1,0,1]){
      box(foot,m.skin,[j*24,-32,64],[19,21,67],2.08,[-.164,0,0]);
      box(foot,m.bearing,[j*24,-44,93],[23,15,27],1.87);
      cylinder(foot,m.edge,[j*24,-24,94],12,22,'x',12,17);
    }
  }
}

function evArms(h,m,c) {
  const working=c.rack==='open';
  for(const s of sides){
    const a=[s*144,839,7],target=working?[s*83,657,264]:[s*148,554,118];
    const e=joint(a,target,177,225,[s*1.617,-.158,-.364]);
    knuckle(h,m,a,31);
    ram(h,m,a,e,17);
    knuckle(h,m,e,22);
    ram(h,m,e,target,13,m.edge);
    knuckle(h,m,target,16);
    clampHand(h,m,target,working?[.045,-s*.531,0]:[.933,-.319*s,.134],s>0?.736:.09,.901);
    if(c.rack==='off')continue;
    const back=[s*79,804,-81],p=[s*(working?234:174),working?1042:943,working?-27:-178];
    const mid=[s*(working?384:221),working?911:738,working?85:-193];
    const wrist=[s*(working?359:231),working?832:662,working?196:-102];
    pivot(h,m,back,31,55,m.under,1);
    ram(h,m,back,p,16);
    knuckle(h,m,p,29);
    ram(h,m,p,mid,17);
    knuckle(h,m,mid,31);
    ram(h,m,mid,wrist,12);
    knuckle(h,m,wrist,22);
    const arm=group(h,'Instrument head',wrist,[working?.433:.03,s*(working?-.554:.77),s*.234]);
    bar(arm,m.under,[0,0,0],[0,0,58],29,31,2.14);
    if(s===-1) {
      for(const i of [-1,1]){
        const can=group(arm,'Gas reservoir',[i*26,0,48]);
        loft(can,m.edge,[[-59,7],[-46,14],[-39,22],[32,22],[43,19],[52,8]],null,26);
        cylinder(can,m.ice,[0,17,0],22.43,43);
        for(const d of [-37,-19,-9,36])ring(can,m.bearing,[0,d,0],23,3.31,'y',26);
        const p=V(0,-59,0).add(can.position).applyQuaternion(arm.quaternion).add(arm.position);
        tube(h,m.under,[p.toArray(),[p.x+i*16,p.y-98,p.z-45],[p.x*.84,working?436:359,p.z-97],[-147,469,-137+i*24],[-79,632,-118+i*24],[-52,739,-91+i*22]],9.13,false,10);
      }
    } else {
      const lamp=group(arm,'Articulated light',[0,0,77],[.717,0,0]);
      axial(lamp,m.skin,[[-27,14],[-9,26],[-1,49],[7,71],[17,73],[21,71],[8,57],[2,29],[6,18]],47);
      ring(lamp,m.bearing,[0,0,19],72,3.7,'z',42);
      ellipsoid(lamp,m.blue,[0,0,14],[21,21,19]);
    }
  }
}
export function ev(g,m,c){
  colors(m,0xb69d7d,0x937458,0x464343);
  const h=group(g,'EV-series field technician');
  evBody(h,m);
  evLegs(h,m,c);
  const head=evHead(h,m,c);
  const weapon=group(h,'Manipulators');
  evArms(weapon,m,c);
  return {head,weapon};
}

function viperDome(g,m,c) {
  const h=group(g,'Viper sensor dome',[0,759,0],[c.optic==='dip'?.281:0,c.optic==='sweep'?.51:.074,0]);
  loft(h,m.under,[[-112,82],[-104,139],[-71,173],[-55,207],[-38,214],[11,212],[68,162],[99,77]],null,61);
  loft(h,m.skin,[[-37,216],[-14,213],[29,201],[59,182],[82,134],[103,81],[114,43]],null,61);
  for(const [y,r] of [[-61,208],[-41,214],[-32,217],[51,188],[97,97]])ring(h,m.bearing,[0,y,0],r,4,'y',63);
  flange(h,m,[0,112,0],54,16,'y',m.edge);
  mast(h,m,[13,117,-6],158,4.38,m.edge);
  mast(h,m,[-14,117,7],114,4.7,m.under);
  for(let j=0;j<12;j++){
    const array=group(h,'Scanning array',[0,0,0],[0,tau*j/12,0]);
    const axis=group(array,'Photoreceptor',[0,5,198],[-.146,0,0]);
    const r=j===0?66:j===3||j===9?44:j%3===0?31:23;
    cylinder(axis,m.under,[0,0,0],r,66,'z',r,32);
    cylinder(axis,m.edge,[0,0,11],r*1.068,19,'z',r*1.07,28);
    port(axis,m,[0,0,32],r,c.lens==='infrared'&&j===0?m.hot:j%3===0?m.glint:j%2?m.ice:m.recess,'z',m.bearing);
    ellipsoid(axis,j%3===0&&c.lens==='infrared'?m.hot:j%3===0?m.glint:j%2?m.ice:m.black,[0,0,32+r*.344],[r*.56,r*.56,r*.29],undefined,24);
    if(j%3===0) {
      for(const s of sides){
        box(axis,m.skin,[s*(r+5),0,5],[14,r*.91,59],1.94);
        rivet(axis,m,[s*(r+4),0,35],4.42);
      }
      port(axis,m,[0,r+27,-7],15,m.black,'z',m.skin);
    } else {
      box(array,m.bearing,[26,7,204],[29,41,9],1.74,[0,.215,0]);
      port(array,m,[27,12,211],11,j%2?m.hot:m.amber);
      rivet(array,m,[27,-3,211],4.1);
    }
    tube(array,m.under,[[57,68,142],[44,84,115],[33,97,91],[24,107,54]],2.12,false,7);
    for(const s of sides)rivet(array,m,[s*38,50,185],3);
    cylinder(array,m.edge,[19,-71,172],18,53,'z',16,21);
    rivet(array,m,[18,-72,198],8,'z',m.bearing);
    shaft(array,m.bearing,[38,-106,107],[63,-51,187],9);
  }
  return h;
}
function viperArm(g,m,index,c) {
  const spread=c.mode==='out';
  const h=group(g,'Folding arm',[0,0,0],[0,tau*(index+.5)/4,0]);
  const a=[0,642,87],b=[21,456,spread?142:83],k=[0,spread?389:263,spread?308:123];
  const tip=[-16,spread?392:153,spread?427:82];
  knuckle(h,m,a,26);
  ram(h,m,a,b,19,m.edge);
  const [upper,len]=linkage(h,'Upper link',a,b);
  for(const s of sides)bar(upper,m.skin,[s*15,23,-5],[s*18,len-19,-4],11,28,1.73);
  knuckle(h,m,b,23);
  ram(h,m,b,k,15,m.bearing);
  for(const d of sides)strut(h,m,[d*17+19,468,b[2]+9],[d*16,k[1],k[2]],9,.365,m.under);
  knuckle(h,m,k,22);
  bar(h,m.under,k,tip,26,29,2.14);
  strut(h,m,[-12,k[1],k[2]],[-29,tip[1],tip[2]],10,.51,m.edge);
  knuckle(h,m,tip,17);
  const claw=clampHand(h,m,tip,[spread?-.389:1.934,0,index%2?1.57:.37],spread?.439:.221,1.03);
  tube(h,m.black,[[19,601,98],[48,463,b[2]-4],[28,k[1]-16,k[2]-31],[-11,tip[1],tip[2]]],5.6,false,7);
  return claw;
}
export function viper(g,m,c){
  colors(m,0x828589,0x656a6f,0x414448);
  const h=group(g,'Recon unit',[0,c.mode==='out'?-125:0,0]);
  const head=viperDome(h,m,c);
  cylinder(h,m.bearing,[0,643,0],107,63,'y',144,43);
  cylinder(h,m.black,[0,608,0],83,34,'y',81,36);
  port(h,m,[0,579,0],61,m.under,'-y',m.edge);
  for(const j of [0,1,2,3])viperArm(h,m,j,c);
  const weapon=group(h,'Ventral optics',[0,595,75],[.356,0,0]);
  box(weapon,m.under,[0,1,16],[64,47,44],4.44);
  cylinder(weapon,m.bearing,[0,0,63],21,88,'z');
  port(weapon,m,[0,0,111],26,m.ice,'z',m.edge);
  return {head,weapon};
}
