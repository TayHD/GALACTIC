import {diveSuit} from './dive.js';
import {desertVest} from './desert.js';
import {thermalVest} from './thermal.js';
import {marineVest} from './marineKit.js';
import {scoutTorso} from './scoutArmor.js';
import {flightTorso} from './flightSuit.js';
import {groove,latch,over,raised,seat,studs} from './plates.js';
import {group,loft,box,panel,cylinder,ring,tube,surface,sides,tau,insetScrew,bell,clamp,mix,signedPow} from './geometry.js';

// The breastplate is a single continuous shell between the neck opening
// and a cut line which rises to a point above the sternum.
function breastplate(g,m) {
  const sections=[
    [101,85,0,-5],[108,100,0,-3],[115.5,110,0,6],[115.4,110,.04,9.5],
    [110,106,.23,9],[104,100,.46,6],[96,91,.65,3],[85,79,.82,2],
    [76,66,.934,1],[67,56,1,0],[61,51,1.01,-1],[54,48,1.01,-2],[52,47,1,-6]
  ];
  const vertex=(a,j,offset=0)=>{
    const [w,d,t,b]=sections[j], s=Math.sin(a),c=Math.cos(a),side=Math.abs(s);
    const f=Math.max(0,c), back=Math.max(0,-c);
    const x=w*signedPow(s,.97);
    const notch=13*clamp(1-Math.abs(x)/13);
    const low=781+f*45+notch*f + back*15;
    const high=927-20*f**5-9*back**3;
    const y=mix(low,high,t)+b;
    const z=(d+offset)*signedPow(c,.92)+4-7*back - f*bell(x,2.25)*2.3 +
      f*(1-Math.pow(t,2))*3.8*bell(x,46);
    const socket=11*bell(t-.65,.4)*side**6;
    return [x-socket*s,y,z];
  };
  const plastron=over(surface(g,m.armor,120,sections.length-1,(u,v,i,j)=>vertex(u*tau,j),{wrap:true}),120);
  // The front and back halves close along the flank.
  for(const s of sides)tube(g,m.gasket,[1,2,3,4,5,6].map(j=>vertex(s*1.66,j,.3)),1.15,false,6,2);
  // Fine dark join along the folded central ridge.
  tube(g,m.gasket,sections.slice(2,11).map((_,j)=>vertex(0,j+2,.2)),.8,false,5,1);
  // A joint follows the hem, front and back, and a stiff band rings the
  // neck. The band stops where the shoulder bridges cross it.
  groove(g,m,plastron,t=>[-1.42+2.84*t,4.05],36);
  groove(g,m,plastron,t=>[Math.PI-1.3+2.6*t,4.05],22);
  for(const [from,to] of [[-.72,.72],[Math.PI-.72,Math.PI+.72]])
    raised(g,m.armor,plastron,[from,to],[8.7,10.4],{height:2,nu:18,nv:2,bevel:.16,cut:.2});
  studs(g,m,plastron,[[-1.12,3.7],[1.12,3.7],[-.98,7.2],[.98,7.2],[2.3,3.7],[-2.3,3.7]],2.4);
  for(const s of sides)for(const row of [3.6,5.1])latch(g,m,plastron,s*1.66,row,{w:19,h:9.5});
  for (const s of sides) {
    const strap=group(g,'Shoulder bridge',[s*62,919,-1],[0,0,-s*.12]);
    loft(strap,m.edging,[[-13,15,40],[0,16,47],[5,16,43],[7,14,39]],null,44);
    box(strap,m.armor,[0,4,-2],[24,6,72],2.5);
    for (const z of [-28,27]) box(strap,m.gasket,[0,7,z],[21,1.3,4],.4);
    box(strap,m.edging,[0,7,0],[18,3,20],1);
    box(strap,m.gasket,[0,8.4,0],[12,1.4,7],.4);
  }
  for (let k=0;k<2;k++) {
    const p=vertex(-.748,4);
    const vents=group(g,'Identification slot',[p[0],p[1]+k*5-3,p[2]+k*-1+1],[-.17,-.69,.27]);
    box(vents,m.inlay,[0,0,0],[14,4,2.3],.85);
    box(vents,m.recess,[0,.2,1.2],[12,2.3,1.6],.64);
  }
}

