import {group,box,cylinder,panel,ellipsoid,ring,tube,loft,sides,V,mix} from '../model/geometry.js';
import {makeMaterials} from '../model/materials.js';
import {shoulder,upperArm,forearm,finger} from '../model/arms.js';
import {greave,thigh,knee,boot} from '../model/legs.js';
import {torso} from '../model/torso.js';
import {scoutBell,scoutSleeve,scoutGlove,scoutBoot,scoutGreave,scoutKnee,scoutThigh} from '../model/scoutArmor.js';
import {buildHead} from '../model/headgear.js';
import {joint} from '../machines/b1Limbs.js';
import {bar,linkage} from '../machines/hardware.js';

// Crew poses use the same armour panels and helmets as the troopers.
// A grip point is the center of a horizontal handle in seat coordinates.
// The thumb and four curled fingers sit on opposite sides of this point.
function hand(g,m,p,s,yaw) {
  const glove=group(g,'Control glove',p,[0,yaw,0]);
  glove.scale.x=s;
  ellipsoid(glove,m.glove,[0,6,-21],[28,22,26]);
  ellipsoid(glove,m.glove,[0,15,-4],[29,16,23],[-.223,0,0]);
  for(let j=0;j<4;j++) {
    const x=13.4*j-20.1;
    const d=(3-j)*1.32;
    finger(glove,m,[[x,14,-9],[x,17,8],[x,8,15+d],[x,-10,14+d],[x-1,-14,1]],7.14-.19*j);
  }
  finger(glove,m,[[-16,1,-23],[-26,-13,-13],[-24,-20,-1],[-17,-15,10]],8.5);
  const plate=group(glove,'Dorsal glove plate',[0,26,-14],[.292,0,0]);
  box(plate,m.inlay,[0,0,0],[45,6,39],2.12);
  box(plate,m.armor,[0,3,1],[43,6,36],2.13);
  return glove;
}

function seatedLeg(g,m,s,profile,scout) {
  const side=group(g,s<0?'Right leg':'Left leg');
  side.scale.x=s;
  // Convert offsets from the seat mounting point into sculpt coordinates.
  const [kx,ky,kz]=profile.knee;
  const [x,y,z]=profile.foot;
  const foot=group(side,'Boot',[x,540+y,z],[profile.rake??0,profile.toe??.115,0]);
  (scout?scoutBoot:boot)(foot,m);
  const cap=[kx,540+ky,kz];
  const start=V(0,86,0).applyQuaternion(foot.quaternion).add(foot.position);
  const end=V(...cap).lerp(start,.102);
  const [shin,sl]=linkage(side,'Greave',start.toArray(),end.toArray(),[.262,0,1]);
  (scout?scoutGreave:greave)(shin,m,sl);
  const pad=group(side,'Knee',cap,[-.393,.22,0]);
  (scout?scoutKnee:knee)(pad,m);
  const hip=V(78,545,7);
  const seat=V(...cap).lerp(hip,.132);
  const [top,ul]=linkage(side,'Thigh',seat.toArray(),hip.toArray(),[.12,.92,.348]);
  (scout?scoutThigh:thigh)(top,m,ul);
}

