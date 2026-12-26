import {group,box,panel,cylinder,ring,insetScrew,surface,tube,loft,sides,tau,through,mix} from './geometry.js';

// The airfoil-like rear casing is continuous between the two horns. The
// motor shoulders and nozzles sit below the rounded crown of the spine.
const core=[
  [-65,24,16,0,42],[-59,53,29,0,39],[-45,74,37,0,35],[-26,83,42,0,32],
  [14,90,46,0,33],[52,83,47,0,36],[75,72,45,0,37],
  [88,52,40,0,43],[100,36,35,0,48],[118,27,27,0,52],[137,13,16,0,54],[141,3,5,0,55]
];
const pod=[
  [-79,10,10,69,33],[-73,14,19,69,32],[-61,22,31,68,32],
  [-44,27,39,68,32],[-18,32,46,66,32],[20,36,50,62,31],[57,33,46,60,30],
  [80,28,38,57,34],[94,22,29,55,38],[102,14,22,52,41],[107,4,9,51,42]
];
function skin(rows,u,v,d=0) {
  const [y,w,r,x,z]=through(rows,v);
  const a=tau*u;
  return [x+(w+d)*Math.sin(a),y,z+(r+d)*Math.cos(a)];
}
const path=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n));

function motor(g,m) {
  const engine=group(g,'Lift housing');
  surface(engine,m.armor,48,52,(u,v)=>skin(pod,u,v),{wrap:true,caps:true});
  // Shallow cover with a stepped lip on the outer cheek.
  const cover=(u,v,d)=>{
    const a=.182+(u-.5)*.12*(.23+.77*Math.sin(v*Math.PI)**.28);
    return skin(pod,a,.31+v*.416,d);
  };
  for(const [mat,d] of [[m.gasket,1.07],[m.inlay,1.85],[m.shell,2.62]]) {
    const inset=(d-1)*.045;
    surface(engine,mat,12,19,(u,v)=>cover(mix(inset,1-inset,u),mix(inset,1-inset,v),d));
  }
  tube(engine,m.moulding,path(36,t=>skin(pod,.128,.019+t*.857,.4)),1.33,false,7,1);
  for(const t of [.15,.47,.689]) {
    tube(engine,m.edging,path(28,u=>skin(pod,-.21+.47*u,t,.84)),1.22,false,6,1);
  }
  // A narrow crown ridge wraps forward into the carrier.
  tube(engine,m.moulding,[[46,83,-8],[48,108,12],[48,113,36],[47,110,55],[44,91,69]],5.25);
  tube(engine,m.edging,[[46,85,-11],[48,110,15],[48,115,35],[47,111,57],[44,94,71]],3.7);
  for(const v of [.372,.656]) {
    insetScrew(engine,m,cover(.483,v,2.7),'x',2.65);
  }
  const intake=group(engine,'Inlet',[34,20,79],[-.098,.23,-.221]);
  const outline=[[-12,18],[-7,25],[6,23],[12,16],[11,-17],[7,-24],[-7,-22],[-13,-12]];
  for(const [mat,s,z] of [[m.edging,1.17,1.1],[m.graphite,1,3.86],[m.recess,.87,5.19]]) {
    panel(intake,mat,outline.map(([x,y])=>[x*s,y*s]),3,1,[0,0,z]);
  }
  for(let i=-4;i<=4;i++)box(intake,m.metal,[0,i*4.2,7.75],[19-.27*i*i,2.23,3],.41,[-.416,0,.065]);
  // Independent swivel between the two-part boot and hollow nozzle.
  const neck=group(engine,'Nozzle carrier',[69,-72,33],[0,0,.068]);
  cylinder(neck,m.graphite,[0,-5,0],13,14,'y',11,26);
  cylinder(neck,m.alloy,[0,-12,0],9,11,'y',8,20);
  const bell=group(neck,'Exhaust',[0,-13,0]);
  loft(bell,m.metal,[[-29,16.7],[-27,17.2],[-24,16.2],[-10,11],[-4,9],[1,10]],null,36,false);
  loft(bell,m.gun,[[-29,14.24],[-13,9],[-7,6]],null,32,false);
  cylinder(bell,m.recess,[0,-8,0],7,3,'y',6,22);
  for(const y of [-4,0])ring(bell,m.gun,[0,y,0],9.74,1.5,'y',26);
  ring(bell,m.alloy,[0,-28,0],15.94,1.62,'y',32);
}

export function liftPack(p,m) {
  p.position.set(0,798,-121);
  p.scale.x=.956;
  box(p,m.gasket,[0,8,-5],[142,152,32],7);
  box(p,m.graphite,[0,11,1],[162,151,22],6);
  const chassis=group(p,'Pressurized core');
  surface(chassis,m.shell,56,55,(u,v)=>skin(core,u,v),{wrap:true,caps:true});
  const center=(u,v,d)=>skin(core,.076*(u-.5),.167+.792*v,d);
  surface(chassis,m.edging,16,44,(u,v)=>center(u,v,1.1));
  surface(chassis,m.armor,14,44,(u,v)=>center(.101+.798*u,v,1.94));
  for(const s of sides) {
    const h=group(p,'Turbine housing');h.scale.x=s;
    motor(h,m);
    box(h,m.moulding,[76,-28,-3],[16,64,33],2.24,[0,0,.19]);
    for(const y of [-43,-29,-15])insetScrew(h,m,[85,y,0],'x',3.23);
  }
  box(chassis,m.graphite,[0,120,80],[6,14,3],1.35,[-.342,0,0]);
  insetScrew(chassis,m,[0,78,83],'z',3.15);
  for(const y of [-28,-22,-16])box(chassis,m.moulding,[0,y,76],[24,2.2,4],.88);
}