function discInsert(unit,m) {
  const plate=group(unit,'Disc insert',[0,0,17]);
  box(plate,m.armor,[0,0,-2],[117,73,4],1.1);
  const rotor=group(plate,'Ventilator',[-26,0,0]);
  cylinder(rotor,m.inlay,[0,0,1],22,3,'z');
  ring(rotor,m.edging,[0,0,3],20,1.4,'z');
  cylinder(rotor,m.armor,[0,0,4],18.5,4,'z',17.6);
  for(const x of [13,38]) {
    box(plate,m.inlay,[x,0,1],[15,44,3],1.5);
    box(plate,m.armor,[x,0,4],[13,41,5],1.2);
  }
}

// Battlefront II Assault turnaround. The shallow drafted
// walls meet the curved back at the base and a flat gasket at the aperture.
function backPlate(g,m,config) {
  const unit=group(g,'Life support unit',[0,841,-97],[-.072,Math.PI,0]);
  unit.scale.set(1.065,1.055,1);
  if(config.pack==='specialist') {
    // The vertical cell replaces the raised back unit. The scalloped
    // mounting plate seats against the cuirass, below the pack cutout.
    panel(unit,m.armor,[[-64,26],[-48,46],[47,46],[63,26],[55,-26],
      [39,-48],[-38,-48],[-55,-26]],23,2.5,[0,0,-4],null,
      (x,y,z)=>[x,y,z-.0041*x*x]);
    box(unit,m.edging,[0,-14,11],[83,91,26],4.1);
    return;
  }
  const rim=(w,h,z)=>[[-w,-h,z],[w,-h,z],[w,h,z],[-w,h,z]];
  const bottom=[[-73,-90,-13],[73,-90,-13],[79,61,-10],[-79,61,-10]], top=rim(63,41,21), inside=rim(58,36,21);
  const draw=(a,b,mat)=>{
    for(let i=0;i<4;i++) {
      const j=(i+1)%4;
      surface(unit,mat,16,4,(u,v)=>a[i].map((n,k)=>{
        const p=mix(n,a[j][k],u), q=mix(b[i][k],b[j][k],u);
        const seat=a===bottom&&k===2?-.0046*mix(a[i][0],a[j][0],u)**2:0;
        return mix(p+seat,q,v);
      }));
    }
  };
  draw(bottom,top,m.armor);
  draw(top,inside,m.edging);
  draw(inside,rim(58,36,17),m.gasket);
  // Corner bolts, two stiffeners down each cheek and a lifting bar on top.
  for(const x of sides) {
    for(const y of sides)cylinder(unit,m.graphite,[x*60.4,y*38.4,20.6],2,2.4,'z',1.8,8);
    for(const y of [-30,0,30]) {
      const rib=group(unit,'Cheek rib',[x*(69.6+(y<0?1:0)*2),y-3,6.4],[0,x*.52,0]);
      box(rib,m.armor,[0,0,0],[24,9,4],1.2);
      box(rib,m.gasket,[0,0,2],[15,2.2,1],.3);
    }
    cylinder(unit,m.edging,[x*24,51.5,9],3.4,9,'y',3.4,12);
  }
  cylinder(unit,m.edging,[0,56,10],3,54,'x',3,14);
  box(unit,m.edging,[0,-62,1.6],[62,12,5],1.4,[-.62,0,0]);
  for(let i=-3;i<=3;i++)box(unit,m.gasket,[i*8,-61,4.6],[4,8,1.4],.4,[-.62,0,0]);
  if(config.backplate==='disc')return discInsert(unit,m);
  const slots=config.backplate==='slots';
  const plate=group(unit,'Four-port insert',[0,0,17]);
  box(plate,m.gasket,[0,0,-2],[117,73,3],1);
  box(plate,m.shell,[0,0,-.8],[114,70,2],.9);
  for(const x of [-39,-13,13,39]) {
    const port=group(plate,'Breather',[x,18,.25]);
    cylinder(port,m.recess,[0,0,0],8.35,1.2,'z',8.5,32);
    ring(port,m.edging,[0,0,.55],8.5,.82,'z',32);
    if(slots)continue;
    for(let i=-3;i<=3;i++) {
      const h=2*Math.sqrt(65-4*i*i);
      box(port,m.gun,[2*i,0,.85],[.66,h,.53]);
      box(port,m.gun,[0,2*i,1],[h,.62,.46]);
    }
  }
  if(slots) {
    for(const x of [-25,25]) {
      const count=x<0?2:3;
      for(let i=0;i<count;i++)box(plate,m.moulding,[x,-4-26*(i+.5)/count,.71],[42,22/count,1.7],.7);
    }
    return;
  }
  for(const y of [-10,-25]) {
    box(plate,m.recess,[-27,y,.53],[39,11,1.28],.55);
    for(const x of [-46.5,-7.5])cylinder(plate,m.recess,[x,y,.53],5.5,1.23,'z',5.5,18);
    for(let i=-5;i<=5;i++)box(plate,m.edging,[-27+i*3.56,y,1.47],[2.35,11,1.3],.39);
  }
  for(const x of [12,45]) {
    box(plate,m.recess,[x,-17,.54],[11,29,1.32],.5);
    for(let i=0;i<7;i++)box(plate,m.edging,[x,-29+i*4,1.32],[11,1.87,1.37],.32);
  }
  for(const y of [-27,-17,-7])
    panel(plate,m.edging,[[-10,-4],[-5,3],[5,3],[10,-4]],2,.72,[28.5,y,1.6]);
}

