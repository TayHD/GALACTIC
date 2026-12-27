// Phase II ROTS. Dimensions taken from the front, profile and rear views
// of the CTD standard and 501st helmets. +Z is forward, +Y is up.
import {group,loft,box,panel,patch,cylinder,ring,tube,surface,through,sides,coons,mix,clamp,bell} from './geometry.js';

import {barcFace, closedValve, chinSections, fieldChin, engineerVisor, marineCommander} from './fieldHelmets.js';
import {gunnerMask} from './gunnerMask.js';

function dome(g,m,hybrid,smooth,gunner=false) {
  const shell=group(g,'Phase II dome');
  // One continuous crown. The dark insert beneath it is exposed only
  // within the notches running back from the temples.
  loft(shell,m.moulding,[[117,60.1,71.5],[139,60.4,71.2],[143,59.3,69.8]],null,96);
  const profile=[[118,61.2,78.8],[123,61.6,78.1],[131,62.1,76.6],[138,62.2,74.6],
    [144,61.1,72],[150,59,68.4],[158,55.6,63.9],[167,49.7,56.4],[176,40.1,46],
    [182,32,36.7],[187,23.3,26.2],[190,12.3,13.7],[191.3,1.1,1.4]];
  surface(shell,m.armor,144,40,(u,v)=>{
    let a=u*Math.PI*2, ap=Math.min(a,2*Math.PI-a),d=clamp((ap-1.22)/.19);
    const lift=19.3*Math.sqrt(Math.max(0,1-(1-d)**2));
    const [y,w,z]=through(profile,mix(lift/80,1,v),.95);
    return [Math.sin(a)*w,y,z*Math.cos(a)-1.12];
  },{wrap:true,caps:[false,true]});
  if(!smooth) {
  const ridge=hybrid?
    [[-60,144],[-58,162],[-51,179],[-37,193],[-24,201],[-14,204],[20,204],[36,201],[45,196],[51,188],[62,168],[62,162],[38,165],[5,177],[-22,171]]:
    [[-71,140],[-69,150],[-63,162],[-55,174],[-47,181],[-35,189],[-24,194],[-12,196.6],[3,197.5],[15,196],[27,193],[39,187.5],[49,179.4],[57,169.6],[62.2,159],[61.8,155.2],[50,155.8],[28,173],[-27,170],[-56,145]];
  panel(shell,m.armor,ridge,hybrid?13.5:16,1.05,[0,0,0],[0,-Math.PI/2,0]);
  for(const side of sides){
    const rail=ridge.slice(0,hybrid?11:15).map(([z,y])=>[side*(hybrid?6:7.25),y+.65,z]);
    tube(shell,m.edging,rail,1.12,true);
  }
  }
  if(gunner)return; // The peak wraps around the whole gunner helmet.
  // Brow seal and a much finer white lip immediately below it.
  loft(shell,m.gasket,[[116,62,76,0,2,.87],[116.5,64.3,78,0,2,.83],[117.2,64.55,78.3,0,2,.83],
    [121.1,64.2,77.5,0,2,.83],[122.2,62.9,76.5,0,2,.86]],null,96);
  loft(shell,m.armor,[[113.3,62.3,78.3,0,2.65,.82],[113.9,63,78.7,0,2.6,.81],[116.6,63.4,77.9,0,2.5,.84]],null,96);
}

