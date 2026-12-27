import {group,box,cylinder,loft,panel,ring,tube,sides,tau} from '../model/geometry.js';
import {linkage,strut,bar,pivot} from '../machines/hardware.js';
import {chine,fasteners,rivet} from './chassis.js';
import {bearing,yoke} from './walker.js';
import {inset} from './turboPlate.js';

// On the braced walker the short legs are folded low and out along Z.
// The two long ones carry the center drive through the bellows.
export const drive=[337,525,-121];
export const walkerMeters=.0085;
export const clampFace=426;

// Wheel hub over a loaded pin. The web between five spokes is open to a
// dark well, and grooved collars carry the width of the joint.
function hub(g,m,p,r,w,spokes=5) {
  const h=group(g,'Ring bearing',p),half=w/2;
  cylinder(h,m.under,[0,0,0],r*.9,w,'x',r*.9,40);
  for(const x of [-.3,0,.3])cylinder(h,m.edge,[x*w,0,0],r,w*.17,'x',r,40);
  for(const x of [-.15,.15])ring(h,m.black,[x*w,0,0],r*.92,r*.035,'x',36);
  for(const s of sides) {
    const cap=group(h,'Outer cover',[s*half,0,0]);cap.scale.x=s;
    cylinder(cap,m.edge,[-1,0,0],r*1.06,9,'x',r*1.04,44);
    cylinder(cap,m.under,[5,0,0],r*.83,3,'x',r*.83,40);
    ring(cap,m.skin,[5,0,0],r*.92,r*.135,'x',44);
    cylinder(cap,m.skin,[8,0,0],r*.42,12,'x',r*.35,28);
    cylinder(cap,m.bearing,[15,0,0],r*.15,5,'x',r*.13,6);
    for(let j=0;j<spokes;j++) {
      const arm=group(cap,'Hub spoke',[0,0,0],[tau*j/spokes,0,0]);
      box(arm,m.skin,[6,r*.57,0],[8,r*.6,r*.4],1.7);
      box(arm,m.edge,[10,r*.53,0],[2,r*.36,r*.17],.7);
      rivet(arm,m,[9,0,r*.93],r*.055,'x',m.bearing);
    }
  }
  return h;
}

function shoe(frame,m,position,main) {
  const shoe=group(frame,'Magnetic foot',position);
  const shoeScale=main?1.365:1;
  shoe.scale.setScalar(shoeScale);
  const g=group(shoe,'Sole',[0,-109,0]);
  // The bell flares almost to the tips of the cleats. Leave a short
  // rubber neck under the axle so the fork can still sweep over it.
  loft(g,m.black,[[0,74],[3,81],[10,81],[15,78]],null,40);
  // Stepped casting in hull metal over a black wear ring.
  loft(g,m.edge,[[9,81],[12,84],[20,84],[24,81],[25,79],[43,75],[44,72],[57,69],[61,65],[64,57]],null,40);
  loft(g,m.skin,[[62,64],[65,60],[72,49],[76,41],[81,38]],null,40);
  ring(g,m.bearing,[0,18,0],82.5,2.3);
  ring(g,m.under,[0,44,0],73.5,1.6);
  ring(g,m.black,[0,61,0],62,2);
  cylinder(g,m.under,[0,65,0],48,8);
  cylinder(g,m.black,[0,84,0],33,9);
  cylinder(g,m.alloy,[0,90,0],28,9);
  for(let i=0;i<8;i++) {
    const foot=group(g,'Cleat',[0,i%2,0],[0,tau*i/8,0]);
    const reach=i%2?87:92;
    chine(foot,m.edge,[[69,0,1,35,15,4,2],[81,0,0,24,15,4,2],[reach,0,0,8,13,3,2]]);
    // Paired ribs frame the dark service pockets above each shoe.
    for(const x of [-13,13])bar(foot,m.skin,[x,60,67],[x,27,80],6,7,1.2,[0,1,0]);
    box(foot,m.under,[0,42,74],[18,17,5],.8,[-.3,0,0]);
    if(i%2)for(const y of [38,46])box(foot,m.bearing,[0,y,79-(y-34)*.3],[15,3,3],.6);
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
      // Cover plate, open lightening slot and a rolled outer flange.
      panel(casting,m.skin,shape.map(([x,y])=>[x-1,y]),5,1.4,[0,0,d*30]);
      inset(casting,m.under,[[24,52],[37,58],[33,88],[21,length-37],[17,length-41],[22,83]],2,.5,[0,0,d*33]);
      bar(casting,m.edge,[43,46,d*31],[25,length-17,d*31],7,8,1.6);
      for(const y of [51,73,length-64])rivet(casting,m,[y>100?24:31,y,d*32],3.1,'z',m.bearing);
    }
  }
  strut(h,m,[0,14,0],[0,length-12,0],9.8,.453,m.bearing);
  return h;
}
// Cast cheeks on the main leg get a stepped shin plate, a knee collar and
// protected lines. These parts ride with the same fork.
function armLeg(arm,m,low,high,scale) {
  const l=Math.hypot(...low.map((v,i)=>v-high[i]))/scale;
  for(const s of sides) {
    const a=arm.children.filter(o=>o.name==='Load arm').find(o=>o.scale.x===s);
    for(const d of sides) {
      const face=group(a,'Shin armor',[0,0,d*25],[0,d<0?Math.PI:0,0]);
      const flip=points=>points.map(([x,y])=>[d*x,y]);
      inset(face,m.edge,flip([[17,27],[31,21],[50,l*.57],[52,l*.7],[36,l-25],[17,l-24],[17,l*.68]]),4,1.3,[0,0,1]);
      inset(face,m.skin,flip([[20,38],[29,34],[43,l*.5],[22,l*.52]]),4,1.3,[0,0,4]);
      inset(face,m.skin,flip([[22,l*.6],[46,l*.6],[48,l*.69],[34,l-32],[21,l-32]]),4,1.3,[0,0,4]);
      for(let i=0;i<3;i++)box(face,m.under,[d*33,l*.64+i*6,7],[17,2.6,2],.5);
      for(const y of [l*.54,l*.57])box(face,m.bearing,[d*34,y,5],[28,2.4,3],.6);
      rivet(face,m,[d*25,42,7],2.3);
      rivet(face,m,[d*36,l*.47,7],2.3);
    }
    tube(a,m.black,[[59,l*.68,-7],[60,l*.5,-11],[47,l*.29,-11],[34,20,-6]],3.2,false,8);
    for(const y of [.34,.5,.62])box(a,m.bearing,[mixed(y),l*y,-10],[8,5,11],1);
  }
  function mixed(t){return 32+(57-32)*Math.min(1,t/.66)+2;}
}