function abdomen(g,m) {
  const ab=group(g,'Abdominal plates');
  loft(ab,m.gasket,[[614,92,63],[653,88,57],[681,88,58],[728,96,66],[761,102,73]]);
  const waistPlate=loft(ab,m.armor,[
    [638,92,65],[660,93,65.5],[681,94,66.5],[702,96,68],[722,100,73],[742,104,78],[758,105,79]
  ],([x,y,z],{c})=>[x,y,z+clamp(c)*(-2*bell(x,15)+4*bell(Math.abs(x)-25,15))],80);
  for (const s of sides) {
    const half=group(ab,'Oblique');
    half.scale.x=s;
    // Dark channels separate a center plate from the two tapered straps.
    panel(half,m.gasket,[[11,652],[11,741],[42,741],[37,686],[36,652]],2,.6,[0,0,68],null,
      (x,y,z)=>[x,y,z+Math.max(0,y-684)*.17-(x-12)*.12]);
    panel(half,m.armor,[[17,654],[18,696],[23,737],[37,737],[32,686],[31,654]],6,1,[0,0,69.5],null,
      (x,y,z)=>[x,y,z+Math.max(0,y-684)*.17-(x-12)*.12]);
    for (let k=0;k<3;k++) {
      const x=24+k*.6,y=668+k*11;
      cylinder(half,m.graphite,[x,y,72.6+Math.max(0,y-684)*.17],2.7,2,'z',2.7,14);
    }
    for (let k=0;k<3;k++) {
      const y=663+k*12;
      box(half,m.gasket,[91.5+k*.5,y,-1],[5,6,40],1.2);
    }
  }
  // Side lames over the undersuit.
  const waistForm=over(waistPlate,80);
  for(const s of sides)for(const row of [1.15,2.1,3.05,3.95])
    groove(ab,m,waistForm,t=>[s*(.66+.86*t),row],10,.95);
  loft(ab,m.edging,[[653,90,63],[659,92.5,64.5],[665,93,65]],null,68);
  for (const y of [663,678]) box(ab,m.inlay,[0,y,66],[20,2.4,3],.6);
  // Main wraparound cuirass, with a concave hem at the sides.
  const cuirass=loft(g,m.armor,[
    [705,94,73],[710,102.5,80.5],[713,104.5,83.5],[730,108,87.5],
    [758,112.5,92.5],[786,114,96],[811,109,97],[846,101,92],[886,83,68],[908,58,50]
  ],([x,y,z],{j,s,c})=>{
    const front=clamp(c),rear=clamp(-c);
    const lip=clamp(1-j/5);
    // The second chest shell runs to the waist on both flanks. It opens
    // higher under the sternum and is relieved under the life support unit.
    const arch=36*front**4+12*rear**4;
    const relief=clamp((rear-.54)*3)*clamp((805-y)/32);
    return [x,y+lip*(arch-9*s*s),z+3*c+8*relief];
  },108);
  // Layered flanks: a guard over each side, a joint above the hem.
  const trunk=over(cuirass,108);
  groove(g,m,trunk,t=>[-1.36+2.72*t,2.9],34);
  for(const s of sides) {
    raised(g,m.armor,trunk,[s<0?-1.5:1.1,s<0?-1.1:1.5],[3.15,4.95],{height:2.2,nu:8,nv:7,bevel:.13,cut:.16});
    studs(g,m,trunk,[[s*1.17,3.34],[s*1.43,3.34],[s*1.17,4.76],[s*1.43,4.76],[s*.62,3.15]],2.3);
    for(const row of [3.5,4.6])latch(g,m,trunk,s*1.63,row,{w:18,h:9});
  }
  const shell=cuirass.geometry.attributes.position;
  for(const i of [28,80])tube(g,m.gasket,[2,3,4,5,6,7].map(j=>{
    const k=j*108+i;
    return [shell.getX(k)*1.003,shell.getY(k),shell.getZ(k)];
  }),1.15,false,6,2);
  // Curved rear return beneath the life-support unit.
  surface(g,m.armor,64,9,(u,v)=>{
    const a=(2*u-1)*1.26,c=Math.cos(a),s=Math.sin(a);
    const bottom=697+92*clamp((c-.3)*1.54)**.82;
    return [(107+5*v)*s,mix(bottom,810,v),-(86+16*v)*c-4*(1-v)*c];
  },{reverse:true});
  // Two lapped lumbar plates under the life support unit.
  for(const s of sides) {
    const at=x=>Math.PI-s*x;
    raised(g,m.armor,trunk,s>0?[at(.72),at(.045)]:[at(.045),at(.72)],[3.05,4.5],{height:2.2,nu:12,nv:5,bevel:.09,cut:.16});
    studs(g,m,trunk,[[at(.62),3.25],[at(.15),3.25],[at(.62),4.25],[at(.15),4.25],[at(1),3.3]],2.3);
  }
  const tabs=group(g,'Torso controls',[82,743,66],[0,.82,0]);
  for (let j=0;j<2;j++) {
    box(tabs,m.inlay,[j*11,0,0],[5,25,3],.8);
    box(tabs,j?m.bolt:m.graphite,[j*11,0,1.6],[2.8,23,1],.36);
  }
}