function backPlate(h,m,engineer) {
  const rows=[
    [[60,64,22],[62,65,5],[62,65,-17],[57,65,-36],[46,66,-54],[29,67,-68],[14,68,-71.4],[0,68,-72.2]],
    [[60,94,22],[62,94,5],[62,94,-17],[57,94,-36],[46,94,-54],[29,94,-68],[14,94,-71.4],[0,94,-72.2]],
    [[60,114,22],[62,114,5],[62,114,-17],[57,114,-36],[46,114,-54],[29,114,-68],[14,114,-71.4],[0,114,-72.2]]
  ];
  patch(h,m.armor,rows,.94,6);
  if(engineer)return;
  // Stepped spine and vertical channels visible from behind.
  patch(h,m.armor,[
    [[8,24,-69],[10,25,-69.4],[10.7,25,-68],[12,25,-65]],
    [[9.8,65,-76],[12,64,-76],[14,64,-75],[16,64,-71]],
    [[16,112,-75],[19,113,-74],[21,113,-73],[23,113,-68]]
  ],.41);
  patch(h,m.armor,[
    [[36,65,-65],[39,65,-63],[42,65,-59],[45,65,-55]],
    [[43,98,-59],[45,98,-56],[49,98,-53],[50,98,-48]],
    [[45,113,-56],[48,113,-53],[52,113,-48],[51,113,-43]]
  ],.32);
  const e=group(h,'Comlink saddle',[61,0,2],[0,Math.PI/2,0]);
  panel(e,m.edging,[[-28,114],[27,114],[24,103],[16,99],[14,63],[-17,62],[-18,97],[-25,99]],6,1.2);
  panel(e,m.armor,[[-16,102],[-11,111],[0,114],[11,109],[16,100],[15,65],[-16,65]],5,1.45,[0,0,3]);
  cylinder(e,m.armor,[0,100,4],15.6,6,'z',14.8);
  cylinder(e,m.edging,[0,100,7],13.2,2.4,'z',12.2);
  box(e,m.recess,[0,100,8.4],[15.8,10.2,1.5],.7);
  box(e,m.moulding,[0,100,9.4],[14.1,8.9,1.4],.9);
  for(let i=-1;i<=1;i++) {
    box(e,m.gasket,[4*i,100,10.35],[1.35,4.6,.82],.36);
    const z=7.4*i+2;
    const conduit=[[68,82,z],[68,68,z],[72,57,z-1],[74,48,z-2],[73.2,38,z-2],[70,31,z-1],[63,26,z]];
    tube(h,m.inlay,conduit,1.68,true);
    tube(h,m.armor,conduit.map(([x,y,d])=>[x+.94,y,d+.3]),1.09,true);
  }
}

const depth=(x,y)=>79.55-.00945*x*x-.00000068*x**4+.153*(113.4-y);
const jaw=[[0,70.4,90],[3.75,69.7,89.65],[10,66.9,88.3],[16,63.7,86.5],
  [22,59.8,83.4],[28,55.3,79.6],[34,51.2,74.5],[40.5,47.75,68]];
const muzzle=[[0,59,96],[4,58.85,95.75],[10,57.8,94.55],[16,56.1,92.3],
  [22,54,88.4],[28,51.5,83.3],[34,49.6,76.6],[40.5,47.6,68.05]];
const hollow=[[40.5,47.75,68],[37,53.8,66.5],[35.6,60.7,65.8],[36.6,68.6,64],
  [39.6,75.3,62.5],[44.4,82.2,59.6],[50.6,91.4,57.7]];

