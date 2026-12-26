import {bar,port,strut,barrel,axial,vent,pivot,linkage,shaft} from './hardware.js';
import {shoulderCenter} from './b2Body.js';
import {box,sides,cylinder,ring,tube,loft,group,ellipsoid,panel,through,surface,patch,clamp,mix,tau,signedPow,V} from '../model/geometry.js';

// The gun frame runs from the elbow (+Y) to the fist. Local +Z is the
// dorsal surface, even when the arm is brought up into the firing pose.
function fingers(h,m,folded) {
  const hand=group(h,'Manipulator',[0,203,-8],[folded?-1.03:-.13,0,0]);
  pivot(hand,m,[0,0,0],19,61,m.bearing,0);
  panel(hand,m.edge,[[-38,8],[-35,43],[-29,51],[31,51],[37,41],[38,10],[30,-4],[-26,-5]],36,2.41);
  box(hand,m.skin,[0,25,18],[69,37,6],2.39);
  for(const x of [-22,0,22]) {
    const joint=group(hand,'Finger',[x,51,0],[folded?-.947:-.51,0,x*.002]);
    cylinder(joint,m.under,[0,0,0],10.3,19.8,'x',10.3,16);
    box(joint,m.edge,[0,18,0],[18.7,27,22],2.32);
    box(joint,m.skin,[0,19,10],[14,23,4],.8);
    const tip=group(joint,'Distal hinge',[0,34,0],[folded?-1.19:-.89,0,0]);
    cylinder(tip,m.bearing,[0,0,0],9.5,18,'x',9.5,16);
    box(tip,m.edge,[0,15,0],[16,24,19],2.41);
    box(tip,m.under,[0,19,-10],[14,17,4],.91);
  }
  const thumb=group(hand,'Thumb',[27,13,-16],[-.92,0,-.29]);
  pivot(thumb,m,[0,0,0],10,21,m.bearing,0);
  box(thumb,m.edge,[0,16,0],[21,31,23],2.32);
  box(thumb,m.skin,[-7,37,1],[20,26,21],2.24,[.52,0,.67]);
}

function gauntlet(h,m,armed,folded,boost) {
  const bore=armed?23:14;
  loft(h,m.bearing,[[0,32,27],[52,35,30],[127,38,32],[177,36,31],[196,31,20]],null,40);
  const contour=[[16,42,34],[42,47,39],[103,50,48],[148,48,50],[181,43,43],[196,39,32]];
  const cover=(a,t,d=0)=>{
    const [y,w,r]=through(contour,t);
    const x=Math.sin(a),z=Math.cos(a);
    const cut=clamp(z*1.12)**2;
    const start=clamp(1-t*2);
    return [signedPow(x,.86)*(w+d),y+start*37*cut-(armed?56:39)*cut*clamp(t*2-1),signedPow(z,.89)*(r+d)];
  };
  surface(h,m.skin,52,24,(u,v)=>cover(tau*u,v),{wrap:true});
  for(const t of [0,1]) {
    surface(h,m.edge,52,3,(u,v)=>cover(tau*u,t,-v*13),{wrap:true,reverse:t===0});
    tube(h,m.edge,Array.from({length:49},(_,i)=>cover(i*tau/48,t)),1.61);
  }
  for(const s of sides) {
    tube(h,m.under,Array.from({length:12},(_,i)=>cover(s*1.49,i/11,.15)),1.13);
    for(let i=0;i<4;i++) {
      const p=cover(s*1.17,.38+.07*i,0);
      cylinder(h,m.under,p,3.63,3,'x',3.63,12);
    }
  }
  if(boost) {
    const gun=group(h,'Triple wrist blaster',[0,61,51],[-Math.PI/2,0,0]);
    box(gun,m.edge,[0,0,58],[93,42,124],7);
    box(gun,m.skin,[0,-2,64],[96,39,112],5.36);
    box(gun,m.under,[0,0,116],[90,41,15],3.54);
    box(gun,m.black,[0,0,124],[81,29,6],2.24);
    for(const s of [-1,0,1]){
      cylinder(gun,m.bearing,[s*25,0,118],11,21,'z');
      port(gun,m,[s*25,0,127],10.3,m.recess,'z',m.metal);
      for(let k=0;k<3;k++)box(gun,m.under,[s*24,-21,61+13*k],[18,4,5],.76);
    }
    box(gun,m.gun,[0,-16,21],[63,19,35],2.08);
    box(gun,m.edge,[0,-24,24],[49,5,14],1.22);
  } else if(!armed) {
    strut(h,m,[0,32,28],[0,186,28],14.2,.29,m.under);
    box(h,m.edge,[0,155,39],[22,39,9],2.12);
  } else {
    const gun=group(h,'Paired wrist blasters',[0,87,32],[-Math.PI/2,0,0]);
    box(gun,m.bearing,[0,0,49],[56,31,93],2.47);
    for(const s of sides) {
      cylinder(gun,m.black,[s*14,0,63],13.98,88,'z');
      cylinder(gun,m.under,[s*14,0,92],12.6,24,'z');
      cylinder(gun,m.bearing,[s*14,0,107],11.4,13,'z');
      port(gun,m,[s*14,0,112],10.39,m.recess,'z',m.metal);
      for(let i=0;i<5;i++) ring(gun,m.bearing,[s*14,0,73+i*4],13.62,1.15,'z',22);
    }
    box(gun,m.under,[0,-13,47],[35,8,46],1.39);
    box(gun,m.bearing,[0,-17,47],[11,3,36],1.18);
  }
  fingers(h,m,folded);
}