// Returns mount points in the local frame of the caller's vehicle. This
// keeps the controls fixed to the handgrips at any scale and torso lean.
export function cloneCrew(g,c,profile) {
  const {position,scale,lean=.103,grip,helmet=c.helmet||'p2',yaw=0,gauntlet=.06,seat=false}=profile;
  const root=group(g,seat?'Seated clone':'Clone gunner',position,[0,yaw,0]);
  root.scale.setScalar(scale);
  const body=group(root,'Forward lean',[0,0,0],[lean,0,0]);
  const man=group(body,'Clone',[0,-540,0]);
  const scout=helmet==='scout';
  const cfg={...c,pattern:'plain',body:scout?'scout':'standard',helmet,optic:'none',seated:seat,pack:'none'};
  const m=makeMaterials(cfg);
  for(const mat of Object.values(m)) mat.name='Crew '+mat.name;
  const torsoGroup=torso(man,m,!seat,cfg);
  torsoGroup.rotation.y=0;
  const helmetGroup=buildHead(man,m,cfg);
  helmetGroup.rotation.set(-lean+.081,profile.look??.034,0);
  if(helmet==='driver'||helmet==='pilot'||helmet==='gunner') {
    const respirator=group(man,'Crew chest box',[0,809,87],[-.06,0,0]);
    box(respirator,m.gasket,[0,0,0],[108,105,38],7);
    box(respirator,m.shell,[0,4,16],[92,89,24],4);
    box(respirator,m.graphite,[0,9,30],[72,43,7],2);
    for(let j=0;j<4;j++)box(respirator,m.edging,[0,24-j*10,34],[57,5,4],1);
    for(const s of sides) {
      tube(man,m.gasket,[[s*56,955,70],[s*69,924,112],[s*56,889,128],[s*35,860,107]],11.7,true,12);
      cylinder(respirator,m.alloy,[s*34,49,19],14,16);
    }
  }
  const grips={};
  for(const s of sides) {
    const gl=group(man,s<0?'Right arm':'Left arm');
    const target=V(grip[0]*s,grip[1],grip[2]);
    grips[s]=target.clone().multiplyScalar(scale).applyQuaternion(root.quaternion).add(root.position).toArray();
    hand(root,scout?{...m,armor:m.glove,inlay:m.gasket}:m,target.toArray(),s,gauntlet*s);
    const wrist=target.add(V(-3*s,2,-32)).applyAxisAngle(V(1,0,0),-lean).add(V(0,540,0)).toArray();
    const shoulderCenter=[119*s,867,0];
    const elbow=joint(shoulderCenter,wrist,161,157,[s*.62,-1,-.24]);
    const socket=group(gl,'Pauldron',shoulderCenter,[.045,0,0]);
    const shell=group(socket,'Shoulder bell',[-s*119,-867,0]);
    shell.scale.x=s;
    (scout?scoutBell:shoulder)(shell,m);
    const [upper,L]=linkage(gl,'Upper arm',elbow,shoulderCenter,[0,0,1]);
    (scout?scoutSleeve:upperArm)(upper,m,L,s);
    ellipsoid(gl,m.gasket,elbow,[35,35,35]);
    if(scout)scoutGlove(gl,m,wrist,elbow,s);
    else forearm(elbow,wrist,gl,m,s<0);
    if(seat)seatedLeg(group(root,'Leg mount',[0,-540,0]),m,s,profile,scout);
  }
  return {root,helmet:helmetGroup,grips};
}

// Seated controls with the same handle coordinates for a parked vehicle.
export function controls(g,m,c,profile,pivot) {
  const occupied=c.crew!=='empty';
  const {scale,grip,position,hardware=1}=profile;
  const seated=occupied&&cloneCrew(g,c,{...profile,helmet:c.crew,seat:true});
  for(const s of sides) {
    const [x,y,z]=occupied?seated.grips[s]:[s*grip[0]*scale+position[0],grip[1]*scale+position[1],grip[2]*scale+position[2]];
    const width=63*scale,d=x-s*(width*.55+4*hardware),r=10.73*scale;
    bar(g,m.bearing,pivot,[d*.733,y,z+17*scale],12*scale,25*scale,1.38,[0,1,0]);
    tube(g,m.bearing,[[d*.706,y,z+16*scale],[d,y,z],[x,y,z]],r*.71);
    cylinder(g,m.black,[x,y,z],r,width,'x');
    cylinder(g,m.edge,[x+s*width*.5,y,z],r*1.29,5.41*hardware,'x');
    box(g,m.under,[d,y,z],[15*scale,42*scale,34*scale],2.21);
    cylinder(g,m.hot,[d,y+21*scale,z],3.12*scale,3*hardware);
    tube(g,m.gun,[[d,y-12*scale,z],[d*.82,y-41*scale,z+28*scale],[0,pivot[1]-28*scale,pivot[2]]],2.84*scale);
  }
  return seated;
}
