import {diveSuit} from './dive.js';
import {desertVest} from './desert.js';
import {thermalVest} from './thermal.js';
import {marineVest} from './marineKit.js';
import {scoutTorso} from './scoutArmor.js';
import {flightTorso} from './flightSuit.js';
import {group,loft,box,panel,cylinder,ring,tube,surface,sides,tau,insetScrew,bell,clamp,mix,signedPow} from './geometry.js';

// The breastplate is a single continuous shell between the neck opening
// and a cut line which rises to a point above the sternum.
function breastplate(g,m) {
  const sections=[
    [103,88,0,-7],[110,104,0,1],[114,108,0,8],[114,108,.035,9],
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
  surface(g,m.armor,120,sections.length-1,(u,v,i,j)=>vertex(u*tau,j),{wrap:true});
  // Fine dark join along the folded central ridge.
  tube(g,m.inlay,sections.slice(2,11).map((_,j)=>vertex(0,j+2,.62)),.56);
  for (const s of sides) {
    const strap=group(g,'Shoulder bridge',[s*62,919,-1],[0,0,-s*.12]);
    loft(strap,m.edging,[[-13,15,40],[0,16,47],[5,16,43],[7,14,39]],null,44);
    box(strap,m.armor,[0,4,-2],[24,6,72],2.5);
    for (const z of [-28,27]) box(strap,m.inlay,[0,7,z],[21,1.3,4],.4);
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
  const bottom=rim(81,56,-10), top=rim(63,41,21), inside=rim(58,36,21);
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
  draw(inside,rim(58,36,17),m.inlay);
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
  loft(ab,m.gasket,[[614,94,65],[653,88,59],[681,88,60],[728,98,68],[761,103,75]]);
  loft(ab,m.armor,[
    [638,89,67],[660,92,69],[681,94,71],[702,96,72],[722,100,77],[742,103,81],[758,103,81]
  ],([x,y,z],{c})=>[x,y,z+clamp(c)*(-2*bell(x,15)+4*bell(Math.abs(x)-25,15))],80);
  for (const s of sides) {
    const half=group(ab,'Oblique');
    half.scale.x=s;
    panel(half,m.edging,[[14,654],[16,696],[22,722],[38,725],[31,686],[30,654]],6,1,[0,0,72],null,
      (x,y,z)=>[x,y,z+(y-661)*.131-(x-12)*.13]);
    for (let k=0;k<3;k++) {
      const x=19+k*1.05,y=669+k*12;
      cylinder(half,m.inlay,[x,y,76+k*1.25],3.6,2,'z');
      cylinder(half,m.graphite,[x,y,77+k*1.25],2.6,1.6,'z');
    }
    for (let k=0;k<3;k++) {
      const y=663+k*12;
      box(half,m.inlay,[91+k*.55,y,-1],[4,8,39],1.6,[0,0,.07]);
      box(half,m.graphite,[93+k*.55,y,-1],[1.5,4,33],.6);
    }
  }
  loft(ab,m.edging,[[653,88,67],[659,90,68],[665,91,69]],null,68);
  for (const y of [663,678]) box(ab,m.inlay,[0,y,69],[24,3,4],.6);
  // Main wraparound cuirass, with a concave hem at the sides.
  loft(g,m.armor,[
    [705,94,77],[710,101,84],[713,103,87],[730,106,91],
    [758,109,95],[786,110,97],[811,106,97],[846,100,92],[886,83,68],[908,58,50]
  ],([x,y,z],{j,s,c})=>{
    const front=clamp(c),rear=clamp(-c);
    const lip=clamp(1-j/5);
    // The second chest shell runs to the waist on both flanks. It opens
    // higher under the sternum and is relieved under the life support unit.
    const arch=36*front**4+12*rear**4;
    const relief=clamp((rear-.54)*3)*clamp((805-y)/32);
    return [x,y+lip*(arch-9*s*s),z+3*c+8*relief];
  },108);
  // Curved rear return beneath the life-support unit.
  surface(g,m.armor,64,9,(u,v)=>{
    const a=(2*u-1)*1.26,c=Math.cos(a),s=Math.sin(a);
    const bottom=697+92*clamp((c-.3)*1.54)**.82;
    return [111*s,mix(bottom,810,v),-(90+12*v)*c-4*(1-v)*c];
  });
  const tabs=group(g,'Torso controls',[82,743,66],[0,.82,0]);
  for (let j=0;j<2;j++) {
    box(tabs,m.inlay,[j*11,0,0],[5,25,3],.8);
    box(tabs,j?m.bolt:m.graphite,[j*11,0,1.6],[2.8,23,1],.36);
  }
}

function belt(g,m) {
  const waist=group(g,'Equipment belt',[0,642,0]);
  loft(waist,m.edging,[[-21,100,75,0,0,.85],[-19,103,78,0,0,.85],[19,103,78,0,0,.85],[21,100,75,0,0,.85]]);
  for (const y of [-13,12]) loft(waist,m.inlay,[[y,104,79,0,0,.85],[y+2,104,79,0,0,.85]]);
  box(waist,m.armor,[0,0,80],[78,33,9],1.4);
  box(waist,m.edging,[0,0,85],[27,23,4],1);
  for(const s of sides) {
    const half=group(waist,'Belt hardware');
    half.scale.x=s;
    box(half,m.armor,[23,0,87],[22,48,11],1.3);
    box(half,m.inlay,[12,0,90],[2,23,4],.4);
    const pouch=group(half,'Utility case',[70,-2,70],[0,.5,0]);
    box(pouch,m.edging,[0,-7,-3],[50,75,23],2);
    box(pouch,m.armor,[0,1,7],[48,59,16],1.6);
    box(pouch,m.inlay,[0,0,15],[35,49,4],.85);
    box(pouch,m.edging,[0,4,17],[26,31,4],.65);
    for(const x of [-18.8,18.8]) box(pouch,m.armor,[x,1,15],[6,54,8],.75);
    box(pouch,m.armor,[0,27,15],[43,7,8],.75);
    box(pouch,m.armor,[0,-17,17],[30,4,5],.65);
    box(pouch,m.graphite,[0,-22,17],[22,2,1],.32);
    for(let i=0;i<3;i++) {
      const a=1.38+i*.39;
      const mag=group(half,'Belt capsule',[Math.sin(a)*104,0,Math.cos(a)*81],[0,a,0]);
      box(mag,m.armor,[0,0,4],[27,52,17],1.7);
      box(mag,m.edging,[0,0,13],[21,41,4],.74);
      box(mag,m.inlay,[0,-17,15],[16,3,2],.4);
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
  }
}

function pelvis(parent,m) {
  const hips=group(parent,'Hip protection');
  loft(hips,m.fabric,[[472,9,16],[483,29,32],[515,68,48],[552,87,55],[580,92,59],[622,95,64]]);
  // Taper the front lower half independently of the rear plate.
  loft(hips,m.armor,[
    [500,18,18,0,46],[505,23,26,0,43],[520,30,35,0,39],[545,47,53,0,28],
    [575,69,68,0,11],[594,87,72,0,4],[612,96,73],[631,94,72]
  ],([x,y,z],{c,j})=>[x,y,z+(j<5?3*clamp(c):0)]);
  loft(hips,m.edging,[
    [501,24,26,0,-23],[508,37,37,0,-25],[533,70,45,0,-30],
    [559,90,53,0,-23],[593,101,65,0,-12],[622,96,68,0,-6]
  ],([x,y,z],{s,j,c})=>[x,y+clamp(1-j/4)*s*s*24,z-2*bell(x,9)*Math.min(0,c)]);
  const outline=[[0,546,82.8],[16,545,80.1],[28,536,70.2],[21,519,67.2],[15,512,69.8],[0,509,73]];
  for(const side of sides) tube(hips,m.inlay,outline.map(([x,y,z])=>[x*side,y,z]),.7);
  for (const s of sides) {
    const boot=group(hips,'Flexible hip coupling',[s*54,544,0],[0,0,-s*.66]);
    for (let j=0;j<9;j++) {
      const h=-42+j*11;
      const r=40-5*Math.pow(h/56,2);
      loft(boot,m.gasket,[[h-4,r*.9,r*1.07],[h-2,r,r*1.32],[h+3,r,r*1.32],[h+5,r*.9,r*1.08]],null,32);
    }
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