function heavyCannon(h,m,rocket) {
  const c=group(h,rocket?'Arm launcher':'Heavy arm cannon',[0,24,0],[-Math.PI/2,0,0]);
  axial(c,m.skin,[[-27,39,34],[-4,49,51],[42,57,58],[116,57,60],[144,54,55],[152,49,52]],40);
  for(let i=0;i<4;i++) {
    const a=group(c,'Heat shroud',[0,0,0],[0,0,i*Math.PI/2]);
    box(a,m.edge,[0,56,72],[27,13,117],2.31);
    box(a,m.bearing,[0,62,81],[17,4,78],1.83);
    for(let j=0;j<5;j++) box(a,m.under,[0,64,48+j*14],[14,2,5],.71);
  }
  cylinder(c,m.under,[0,0,156],53,13,'z');
  if(rocket) {
    cylinder(c,m.bearing,[0,0,189],48,67,'z');
    for(let j=0;j<6;j++) ring(c,m.edge,[0,0,162+10*j],48,2.6,'z',32);
    cylinder(c,m.under,[0,0,224],51,16,'z');
    port(c,m,[0,0,225],46,m.recess,'z',m.gun);
    ring(c,m.bearing,[0,0,242],23,2,'z');
    for(let i=0;i<8;i++){
      const q=group(c,'Launcher lug',[0,0,207],[0,0,i*Math.PI/4]);
      box(q,m.edge,[0,48,0],[12,9,42],1.37);
    }
  } else {
    for(const s of sides) {
      cylinder(c,m.edge,[s*22,0,175],23,38,'z');
      barrel(c,m,[s*22,0,185],99,17.5,m.gun,1.137);
      for(let i=0;i<8;i++) ring(c,m.bearing,[s*22,0,216+i*4.3],17.23,1.4,'z',20);
    }
    box(c,m.skin,[0,-24,186],[17,19,59],1.62);
    port(c,m,[0,-28,215],8,m.hot);
  }
}

