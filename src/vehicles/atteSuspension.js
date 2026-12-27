import {group,box,cylinder,loft,panel,ring,tube,sides,tau} from '../model/geometry.js';
import {linkage,strut,bar,pivot} from '../machines/hardware.js';
import {chine,rivet} from './chassis.js';
import {bearing,yoke} from './walker.js';

// On the braced walker the short legs are folded low and out along Z.
// The two long ones carry the center drive through the bellows.
export const drive=[337,525,-121];
export const walkerMeters=.0085;
export const clampFace=426;

function shoe(frame,m,position,main) {
  const shoe=group(frame,'Magnetic foot',position);
  const shoeScale=main?1.365:1;
  shoe.scale.setScalar(shoeScale);
  const g=group(shoe,'Sole',[0,-109,0]);
  // The bell flares almost to the tips of the cleats. Leave a short
  // rubber neck under the axle so the fork can still sweep over it.
  loft(g,m.black,[[0,74],[3,81],[10,81],[15,78]],null,40);
  loft(g,m.bearing,[[9,81],[12,84],[18,84],[22,82],[23,78],[57,69],[61,65],[64,57]],null,40);
  ring(g,m.edge,[0,18,0],82,2.3);
  ring(g,m.black,[0,61,0],62,2);
  cylinder(g,m.under,[0,65,0],48,8);
  cylinder(g,m.alloy,[0,73,0],32,13);
  for(let i=0;i<8;i++) {
    const foot=group(g,'Cleat',[0,i%2,0],[0,tau*i/8,0]);
    const reach=i%2?87:92;
    chine(foot,m.edge,[[69,0,1,35,15,4,2],[81,0,0,24,15,4,2],[reach,0,0,8,13,3,2]]);
    // Paired ribs frame the dark service pockets above each shoe.
    for(const x of [-12,12])bar(foot,m.edge,[x,57,68],[x,31,75],4,5,.8,[0,1,0]);
    box(foot,m.under,[0,43,73],[19,12,5],.8,[-.26,0,0]);
    rivet(foot,m,[0,20,83],3.12,'y',m.bearing);
  }
  for(const side of sides)bar(shoe,m.bearing,[side*24,-40,0],[side*31,1,0],11,39,1.46);
  return shoe;
}

// Two tapered cast arms and the recessed ram leave daylight through the
// fork even in the crouched pose. The through-bolt belongs to the axle.
function fork(g,m,knee,ankle) {
  const [h,length]=linkage(g,'Twin leg castings',knee,ankle,[1,0,0]);
  for(const s of sides) {
    const casting=group(h,'Cast arm');
    casting.scale.x=s;
    const shape=[[17,19],[46,43],[43,86],[26,length-8],[12,length-15],[18,71]];
    panel(casting,m.bearing,shape,57,2.1);
    for(const d of sides){
      panel(casting,m.edge,shape.map(([x,y])=>[x-1,y]),3,1.14,[0,0,d*29]);
      bar(casting,m.skin,[42,44,d*32],[24,length-21,d*32],3,3,.75);
      for(const y of [51,73,length-64])rivet(casting,m,[y>100?24:31,y,d*32],3.1,'z',m.bearing);
    }
  }
  strut(h,m,[0,14,0],[0,length-12,0],9.8,.453,m.bearing);
  return h;
}
function leg(h,m,front,stride,spread) {
  const t=front?1:-1;
  const z=front?392:-638;
  const hip=[172,front?323:307,z];
  const knee=[226,183,front?333:-564];
  const ankle=[252+spread,109,knee[2]+t*240+stride];
  const mount=group(h,front?'Leading leg':'Trailing leg',hip);
  box(mount,m.under,[-32,7,0],[148,84,131],9.1);
  pivot(mount,m,[0,0,0],49,104,m.bearing,2);
  const hock=group(h,front?'Front hock':'Hind hock',knee);
  bearing(hock,m,[0,0,0],54,58);
  const [thigh,l]=linkage(h,'Upper leg',hip,knee,[1,0,0]);
  box(thigh,m.under,[0,l/2,0],[84,l,47],6);
  for(const s of sides) {
    bar(thigh,m.edge,[s*35,12,0],[s*31,l-16,0],26,52,2.38);
    strut(thigh,m,[s*52,3,21],[s*48,l-17,13],12.7,.39,m.bearing);
    tube(thigh,m.black,[[s*41,3,-16],[s*55,l*.46,-24],[s*47,l*.76,-18],[s*42,l-4,-4]],5.1);
  }
  const shin=fork(h,m,knee,ankle);
  const foot=shoe(h,m,ankle,false);
  bearing(foot,m,[0,0,0],40,59);
  thigh.name=front?'Front upper arm':'Hind upper arm';
  shin.name=front?'Front fork':'Hind fork';
  foot.name=front?'Front pad':'Hind pad';
}

export function suspension(g,m,c) {
  for(const s of sides) {
    const h=group(g,s<0?'Starboard truck':'Port truck');
    h.scale.x=s;
    const stride=c.stance==='staggered'?s*33:0;
    const spread=c.stance==='splay'?46:0;
    const ankle=[487+spread,109*1.365,-121-stride*1.8];
    // A shallow magnetic seat on the outer cap accepts the LAAT/c.
    const center=group(h,'Trunnion',drive);
    bearing(center,{...m,panel:m.edge},[0,0,0],99,56,'drive');
    cylinder(center,m.bearing,[79,0,0],68,14,'x',68,48);
    ring(center,m.under,[85,0,0],67,3,'x',48);
    const catchPlate=group(h,'Lifting seat',[clampFace,drive[1],drive[2]]);
    cylinder(catchPlate,m.edge,[-5,0,0],59,7,'x',59,48);
    ring(catchPlate,m.trim,[-2,0,0],58,2,'x',44);
    for(const z of sides) {
      box(catchPlate,m.under,[-1.3,0,z*21],[2.6,83,19],1.03);
      box(catchPlate,m.bearing,[-1.39,0,z*21],[2.3,77,11],.84);
    }
    const arm=yoke(h,m,ankle,drive,1.53);
    arm.name='Center fork';
    const foot=shoe(h,m,ankle,true);
    foot.name='Center pad';
    bearing(foot,m,[0,0,0],42,59);
    // Both halves are solid pieces. Their overlap changes as the ram
    // swings out with the ankle, so length never scales a joint.
    const top=[204,302,-121];
    const end=[ankle[0]-32,ankle[1],ankle[2]];
    const [socket]=linkage(h,'Jack housing',top,end,[0,0,1]);
    const [rod]=linkage(h,'Jack rod',end,top,[0,0,1]);
    cylinder(socket,m.under,[0,100,0],23,200);
    cylinder(socket,m.edge,[0,106,0],25,146);
    for(const y of [32,169,191])cylinder(socket,m.bearing,[0,y,0],27,11);
    cylinder(rod,m.pin,[0,114,0],14,228);
    cylinder(rod,m.bearing,[0,36,0],23,54);
    ring(rod,m.under,[0,62,0],22,3);
    for(const at of [socket,rod]) {
      cylinder(at,m.bearing,[0,0,0],34,62,'z');
      for(const d of sides)cylinder(at,m.edge,[0,0,d*34],23,12,'z');
    }
    for(const t of [true,false])leg(h,m,t,stride,spread);
  }
}
