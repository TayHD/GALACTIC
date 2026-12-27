import {group,box,cylinder,ring,loft,tube,sides,ellipsoid,surface,through,panel,V} from '../model/geometry.js';
import {linkage,pivot,bar,strut,shaft} from './hardware.js';
import {facets} from './sheet.js';
import {profileAt} from '../model/plates.js';

// Octagonal section of a limb casting. Rows are [height, half width, half
// depth, shift Z, front crease]. The crease pushes the front plane out.
const casting=rows=>rows.map(([y,w,d,z=0,crest=0])=>[
  [0,y,z+d+crest],[w*.55,y,z+d*.9],[w,y,z+d*.42],[w,y,z-d*.5],[w*.6,y,z-d],[0,y,z-d*1.04],
  [-w*.6,y,z-d],[-w,y,z-d*.5],[-w,y,z+d*.42],[-w*.55,y,z+d*.9]
]);

function foot(g,m,p,yaw,pitch=0) {
  const h=group(g,'Pedal',p,[pitch,yaw,0]);
  // Plan and profile change together: a narrow heel, a high instep behind
  // the ankle pin and a wide, low toe. [Z, half width, top width, top Y]
  const rows=[[-45.4,14,10,-31],[-39,20,14,-12],[-20,23,16,10],[2,25,17,18],[17,26,17,14],
    [38,29,18,-3],[62,30,20,-20],[92,30.6,21,-31],[116,30,20,-39],[127.6,25,17,-40]];
  const shell=([z,w,t,y])=>[[-w,-56,z],[-w,-45,z],[-t-(w-t)*.35,y-Math.min(9,(y+45)*.3+3),z],[-t,y,z],
    [t,y,z],[t+(w-t)*.35,y-Math.min(9,(y+45)*.3+3),z],[w,-45,z],[w,-56,z]];
  facets(h,m.skin,rows.map(shell));
  // The sole is a separate slab with a heel break.
  const sole=(from,to)=>facets(h,m.under,[from,to].map(([z,w])=>[[-w,-62,z],[-w,-55,z],[w,-55,z],[w,-62,z]]));
  // Heel and toe match the outline the gait is planted on.
  sole([-45.5,18],[-14,22]);
  sole([8,24],[62,29.4]);
  sole([64,29.4],[127.1,26.5]);
  // Seams fan out over the instep and close behind the toe cap.
  for(const s of sides) {
    tube(h,m.under,[[s*13,15.6,17],[s*14,-1,37],[s*16,-18.4,61],[s*18,-29.6,90]],1,false,6,2);
    tube(h,m.under,[[s*31.2,-45,92],[s*24.9,-37.8,92],[s*21.4,-30.2,92],[s*10,-30.2,92],[0,-30.2,92]],1,false,6,2);
    box(h,m.edge,[s*25.5,-28,-2],[3,26,30],1.2);
  }
  box(h,m.under,[0,-13.8,54],[15,2,17],.7,[.62,0,0]);
  box(h,m.edge,[0,-13,54],[11,2,13],.6,[.62,0,0]);
  pivot(h,m,[0,0,0],22.7,57,m.skin,1);
}

