import {group,box,cylinder,ring,surface,tube,through,mix} from '../model/geometry.js';

// Front and back share both side seams. The inner edges turn around
// the neck, leaving a real opening. The outer rear edge starts the cape.
const rows=[
  [[-240,797,-14],[-214,783,83],[-136,777,125],[-28,804,143],[60,862,119],[112,925,70],[110,957,-29]],
  [[-236,828,-15],[-211,800,98],[-128,790,143],[-24,824,153],[62,875,123],[108,933,70],[105,962,-27]],
  [[-225,875,-17],[-202,847,94],[-120,866,142],[-15,888,144],[68,906,122],[106,945,59],[99,968,-29]],
  [[-205,933,-24],[-185,909,82],[-107,918,131],[-18,923,132],[52,932,102],[100,953,53],[94,973,-31]],
  [[-176,961,-27],[-149,952,67],[-99,954,106],[-30,955,108],[50,953,94],[90,963,52],[85,977,-32]],
  [[-86,976,-35],[-82,977,19],[-69,971,65],[-19,970,82],[43,972,77],[75,977,43],[74,977,-29]]
];
const sample=(count,curve)=>Array.from({length:count+1},(_,i)=>curve(i/count));
function front(u,v) {
  const [x,y,z]=through(rows.map(c=>through(c,u)),v);
  const gather=10.2*Math.sin(v*21+u*3.67)+4.76*Math.sin(24*u+7*v);
  return [x-gather*(1-u)*.67,y+3*Math.sin(v*15+u*5.34),
    z+gather*(.58+.31*Math.cos(v*2))*Math.sin(u*Math.PI)];
}
function back(u,v) {
  const a=front(0,v),b=front(1,v);
  const wave=Math.sin(Math.PI*u);
  const rise=55*(1-v)*Math.sin(Math.PI*Math.sqrt(u));
  const fold=6*Math.cos(u*35-v*2);
  return [mix(a[0],b[0],u),mix(a[1],b[1],u)+rise+6*wave,
    mix(a[2],b[2],u)-wave**.56*(120-56*v+fold)];
}
function cape(u,v) {
  const [x,y,z]=back(u,0);
  const fall=1-v;
  const a=(u-.5)*Math.PI;
  const edge=137+77*(u-.45)**2+23*Math.sin(12*u)+6*Math.cos(22*u);
  const sweep=fall*(241*Math.sin(a)-34);
  const crease=(18+11*fall)*Math.cos(32*u-v*4)+7*Math.sin(52*u+v*5.6);
  return [mix(x,sweep,.91*fall)-fall*(71+16*Math.sin(u*9+v*3)),
    mix(edge,y,v)+8*Math.sin(u*11+1.7)*fall,
    z-fall*(140+104*Math.cos(a)+crease)-Math.sin(Math.PI*v)*(31+46*u**4)];
}

export function magnaFabric(g,m) {
  const h=group(g,'Shoulder wrap and cape');
  const collar=group(h,'Mantle');
  surface(collar,m.cloak,84,40,front);
  surface(collar,m.cloak,84,32,back,{reverse:true});
  for(const v of [0,1])tube(collar,m.hem,sample(84,u=>front(u,v)),1.94);
  tube(collar,m.hem,sample(84,u=>back(u,1)),1.83);
  for(const u of [.197,.224])tube(collar,m.braid,sample(40,v=>front(u,v)),1.7);
  const clasp=group(collar,'Mantle clasp',front(.759,.385),[-.31,.61,-.41]);
  cylinder(clasp,m.edge,[0,0,0],16,11,'z');
  cylinder(clasp,m.under,[0,0,6],13.6,4,'z');
  for(let i=0;i<4;i++)box(clasp,m.bearing,[-6+i*4,0,9],[1.92,20,2],.54);
  ring(clasp,m.brass,[0,0,9],12,1.58,'z');
  const cloth=group(h,'Cape');
  surface(cloth,m.cloak,84,48,cape,{reverse:true});
  for(const u of [0,1])tube(cloth,m.hem,sample(48,v=>cape(u,v)),2);
  tube(cloth,m.hem,sample(84,u=>cape(u,0)),2.33);
  for(const u of [.084,.103])tube(cloth,m.braid,sample(48,v=>cape(u,v)),1.48);
}
