import {group,V,panel,ellipsoid,box,loft,ring,cylinder,clamp,through,mix,tube,sides,patch,surface,tau} from '../model/geometry.js';
import {tooling,linkage,pivot,bar,port,strut,shaft,metal,vent} from './hardware.js';
import {magnaHead,magnaFabric} from './magnaHead.js';
import {joint} from './b1Limbs.js';
import {handle} from './droidWeapons.js';

function torso(g,m) {
  const b=group(g,'Body frame');
  pivot(b,m,[0,559,-26],42.3,163,m.under,1);
  loft(b,m.skin,[[489,34,38,0,-4],[503,51,55,0,-2],[553,71,73,0,-10],[587,80,66,0,-8],[604,61,60,0,-11]],null,52);
  loft(b,m.under,[[558,43,47],[612,48,54],[683,57,54],[727,78,63],[806,110,77]],null,32);
  for(let i=0;i<8;i++) {
    const y=588+i*19;
    const r=59+i*i*.59;
    loft(b,m.bearing,[[y-7,r-7,55],[y,r,64],[y+7,r,65]],null,32);
  }
  for(const s of sides) {
    tube(b,m.black,[[s*41,582,-12],[s*58,633,-35],[s*63,708,-20],[s*73,789,-41]],11.2);
    strut(b,m,[s*52,735,17],[s*42,579,26],13,.38,m.gun);
  }
  loft(b,m.skin,[[655,50,58],[685,75,71],[751,110,87],[790,128,99],[842,135,87],[885,116,68],[902,62,47]],null,48);
  cylinder(b,m.under,[0,838,0],43,300,'x');
  for(const s of sides) {
    const plate=group(b,'Armored pectoral');plate.scale.x=s;
    const top=[[3,893,61],[43,893,61],[82,881,54],[119,864,43],[132,845,9]];
    const bottom=[[8,742,88],[43,759,93],[79,776,78],[115,813,57],[130,811,16]];
    const arr=[bottom,[[4,785,104],[49,786,102],[82,814,91],[119,822,59],[136,823,14]],[[2,846,87],[48,856,94],[80,857,81],[121,844,59],[137,839,14]],top];
    patch(plate,m.skin,arr,.92,5);
    tube(plate,m.under,bottom,2.3);
    tube(plate,m.bearing,[[8,684,72],[29,732,87],[26,797,104],[21,851,91],[32,887,70]],3.47);
    tube(plate,m.edge,[[76,652,-29],[95,714,-55],[105,782,-70],[116,846,-56]],8.8);
  }
  for(let j=-3;j<=3;j++) {
    const x=j*8;
    bar(b,m.under,[x,594,53],[x,704,74],5.27,11,1.31);
  }
  const light=group(b,'Secondary receptor',[0,705,83],[-.036,0,0]);
  cylinder(light,m.under,[0,0,0],34,27,'z');
  cylinder(light,m.bearing,[0,0,14],29,8,'z');
  cylinder(light,m.black,[0,0,19],24,7,'z');
  ring(light,m.redGlass,[0,0,24],18,4,'z',42);
  ellipsoid(light,m.redGlass,[0,0,24],[16,16,7]);
  ellipsoid(light,m.hot,[0,0,30],[8.4,8.4,2.41]);
  vent(b,m,[0,803,-99],77,55,8,[0,Math.PI,0]);
  return b;
}