export function b1Legs(g,m,stance=null) {
  for(const s of sides) {
    const h=group(g,s<0?'Right leg':'Left leg');
    const hip=[s*70,559,-10];
    const knee=stance?stance.knee(s):[s*99,308,42+s*39];
    const ankle=stance?stance.ankle(s):[s*121,62,-41+s*67];
    const yaw=stance?.yaw??.154;
    const [thigh,height]=linkage(h,'Upper leg',knee,hip);
    pivot(h,m,hip,34.9,47,m.skin,0);
    // A deep faceted housing hangs from the drum. It steps down to a fork
    // that carries the knee pin.
    facets(thigh,m.skin,casting([[52,15,17,0],[60,20,24,0,2],[84,25,31,2,3],[118,28.5,37,3,4],
      [height-76,30,40,1,4],[height-46,29.5,39,-2,3],[height-27,26,33,-4,1],[height-17,20,26,-5]]));
    for(const y of [76,height-41])for(const side of sides)
      box(thigh,m.under,[side*(y<100?24:30),y,-3],[2,3,y<100?28:36],.6);
    // Inset cooling panel on the front face.
    const vent=group(thigh,'Thigh panel',[0,height-88,42.6],[-.02,0,0]);
    box(vent,m.under,[0,0,0],[20,58,5],1.6);
    box(vent,m.edge,[0,15,1.4],[14,20,4],1);
    for(let i=0;i<4;i++)box(vent,m.edge,[0,-22+i*6.4,1.8],[14,2.6,3],.5);
    for(const side of sides) {
      bar(thigh,m.edge,[side*17,6,-1],[side*17,64,-1],9,22,1.6);
      box(thigh,m.edge,[side*30.4,height-88,-3],[4,44,26],1.5);
      cylinder(thigh,m.under,[side*32,height-74,-3],5.4,3,'x',5.4,14);
    }
    strut(thigh,m,[0,-1,5],[0,83,2],12,.32,m.edge);
    tube(thigh,m.under,[[0,0,-18],[0,51,-22],[0,87,-26]],6);
    // Leaf-shaped calf: slim at the ankle, widest below the knee and
    // creased down the shin.
    const [shin,l]=linkage(h,'Lower leg',ankle,knee);
    const leaf=[[0,10.5,13,0],[28,11,15,0,1],[l*.32,15,21,-2,3],[l*.52,21,29,-6,5],
      [l*.68,26,36,-9.5,6],[l*.75,26.6,37,-10,6],[l*.83,22.5,30,-6.5,4],[l*.91,16,21,-1,2],[l-6,13,16]];
    facets(shin,m.skin,casting(leaf));
    for(const side of sides) {
      // Scribed side plate and the two clevis cheeks at the ankle.
      const outline=[[5,l*.4],[13,l*.64],[12,l*.73],[-3,l*.75],[-13,l*.68],[-5,l*.4]];
      panel(shin,m.edge,outline,2.4,1,[0,0,-9],[0,-Math.PI/2,0],
        (x,y,z)=>[x,y,z-side*(.7+profileAt(leaf,y)[1])]);
      bar(shin,m.edge,[side*11,2,0],[side*11,30,0],6,19,1.4);
    }
    // The piston sits in a dark channel behind the calf.
    box(shin,m.under,[0,l*.56,-37],[12,l*.36,12],2,[.075,0,0]);
    strut(shin,m,[0,l-72,-49],[0,30,-19],6.51,.6,m.under);
    pivot(h,m,knee,26.3,47.4,m.skin,0);
    for(const side of sides)cylinder(h.children.at(-1),m.edge,[side*25.4,0,0],14,3,'x',14,24);
    foot(h,m,ankle,yaw*s,stance?.pitch);
  }
}

// Solve the two links from the wrist attachment and an elbow pole.
// Changing weapon or vehicle only changes the wrist mounts.
export function joint(a,b,l1,l2,pole) {
  const start=V(...a),dir=V(...b).sub(start);
  const d=dir.length();
  dir.normalize();
  const bend=V(...pole);
  bend.addScaledVector(dir,-bend.dot(dir)).normalize();
  const x=(d*d+l1*l1-l2*l2)/(2*d);
  const y=Math.sqrt(Math.max(0,l1*l1-x*x));
  return start.addScaledVector(dir,x).addScaledVector(bend,y).toArray();
}

