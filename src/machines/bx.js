import {group,panel,ellipsoid,loft,box,cylinder,ring,tube,sides,clamp,mix,tau,surface,V,through,patch,hose} from '../model/geometry.js';
import {port,linkage,pivot,bar,strut,shaft,axial,vent,barrel,tooling,metal} from './hardware.js';
import {mountWeapon,handle,e5} from './droidWeapons.js';
import {joint} from './b1Limbs.js';

function head(g,m) {
  const neck=group(g,'Cervical joint',[0,907,-13],[.426,0,0]);
  cylinder(neck,m.under,[0,28,0],23,82);
  for(let i=0;i<5;i++) cylinder(neck,m.bearing,[0,6+i*13,0],24,8);
  ellipsoid(neck,m.black,[0,71,0],[31,31,31]);
  const h=group(g,'BX head',[0,1026,28],[.043,.18,0]);
  const rows=[[-86,16,26,0,41,.81],[-83,24,36,0,35,.85],[-62,37,54,0,23,.92],
    [-35,48,66,0,13],[-8,55,75,0,1],[16,55.8,73,0,0],[37,53,68],[57,47,56],[72,34,41],[80,21,26],[83,9,9]];
  loft(h,m.skin,rows,null,72);
  const skinPoint=(angle,y)=>{
    let i=0;
    while(rows[i+1]&&rows[i+1][0]<y) i++;
    const k=(y-rows[i][0])/(rows[i+1][0]-rows[i][0]);
    const w=mix(rows[i][1],rows[i+1][1],k);
    const d=mix(rows[i][2],rows[i+1][2],k);
    const z=mix(rows[i][4]||0,rows[i+1][4]||0,k);
    return [w*Math.sin(angle),y,z+d*Math.cos(angle)];
  };
  cylinder(h,m.bearing,[0,11,-5],19,123,'x');
  for(const s of sides) {
    cylinder(h,m.edge,[s*62,11,-5],16,5,'x');
    cylinder(h,m.under,[s*64,11,-5],11,4,'x');
    const optic=group(h,'Split illuminator',[s*31,9,60.3],[-.045,s*.773,-s*.44]);
    ellipsoid(optic,m.under,[0,0,0],[13,18,4.93]);
    ellipsoid(optic,m.black,[0,0,1.1],[12,17,4.4]);
    ellipsoid(optic,m.opticGlow,[0,0,2],[9.1,14.5,4.41]);
    tube(optic,m.edge,Array.from({length:17},(_,i)=>{
      const x=(i/8-1)*10.8;
      return [x,s*.51*x,6.56-.025*x*x];
    }),1.44,false,10);
    const cheek=group(h,'Cheek plate');cheek.scale.x=s;
    // Three surfaces meet at the central downward facing grille.
    const rows=[
      [[0,-82,75],[17,-81,72],[24,-73,65],[30,-63,50],[34,-62,28]],
      [[0,-69,79],[19,-63,78],[28,-58,69],[35,-51,56],[40,-52,32]],
      [[0,-41,84],[19,-37,79],[30,-38,69],[40,-36,52],[48,-33,29]],
      [[0,-22,81],[16,-23,79],[29,-28,69],[40,-33,57],[48,-29,31]]
    ];
    patch(cheek,m.edge,rows,.82,5);
    tube(cheek,m.under,rows.at(-1),1.19);
    const seam=[[0,36],[.184,36],[.279,19],[.37,21],[.76,28],[1.28,36],[1.66,34],[2.04,27],[2.3,22]];
    tube(cheek,m.under,Array.from({length:48},(_,i)=>skinPoint(...through(seam,i/47,.17))),1.16);
    tube(cheek,m.under,[[51,34,12],[55,1,13],[52,-17,12],[45,-33,28]],.87);
  }
  const snout=group(h,'Vocoder',[0,-74,76],[.365,0,0]);
  const face=[[-20,-6],[-18,7],[-11,15],[0,19],[12,14],[18,7],[20,-6],[12,-14],[-13,-14]];
  panel(snout,m.under,face,6,2.42);
  panel(snout,m.black,face.map(([x,y])=>[.89*x,.89*y]),4,.93,[0,0,4]);
  for(let j=-1;j<2;j++) {
    box(snout,m.edge,[j*10.32,0,7],[4.1,22-Math.abs(j)*2,3.41],1.3,[0,0,-j*.182]);
  }
  return h;
}
function body(g,m) {
  const h=group(g,'BX chest');
  pivot(h,m,[0,540,-8],42.5,109,m.bearing,0);
  loft(h,m.edge,[[493,27,31],[513,51,43],[552,65,51],[583,67,56],[595,58,44]],null,40);
  loft(h,m.under,[[580,39,40],[621,40,42],[710,50,49],[763,68,53]],null,32);
  for(let j=0;j<7;j++) {
    const r=41+1.64*j;
    loft(h,m.edge,[[583+21*j,r,r,0,-6],[597+21*j,r+7,r+7,0,-6],[603+21*j,r+5,r+3,0,-6]],
      ([x,y,z],{c})=>[x,y-11*Math.abs(c),z],24);
  }
  for(const s of sides) {
    cylinder(h,m.copper,[s*70,542,-9],31,28,'x');
    tube(h,m.gun,[[s*34,577,-14],[s*51,628,-33],[s*55,717,-19],[s*68,763,-15]],7.12,false,12);
    strut(h,m,[s*39,719,6],[s*38,583,6],12.53,.52,m.bearing);
  }
  cylinder(h,m.under,[0,847,-12],37,249,'x');
  loft(h,m.skin,[[710,52,66],[722,72,78],[764,93,91],[820,108,89],[860,110,78],[884,97,71],[902,74,59],[915,49,45]],
    ([x,y,z],{c,j})=>[x,y-clamp(1-j*.32)*42*Math.pow(Math.max(c,0),2.6),z],62);
  loft(h,m.edge,[[685,49,62],[700,67,74],[741,84,82],[779,89,81]],
    ([x,y,z],{c})=>[x,y-17*c*c,z],46);
  loft(h,m.under,[[895,64,52],[908,61,49],[917,49,41]],null,40);
  for(const s of sides) {
    const plate=group(h,'Pectoral panel');
    plate.scale.x=s;
    patch(plate,m.skin,[
      [[1,690,72],[39,729,72],[72,756,64],[87,779,48]],
      [[1,758,98],[43,775,91],[80,796,68],[102,820,41]],
      [[1,841,96],[46,840,90],[89,854,57],[108,872,11]],
      [[1,901,63],[39,895,60],[71,889,51],[97,884,14]]
    ],.74,6);
    tube(plate,m.under,[[0,693,74],[0,762,98],[0,819,98],[0,848,95],[0,901,62]],1.88);
    bar(h,m.under,[s*79,781,-48],[s*51,873,-66],20,19,2.31);
  }
  box(h,m.edge,[0,810,-83],[95,132,29],2.41);
  vent(h,m,[0,822,-98],62,72,8,[0,Math.PI,0]);
  box(h,m.bearing,[0,791,-98],[69,8,9],1.6);
}

