import {group,box,loft,cylinder,ellipsoid,sides,ring,tube,surface,tau} from '../model/geometry.js';
import {tooling,metal,axial,bar,pivot,mast} from '../machines/hardware.js';
import {chine,rivet} from './chassis.js';
import {boardOffset,runningGear} from './persuaderDrive.js';
import {mountWeapon} from '../machines/droidWeapons.js';
import {b1Arm,b1Legs} from '../machines/b1Limbs.js';
import {b1Head} from '../machines/b1Head.js';
import {trunk} from '../machines/b1.js';
import {crewMaterials} from './droidCrew.js';
import {chassisScale} from '../model/exportScale.js';

export const elevation=c=>c.aim==='raised'?-.218:0;
export const sightPitch=c=>c.aim==='raised'?-.118:.071;

// Tapered socket, fluted jacket and open front. The lips are turned
// back into the bore. The muzzle cap has eight radial gas ports.
function muzzle(g,m,z,r,length) {
  const h=group(g,'Vented muzzle',[0,0,z]);
  axial(h,m.bearing,[[-length-5,r*.82],[-length,r*.98],[-length*.93,r],
    [-length*.45,r],[-length*.45,r*.67],[-length*.92,r*.67]],48,null,false);
  axial(h,m.metal,[[-length*.17,r*.823],[-length*.08,r*.8],[0,r*.79],
    [0,r*.68],[-length*.08,r*.67],[-length*.17,r*.67],[-length*.17,r*.823]],48,null,false);
  cylinder(h,m.recess,[0,0,-length*.883],r*.681,2,'z');
  ring(h,m.pin,[0,0,-.64],r*.747,r*.045,'z',48);
  for(let i=0;i<8;i++) {
    const slot=group(h,'Muzzle rib',[0,0,0],[0,0,i*tau/8]);
    const profile=[[1,-.45],[.823,-.17],[.67,-.17],[.67,-.45]];
    surface(slot,m.bearing,4,3,(u,v,j,k)=>{
      const a=(u-.5)*tau/12,[d,z]=profile[k];
      return [Math.cos(a)*d*r,Math.sin(a)*d*r,z*length];
    });
    for(const s of sides)surface(slot,m.under,1,1,(u,v)=>{
      const a=s*tau/24,d=r*(.67+u*(.33-v*.177));
      return [Math.cos(a)*d,Math.sin(a)*d,length*(v*.28-.45)];
    },{reverse:s>0});
  }
}

function ordnance(g,m,c) {
  const mount=group(g,'Ordnance mount',[175,291,90],[elevation(c),0,0]);
  pivot(mount,m,[5,0,0],43,36,m.under,2);
  for(const z of [-49,39]) {
    bar(mount,m.bearing,[14,-35,z],[106,31,z],22,15,1.93);
    bar(mount,m.edge,[22,-33,z+8],[102,26,z+8],12,4,1.31);
  }
  const heavy=group(mount,'Ion cannon',[34,-32,0]);
  axial(heavy,m.metal,[[-150,6],[-142,14],[-131,17],[-62,17],[-43,26],
    [38,26],[48,20],[184,20],[202,18],[310,16],[345,14],[588,12],[614,19],[624,19]],40);
  cylinder(heavy,m.bearing,[0,0,3],28,72,'z');
  for(const [z,r,w,mat] of [[-119,18,7,m.edge],[-61,23,13,m.under],[-46,31,12,m.edge],
    [-23,29,9,m.bearing],[13,30,9,m.under],[48,31,14,m.edge],[59,28,8,m.alloy],
    [146,23,5,m.edge],[214,19,9,m.bearing],[300,21,35,m.bearing],[341,20,44,m.alloy],
    [377,19,23,m.metal],[590,16,13,m.under],[607,21,6,m.edge],[616,22,7,m.under]]) {
    cylinder(heavy,mat,[0,0,z],r,w,'z',r,36);
  }
  for(let j=0;j<5;j++)ring(heavy,m.black,[0,0,76+13*j],21,3.4,'z',32);
  muzzle(heavy,m,695,21,74);
  const light=group(mount,'Repeating cannon',[105,36,0]);
  axial(light,m.bearing,[[-178,8],[-171,14],[-119,14],[-96,12],[-61,15],[-55,19],
    [59,19],[64,17],[112,17],[158,12],[180,7.46],[367,6.64]],36);
  for(const [z,r,w,mat] of [[-161,16,8,m.edge],[-121,16,14,m.under],[-74,17,11,m.edge],
    [-52,22,17,m.bearing],[0,21,22,m.metal],[44,22,16,m.under],[77,19,8,m.edge],
    [151,15,12,m.alloy],[366,11,9,m.bearing]])cylinder(light,mat,[0,0,z],r,w,'z',r,32);
  for(let j=0;j<4;j++)ring(light,m.black,[0,0,95+j*13],16.5,2.63,'z',32);
  box(light,m.under,[0,15,-114],[14,5.73,69],1.41);
  muzzle(light,m,413,10.36,46);
  return mount;
}

