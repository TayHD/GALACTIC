import {group,box,cylinder,loft,sides} from '../model/geometry.js';
import {bar,axial,shaft} from '../machines/hardware.js';
import {crewMaterials} from './droidCrew.js';
import {flange,fasteners} from './chassis.js';

// One unpowered B1 in its transit posture. The head ducks between the
// knees, both ankles fold back against the hips, and the elbows sit low.
// All copies in a carrier share the geometry of this compact assembly.
export function foldedB1(m,detailed=false) {
  const h=group(null,'Stowed B1');
  const pin=(p,r,w,mat=m.edge)=>cylinder(h,mat,p,r,w,'x',r,10);
  const beam=(a,b,w,d,mat=m.skin)=>bar(h,mat,a,b,w,d,0,[1,0,0]);
  pin([0,0,0],34,185,m.under);
  box(h,m.edge,[0,62,0],[48,110,51]);
  loft(h,m.skin,[[79,47,42,0,-7,.6],[158,97,61,0,-7,.56],[251,83,51,0,-7,.58],[292,66,20,0,-7,.68]],null,10);
  pin([0,255,-7],39,258);
  beam([0,250,-9],[0,329,87],28,28,m.edge);
  const face=group(h,'Folded head',[0,319,106],[1.21,0,0]);
  axial(face,m.skin,[[-59,33,18,0,12],[-19,51,39,0,21],[48,47,33,0,23],[113,35,23,0,21],[157,22,15,0,11]],10);
  box(face,m.edge,[0,-2,72],[31,19,162]);
  for(const s of sides) {
    const x=72*s;
    cylinder(face,m.recess,[s*31,44,65],9,12,'x',10,8);
    cylinder(face,m.lens,[s*37,44,65],6,2,'x',7,8);
    const knee=[x,202,173], toe=[x,-47,208];
    beam([x,0,0],knee,51,29,m.edge);
    pin(knee,34,46);
    beam(knee,toe,42,39);
    beam([x,155,194],[x,33,214],17,32,m.edge);
    pin(toe,24,58,m.under);
    if(detailed){
      axial(h,m.skin,[[175,32,23,x,-58,.51],[202,36,26,x,-56,.59],[231,33,23,x,-59,.67],[266,32,15,x,-66,.51],[314,36,13,x,-69,.57]],10);
      box(h,m.edge,[x,-53,291],[55,6,37],0,[.076,0,0]);
      pin([x,-45,207],18,81,m.edge);
      pin([x,-45,207],10,88,m.bearing);
      pin(knee,28,62,m.bearing);
      pin(knee,23,69,m.skin);
      pin([s*149,255,-7],13,14,m.skin);
      pin([s*141,89,196],22,41,m.under);
      beam([s*126,172,-28],[s*146,61,-19],9,8,m.under);
      beam([s*126,176,14],[s*146,61,27],9,8,m.bearing);
      shaft(h,m.bearing,[x,144,135],[x,-32,166],8,8,7);
      shaft(h,m.under,[x,42,155],[x,-44,166],13,11,8);
      box(h,m.skin,[x,186,202],[43,46,14],1.8,[.14,0,0]);
      box(h,m.under,[x,192,210],[22,4,3]);
      beam([x,143,194],[x,48,212],28,9);
      pin([s*163,42,9],14,9,m.bearing);
      cylinder(face,m.under,[s*49,20,2],13,7,'x',12,10);
      cylinder(face,m.edge,[s*53,20,2],9,4,'x',8,10);
      box(face,m.under,[s*37,44,65],[5,4,18]);
      for(let i=0;i<3;i++)box(face,m.edge,[s*26,13,i*8+128],[3,19,3]);
    }else box(h,m.skin,[x,-69,250],[68,30,134]);
    box(h,m.edge,[x,-85,249],[69,9,135]);
    const elbow=[s*147,42,9], hand=[s*141,89,196];
    pin([s*121,255,-7],38,37,m.skin);
    pin([s*144,255,-7],21,14,m.under);
    beam([s*126,255,-7],elbow,33,23);
    pin(elbow,24,35);
    beam(elbow,hand,38,27);
    beam([s*139,58,42],[s*134,98,174],11,22,m.edge);
    box(h,m.edge,[s*141,83,212],[33,52,45]);
    for(const i of [-1,1])box(h,m.skin,[s*141+i*8,62,223],[11,44,17]);
  }
  return h;
}

// Local axes follow the vehicle. The rack moves forward along +Z. Columns
// are spaced in B1 sculpting units, so the same carrier fits both vehicles.
export function rack(g,m,c,p,columns,levels,scale,blocked=false) {
  const h=group(g,'Deployment rack',p);
  h.scale.setScalar(scale);
  const dz=426, dy=534, r=columns*dz*.5, b=levels*dy*.5;
  const packed=foldedB1(crewMaterials(c),scale>.15);
  box(h,m.bearing,[0,0,0],[92,b*2,r*2],1.8);
  for(const s of sides) {
    for(let j=0;j<=levels;j++) {
      const y=j*dy-b;
      box(h,m.black,[s*218,y,0],[374,36,2*r+42]);
      box(h,m.bearing,[s*409,y,0],[42,57,2*r+50]);
      box(h,m.pin,[s*428,y+13,0],[17,12,2*r+50]);
      if(j===levels)continue;
      for(let i=0;i<columns;i++) {
        const z=(i-(columns-1)*.5)*dz;
        box(h,m.under,[s*81,y+264,z],[83,410,131]);
        box(h,m.bearing,[s*136,y+276,z],[74,163,193]);
        if(!blocked&&c.load!=='empty'&&(c.load!=='half'||i<Math.ceil(columns/2))) {
          const droid=packed.clone();
          droid.position.set(151*s,y+118,z);
          droid.rotation.y=s*Math.PI/2;
          h.add(droid);
        }
      }
      for(const d of [-1,1])box(h,m.bearing,[s*293,y+260,r*d],[153,534,48]);
    }
    const wall=group(h,'End plate',[0,0,s*(r+45)],[0,s<0?Math.PI:0,0]);
    const w=387;
    box(wall,m.bearing,[0,0,0],[2*w,2*b+77,97],42);
    box(wall,m.gun,[0,0,49],[2*w-91,b*2-28,36],19);
    for(const d of sides){
      box(wall,m.bearing,[d*294,0,72],[65,b*2-61,51],12);
      fasteners(wall,m,[d*294,-b+56,99],[d*294,b-56,99],6,13,'z',m.black);
    }
    for(let i=0;i<levels;i++){
      const y=(i+.5)*dy-b;
      flange(wall,m,[0,y,76],198,52,'z',m.bearing,8);
      cylinder(wall,m.under,[0,y,129],105,57,'z',77,24);
      cylinder(wall,m.black,[0,y,161],44,16,'z',41,16);
    }
  }
  return h;
}