function cheek(h,m,weld) {
  const plate=group(h,'Sculpted cheek and lens rim');
  const bottom=[[0,69.7],[3.75,69.7],[5.3,83],[7.8,96.5],[9.5,101.6],[11.9,104.2],[14.4,104.6],
    [20.5,103.6],[29,100.9],[38.7,97.2],[46.8,93.2],[50.6,91.4],[52.4,93.4],[53.1,98],[53.1,106.7],[52,111.9],[50.5,113.65]];
  if(weld)bottom.splice(0,12,[0,69.7],[3.75,69.7],[5.8,81.3],[9,96],[13.7,101.8],[17.4,104.2],[21.4,105.5],
    [28.1,106.2],[36,106.8],[43,107.4],[48.8,108.2],[50.6,108.9]);
  const lens=bottom.map(([x,y])=>[x,y,depth(x,y)-.4]);
  const rim=lens.map(([x,y,z],i)=>[x,y,i===11?57.7:i===1?89.65:z+(i<12?3.9:3.65)]);
  const top=[0,3.7,6,8.2,11,14.5,17,22,28,33.5,39,43,45,47,49,50.3,50.9].map(x=>[x,114.5,depth(x,114.5)-.4]);
  // The glass is a single convex surface. Its side arcs fold back into
  // the bottom rim so the reflection stays continuous at the eye corners.
  surface(plate,m.tinted,96,18,(u,v)=>{
    const [x,y]=through(lens,u,.82),[a,b]=through(top,u,.82);
    const xx=mix(x,a,v), yy=mix(y,b,v);
    return [xx,yy,depth(xx,yy)-.4];
  });
  patch(plate,m.edging,[rim,lens],.82,6);
  const temple=weld?[...hollow.slice(0,-1),[49.8,90,57.7],[50.6,108.9,57.7]]:hollow;
  const face=coons(u=>through(jaw,(1+u*6)/7,.89),
    u=>through(rim,(4+7*u)/16,.82),
    v=>through(rim,(1+3*v)/16,.82),
    v=>through(temple,v,.86),1.23);
  surface(plate,m.armor,42,36,face);
  const r=rim.slice(11);
  if(weld) {
    patch(plate,m.armor,[
      [[50.6,91.4,57.7],[55,93,45],[58.6,95,35],[60,95,22]],
      [r[0],[55,108,45],[58.6,108,35],[60,108,22]],
      [[51.5,114,56],[56,114,45],[58.9,114,35],[60,114,22]]
    ],.62,5);
    // Beaded welds join the recovered Phase I visor to the later shell.
    const weldRidge=[[4,73,90.7],[10,79,89],[19,85,84.2],[31,91,76.9],
      [40.5,96.9,68.5],[50.1,99,57.4],[58,101.1,37.7],[62,102.3,18.6]];
    tube(h,m.metal,weldRidge,1.81);
    tube(h,m.alloy,weldRidge.map(([x,y,z])=>[x+.34,y,z+1.51]),.67);
    for(let j=0;j<33;j++) {
      const [x,y,z]=through(weldRidge,j/32,.89);
      tube(h,m.inlay,[[x+.5,y-.8,z+1],[x,y+.9,z+1.35]],.24);
    }
    tube(h,m.metal,[[7,69,90.4],[9,75,90.2],[14,82,87.6],[22,91,83.4],[33,101,75.5],[47,109,63]],1.02);
  } else
  patch(plate,m.armor,[
    [r[0],[55,93,45],[58.6,95,35],[60,95,22]],
    [r[1],[55.4,94,45],[58.9,96,35],[60,96,22]],
    [r[2],[56,99,45],[58.9,100,35],[60,100,22]],
    [r[3],[56.4,106.8,45],[58.9,107,35],[60,107,22]],
    [r[4],[56.2,111.9,45],[58.9,112,35],[60,112,22]],
    [r[5],[56,114,45],[58.9,114,35],[60,114,22]]
  ],.72,5);
  const base=[[40.5,47.75,68],[49.5,54.6,56],[55.2,60.7,39],[60,64,22]];
  patch(plate,m.edging,[
    base,[hollow[1],[46,59,52],[54.4,63,38],[60,66,22]],
    [hollow[2],[45,63,52],[54.4,66,38],[60,69,22]],
    [hollow[3],[45.2,69,52],[54,73,38],[60,75,22]],
    [hollow[4],[47,76.3,50],[55,80,37],[60,82,22]],
    [hollow[5],[49,83,48],[55.3,87.6,36],[60,88,22]],
    [hollow[6],[55,93,45],[58.6,95,35],[60,95,22]]
  ],.86,6);
}

function grille(h,m) {
  // One central bridge and three teeth on each side over dark wire mesh.
  const grill=group(h,'Seven tooth frown');
  function throat(u,v,relief=0) {
    const bottom=through(muzzle,u,.89),upper=through(jaw,u,.89);
    const p=bottom.map((a,i)=>mix(a,upper[i],v));
    p[2]+=relief-1.55*Math.sin(v*Math.PI)*(1-u*u);
    return p;
  }
  surface(grill,m.recess,60,10,(u,v)=>throat(u,v));
  for(const [a,b] of [[0,.164],[.292,.422],[.549,.645],[.764,.834],[.944,1]]) {
    surface(grill,m.gun,8,6,(u,v)=>{
      let t=mix(a,b,u);
      return throat(t,v,(1-t*.68)*(.21+1.15*Math.sin(Math.PI*v)));
    });
  }
  for(let i=0;i<33;i++) {
    const u=(i+.5)/33;
    surface(grill,m.gun,1,4,(x,v)=>throat(u+(x-.5)*.006,v,.074));
  }
  for(let j=1;j<6;j++) surface(grill,m.graphite,40,1,(u,v)=>throat(u,(j+v*.15)/6,.06));
}