function belt(g,m) {
  const waist=group(g,'Equipment belt',[0,642,0]);
  loft(waist,m.edging,[[-21,100,75,0,0,.85],[-19,103,78,0,0,.85],[19,103,78,0,0,.85],[21,100,75,0,0,.85]]);
  // Bound edges and a stitched center line on the web belt.
  for (const y of [-17,15]) loft(waist,m.armor,[[y,103.6,78.6,0,0,.85],[y+.5,105,80,0,0,.85],[y+2.5,105,80,0,0,.85],[y+3,103.6,78.6,0,0,.85]],null,44);
  for (const y of [-9,8]) loft(waist,m.gasket,[[y,103,78,0,0,.85],[y+.4,103.7,78.7,0,0,.85],[y+1,103.7,78.7,0,0,.85],[y+1.4,103,78,0,0,.85]],null,44);
  box(waist,m.armor,[0,0,80],[78,33,9],1.4);
  box(waist,m.edging,[0,0,85],[27,23,4],1);
  for(const s of sides) {
    const half=group(waist,'Belt hardware');
    half.scale.x=s;
    box(half,m.armor,[23,0,87],[22,48,11],1.3);
    box(half,m.gasket,[12,0,90],[2.6,30,5],.4);
    // Lid, pull tab and hinge screws on the two buckle cells.
    box(half,m.armor,[23,14,92.4],[19,16,3],1);
    box(half,m.gasket,[23,5.2,92.6],[18,1.3,1.6],.3);
    box(half,m.edging,[23,-9,93],[11,9,3],.8);
    for(const x of [16.5,29.5])cylinder(half,m.graphite,[x,-19,92.4],2,2,'z',1.7,8);
    const pouch=group(half,'Utility case',[70,-2,70],[0,.5,0]);
    box(pouch,m.edging,[0,-7,-3],[50,75,23],2);
    box(pouch,m.armor,[0,1,7],[48,59,16],1.6);
    box(pouch,m.gasket,[0,0,15],[35,49,4],.85);
    box(pouch,m.edging,[0,4,17],[26,31,4],.65);
    for(const x of [-18.8,18.8]) box(pouch,m.armor,[x,1,15],[6,54,8],.75);
    box(pouch,m.armor,[0,27,15],[43,7,8],.75);
    box(pouch,m.armor,[0,-17,17],[30,4,5],.65);
    box(pouch,m.graphite,[0,-22,17],[22,2,1],.32);
    // Flap with a turn stud, side gusset and two belt loops.
    box(pouch,m.armor,[0,22,17.6],[41,15,3.4],1.1);
    box(pouch,m.gasket,[0,13.8,17.6],[40,1.2,2],.3);
    cylinder(pouch,m.graphite,[0,19,19.6],3.4,2,'z',3,10);
    for(const x of [-25.4,25.4]) {
      box(pouch,m.gasket,[x,-3,0],[1.6,44,8],.5);
      for(const y of [-24,18])cylinder(pouch,m.graphite,[x*.86,y,15.6],1.9,1.8,'z',1.6,8);
    }
    for(const x of [-15,15])box(pouch,m.gasket,[x,30,-3],[7,6,13],1.6);
    for(let i=0;i<3;i++) {
      const a=1.38+i*.39;
      const mag=group(half,'Belt capsule',[Math.sin(a)*104,0,Math.cos(a)*81],[0,a,0]);
      box(mag,m.armor,[0,0,4],[27,52,17],1.7);
      box(mag,m.gasket,[0,0,12.6],[21,41,3],.74);
      box(mag,m.armor,[0,4,14],[15,29,4],.9);
      box(mag,m.armor,[0,24,6],[29,8,19],1.3);
      box(mag,m.gasket,[0,19.4,13.4],[28,1.2,2],.3);
      for(const y of [-20,-15])box(mag,m.graphite,[0,y,13.6],[13,2,1.4],.4);
    }
  }
  const canister=group(waist,'Thermal detonator',[0,3,-91],[0,Math.PI,0]);
  cylinder(canister,m.inlay,[0,0,0],22,102,'x');
  box(canister,m.armor,[0,0,21],[60,24,8],1.5);
  for(const x of [-19,0,19]) box(canister,m.edging,[x,0,25],[14,16,4],.6);
  for(const s of sides) {
    cylinder(canister,m.armor,[s*49,0,0],23.5,13,'x');
    cylinder(canister,m.edging,[s*56,0,0],18,3,'x');
    ring(canister,m.graphite,[s*40,0,0],22,1,'x');
    // Knurled caps and the two straps that hold the cylinder.
    for(let i=0;i<14;i++) {
      const a=i*tau/14;
      box(canister,m.gasket,[s*49,Math.sin(a)*23.6,Math.cos(a)*23.6],[9,2.2,1.6],.4,[-a,0,0]);
    }
    cylinder(canister,m.gasket,[s*33.5,0,0],23.4,6,'x',23.4,28);
    box(canister,m.alloy,[s*33.5,6,22.6],[8,10,3],.8);
    cylinder(canister,m.recess,[s*58,0,0],9,1.6,'x',9,20);
  }
}

