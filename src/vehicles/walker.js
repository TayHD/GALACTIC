import {group,box,loft,cylinder,ellipsoid,panel,ring,tube,sides,V,tau,mix} from '../model/geometry.js';
import {linkage,strut,shaft,bar,port,pivot,barrel,axial} from '../machines/hardware.js';
import {chine,flange,rivet,fasteners} from './chassis.js';

// The Republic's heavy walker family uses the same hand-built tread pad,
// double cheeks and ring bearing. A local metre frame is applied only at
// export. The coordinates here allow the parts to be used at several sizes.
export function pad(g,m,p,r=1,yaw=0) {
  const h=group(g,'Magnetic foot',p,[0,yaw,0]);
  h.scale.setScalar(r);
  loft(h,m.bearing,[[1,89],[6,97],[22,98],[26,95]],null,48);
  loft(h,m.skin,[[17,95],[23,96],[62,82],[68,78],[70,75],[73,73],[83,66],[84,49]],null,48);
  cylinder(h,m.bearing,[0,86,0],49,19);
  cylinder(h,m.under,[0,99,0],44,14);
  cylinder(h,m.black,[0,114,0],38,21);
  cylinder(h,m.alloy,[0,126,0],32,15);
  cylinder(h,m.bearing,[0,139,0],29,22);
  ring(h,m.edge,[0,68,0],79,2.08);
  ring(h,m.under,[0,72,0],74,1.75);
  ring(h,m.edge,[0,18,0],96,2.73);
  for(let j=0;j<8;j++){
    const foot=group(h,'Sole quadrant',[0,0,0],[0,tau*(j+.5)/8,0]);
    bar(foot,m.edge,[0,23,95],[0,64,80],3,4,.6);
    rivet(foot,m,[0,71,73],3.8,'y');
    if(j%2===0) {
      box(foot,m.under,[0,39,93],[23,12,6],1.12,[-.334,0,0]);
      continue;
    }
    chine(foot,m.skin,[[72,0,4,57,23,8,3],[101,0,3,33,21,6,2],[128,0,3,13,16,3,2],[137,0,3,8,15,2,1]]);
    box(foot,m.bearing,[0,4,110],[34,8,49],1.55);
    bar(foot,m.edge,[0,45,88],[0,12,130],9,7,1.08,[0,1,0]);
    rivet(foot,m,[0,31,105],3.9,'y');
  }
  for(const d of sides)box(h,m.under,[d*28,132,0],[11,37,43],1.81);
  return h;
}
export function bearing(g,m,p,r,w,mode='joint') {
  const h=group(g,mode==='drive'?'Planetary drive':'Ring bearing',p);
  h.scale.setScalar(r/50);
  const half=w*25/r;
  cylinder(h,m.under,[0,0,0],47,2*half,'x',47,40);
  ring(h,m.black,[0,0,0],47,3,'x',40);
  for(const s of sides) {
    const cap=group(h,'Outer cover',[s*half,0,0]);
    cap.scale.x=s;
    cylinder(cap,m.bearing,[0,0,0],51,14,'x',51,47);
    cylinder(cap,m.skin,[9,0,0],50,11,'x',46,48);
    ring(cap,m.edge,[10,0,0],48,2.11,'x',44);
    cylinder(cap,m.under,[15,0,0],39,4,'x',38,44);
    cylinder(cap,m.skin,[17,0,0],36,5,'x',36,44);
    if(mode==='drive'){
      ring(cap,m.bearing,[19,0,0],30,3.06,'x',44);
      ring(cap,m.edge,[21,0,0],26,2.33,'x',44);
      cylinder(cap,m.skin,[20,0,0],21,8,'x');
      ring(cap,m.under,[23,0,0],14,1.65,'x',32);
      for(const z of [-8,8])box(cap,m.trim,[24,0,z],[6,71,5],1.22);
      for(const y of [-32,32])box(cap,m.edge,[23,y,0],[7,6,18],1.41);
    }else{
      cylinder(cap,m.under,[21,0,0],9,6,'x',9,20);
      cylinder(cap,m.metal,[25,0,0],6,3,'x',6,6);
      for(const y of sides){
        bar(cap,m.edge,[20,16*y,-28],[20,16*y,28],4,4,1.03);
        box(cap,m.bearing,[19,21*y,0],[4,3,32],.95);
      }
    }
    for(let j=0;j<6;j++){
      const a=tau*(j+.5)/6;
      rivet(cap,m,[15,43*Math.sin(a),43*Math.cos(a)],2.14,'x');
    }
  }
  if(mode==='drive'){
    // A narrow armored cap occupies just the top sector of this joint.
    for(let j=-4;j<=4;j++){
      const seg=group(h,'Shield',[0,0,0],[j*.164,0,0]);
      box(seg,m.panel,[0,52.5,0],[half*2+17,5.3,9.1],.68);
    }
  }
  return h;
}
export function yoke(g,m,low,high,scale) {
  const [h,L]=linkage(g,'Twin leg castings',low,high,[1,0,0]);
  h.scale.setScalar(scale);
  const l=L/scale;
  for(const s of sides) {
    const a=group(h,'Load arm');
    a.scale.x=s;
    const contour=[[9,21],[32,12],[54,l*.586],[58,l*.732],[37,l-14],[11,l-11],[11,l*.706]];
    panel(a,m.under,contour,38,2.31);
    panel(a,m.skin,contour.map(([x,y])=>[x+2,y]),43,1.81);
    for(const d of sides) {
      const edge=group(a,'Reinforcement',[0,0,d*23]);
      edge.scale.z=d;
      bar(edge,m.trim,[14,19,0],[15,l-17,0],4,5,1.17);
      bar(edge,m.edge,[32,24,0],[57,l*.712,0],4,5,1.17);
      for(const y of [l*.55,l*.617])box(edge,m.edge,[33,y,2],[16,5.31,4],1.46);
      rivet(edge,m,[33,l*.732,2],3.45);
      bar(edge,m.trim,[57,l*.712,0],[36,l-12,0],5,6,1.13);
    }
  }
  strut(h,m,[0,14,0],[0,l-12,0],11,.52,m.bearing);
  for(const d of sides)bar(h,m.under,[-27,l*.529,d*14],[27,l*.529,d*14],9,6,1.63);
  return h;
}