function leg(g,m,s) {
  const h=group(g,s<0?'Right leg':'Left leg');
  const hip=[s*96,542,-9],knee=[s*136,287,64+s*46],heel=[s*175,55,-37+78*s];
  ellipsoid(h,m.copper,hip,[36,35,36]);
  const [upper,l]=linkage(h,'Femoral housing',knee,hip);
  strut(upper,m,[0,l-4,0],[0,8,0],23,.36,m.under);
  loft(upper,m.skin,[[53,22,23],[78,25,31],[l-117,32,39],[l-63,36,46],[l-32,34,42],[l-11,32,33],[l+7,28,31],[l+24,24,23]],
    ([x,y,z],{v,c})=>[x,y-clamp((v-.51)*2)*Math.max(0,1-Math.abs(c))*22,z],34);
  bar(upper,m.edge,[s*25,77,1],[s*35,l-40,1],9,26,2.26);
  strut(upper,m,[0,l-74,-36],[0,28,-18],9,.63,m.bearing);
  const [lower,L]=linkage(h,'Shin rail',heel,knee);
  cylinder(lower,m.bearing,[0,L*.49,0],13,L*.97);
  loft(lower,m.skin,[[0,22,19],[47,13,15],[95,15,18],[L-72,24,35],[L-49,26,36],[L-26,24,27],[L,21,17]],null,34);
  strut(lower,m,[0,L-59,-34],[0,2,-15],9.1,.55,m.edge);
  bar(lower,m.edge,[0,12,14],[0,L-42,30],14,11,2);
  for(const p of [hip,knee,heel]) {
    const r=p===hip?32:p===knee?26:21;
    pivot(h,m,p,r,r*1.91,m.edge,0);
    ellipsoid(h,m.copper,[p[0]+s*(r-2),p[1],p[2]],[r*.45,r*.803,r*.803],null,26);
  }
  const foot=group(h,'Gripping foot',heel,[0,s*.225,0]);
  loft(foot,m.edge,[[-50,33,43,0,2,.58],[-41,33,56,0,15,.58],[-8,27,31],[9,23,22]],null,22);
  for(const offset of [-1,0,1]) {
    const toe=group(foot,'Digit',[offset*19,-32,31],[0,.192*offset,0]);
    panel(toe,m.skin,[[-86,-19],[-81,-5],[-45,4],[-18,15],[1,9],[9,-19]],15,1.88,[0,0,0],[0,Math.PI/2,0]);
    box(toe,m.under,[0,-21,41],[17,4,80],.8);
    pivot(toe,m,[0,4,18],9,19,m.edge,0);
  }
  box(foot,m.under,[0,-51,-26],[56,8,34],1.55);
}
function arm(g,m,s,wrist,offhand=false) {
  const a=[s*139,850,-9];
  const b=joint(a,wrist,214,196,[s*.61,-1,-.27]);
  const h=group(g,s<0?'Right arm':'Left arm');
  ellipsoid(h,m.copper,a,[42,43,43]);
  const [upper,l]=linkage(h,'Upper arm',b,a);
  cylinder(upper,m.under,[0,l/2,0],19,l);
  loft(upper,m.skin,[[18,18,19],[44,22,25],[106,27,32],[164,36,41],[l-20,39,46],[l+14,37,41],[l+41,22,27],[l+49,11,14]],
    ([x,y,z],{c,j})=>[x+s*clamp(j*.23)*9,y+(j<3?16*Math.abs(c):j>4?-11*Math.abs(c):0),z],36);
  const exposed=group(upper,'Exposed actuator',[s*23,116,14]);
  ellipsoid(exposed,m.under,[0,0,0],[19,49,24]);
  ellipsoid(exposed,m.copper,[s*3.5,0,1],[19,43,19]);
  strut(upper,m,[-s*19,l-23,0],[-s*17,22,0],11,.5,m.bearing);
  const [fore,L]=linkage(h,'Forearm',b,wrist,[s,0,0]);
  pivot(fore,m,[0,0,0],31,52,m.edge,0).rotation.y=Math.PI/2;
  ellipsoid(fore,m.copper,[0,0,17],[26.3,25.5,22]);
  loft(fore,m.edge,[[14,22,21],[46,28,27],[92,24,22],[L-26,16,16],[L,15,15]],null,26);
  panel(fore,m.skin,[[-30,3],[-27,45],[-17,L-17],[16,L-18],[30,38],[28,8],[17,24],[0,34],[-17,24]],12,2.1,[0,0,23]);
  strut(fore,m,[0,29,-21],[0,L-7,-11],10,.52,m.bearing);
  ellipsoid(h,m.copper,wrist,[18,17,17]);
  if(!offhand) return;
  const hand=group(h,'Claw',wrist,[.023,s*.35,.21*s]);
  box(hand,m.skin,[0,-21,3],[23,39,48],2.3);
  for(let j=-1;j<2;j++) {
    const digit=group(hand,'Finger',[0,-39,j*16]);
    box(digit,m.edge,[-3,-15,0],[14,31,12],2,[0,0,-.24]);
    ellipsoid(digit,m.copper,[-6,-29,0],[7,6,6],null,12);
    box(digit,m.skin,[-13,-39,0],[14,22,12],2.18,[0,0,-.62]);
  }
  box(hand,m.copper,[-17,-26,19],[15,36,12],1.9,[0,0,-.62]);
}