function respirator(h,m,field,type) {
  const cheek=group(h,'Integrated jaw and air intake');
  const front=[[0,28.6,102.9],[7.4,28.45,102.1],[10.3,27.7,101.4],[13.95,19.1,99.4],
    [19.4,23.2,98.9],[28,24.5,96.7],[36.7,24.2,92.7],[43,19.1,87.7]];
  const bottom=[[47.8,13.5,81],[55,14.7,72],[58,18.9,57.3],[62.7,23.7,42.3],[63,26,22],
    [63.7,26,3],[63.4,26,-19],[58,26,-42],[46,26,-59],[30.6,26,-69],[15,26,-73],[0,26,-74]];
  const lines=[
    [...front,...bottom],
    [[0,31.3,104.6],[6,31.3,104],[11.5,30.8,103],[15.8,28,102],[21.3,27.8,100.8],[29.3,27.4,98.5],[38.3,27.4,95],[45.8,23.5,90],
      [53.9,18,82],[58.4,19,73],[64.3,24.1,58],[68,28.5,42],[69.6,30.7,22],
      [70,31.2,3],[69.6,31.2,-19],[63.7,31.2,-42],[51.7,31.2,-59],[33.3,31.2,-71.7],[15,31.2,-77],[0,31.2,-78]],
    [[0,34.2,104.7],[5,34.2,104.3],[10,34.2,103.6],[16.3,34,102.6],[22,34,101.1],[29.4,34,98.9],[37.5,34,96],[46,29.6,91.6],
      [55.7,28,83.3],[61,28.6,72.2],[65.7,31.3,58.3],[70.2,36.1,42.2],[73.5,41.5,22],
      [73.7,44,3],[73,44,-19],[67,44,-42],[55,44,-59],[36,44,-74],[15,44,-80],[0,44,-81]],
    [[0,43.8,101.2],[4.2,43.7,100.8],[10.2,43.6,99.8],[16.2,43,98.1],[22,42,95.7],[28.8,41.1,93],[36,40.5,89.1],[43.6,40.7,84],
      [52,40,78],[59.5,40,68],[65.4,42,56.5],[69.4,47,40],[72,52.6,22],
      [72.1,54,4],[71.6,54,-19],[65.6,54,-42],[53,54,-59],[34,54,-73],[15,54,-79.5],[0,54,-80]],
    [[0,55,97.3],[4,54.8,97],[10,54,95.7],[16,52,93.5],[22,50.5,90],[28.6,48.5,85.4],[34.5,47.6,79],[41.8,46.6,70.7],
      [49.6,47.6,65.4],[55.5,49.5,58.7],[60.3,53.5,49.7],[64,57,36],[66,60.6,22],
      [66.5,61.8,4],[66,61.8,-18],[61,61.8,-39],[49.4,62,-56.7],[31.5,62.8,-70.4],[14.5,63,-75.4],[0,63,-76]],
    [...muzzle,
      [45,51.1,62],[49.5,54.6,56],[52.7,57.9,47.5],[55.2,60.7,39],[60,64,22],
      [62,65,5],[62,65,-17],[57,65,-36],[46,66,-54],[29,67,-68],[14,68,-71.4],[0,68,-72.2]]
  ];
  if(field) chinSections(type).forEach((points,i)=>lines[i].splice(0,8,...points));
  const seam=v=>9+1.23*Math.sin(Math.PI*v)-2*v*v;
  const cross=(u,v)=>{
    const p=through(lines.map(row=>through(row,u/19,.88)),v,.91);
    // The paired filter blisters turn into the side tubes here. Ease
    // the groove out at both ends so the adjoining patches still meet.
    if(!field) {
      const cut=1.48*Math.sin(Math.PI*v)*bell(u-seam(v),.27);
      p[0]-=cut;
      p[2]-=cut*.5;
    }
    if(type==='engineer'&&p[2]<-34) {
      // Shape the return after interpolation. Every sample inside the
      // opening has to clear the recessed louvers, including the corners.
      const radius=Math.hypot(p[0]-54,p[1]-45);
      const recess=clamp((27-radius)/7);
      p[2]+=recess*Math.max(0,-33-p[2]);
    }
    return p;
  };
  surface(cheek,m.armor,114,30,(u,v)=>cross(19*u,v));
  if(!field) {
    const joint=Array.from({length:31},(_,i)=>cross(seam(i/30),i/30));
    tube(cheek,m.inlay,joint,.43,false,6,2);
  }
  const slots=field?9:13;
  for(let i=0;type!=='barc'&&i<slots;i++) {
    // The sealed rider jaw is uninterrupted at the sides.
    surface(cheek,m.indigo,2,10,(u,v)=>{
      const p=field?cross(9.39+.29*i+.155*u+.27*v,.50+v*.203+.001*i):
        cross(10.12+.138*i+.066*u+.087*v,.49+v*.181+.001*i);
      return [p[0]+.14,p[1]+.088,p[2]+.07];
    });
  }
  if(field) {
    patch(cheek,m.edging,[bottom,bottom.map(([x,y,z])=>[x*.95,y-5,z*.95]),bottom.map(([x,y,z])=>[x*.67,y*.36,z*.67])],.78,5);
    return;
  }
  // A recessed socket folds underneath the surrounding shell.
  const arc=front.slice(3);
  const lower=[front[3],[16,10.4,95.6],[21.7,6.4,91.3],[28.5,5.1,88.9],[35,6.4,87.4],[40.4,10.4,87.5],front[7]];
  const border=arc.concat(lower.slice(1,-1).reverse());
  const centre=[28.1,15.2,91.9];
  function socket(u,v) {
    const p=through([...border.slice(-1),...border,border[0],border[1]],(1+u*border.length)/(border.length+2),.91);
    const [scale,z]=through([[1,0],[.926,-.14],[.874,-1.1],[.81,-4.1],[.745,-8.7],[.03,-10]],v,.68);
    return p.map((n,i)=>centre[i]+(n-centre[i])*scale+(i===2?z:0));
  }
  surface(cheek,m.edging,60,8,(u,v)=>socket(u,v*.44),{wrap:true});
  surface(cheek,m.recess,60,6,(u,v)=>socket(u,.44+v*.56),{wrap:true});
  patch(cheek,m.armor,[
    [[9.4,12,72],[17,10,70],[27,10,68],[35.8,11.6,65],[44.7,12.5,61],[52,13.5,55],[58,18.9,57.3]],
    [[11,12.8,89],[16.3,8.6,90],[23.1,4.5,87.1],[29.8,4,84],[38.3,5,82],[47.8,8.2,79.2],[55,14.7,72]],
    [[13.79,18.88,99.35],[15.9,10.3,95.5],[21.8,6.1,91],[28.6,4.8,88.7],[36.6,6.8,87.2],[43.1,10.6,85.4],[47.8,13.5,81]],
    lower
  ],.75,6);
  patch(cheek,m.edging,[
    [[10,11,70],[12,13,88],front[3]],
    [[9.4,12,74],[9.5,19,90],front[2]],
    [[7,14,77],[7,21,93],front[1]],
    [[0,14,77],[0,21,95],front[0]]
  ],.4);
  patch(cheek,m.edging,[
    [[31,10,55],[33,11,48],[39,13,38],[41,14,28],[45,14,17],
      [47,14,3],[45,14,-13],[40,14,-27],[32,14,-39],[23,14,-45],[12,14,-49],[0,14,-51]],
    [[44.7,12.5,61],[52,13.5,55],[54,15.5,51],[57.4,21,37],[58.6,22,22],
      [60,22,3],[59.6,22,-19],[54,22,-41],[43,22,-57],[28,22,-66],[14,22,-70],[0,22,-71]],
    bottom
  ],.84,6);
  const f=group(h,'Aerator',[28.1,15.8,92.2],[.34,.265,0]);
  cylinder(f,m.recess,[0,0,-3.3],10,7,'z',8.4);
  cylinder(f,m.gasket,[0,0,.04],8.3,1.4,'z',7.8);
  cylinder(f,m.recess,[0,0,1.3],7.35,1.6,'z');
  ring(f,m.metal,[0,0,1.17],7.29,.53,'z');
  ring(f,m.gun,[0,0,2.05],5.6,.64,'z');
  cylinder(f,m.gun,[0,0,1.97],5.15,.67,'z');
  // A real woven screen remains visible at macro zoom and in the GLB.
  for(let j=-4;j<=4;j++) {
    const reach=Math.sqrt(25-j*j);
    for(let i=-1;i<=1;i+=2) {
      box(f,m.graphite,[-j*Math.sin(.62*i),j*Math.cos(.62),2.44],[reach*2,.39,.34],0,[0,0,.62*i]);
    }
  }
}