function upperArm(h,m,s,shoulder,elbow) {
  const [arm,len]=linkage(h,'Upper arm',elbow,shoulder);
  const cap=pivot(h,m,shoulder,48,37,m.under,0);
  cap.name='Shoulder bearing';
  const bell=group(cap,'Shoulder shield');
  bell.scale.x=s;
  // A thin, convex shield wraps around the front and back of the joint,
  // with the bearing disk visible through the central recess.
  const shield=[
    [-84,21,18,8],[-66,22,36,13],[-33,19,53,21],[0,17,58,24],
    [29,13,55,23],[48,9,42,19],[62,6,23,13],[66,4,8,6]
  ];
  loft(bell,m.skin,shield.map(([y,x,w,d])=>[y,d,w,x,-4,.86]),
    ([x,y,z],{j,c})=>[x,y+((j<3)?Math.abs(c)*19:0),z],42);
  cylinder(cap,m.under,[s*35,0,0],37.5,9,'x');
  ring(cap,m.skin,[s*38,0,0],35.5,2.3,'x');
  ellipsoid(cap,m.bearing,[s*38,0,0],[8,32.5,32.5]);
  cylinder(cap,m.edge,[s*18,0,0],45,9,'x');
  for(const side of sides) {
    const x=13*side;
    strut(arm,m,[x,14,3],[x,len-21,3],12,.49,m.under);
    strut(arm,m,[0,10,x*1.67],[0,len-17,x*1.67],10.5,.52,m.edge);
  }
  // Rounded upper casting narrows into two visible actuator rails.
  loft(arm,m.skin,[[36,20,25,0,-3,.69],[60,21,28,0,-3,.78],[98,24,31,0,-4],[len-78,28,39],[len-41,30,47],[len-8,28,51],[len+24,25,44],[len+42,18,29],[len+49,12,11]],
    ([x,y,z],{j,c})=>[x,y+Math.abs(c)*clamp((len-50-y)/90)*32,z],40);
  for(const z of [-1,1]) {
    const zz=z*32;
    bar(arm,m.edge,[s*8,19,zz*.82],[s*16,len-39,zz],12,12,2.41);
    strut(arm,m,[s*19,29,zz*.685],[s*23,len-62,zz],6.5,.59,m.under);
  }
  box(arm,m.edge,[s*21,65,0],[12,58,38],2.34);
}

export function b2Arm(g,m,s,config) {
  const raised=s<0?config.posture!=='rest':config.posture==='salvo';
  const armed=s<0||config.posture==='salvo'||config.pack==='boost';
  const heavy=armed&&(config.weapon==='acm'||config.weapon==='ha');
  const h=group(g,s<0?'Right arm':'Left arm');
  const shoulder=shoulderCenter(s);
  // Keep the shoulder-to-elbow casting the same length in every stance.
  const outward=raised?16:21,advance=raised?200:18;
  const elbow=[shoulder[0]+s*outward,shoulder[1]-Math.sqrt(235**2-advance**2-outward**2),shoulder[2]+advance];
  upperArm(h,m,s,shoulder,elbow);
  const aim=raised?[s*187,883,422]:[s*228,540,63];
  const [fore]=linkage(h,'Weapon mount',elbow,aim,raised?[0,1,0]:[s*.951,0,.23]);
  const hinge=pivot(h,m,elbow,39,62,m.edge,0);
  hinge.name='Elbow bearing';
  cylinder(hinge,m.bearing,[s*34,0,0],30,7,'x');
  cylinder(hinge,m.skin,[s*38,0,0],25,4,'x');
  if(heavy) heavyCannon(fore,m,config.weapon==='ha');
  else gauntlet(fore,m,armed,raised,config.weapon==='triple');
  return fore;
}