function pelvis(parent,m) {
  const hips=group(parent,'Hip protection');
  loft(hips,m.fabric,[[472,9,16],[483,29,32],[515,68,48],[552,87,55],[580,92,59],[622,95,64]]);
  // Taper the front lower half independently of the rear plate.
  const codpiece=loft(hips,m.armor,[
    [500,18,18,0,46],[505,23,26,0,43],[520,30,35,0,39],[545,47,53,0,28],
    [575,69,68,0,11],[594,87,72,0,4],[612,96,73],[631,94,72]
  ],([x,y,z],{c,j})=>[x,y,z+(j<5?3*clamp(c):0)]);
  const seatPlate=loft(hips,m.edging,[
    [505,40,24,0,-34],[509,52,33,0,-34],[533,77,46,0,-31],
    [559,92,54,0,-23],[593,101,65,0,-12],[622,96,68,0,-6]
  ],([x,y,z],{s,j,c})=>[x,y+clamp(1-j/4)*s**4*30,z-2*bell(x,9)*Math.min(0,c)]);
  const guardForm=over(codpiece,56);
  groove(hips,m,guardForm,t=>[-1.15+2.3*t,5.1],20,.9);
  studs(hips,m,guardForm,[[-.8,5.7],[.8,5.7],[-.55,3.6],[.55,3.6]],2.3);
  const seatForm=over(seatPlate,56);
  groove(hips,m,seatForm,t=>[Math.PI,1.3+3.4*t],8,.9);
  groove(hips,m,seatForm,t=>[Math.PI-1.25+2.5*t,3.6],22,.9);
  studs(hips,m,seatForm,[[Math.PI-.9,4.3],[Math.PI+.9,4.3],[Math.PI-.5,1.6],[Math.PI+.5,1.6]],2.3);
  const outline=[[0,546,82.8],[16,545,80.1],[28,536,70.2],[21,519,67.2],[15,512,69.8],[0,509,73]];
  for(const side of sides) tube(hips,m.inlay,outline.map(([x,y,z])=>[x*side,y,z]),.7);
  for (const s of sides) {
    const boot=group(hips,'Flexible hip coupling',[s*54,544,0],[0,0,-s*.66]);
    // One woven sleeve with three soft folds. Close ribs broke up into a
    // saw edge once the mesh was reduced.
    loft(boot,m.fabric,Array.from({length:15},(_,j)=>{
      const h=-46+j*7,r=39.2-5*Math.pow(h/56,2)-.9*Math.cos(j*tau/4.6);
      return [h,r*.97,r*1.24];
    }),null,36);
  }
}

