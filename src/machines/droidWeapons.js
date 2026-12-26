import {group,V,box,cylinder,ring,tube,ellipsoid,panel,sides,tau} from '../model/geometry.js';
import {bar,shaft,port,vent,barrel,linkage} from './hardware.js';

// The local firing axis is +X. The forward and rear hand mounts are in
// this same frame so wrist coordinates change with the entire assembly.
function ribs(g,m,x0,x1,y,r,n,mat=m.metal) {
  for(let j=0;j<n;j++) cylinder(g,mat,[x0+(x1-x0)*j/(n-1),y,0],r,1.85,'x',r,26);
}
function scope(g,m,x,y,z,len,r) {
  const h=group(g,'Optical sight',[x,y,z]);
  for(const a of [.24,.72]) box(h,m.gun,[len*a,-r-6,0],[12,18,r*1.23],1.2);
  cylinder(h,m.gun,[len/2,0,0],r*.73,len,'x',r*.73,22);
  cylinder(h,m.bearing,[len*.099,0,0],r,len*.19,'x',r,22);
  cylinder(h,m.gun,[len*.83,0,0],r*.73,len*.185,'x',r,22);
  cylinder(h,m.metal,[len*.953,0,0],r,len*.094,'x',r,22);
  port(h,m,[len,0,0],r*.91,m.lens,'x',m.black);
  port(h,m,[0,0,0],r*.82,m.tinted,'-x',m.black);
  cylinder(h,m.metal,[len*.48,r*.74,0],r*.64,r,'y',r*.64,12);
}
function pistolGrip(h,m) {
  panel(h,m.stock,[[-15,-12],[29,-12],[10,-45],[4,-81],[-27,-81],[-17,-43]],21,1.72);
  box(h,m.gun,[-11,-79,0],[35,9,27],1.55);
  for(const s of sides) {
    box(h,m.black,[-8,-50,s*11.6],[20,48,2],.78,[0,0,-.218]);
    for(let i=0;i<6;i++)box(h,m.gun,[-13+1.5*i,-69+i*7,s*13],[16,3,1.5],.51);
  }
  tube(h,m.gun,[[10,-53,0],[38,-53,0],[46,-40,0],[49,-21,0]],3.5);
  tube(h,m.metal,[[23,-17,0],[19,-34,0],[24,-38,0]],2.5);
}
export function e5(g,m,heavy=false,marksman=false) {
  const h=group(g,heavy?'E-5C blaster':marksman?'E-5s sniper rifle':'E-5 blaster rifle');
  pistolGrip(h,m);
  cylinder(h,m.gun,[-5,2,0],19,169,'x');
  for(const [x,w,r,f] of [[-90,11,22,m.bearing],[-79,8,20,m.black],[-58,18,20,m.gun],[-10,19,23,m.metal],[66,11,22,m.gun]]) cylinder(h,f,[x,2,0],r,w,'x',r,28);
  port(h,m,[-96,2,0],16,m.black,'-x',m.gun);
  panel(h,m.gun,[[-59,-5],[-52,-18],[-21,-21],[3,-25],[77,-19],[83,10],[46,22],[-38,21]],38,1.46);
  box(h,m.black,[21,23,0],[139,8,22],1.5);
  box(h,m.bearing,[36,-7,0],[78,34,49],1.81);
  for(const s of sides) {
    const z=25*s;
    box(h,m.gun,[31,-3,z],[55,19,4],1);
    box(h,m.black,[32,-3,z+2.2*s],[36,9,2.14],.8);
    box(h,m.metal,[42,-3,z+3*s],[18,5,1.8],.46);
    for(const x of [-26,-15,6,62]) cylinder(h,m.metal,[x,10,z],2.3,4,'z',2.3,12);
    box(h,m.metal,[-36,-2,s*20],[12,19,4],.91);
    bar(h,m.bearing,[-66,12,s*11],[-25,32,s*11],6,4,1,[0,0,1]);
  }
  box(h,m.gun,[-59,-30,6],[28,50,33],1.46,[0,0,.115]);
  for(let i=0;i<4;i++) box(h,m.metal,[-63+5*i,-32,23],[2.39,36,1.71],.3,[0,0,.115]);
  cylinder(h,m.black,[139,1,0],15,160,'x');
  if(heavy) {
    box(h,m.bearing,[101,0,0],[69,48,54],1.88);
    cylinder(h,m.gun,[212,1,0],26,183,'x');
    ribs(h,m,120,147,1,28,5);
    for(let i=0;i<10;i++) {
      const p=group(h,'Barrel vent',[0,1,0],[i*Math.PI/5,0,0]);
      for(let j=0;j<6;j++) box(p,m.recess,[170+j*23,26,0],[17,1.5,8],.74);
    }
    for(const x of [155,292,300]) cylinder(h,m.bearing,[x,1,0],27,4,'x');
    barrel(h,m,[298,1,0],65,12,m.gun,1.28).rotation.y=Math.PI/2;
    box(h,m.gun,[164,-31,0],[80,12,28],1.2);
    box(h,m.stock,[172,-57,0],[22,49,22],2);
    box(h,m.gun,[172,-80,0],[27,7,26],1);
    vent(h,m,[101,0,28],42,26,5,undefined,m.metal);
    scope(h,m,-67,40,0,123,10);
    panel(h,m.stock,[[-83,-10],[-98,-24],[-157,-63],[-179,-65],[-179,6],[-91,13]],22,2.3);
    return;
  }
  // Narrow top gas tube, vented fore-end and projecting flash hider.
  box(h,m.gun,[125,-3,0],[112,32,35],2.25);
  cylinder(h,m.metal,[104,26,0],7,251,'x');
  cylinder(h,m.gun,[58,26,0],9.6,115,'x');
  box(h,m.gun,[131,12,0],[51,19,18],1.2);
  ribs(h,m,73,98,1,20,5);
  for(const s of sides) {
    box(h,m.stock,[150,-2,s*18],[83,24,6],1.1);
    for(let j=0;j<4;j++) box(h,m.recess,[120+j*19.5,3,s*21],[13,7,2],.83);
    bar(h,m.metal,[125,-15,s*15],[181,-15,s*15],2.5,4,.48);
  }
  cylinder(h,m.gun,[203,1,0],18,34,'x');
  box(h,m.gun,[217,15,0],[14,29,19],1);
  cylinder(h,m.black,[222,26,0],9.8,28,'x');
  port(h,m,[236,26,0],9.2,m.tinted,'x',m.gun);
  barrel(h,m,[213,1,0],marksman?192:64,12.8,m.gun,1.26).rotation.y=Math.PI/2;
  ribs(h,m,229,249,1,14.5,4);
  if(marksman) {
    scope(h,m,-72,49,0,193,16);
    ribs(h,m,314,363,1,14,9);
    box(h,m.gun,[64,34,0],[91,12,20],1.35);
    cylinder(h,m.metal,[328,1,0],14.1,12,'x');
  } else {
    box(h,m.gun,[-34,30,0],[32,9,16],1.17);
    cylinder(h,m.black,[-48,34,0],6.41,11,'z');
  }
}