function leg(h,m,front,stride,spread) {
  const t=front?1:-1;
  const z=front?392:-638;
  const hip=[172,front?323:307,z];
  const knee=[226,183,front?333:-564];
  const ankle=[252+spread,109,knee[2]+t*240+stride];
  const mount=group(h,front?'Leading leg':'Trailing leg',hip);
  box(mount,m.under,[-32,7,0],[148,84,131],9.1);
  hub(mount,m,[0,0,0],50,106,6);
  const hock=group(h,front?'Front hock':'Hind hock',knee);
  hub(hock,m,[0,0,0],55,62);
  const [thigh,l]=linkage(h,'Upper leg',hip,knee,[1,0,0]);
  box(thigh,m.under,[0,l/2,0],[76,l,43],5);
  // Shell armor wraps the outside of the arm over its cable run.
  for(const d of sides) {
    const face=group(thigh,'Arm armor',[0,0,d*24],[0,d<0?Math.PI:0,0]);
    panel(face,m.skin,[[-38,24],[38,24],[38,l*.5],[30,l-33],[-30,l-33],[-38,l*.5]],8,2);
    inset(face,m.edge,[[-25,34],[25,34],[25,l*.5],[20,l-44],[-20,l-44],[-25,l*.5]],3,1.1,[0,0,6]);
    for(let i=0;i<3;i++)box(face,m.under,[0,l*.36+i*11,8],[29,5,3],.8);
    fasteners(face,m,[-31,33,6],[-31,l*.5,6],3,2.6);
    fasteners(face,m,[31,33,6],[31,l*.5,6],3,2.6);
  }
  for(const s of sides) {
    bar(thigh,m.edge,[s*39,12,0],[s*33,l-16,0],15,50,2.38);
    strut(thigh,m,[s*52,3,21],[s*48,l-17,13],12.7,.39,m.bearing);
    tube(thigh,m.black,[[s*41,3,-16],[s*55,l*.46,-24],[s*47,l*.76,-18],[s*42,l-4,-4]],5.1);
  }
  const shin=fork(h,m,knee,ankle);
  const foot=shoe(h,m,ankle,false);
  hub(foot,m,[0,0,0],41,63);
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
    // A toothed ring, twelve clamps and two cable stubs around the drive.
    for(let j=0;j<24;j++) {
      const tooth=group(center,'Drive tooth',[0,0,0],[tau*j/24,0,0]);
      box(tooth,j%2?m.edge:m.bearing,[67,89,0],[11,16,10],1.6);
    }
    ring(center,m.skin,[70,0,0],98,6,'x',52);
    for(const z of sides) {
      tube(center,m.black,[[34,-62,z*61],[25,-94,z*78],[-20,-107,z*92],[-84,-92,z*96]],8.5,false,10);
      cylinder(center,m.bearing,[36,-59,z*59],13,17,'x',11,20);
    }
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
    hub(foot,m,[0,0,0],63,82,6);
    armLeg(arm,m,ankle,drive,1.53);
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