function limb(g,m,s) {
  const h=group(g,s<0?'Right leg':'Left leg');
  const hip=[s*95,554,-17],knee=[s*143,293,58+s*44],heel=[s*193,61,-42+74*s];
  pivot(h,m,hip,41,43,m.bearing);
  const [thigh,l]=linkage(h,'Upper leg',knee,hip);
  cylinder(thigh,m.under,[0,l*.5,0],30,l);
  loft(thigh,m.skin,[[37,21,30],[67,29,37],[131,37,46],[l-77,42,54],[l-43,45,57],[l-4,41,49],[l+24,32,38],[l+38,22,22]],
    ([x,y,z],{c,j})=>[x,y+((j<2?18:j>=5?-29:0)*(1-Math.abs(c))),z],40);
  strut(thigh,m,[s*24,l-55,-29],[s*19,9,-24],10.37,.48,m.under);
  strut(thigh,m,[-s*34,l-22,-22],[-s*23,45,-14],13.2,.5,m.gun);
  bar(thigh,m.edge,[s*34,94,-13],[s*46,l-38,0],9,13,1.97);
  pivot(h,m,knee,36,64,m.under,2);
  const [shin,d]=linkage(h,'Lower leg',heel,knee);
  cylinder(shin,m.black,[0,d*.5,0],24,d);
  strut(shin,m,[0,d-22,-23],[0,8,-20],16,.54,m.gun);
  loft(shin,m.skin,[[24,24,25],[64,21,24],[127,27,31],[d-69,34,42],[d-47,36,39],[d-31,32,33]],
    ([x,y,z],{j,c})=>[x,y+(j>3?35*Math.max(c,0):0),z],40);
  for(const side of sides) {
    bar(shin,m.bearing,[side*19,13,12],[side*21,d-88,13],9.4,14,1.71);
    strut(shin,m,[side*22,22,7],[side*27,112,2],7,.31,m.edge);
  }
  loft(shin,m.edge,[[d-55,31,21,0,31],[d-16,32,23,0,35],[d+11,28,15,0,36],[d+29,19,10,0,30]],null,32);
  pivot(h,m,heel,27,55,m.edge,1);
  const foot=group(h,'Walk pad',heel,[0,.215*s,0]);
  loft(foot,m.skin,[[-55,34,64,0,29,.65],[-46,35,69,0,28,.58],[-25,35,64,0,24,.71],[-2,29,39,0,4],[10,25,27]],null,36);
  box(foot,m.under,[0,-57,26],[65,8,128],1.7);
  for(const side of sides) {
    const toe=group(foot,'Toe plate',[s*side*19,-25,98],[0,s*side*.085,0]);
    panel(toe,m.skin,[[-52,-29],[-54,-16],[-21,0],[-4,3],[23,0],[35,-15],[32,-29]],28,2.03,[0,0,0],[0,Math.PI/2,0]);
    box(toe,m.bearing,[0,-32,19],[31,8,68],1.9);
    ring(toe,m.edge,[0,-10,-17],11.21,2.18,'x',22);
  }
}
export function electrostaff(g,m,hot) {
  const staff=group(g,'Electrostaff',[0,610,216],[.053,-.154,-.81]);
  cylinder(staff,m.gun,[0,0,0],9.74,1210);
  cylinder(staff,m.black,[0,0,0],11,399);
  for(const s of sides) {
    const e=group(staff,'Emitter',[0,0,0],[0,0,s<0?Math.PI:0]);
    cylinder(e,m.bearing,[0,225,0],12.47,143);
    for(let i=0;i<9;i++) ring(e,m.under,[0,162+i*14,0],12.5,1.3,'y',18);
    for(const [y,r,h,mat] of [[304,14,10,m.gun],[387,14,12,m.bearing],[429,19,66,m.edge],[456,22,19,m.bearing],[533,17,143,m.metal],[603,22,23,m.edge],[625,15,31,m.gun],[667,10,70,m.bearing],[698,13,8,m.edge]]) {
      cylinder(e,mat,[0,y,0],r,h,'y',r,24);
    }
    for(let j=0;j<8;j++) {
      const a=group(e,'Electrode',[0,0,0],[0,tau*j/8,0]);
      panel(a,m.gun,[[12,427],[21,417],[39,467],[23,494],[17,477]],9,1.53);
      bar(a,m.bearing,[17,502,0],[19,582,0],11,12,1.91);
      panel(a,m.gun,[[12,568],[34,612],[22,609],[15,654],[9,620]],7,1.37);
    }
    if(!hot) continue;
    for(let i=0;i<4;i++) {
      const nodes=[];
      for(let j=0;j<=22;j++) {
        const t=j/22;
        const a=t*8+i*1.57+Math.sin(t*33+i)*.53;
        const r=20+Math.sin(t*Math.PI)*(18+9*Math.sin(t*29+13*i)+13*Math.sin(t*93+6*i));
        nodes.push([Math.sin(a)*r,448+t*168+Math.sin(j*8)*5,Math.cos(a)*r]);
      }
      tube(e,m.arc,nodes,2.32,false,7);
      if(i===1||i===3) tube(e,m.spark,nodes.map(([x,y,z])=>[x*1.04,y,z*1.04]),1.54,false,6);
    }
  }
  return staff;
}
function arm(g,m,s,staff) {
  const h=group(g,s<0?'Right arm':'Left arm');
  const hand=group(staff,'Staff grip',[0,s*178,0],[0,s<0?-.961:1.38,0]);
  const grip=handle(hand,{...m,skin:m.edge,edge:m.bearing},[0,0,0],s<0?-1:1);
  grip.scale.set(1.21,1.32,1.24);
  const wrist=V(-26,1,s*13).applyQuaternion(hand.quaternion).add(hand.position).applyQuaternion(staff.quaternion).add(staff.position);
  const a=[s*163,844,-8],w=wrist.toArray();
  const b=joint(a,w,226,207,[s*1.23,-.94,-.62]);
  ellipsoid(h,m.bearing,a,[46,47,45]);
  const [upper,l]=linkage(h,'Brachial armor',b,a);
  cylinder(upper,m.black,[0,l/2,0],28,l);
  loft(upper,m.skin,[[19,21,24],[44,28,33],[103,37,43],[l-52,43,51],[l-13,46,54],[l+13,43,49],[l+37,29,36],[l+48,15,16]],null,40);
  strut(upper,m,[-s*26,l-46,-25],[-s*11,17,-21],13,.35,m.bearing);
  bar(upper,m.edge,[s*25,34,19],[s*37,l-41,29],8,9,1.62);
  pivot(h,m,b,28,54,m.under,1);
  const [fore,len]=linkage(h,'Tapered vambrace',b,w);
  strut(fore,m,[0,17,0],[0,len,0],22,.36,m.bearing);
  loft(fore,m.skin,[[16,28,27],[63,39,34],[117,37,35],[len-27,26,31],[len-8,23,24]],
    ([x,y,z],{j,c})=>[x,y+(j>2?-27*Math.max(-c,0):0),z],38);
  strut(fore,m,[-s*24,34,-18],[-s*18,len-28,-17],8,.4,m.bearing);
  ellipsoid(h,m.bearing,w,[19,19,18]);
}
export function magna(g,m,c) {
  tooling(m,0x535868,0x88898b,0x313137,.64);
  m.skin.roughness=.487;
  m.cloak=metal('Dusty linen',0xc2b5a5,.94,.02,1.49);m.cloak.userData.cloth=true;
  m.hem=metal('Woven edging',0x9c9288,.88,.03,1.08);
  m.braid=metal('Border thread',0x464c44,.84,.02,1);
  m.redGlass=metal('Crimson lens',0x76161d,.24,.51,.24,0x811220);
  m.arc=metal('Ionized plasma',0xaa26ff,.21,.17,0,0x8e1aff);
  m.arc.emissiveIntensity=3.435;
  m.spark=metal('Arc core',0xffffff,.11,0,0,0xe2beff);
  m.spark.emissiveIntensity=4.42;
  const head=magnaHead(g,m,c);
  torso(g,m);
  const weapon=electrostaff(g,m,c.weapon!=='staff');
  for(const s of sides) {
    arm(g,m,s,weapon);
    limb(g,m,s);
  }
  if(c.mantle==='cloak') magnaFabric(g,m);
  return {head,weapon};
}