export function walkerLeg(g,m,{foot,hip,knee,r=1,main=false,yaw=0}) {
  const h=group(g,main?'Main support':'Stepping leg');
  const [x,y,z]=foot;
  const ankle=[x,y+151*r,z];
  pad(h,m,foot,r,yaw);
  yoke(h,m,ankle,knee,r*(main?1.1:.94));
  bearing(h,m,knee,main?111*r/1.22:61*r,main?77*r:61*r,main?'drive':'joint');
  bearing(h,m,ankle,main?62*r:49*r,51*r);
  if(hip){
    const [top,l]=linkage(h,'Upper leg',knee,hip,[1,0,0]);
    box(top,m.bearing,[0,l*.5,0],[69,l,67],7);
    for(const d of sides){
      bar(top,m.skin,[d*34,11,0],[d*46,l-7,0],24,62,2.41);
      strut(top,m,[d*16,l-3,35],[d*19,25,41],11.13,.38);
      tube(top,m.black,[[d*32,l,0],[d*51,l*.66,20],[d*45,l*.295,17],[d*29,0,7]],4.15);
    }
    pivot(h,m,hip,42*r,99*r,m.under,2);
  }
  return h;
}

// Ball turrets shared by the multi-gun casemates and the open transport.
// Local +Z is the bore, with independent socket and barrel orientations.
export function ballGun(g,m,p,yaw=0,pitch=0,r=.96,long=false) {
  const h=group(g,'Ball turret',p,[0,yaw,0]);
  h.scale.setScalar(r);
  cylinder(h,m.under,[0,0,-26],67,43,'z',67,40);
  cylinder(h,m.edge,[0,0,-6],66,11,'z',64,44);
  ring(h,m.bearing,[0,0,0],57,6.7,'z',44);
  for(let i=0;i<10;i++){
    const a=i*tau/10;
    rivet(h,m,[62*Math.sin(a),62*Math.cos(a),.7],2.77);
  }
  const ball=group(h,'Gimbal',[0,0,0],[pitch,0,0]);
  ellipsoid(ball,m.bearing,[0,0,0],[56,56,56]);
  if(long) {
    axial(ball,m.bearing,[[-11,55],[4,56.3],[11,55.8],[24,51],[38,42],[49,27],[54,16]],44);
    ring(ball,m.under,[0,0,22],52,1.1,'z',40);
    ring(ball,m.under,[0,0,49],26,1.65,'z',40);
    cylinder(ball,m.under,[0,0,56],18,16,'z');
    axial(ball,m.bearing,[[61,12.4],[71,13.2],[72,11.6],[100,9.6],[109,6.4]],32);
    for(const z of [75,82,89])ring(ball,m.black,[0,0,z],11,1.17,'z',24);
    barrel(ball,m,[0,0,104],174,5.13,m.bearing,1.17);
    return h;
  }
  axial(ball,m.alloy,[[-11,55],[4,56.3],[11,55.8],[24,51],[38,42],[45,33],[51,25]],44);
  ring(ball,m.under,[0,0,38],41,1.65,'z',40);
  cylinder(ball,m.under,[0,0,57],21,17,'z');
  cylinder(ball,m.gun,[0,0,75],13,44,'z');
  for(let i=0;i<4;i++)ring(ball,m.metal,[0,0,59+7*i],14,1.6,'z',20);
  barrel(ball,m,[0,0,85],141,8.94,m.bearing,1.26);
  return h;
}