export function b2Jets(g,m,large) {
  if(large)return twinBoosters(g,m);
  const jets=group(g,'Repulsor unit',[0,900,-118]);
  box(jets,m.under,[0,-6,-26],[159,155,61],5);
  box(jets,m.edge,[0,-2,-54],[122,138,33],4);
  vent(jets,m,[0,0,-72],74,91,11,[0,Math.PI,0]);
  for(const s of sides) {
    const pod=group(jets,'Boost pod',[s*103,5,-43],[-.21,0,-s*.075]);
    pod.scale.set(.82,.72,.87);
    loft(pod,m.edge,[[-117,43],[-83,32],[-35,41],[84,45],[111,35],[129,13]],null,36);
    loft(pod,m.skin,[[-51,44],[-30,50],[50,51],[92,45],[122,28],[135,8]],null,32);
    for(const y of [-67,-55,-41]) ring(pod,m.bearing,[0,y,0],43,3.18);
    cylinder(pod,m.under,[0,-121,0],44,12);
    port(pod,m,[0,-124,0],38,m.black,'-y',m.bearing);
    box(pod,m.under,[0,0,-50],[21,96,9],1.8);
    bar(pod,m.edge,[-s*31,-50,22],[-s*82,-48,50],23,27,1.96);
  }
}

// Twin housings from the orthographic rear equipment view in "The Unknown".
// The common bridge and exhaust rings are visible from below.
function twinBoosters(g,m) {
  const booster=group(g,'Twin dorsal boosters',[0,1010,-174]);
  box(booster,m.under,[0,-61,12],[152,192,126],12.2,[-.13,0,0]);
  box(booster,m.edge,[0,24,-53],[286,97,124],10);
  box(booster,m.skin,[0,38,-66],[352,65,151],7);
  box(booster,m.under,[0,0,-119],[273,17,48],2.37);
  for(let i=-2;i<=2;i++)box(booster,m.under,[i*24,40,-142],[13,46,4],1.2);
  for(const s of sides) {
    const rocket=group(booster,'Rocket nacelle',[s*151,0,-4],[-.044,0,s*.025]);
    loft(rocket,m.edge,[[16,85,103,0,3,.55],[36,93,113,0,0,.52],[78,96,112,0,4,.63],
      [124,88,106,-5*s,6,.71],[175,69,83,-17*s,7,.75],[202,42,47,-35*s,2,.83],[211,19,29,-52*s,-2,.9]],null,52);
    loft(rocket,m.skin,[[52,96,120,0,0,.57],[61,100,124,0,0,.57],[93,97,119,0,0,.62],
      [132,87,110,-9*s,1,.67],[158,79,101,-19*s,0,.7],[186,67,86,-32*s,-1,.75],
      [210,43,55,-49*s,-1,.84],[218,21,26,-64*s,-1,.9]],null,52);
    const cowling=group(rocket,'Outer cowl',[s*89,65,4],[0,s*Math.PI/2,.025]);
    panel(cowling,m.under,[[-96,-4],[-82,34],[-59,76],[-26,91],[9,93],[54,75],[81,48],[96,-5]],17,2.02,[0,0,-6],null,(x,y,z)=>[x,y,z-.00204*x*x-.0067*y*y]);
    ellipsoid(cowling,m.edge,[0,26,-12],[84,60,19],[-.1,-.02,0]);
    for(const d of sides) {
      box(rocket,m.under,[s*6,84,d*120],[61,7,6],1.2);
      box(rocket,m.edge,[-s*36,92,d*110],[9,61,10],1.22);
    }
    const nozzle=group(rocket,'Exhaust throat',[0,28,0]);
    for(const [y,r,l,f] of [[-3,87,19,m.under],[-14,81,9,m.bearing],[-21,74,7,m.black]])cylinder(nozzle,f,[0,y,0],r,l);
    port(nozzle,m,[0,-20,0],58,m.under,'-y',m.bearing);
    ring(nozzle,m.metal,[0,-37,0],39,4);
    for(let j=0;j<16;j++) {
      const vane=group(nozzle,'Turbine',[0,-40,0],[0,j*Math.PI/8,0]);
      box(vane,m.black,[0,0,24],[5,3,23],.4,[0,.53,0]);
    }
    bar(booster,m.edge,[s*131,-12,-47],[s*77,-178,63],31,32,2.18);
    strut(booster,m,[s*141,36,-37],[s*110,-163,79],17,.33,m.under);
  }
}