function blade(g,m,guard=false) {
  const h=group(g,'Vibrosword',guard?[-183,625,152]:[-108,632,213],guard?[.425,.054,.488]:[.135,-.106,-.882]);
  cylinder(h,m.stock,[0,0,0],12,151);
  for(let j=0;j<12;j++) ring(h,m.edge,[0,-55+10*j,0],12.49,1.81,'y',20);
  cylinder(h,m.metal,[0,-69,0],16,17);
  cylinder(h,m.bearing,[0,67,0],19,18);
  panel(h,m.gun,[[-42,62],[-19,62],[8,53],[45,67],[34,81],[-40,78]],32,2.21);
  const shape=[[-19,74],[13,74],[16,101],[31,109],[17,443],[-17,489],[-28,469],[-16,428]];
  panel(h,m.pin,shape,7,1.44);
  panel(h,m.gun,[[-19,74],[9,74],[13,109],[22,114],[9,438],[-19,481],[-27,469],[-15,427]],10,1.24);
  for(const s of sides) {
    const blade=group(h,'Fuller',[0,0,s*6.16]);
    panel(blade,m.edge,[[-6,101],[11,127],[1,415],[-12,453]],1.22,.34);
    for(let i=0;i<6;i++) box(blade,m.under,[0,154+i*36,s*1.08],[12,3.8,1.57],.61,[0,0,.52]);
  }
  handle(h,m,[0,0,0]);
  return {weapon:h,right:V(-32,0,17).applyQuaternion(h.quaternion).add(h.position).toArray()};
}