export function launcher(g,m) {
  const h=group(g,'E-60R launcher');
  cylinder(h,m.gun,[32,0,0],47.5,529,'x');
  for(const [x,w,r,f] of [[-233,20,51,m.bearing],[-218,9,54,m.black],[-171,77,50,m.metal],
    [-65,127,53,m.gun],[13,20,52,m.black],[118,172,49.5,m.bearing],[209,22,52,m.gun],[257,76,45,m.black]]) {
    cylinder(h,f,[x,0,0],r,w,'x',r,42);
  }
  for(let i=0;i<10;i++) {
    const a=group(h,'Cooling fin',[0,0,0],[tau*i/10,0,0]);
    box(a,m.gun,[125,50,0],[158,6,12],1.37);
    box(a,m.black,[-171,50,0],[61,3,17],.86);
    box(a,m.metal,[242,44,0],[21,4,12],.8);
  }
  ribs(h,m,274,292,0,46,4);
  port(h,m,[289,0,0],43,m.recess,'x',m.bearing);
  port(h,m,[-236,0,0],42,m.recess,'-x',m.bearing);
  box(h,m.black,[59,-47,0],[204,19,35],2.4);
  for(const x of [0,142]) {
    box(h,m.gun,[x,-84,0],[24,74,22],1.74);
    box(h,m.bearing,[x,-122,0],[32,8,28],1.5);
    for(let i=0;i<5;i++) box(h,m.stock,[x,-74-i*9,0],[28,6,24],1);
  }
  panel(h,m.gun,[[-121,38],[-108,70],[59,70],[75,38],[51,38],[44,58],[-91,58],[-96,38]],19,2.15);
  box(h,m.gun,[132,56,0],[95,31,34],2);
  scope(h,m,-104,22,50,143,13);
  box(h,m.bearing,[-38,0,46],[51,35,22],2);
  cylinder(h,m.metal,[-38,0,60],13,8,'z');
  port(h,m,[-38,0,64],9,m.light);
}