export function phaseTwo(carrier,m,type) {
  // The line shell has a broader frontal arc and shorter return behind
  // the ear. Keep the accessory carrier in its original pivot frame.
  const g=type==='p2'?group(carrier,'Line helmet shell'):carrier;
  if(type==='p2')g.scale.set(1.028,1,.955);
  const field=type==='barc'||type==='engineer';
  const engineer=type==='engineer';
  dome(g,m,type==='hybrid',engineer||['bacara','arcGunner'].includes(type),type==='arcGunner'||engineer);
  if(type==='arcGunner') {
    // The smooth crown and faceplate share a shorter front-to-back axis
    // than a standard Phase II shell. Keep the rim and lenses together.
    g.scale.z=.91;
    gunnerMask(g,m);
    return;
  }
  if(type==='bacara') {
    marineCommander(g,m);
    return;
  }
  loft(g,m.gasket,[[5,42,47,0,-2],[8,48,52,0,-2],[16,50.7,56,0,-1],[23,54,56,0,-1]],null,76);
  loft(g,m.edging,[[9,47,52],[11,50.2,55],[20,51.8,57],[31,54,58]],null,76);
  for(const s of sides) {
    const h=group(g,s<0?'Right faceplate':'Left faceplate');h.scale.x=s;
    backPlate(h,m,engineer);
    if(field) {
      barcFace(h,m,type,jaw,hollow);
      closedValve(h,m,type,muzzle,jaw);
    } else {
      cheek(h,m,type==='welded');
      grille(h,m);
    }
    respirator(h,m,field,type);
  }
  if(engineer) {
    fieldChin(g,m,type);
    engineerVisor(g,m);
    return;
  }
  const grid=group(g,'Rear helmet grid',[0,68,-76.3],[0,Math.PI,0]);
  panel(grid,m.edging,[[-8,-31],[8,-31],[16,44],[-16,44]],4,.97);
  box(grid,m.gasket,[0,4,3.7],[13,48,1.8],.6);
  for(let j=-3;j<=3;j++) box(grid,m.recess,[j*1.8,4,4.7],[.94,47,1],.48);
  cylinder(grid,m.armor,[0,49,1.7],15,5,'z',13.6);
  box(grid,m.inlay,[0,49,4.5],[26,1,.7],.3);
  if(field) {
    fieldChin(g,m,type);
    return;
  }
  const v=group(g,'Recessed vocoder',[0,23.55,98],[.39,0,0]);
  box(v,m.recess,[0,0,-2.9],[24,10,9],3);
  cylinder(v,m.gun,[0,0,0],4.6,20,'x');
  cylinder(v,m.stock,[0,0,0],5.2,9,'x');
  for(const s of sides) {
    cylinder(v,m.recess,[5.3*s,0,0],5.1,1.2,'x');
    cylinder(v,m.gasket,[8.3*s,0,0],4,2.5,'x');
  }
}
