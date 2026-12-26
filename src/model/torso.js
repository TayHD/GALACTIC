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

function backplate(g,m) {
  const pack=group(g,'Life support unit',[0,828,-89],[-.045,Math.PI,0]);
  panel(pack,m.edging,[[-71,-24],[-74,36],[-54,57],[54,57],[74,36],[71,-24],[54,-49],[-54,-49]],21,3);
  panel(pack,m.armor,[[-64,-22],[-67,32],[-51,49],[51,49],[67,32],[64,-22],[49,-42],[-49,-42]],14,2,[0,0,14]);
  panel(pack,m.inlay,[[-52,-22],[-52,27],[-42,35],[42,35],[52,27],[52,-22],[42,-31],[-42,-31]],6,1,[0,0,21]);
  const rotor=group(pack,'Ventilator',[-19,1,25]);
  cylinder(rotor,m.gasket,[0,0,0],25,3,'z');
  ring(rotor,m.armor,[0,0,2],23,2.2,'z');
  cylinder(rotor,m.edging,[0,0,2],20.2,5,'z');
  ring(rotor,m.inlay,[0,0,5],15,1.3,'z');
  for (let i=0;i<8;i++) {
    const s=group(rotor,'Vent',[0,0,5],[0,0,i*Math.PI/4]);
    box(s,m.graphite,[0,16,0],[3,7,1],.4);
  }
  cylinder(rotor,m.armor,[0,0,5],10,3,'z');
  for (let i=0;i<2;i++) {
    box(pack,m.graphite,[18+i*17,3,25],[11,35,3],1.4);
    box(pack,m.edging,[18+i*17,3,27],[8,30,5],1.2);
    box(pack,m.armor,[18+i*17,13,30],[6,9,3],.7);
  }
  for(const x of [-58,58]) for(const y of [-21,26]) insetScrew(pack,m,[x,y,23.2]);
  for(const x of [-45,45]) {
    box(pack,m.edging,[x,-63,-1],[17,31,13],2);
    box(pack,m.gasket,[x,-62,6],[13,19,3],1);
    for(let y=-69;y<=-54;y+=4) box(pack,m.inlay,[x,y,8],[13,2,2],.4);
  }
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
  ],([x,y,z],{j,s,c})=>[x,y+clamp(1-j/4)*(13*s*s+6*c),z+3*c],84);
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

export function torso(root,m,upperOnly=false) {
  const core=group(root,'Body armor',[0,0,-2],[0,-.106,0]);
  loft(core,m.fabric,[[747,97,72],[849,121,78],[899,88,58],[912,46,38],[952,40,38]]);
  for(let i=0;i<7;i++) {
    const y=901+i*6;
    loft(core,m.gasket,[[y,44,41],[y+1.3,46,43],[y+4.8,46,43],[y+6.2,44,41]],null,48);
  }
  breastplate(core,m);
  abdomen(core,m);
  backplate(core,m);
  if(!upperOnly) {
    pelvis(core,m);
    belt(core,m);
  }
  return core;
}