function wristUnit(fore,m,length) {
  const h=group(fore,'Rocket droid wrist tool',[0,length-82,22]);
  box(h,m.under,[0,-9,-8],[42,91,19],3.41);
  box(h,m.skin,[0,3,6],[62,101,23],3.11);
  for(const d of sides) {
    const p=group(h,'Canister',[14*d,-17,19]);
    loft(p,m.edge,[[-75,5],[-68,12],[-57,13],[16,13],[31,10],[37,7]],null,21);
    cylinder(p,m.skin,[0,14,0],14,42);
    cylinder(p,m.bearing,[0,-32,0],14,31);
    ring(p,m.alloy,[0,-47,0],13,1.8,'y',19);
    cylinder(p,m.under,[0,41,0],7.2,36);
    cylinder(p,m.edge,[0,72,0],4.6,38);
    cylinder(p,m.pin,[0,96,0],5.8,19,'y',1.2);
  }
  for(const y of [-64,12])box(h,m.edge,[0,y,14],[63,9,38],2.43);
  tube(h,m.under,[[23,-41,24],[31,11,26],[36,44,18],[24,61,4],[16,71,-14]],3.23);
}
export function b1Arm(g,m,s,wrist,pole=[s*.79,-1,-.45],tool=false,shoulders=[133,814,-7]) {
  const h=group(g,s<0?'Right arm':'Left arm');
  const [x,y,z]=shoulders;
  const a=[s*x,y,z];
  const b=joint(a,wrist,218,187,pole);
  const [arm,l]=linkage(h,'Upper arm',b,a);
  pivot(h,m,a,40.5,50,m.skin,0);
  loft(arm,m.edge,[[0,16,17],[l-98,17,17],[l-70,19,19],[l-10,20,22]],null,24);
  for(const side of sides) {
    // Tapered side plates instead of flat stock.
    panel(arm,m.skin,[[-18,l-10],[18,l-10],[17,l-52],[11,l-92],[11,l-132],[-11,l-132],[-11,l-92],[-17,l-52]],
      8,1.5,[side*17.5,0,0],[0,Math.PI/2,0]);
    box(arm,m.under,[side*23,l-104,0],[2.1,30,9],.84);
    bar(arm,m.skin,[side*16,16,0],[side*18,113,0],7,15,1.7);
  }
  const guard=group(arm,'Shoulder cap',[0,l,0]);
  panel(guard,m.skin,[[-33,21],[-17,37],[9,37],[30,25],[38,7],[35,-19],[21,-41],[15,-91],[-16,-91],[-23,-44],[-37,-18],[-38,4]],5,2.31,[s*25,0,0],[0,s*Math.PI/2,0]);
  cylinder(guard,m.skin,[s*29,0,0],32.7,4,'x');
  for(const z of [-16,16]) {
    strut(arm,m,[0,28,z],[0,l-58,z],8.12,.49,m.edge);
    for(let i=0;i<5;i++) cylinder(arm,m.edge,[0,137+6*i,z],10,4.5,'y',10,18);
  }
  const [fore,length]=linkage(h,'Forked forearm',b,wrist,[s,0,0]);
  for(const side of sides) {
    panel(fore,m.skin,[[-14,-8],[-13,26],[-8,58],[-7.5,length*.62],[-11,length-24],[-11,length+4],
      [11,length+4],[11,length-24],[7.5,length*.62],[8,58],[13,26],[14,-8]],10,1.5,
      [side*17.4,0,0],[0,Math.PI/2,side*.021]);
    bar(fore,m.edge,[side*13.55,17,-8],[side*11,length-6,-8],6,6,.67);
  }
  box(fore,m.skin,[0,33,0],[47,36,25],2.17);
  box(fore,m.under,[0,30,13],[25,11,3],1.2);
  box(fore,m.skin,[0,length-11,0],[41,27,25],2.21);
  cylinder(fore,m.under,[0,length*.49,0],4,length*.817);
  cylinder(fore,m.pin,[0,length*.55,0],4.64,length*.43);
  if(tool) wristUnit(fore,m,length);
  const j=pivot(fore,m,[0,0,0],24.5,41,m.skin,1);
  j.rotation.y=-Math.PI/2;
  const k=pivot(fore,m,[0,length,0],15.2,33,m.edge,1);
  k.rotation.y=-Math.PI/2;
  return h;
}
