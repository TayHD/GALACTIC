import {cylinder,ellipsoid,group,loft,patch,ring,sides,tube,V} from '../model/geometry.js';
import {bar,linkage,metal,pivot,shaft,tooling} from './hardware.js';
import {magnaBody} from './magnaBody.js';
import {magnaHead} from './magnaHead.js';
import {magnaFabric} from './magnaFabric.js';
import {magnaLeg} from './magnaLeg.js';
import {joint} from './b1Limbs.js';
import {electrostaff,staffMaterials} from './electrostaff.js';

function guard(g,m,s) {
  const plate=group(g,'Shoulder guard');
  plate.scale.x=s;
  const rows=[
    [[48,-54,20],[53,-51,0],[48,-49,-22]],
    [[35,-30,42],[54,-29,0],[35,-27,-42]],
    [[8,5,50],[39,3,1],[9,4,-51]],
    [[-14,29,34],[20,31,0],[-14,27,-33]],
    [[-18,39,15],[-4,43,0],[-18,39,-15]]
  ];
  patch(plate,m.skin,rows,.82,7);
  for(const i of [0,2])tube(plate,m.edge,rows.map(row=>row[i]),1.85);
  tube(plate,m.edge,rows[0],2.26);
  bar(plate,m.under,[22,0,0],[47,-27,0],15,21,1.9);
}

function arm(g,m,s,w) {
  const h=group(g,s<0?'Right arm':'Left arm');
  const a=[s*137,897,-6];
  const b=joint(a,w,181,174,[s*.82,-1,-.66]);
  const cap=group(h,'Shoulder bearing',a);
  ellipsoid(cap,m.bearing,[0,0,0],[31,31,31]);
  guard(cap,m,s);
  const [upper,l]=linkage(h,'Upper arm',b,a);
  cylinder(upper,m.under,[0,l/2,0],10.5,l-21,'y',13);
  loft(upper,m.skin,[[33,13,12],[54,15,15],[l-73,17,17],[l-32,21,22],[l-21,20,21]],null,24);
  for(const d of sides)shaft(upper,m.bearing,[d*12,35,-8],[d*16,l-39,-6],4.71);
  ring(upper,m.under,[0,l-37,0],21,1.92);
  const offset=p=>V(...p).sub(V(...b));
  const axis=offset(a).cross(offset(w)).normalize().multiplyScalar(s);
  const [fore,L]=linkage(h,'Forearm',b,w,axis.toArray());
  pivot(fore,m,[0,0,0],19,39,m.bearing,2).rotation.y=-Math.PI/2;
  cylinder(fore,m.bearing,[0,20,0],9,15);
  loft(fore,m.skin,[[22,14,17],[30,19,23],[54,21,25],[81,19,20],[98,16,15],[116,13,11]],
    ([x,y,z],{j,c})=>[x,y-(j>2?42*(1-Math.abs(c)):0),z],28);
  for(const d of sides) {
    shaft(fore,m.under,[d*12,36,0],[d*9,90,0],6);
    shaft(fore,m.pin,[d*9,73,0],[d*8,L-13,0],3.9);
  }
  cylinder(fore,m.bearing,[0,123,0],5,72);
  loft(fore,m.bearing,[[L-23,10,9],[L-17,14,13],[L-9,13,12]],null,22);
  const end=group(h,'Wrist bearing',w);
  ellipsoid(end,m.under,[0,0,0],[16,16,16]);
}

export function magnaMaterials(m) {
  tooling(m,0x626876,0x878891,0x383739,.63);
  m.skin.roughness=.487;
  m.cloak=metal('Dusty linen',0xc2b5a5,.94,.02,1.49);m.cloak.userData.cloth=true;
  m.hem=metal('Woven edging',0x9c9288,.88,.03,1.08);m.hem.userData.cloth=true;
  m.braid=metal('Border thread',0x464c44,.84,.02,1);m.braid.userData.cloth=true;
  m.redGlass=metal('Crimson lens',0x76161d,.24,.51,.24,0x811220);
  staffMaterials(m);
}

export function magna(g,m,c) {
  magnaMaterials(m);
  const head=magnaHead(g,m,c);
  magnaBody(g,m);
  const {weapon,wrists}=electrostaff(g,m,c.weapon==='active');
  for(const [i,s] of sides.entries()) {
    arm(g,m,s,wrists[i]);
    magnaLeg(g,m,s);
  }
  if(c.mantle==='cloak')magnaFabric(g,m);
  return {head,weapon};
}