function digit(g,m,knots,r,mat=m.skin) {
  for(let i=1;i<knots.length;i++) {
    bar(g,mat,knots[i-1],knots[i],2*r,1.8*r,1.14,[1,0,0]);
    const p=knots[i-1];
    ellipsoid(g,m.edge,p,[r*1.15,r*1.15,r*1.15],null,12);
  }
}
// Mechanical clasp for a vertical handle. The rear face meets the wrist.
export function handle(g,m,p,side=1) {
  const h=group(g,'Manipulator',p);
  box(h,m.skin,[-14,0,side*13],[29,42,14],1.66);
  box(h,m.edge,[-24,1,side*14],[17,40,14],2);
  for(let i=0;i<3;i++) {
    const y=(i-1)*14.5;
    digit(h,m,[[-10,y,side*16],[10,y,side*17],[19,y,side*11],[19,y,-side*7],[11,y,-side*13]],5.38);
  }
  digit(h,m,[[-23,14,side*11],[-22,14,-side*8],[-8,10,-side*16],[6,5,-side*16]],5.6);
  return h;
}

export function cradle(g,m,x,y=0) {
  const h=group(g,'Support claw',[x,y,0]);
  box(h,m.skin,[0,-27,-12],[53,15,27],2.16);
  box(h,m.edge,[0,-29,-26],[45,14,16],2);
  for(let i=0;i<3;i++) {
    const q=(i-1)*17;
    digit(h,m,[[q,-26,-3],[q,-25,14],[q,-16,24],[q,2,25],[q,10,20]],5.78);
  }
  digit(h,m,[[22,-26,-14],[26,-21,-24],[21,1,-25],[12,7,-21]],6.37);
  return h;
}
export function mountWeapon(g,m,type,at,angles,single=false) {
  const heavy=type==='e5c',rocket=type==='e60r';
  const weapon=group(g,rocket?'Launcher':'Blaster',at,angles);
  if(rocket) launcher(weapon,m);
  else e5(weapon,m,heavy,type==='e5s');
  handle(weapon,m,rocket?[0,-91,0]:[-6,-51,0]);
  if(rocket||heavy) handle(weapon,m,rocket?[142,-91,0]:[172,-57,0],-1);
  else if(!single) cradle(weapon,m,153);
  const world=p=>V(...p).applyQuaternion(weapon.quaternion).add(weapon.position).toArray();
  const right=world(rocket?[-32,-93,13]:[-37,-54,13]);
  const left=world(rocket?[121,-91,-18]:heavy?[149,-57,-19]:[153,-30,-39]);
  return {weapon,right,left};
}