function shield(g,m) {
  // Citadel shield. Six transparent faces rise to a shallow boss at
  // the gripper. The diagonal braces terminate on the hexagonal rim.
  const h=group(g,'Deflector shield',[218,636,228],[.092,.809,-.204]);
  const rim=[[-64,405,0],[64,405,0],[165,0,0],[64,-405,0],[-64,-405,0],[-165,0,0]];
  const inner=[[-31,39,82],[31,39,82],[54,0,82],[31,-39,82],[-31,-39,82],[-54,0,82]];
  const shell=metal('Amber energy field',0xeabc60,.41,.14,.016,0xf3a438);
  shell.emissiveIntensity=.71;
  shell.transparent=true; shell.opacity=.455; shell.depthWrite=false;
  const interpolate=(a,b,t)=>a.map((x,i)=>mix(x,b[i],t));
  for(let i=0;i<6;i++) {
    const j=(i+1)%6;
    const p=rim[i],q=rim[j],a=inner[i],b=inner[j];
    surface(h,shell,3,5,(u,v)=>interpolate(interpolate(p,q,u),interpolate(a,b,u),v));
    bar(h,m.gun,p,q,14,16,2);
    bar(h,m.bearing,a,b,14,17,1.85);
    bar(h,m.black,p,a,10,10,1.6);
    const f=i%3===0?m.bearing:m.under;
    bar(h,f,[p[0],p[1],8],[q[0],q[1],8],9,3,1.15);
    const pin=group(h,'Frame fastener',p);
    cylinder(pin,m.gun,[0,0,0],8,18,'z',8,8);
    cylinder(pin,m.pin,[0,0,9],3.7,2,'z',3.7,8);
  }
  for(const s of sides) {
    bar(h,m.under,[s*34,0,2],[s*50,0,81],17,19,1.9,[0,1,0]);
    bar(h,m.bearing,[s*39,0,-44],[s*39,0,9],19,19,2,[0,1,0]);
  }
  box(h,m.gun,[0,0,-36],[92,18,21],1.73);
  box(h,m.skin,[0,0,-44],[48,43,46],2.4);
  for(let j=-1;j<2;j++)box(h,m.edge,[j*16,9,-30],[12,35,25],1.48);
  box(h,m.gun,[0,0,4],[77,29,26],2.12);
  box(h,m.black,[0,0,52],[65,21,74],2.3);
  box(h,m.edge,[0,0,85],[88,19,11],1.77);
  box(h,m.amber,[0,0,91],[64,6,2],.88);
  return V(0,0,-67).applyQuaternion(h.quaternion).add(h.position).toArray();
}

export function bx(g,m,config) {
  tooling(m,0x555461,0x424653,0x2d3139,.48);
  m.skin.roughness=.54; m.edge.roughness=.51;
  m.gun.roughness=.404; m.metal.roughness=.389;
  m.copper=metal('BX ball joint',0xb27d50,.374,.52,1.04);
  const top=head(g,m);
  body(g,m);
  for(const s of sides) leg(g,m,s);
  const guard=config.offhand==='shield';
  const sword=config.weapon==='blade';
  const {weapon,left,right}=sword?blade(g,m,guard):mountWeapon(g,m,config.weapon,guard?[-187,806,275]:[-64,724,186],guard?[0,-1.26,.038]:[.05,-.391,-.226],guard);
  arm(g,m,-1,right);
  arm(g,m,1,guard?shield(g,m):sword?[212,481,118]:left,sword&&!guard);
  return {head:top,weapon};
}