export function torso(root,m,upperOnly=false,config={}) {
  const core=group(root,'Body armor',[0,0,-2],[0,-.106,0]);
  loft(core,m.fabric,[[747,97,72],[849,121,78],[899,88,58],[912,46,38],[952,40,38]]);
  for(let i=0;i<7;i++) {
    const y=901+i*6;
    loft(core,m.gasket,[[y,44,41],[y+1.3,46,43],[y+4.8,46,43],[y+6.2,44,41]],null,48);
  }
  if(config.body==='scout') {
    scoutTorso(core,m,config.pack,upperOnly,config.seated);
    return core;
  }
  if(config.body==='flight') {
    flightTorso(core,m,config.helmet==='stealth');
    return core;
  }
  if(config.body==='marine') {
    marineVest(core,m);
    return core;
  }
  if(config.body==='scuba') {
    diveSuit(core,m);
    return core;
  }
  if(config.body==='desert') {
    desertVest(core,m);
    return core;
  }
  if(config.body==='cold') {
    thermalVest(core,m);
    if(!upperOnly)pelvis(core,m);
    return core;
  }
  breastplate(core,m);
  abdomen(core,m);
  backPlate(core,m,config);
  if(!upperOnly) {
    pelvis(core,m);
    belt(core,m);
  }
  return core;
}