function optic(g,m,c) {
  const support=group(g,'Sight support',[168,0,0]);
  mast(support,m,[1,556,87],396.786,3.42,m.edge);
  mast(support,m,[1,556,109],226,4.5,m.bearing);
  for(const [a,b] of [[[0,551,96],[12,643,317]],[[0,510,198],[12,617,309]]]) {
    pivot(support,m,a,18.3,88,m.verde,2);
    bar(support,m.under,a,b,17,18,1.96);
    for(const d of [-10,10])bar(support,m.edge,[a[0]+d,a[1],a[2]],[b[0]+d,b[1],b[2]],4,14,1.34);
    pivot(support,m,b,12.4,42,m.bearing,1);
  }
  pivot(support,m,[-13,630,315],17,65,m.bearing,1);
  const eye=group(support,'Sensor',[-44,630,315],[sightPitch(c),0,0]);
  axial(eye,m.under,[[-17,15],[-8,18],[15,24],[26,24],[37,17],[73,16]],32);
  cylinder(eye,m.verde,[0,0,43],23,12,'z');
  cylinder(eye,m.under,[0,24,46],13,26);
  const ball=group(eye,'Photoreceptor',[0,0,90]);
  ellipsoid(ball,m.bearing,[0,0,0],[34,35,34]);
  ring(ball,m.edge,[0,0,-4],33,2.2,'z');
  for(const side of sides) {
    const trim=group(ball,'Lens guard',[0,0,0],[0,side*.208,0]);
    for(const [x,r,mat] of [[0,2.8,m.black],[3*side,1.48,m.edge]]) {
      tube(trim,mat,Array.from({length:15},(_,i)=>{
        const a=(i-7)*.191;
        return [x,34.6*Math.sin(a),34*Math.cos(a)];
      }),r);
    }
  }
  surface(ball,m.optic,12,24,(u,v)=>{
    const a=(v-.5)*2.63,q=(u-.5)*.35;
    return [35*Math.sin(q)*Math.cos(a),35.4*Math.sin(a),35.2*Math.cos(a)*Math.cos(q)];
  });
  // A folded sheet hangs over the lens. The cheeks taper to two
  // narrow points behind the illuminated slit.
  chine(eye,m.skin,[[12,0,43,48,43,2,2],[91,0,43,48,43,2,2],[104,0,43,48,42,2,2],[129,0,26,30,42,1.5,1.5]]);
  for(const d of sides) {
    const cheek=group(eye,'Hood cheek',[40*d,0,0]);
    chine(cheek,m.under,[[17,0,36,44,2,1,1],[46,0,4,44,2,1,1],[67,0,27,44,2,1,1],[98,0,39,44,2,1,1]]);
    bar(cheek,m.skin,[0,46,15],[0,4,46],6,7,1.28);
    bar(cheek,m.skin,[0,4,46],[0,41,96],6,7,1.28);
    for(const z of [33,67,90])rivet(eye,m,[25*d,49,z],2.43,'y');
  }
  cylinder(eye,m.under,[0,62,57],5,29);
  loft(eye,m.edge,[[73,11,11,0,57],[76,12,12,0,57],[81,10,10,0,57],[84,5,5,0,57]],null,24);
  return eye;
}

function rider(g,m,s,z) {
  const scale=chassisScale('b1')/chassisScale('persuader');
  const seat=group(g,'B1 tank rider',[s*(boardOffset+49),166+36.26*scale,z],[0,s*Math.PI/2,0]);
  const man=group(seat,'Passenger',[0,-559*scale,10*scale]);
  man.scale.setScalar(scale);
  trunk(man,m,true);
  b1Head(man,m,{machine:'b1',optic:'bare'},[0,1035,61],-s*.398,.48);
  b1Legs(man,m,{knee:s=>[s*87,573,220],ankle:s=>[s*93,308,198],yaw:.061,pitch:.28});
  const {right,left}=mountWeapon(man,m,'e5',[-66,721,174],[.033,-.143,-.105]);
  for(const d of sides)b1Arm(man,m,d,d>0?left:right,[d*.92,-.68,-.39],false,[112,868,-7]);
}

export function persuader(g,m,c) {
  tooling(m,0x948e77,0xb5af97,0x575147,.496);
  m.verde=metal('Patinated bronze',0x667469,.421,.523,1.17);
  m.optic=metal('Amber receptor',0xe6b35d,.18,.23,.05,0xffb03e);
  const frames=runningGear(g,m);
  let head,weapon;
  for(const frame of frames) {
    weapon=ordnance(frame,m,c);
    head=optic(frame,m,c);
  }
  if(c.riders==='boarded') {
    const infantry=crewMaterials(c);
    for(const s of sides)for(const z of [92,380])rider(g,infantry,s,z);
  }
  return {head,weapon};
}
