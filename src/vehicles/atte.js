import {group,box,cylinder,panel,ring,loft,tube,ellipsoid,sides,V,tau,surface,mix,clamp} from '../model/geometry.js';
import {axial,bar,barrel,pivot,linkage,strut,shaft,port,mast,vent,tooling,metal} from '../machines/hardware.js';
import {formed} from '../machines/sheet.js';
import {flange,chine,fasteners,rivet,republicFinish,fixture} from './chassis.js';
import {ballGun,walkerLeg,bearing} from './walker.js';
import {controls} from './cloneCrew.js';

// Horizontal hull stations follow the folds, including the end cuts.
// Each row starts at the roof and ends at the belly. Measuring Z for each
// vertex keeps the wedge-shaped overhang over the walking track.
const bow=[
  [[139,868,-51],[215,789,-21],[310,593,53],[234,474,132],[149,446,148]],
  [[135,877,128],[218,792,131],[310,596,146],[233,473,183],[163,448,204]],
  [[137,865,231],[215,792,253],[309,597,319],[232,476,310],[164,452,297]],
  [[137,835,350],[199,747,384],[294,599,380],[209,527,379],[134,492,371]],
  [[109,804,487],[176,696,506],[274,600,522],[199,552,501],[109,530,487]],
  [[66,660,638],[171,650,603],[272,601,667],[216,556,626],[97,542,604]]
];
const stern=[
  [[83,665,-816],[168,648,-809],[283,554,-865],[241,487,-814],[152,469,-797]],
  [[114,766,-648],[191,710,-689],[295,558,-735],[225,496,-719],[142,482,-712]],
  [[129,804,-528],[213,744,-551],[298,560,-596],[238,505,-589],[159,474,-588]],
  [[132,824,-405],[214,765,-442],[304,562,-566],[239,439,-492],[142,417,-467]],
  [[137,839,-297],[222,778,-337],[306,563,-427],[236,441,-406],[131,416,-387]],
  [[137,851,-211],[219,774,-228],[306,566,-344],[233,445,-316],[131,421,-301]]
];

function outer(g,mat,rows){
  // Match the sampling grid of the exterior plates. With just a single
  // diagonal per face the internal hull can cut through a twisted panel.
  const station=(i,j)=>{
    const [x,y,z]=rows[j][i<5?i:9-i];
    return V(i<5?x:-x,y,z);
  };
  const hull=surface(g,mat,60,6*(rows.length-1),(u,v,i,j)=>{
    const a=Math.floor(i/6),b=(a+1)%10,f=(i%6)/6;
    const k=Math.min(Math.floor(j/6),rows.length-2);
    const sample=q=>station(a,q).lerp(station(b,q),f);
    return sample(k).lerp(sample(k+1),j/6-k).toArray();
  },{wrap:true,caps:true,reverse:true});
  hull.geometry=hull.geometry.toNonIndexed();
  hull.geometry.computeVertexNormals();
  return hull;
}
// Make a thin panel between four fold points. Vertices interpolate in
// two directions to keep hatches attached on a slightly twisted face.
function armor(g,mat,points,d=3,border=0.01) {
  const [bl,br,tr,tl]=points.map(p=>V(...p));
  const at=(u,v)=>bl.clone().lerp(br,u).lerp(tl.clone().lerp(tr,u),v);
  const a=at(.5,.5),n=at(1,.5).sub(a).cross(at(.5,1).sub(a)).normalize();
  let side=a.x*n.x+(a.y-622)*n.y+(a.z>500?.26:a.z< -600?-.27:0)*315*n.z;
  if(side<0)n.negate();
  const map=(u,v,h)=>at(mix(border,1-border,u),mix(border,1-border,v)).addScaledVector(n,h).toArray();
  surface(g,mat,6,6,(u,v)=>map(u,v,d),{reverse:side<0});
  if(d>1)for(const [x,y,s,t] of [[0,0,0,1],[0,1,1,1],[1,1,1,0],[1,0,0,0]]){
    surface(g,mat,5,1,(u,v)=>map(mix(x,s,u),mix(y,t,u),d*v-.17),{reverse:side>0});
  }
  return map;
}
function plates(g,m,rows,rear) {
  for(const s of sides) {
    const h=group(g,'Outer plating');
    h.scale.x=s;
    for(let j=0;j<rows.length-1;j++){
      const left=rows[j],right=rows[j+1];
      for(let i=0;i<4;i++) {
        const a=[left[i+1],right[i+1],right[i],left[i]];
        const inner=rear?j===4:j===0;
        const mark=inner&&i<1;
        const dark=(rear&&i===0&&j<=1)||(!rear&&j>=3&&i===0);
        const f=armor(h,mark?m.panel:dark?m.window:i===3?m.edge:m.skin,a,5,.009);
        const dims=V(...a[0]).distanceTo(V(...a[1]));
        if(i<2&&dims>67){
          const count=Math.max(2,Math.floor(dims/32));
          for(let k=0;k<count;k++){
            const p=f(.1+.82*k/(count-1),.086,5.3);
            rivet(h,m,p,2.39,'x');
          }
        }
        if(i===1&&inner){
          const u=rear?.72:.28;
          armor(h,m.panel,[f(.02,.78,6),f(.964,.78,6),f(.964,.948,6),f(.02,.948,6)],1.47,.02);
          tube(h,m.edge,[f(u,.1,7),f(u,.53,7),f(u,.91,7)],2.08);
        }
        if(i===1&&rear&&(j===1||j===2)){
          armor(h,m.panel,[f(.049,.03,5),f(.512,.031,5),f(.519,.91,5),f(.043,.91,5)],2,.021);
        }
        if(i===1&&!rear&&j===3){
          armor(h,m.edge,[f(.135,.08,5),f(.933,.08,5),f(.912,.299,5),f(.141,.299,5)],2.14,.02);
        }
      }
    }
  }
  // Ridge panel and the spine that takes the turret bearing.
  for(let i=0;i<rows.length-1;i++){
    const [a,b]=[rows[i][0],rows[i+1][0]];
    const mirror=([x,y,z])=>[-x,y,z];
    const f=armor(g,m.skin,[mirror(a),a,b,mirror(b)],4.77,.009);
    if(rear&&i>=3||!rear&&i===0) {
      armor(g,m.panel,[f(.017,.01,5),f(.983,.01,5),f(.983,.99,5),f(.017,.99,5)],1.3);
    }
    if(rear&&i===2){
      armor(g,m.panel,[f(.45,.033,5),f(.55,.033,5),f(.976,.996,5),f(.024,.996,5)],1.6);
    }
    for(const s of [.068,.91]){
      tube(g,m.edge,[f(s,.076,6),f(s,.51,6),f(s,.92,6)],2.88);
      if(i>0)cylinder(g,m.under,f(s,.231,7),4.82,8,'y',4.82,10);
    }
  }
}
function doors(g,m,rear) {
  for(const s of sides) {
    const h=group(g,'Hinged lower hatch');
    h.scale.x=s;
    const t=rear?-1:1;
    const cz=rear?-464:193,cy=rear?566:596;
    // The semirecessed rectangles are external sockets on the side
    // plates, above the lower fold. They stay in its sloping plane.
    const top=group(h,'Recessed panel',[275,cy+94,cz-t*41],[0,Math.PI/2,.43]);
    top.rotation.order='YXZ';
    top.rotation.set(0,Math.PI*.5,.17*t);
    top.rotateX(-.408);
    const hatch=[[-97,-97],[88,-97],[106,76],[89,93],[-75,93]];
    panel(top,m.edge,hatch,21,1.72);
    panel(top,m.trim,hatch.map(([x,y])=>[x*.942,y*.946]),11,1.62,[0,0,8]);
    panel(top,m.under,[[-65,-93],[54,-93],[62,29],[-57,29]],7,1.96,[0,0,16]);
    panel(top,m.edge,[[-59,-92],[48,-92],[53,21],[-51,21]],6,1.8,[0,0,19]);
    panel(top,m.recess,[[-50,-88],[41,-88],[46,11],[-43,11]],7,1.3,[0,0,21]);
    box(top,m.bearing,[-2,-38,22],[68,73,9],1.8);
    for(let i=0;i<5;i++)box(top,m.gun,[-2,-68+i*14,27],[67,6,4],1.31);
    if(rear)bar(top,m.panel,[-89,-84,16],[-75,73,16],12,6,1.68);
    for(const x of [-62,61])rivet(top,m,[x,66,16],3.03);
    const bottom=group(h,'Lower ramp',[278,cy-61,cz],[0,Math.PI*.5,0]);
    bottom.rotateX(.543);
    panel(bottom,m.edge,[[-105,71],[102,71],[86,-71],[-85,-71]],12,2.46);
    panel(bottom,m.skin,[[-98,67],[97,67],[81,-66],[-80,-66]],12,1.9,[0,0,5]);
    box(bottom,m.edge,[0,-37,13],[43,15,6],2.02);
    box(bottom,m.under,[0,-37,16],[34,6,3],.92);
    for(const x of [-71,71])rivet(bottom,m,[x,-52,13],3.3);
    const axis=group(h,'Hinge line',[312,cy+1,cz]);
    cylinder(axis,m.bearing,[0,0,0],10,204,'z');
    for(let j=0;j<6;j++)cylinder(axis,j===0||j===5?m.edge:m.skin,[0,0,33*j-82],11,27,'z');
    if(!rear)for(let i=0;i<4;i++){
      cylinder(h,m.bearing,[235,471,133+i*43],12,38,'z');
      cylinder(h,m.edge,[236,471,133+i*43],12.79,21,'z');
    }
  }
}

function joint(g,m) {
  const h=group(g,'Flexible sleeve',[0,625,-121]);
  axial(h,m.under,[[-246,163,155,0,10,.608],[-127,195,207,0,4,.68],[132,198,202,0,0,.68],[268,161,176,0,0,.664]],60);
  // Corrugations are real, overlapping sections of bellows.
  for(let j=-6;j<=6;j++) {
    const z=22*j;
    axial(h,j===-6||j===6?m.oxide:m.copper,[[z-8,189,201,0,6,.664],[z-5,197,208,0,7,.667],[z,202,214,0,7,.67],[z+6,197,209,0,7,.664],[z+9,190,201,0,6,.649]],52);
    rivet(h,m,[0,219,z],5.31,'y');
  }
  for(const s of sides) {
    const wall=group(h,'Drive rack');
    wall.scale.x=s;
    cylinder(wall,m.under,[197,-1,0],131,124,'x',108,48);
    cylinder(wall,m.bearing,[268,-1,0],95,111,'x',84,39);
    flange(wall,m,[248,-1,0],106,37,'x',m.oxide);
    const rail=[[-229,107],[231,82],[212,-91],[-178,-87]];
    panel(wall,m.bearing,rail,41,4.23,[206,0,0],[0,Math.PI/2,0]);
    for(const z of [-1,1]) {
      bar(wall,m.oxide,[213,31,z*66],[265,51,z*250],26,28,2.47,[0,1,0]);
      bar(wall,m.under,[227,-5,z*46],[260,-39,z*237],28,44,2.13,[0,1,0]);
      strut(wall,m,[201,-45,z*55],[204,-95,z*289],18.4,.32,m.bearing);
      tube(wall,m.gun,[[215,-72,z*97],[227,-87,z*154],[244,-134,z*211],[206,-133,z*285]],9);
    }
    for(let j=0;j<5;j++)box(wall,m.under,[220,25,132+19*j],[25,92,9],1.82);
  }
  box(h,m.under,[0,-196,12],[263,47,513],8);
  for(let i=0;i<9;i++)box(h,m.bearing,[0,-219,-114+i*29],[201,18,16],1.31);
}

function suspension(g,m,c) {
  for(const s of sides){
    const h=group(g,s<0?'Starboard truck':'Port truck');
    h.scale.x=s;
    const stride=c.stance==='staggered'?s*77:0;
    const spread=c.stance==='splay'?38:0;
    // Central leg carries the pivot of the sleeve. The leading and
    // trailing legs have distinct lengths and separate high actuators.
    walkerLeg(h,m,{knee:[340,624,-121],foot:[444+spread,0,-121-stride],r:1.255,main:true,yaw:.071});
    for(const t of sides) {
      const front=t>0,z=front?428:-659;
      const hip=[196,front?528:486,z];
      const knee=[front?288:249,front?415:388,z+(front?-17:-49)+stride*.38];
      const foot=[front?429+spread:344+spread,0,z+(front?-8:-63)+stride];
      walkerLeg(h,m,{hip,knee,foot,r:front?1:1.023,yaw:front?.12:.065});
      box(h,m.under,[135,front?534:497,z],[147,89,151],12.55);
      for(const d of sides){
        const a=[175,front?545:513,z+d*42];
        const b=[knee[0],knee[1],knee[2]+d*47];
        strut(h,m,a,b,13.3,.47,m.bearing);
        tube(h,m.black,[a,[225,501,z+d*51],b],5);
      }
    }
  }
}

function face(g,m,c) {
  const h=group(g,'Forward casemate');
  // Four staggered ball turrets. The lower pair can depress independently.
  for(const s of sides) {
    const wall=group(h,'Fire control');
    wall.scale.x=s;
    const yaw=c.fire==='split'?.474:.166;
    const pair=group(wall,'Upper socket',[170,708,557]);
    axial(pair,m.edge,[[-113,72,70],[-72,76,76],[9,72,72],[43,68,69]],36);
    axial(pair,m.skin,[[-51,84,81],[-7,85,88],[13,82,84],[31,79,76],[45,67,69]],40);
    ballGun(pair,m,[0,0,50],yaw,c.fire==='split'?-.149:0,1.015);
    const low=group(wall,'Lower socket',[168,512,562]);
    axial(low,m.under,[[-132,41,58],[-69,63,65],[22,65,62],[38,57,56]],32);
    ballGun(low,m,[0,0,30],yaw*.92,c.fire==='split'?.223:.095,.917);
    box(wall,m.under,[170,599,604],[184,21,102],4.63);
    box(wall,m.edge,[172,606,599],[192,17,112],3.12);
    fasteners(wall,m,[96,607,656],[242,607,656],7,3.2);
    // Triangular cabin glazing rising behind the four guns.
    const glazed=[[-344,809],[-451,825],[-536,789],[-576,716],[-544,697],[-449,711]];
    panel(wall,m.under,glazed,18,2.81,[115,0,0],[0,Math.PI/2,0]);
    panel(wall,m.window,glazed.map(([x,y])=>[-468+(x+468)*.929,759+(y-759)*.893]),15,2.18,[125,0,0],[0,Math.PI/2,0]);
    bar(wall,m.trim,[133,834,456],[204,737,414],9,18,1.74);
    bar(wall,m.under,[134,834,447],[204,737,405],3,18,.88);
  }
  chine(h,m.under,[[227,0,490,837,84,17,18],[428,0,497,856,132,15,24],[545,0,507,838,139,21,29],[607,0,507,818,99,17,25],[653,0,512,743,96,16,36]]);
  chine(h,m.oxide,[[463,0,703,837,89,12,8],[553,0,705,853,104,8,16],[641,0,718,849,94,9,17],[667,0,729,835,91,11,12]]);
  // Long sloped black viewport, with a separate nose guard and entry step.
  const nose=group(h,'Pilot viewport',[0,708,673],[-.076,0,0]);
  const rim=[[-93,129],[93,129],[98,-56],[74,-103],[-74,-103],[-98,-56]];
  panel(nose,m.panel,rim,39,3.83);
  panel(nose,m.oxide,[[-58,119],[58,119],[55,-103],[-55,-103]],11,1.91,[0,0,22]);
  panel(nose,m.under,[[-49,101],[49,101],[45,-101],[-45,-101]],14,2.01,[0,0,25]);
  panel(nose,m.window,[[-41,91],[41,91],[38,-98],[-38,-98]],9,1.17,[0,0,31]);
  box(nose,m.redEdge,[0,133,0],[62,29,47],5.63);
  for(const s of sides){
    box(nose,m.skin,[s*70,-74,11],[51,82,48],3.71);
    box(nose,m.edge,[s*21,-84,36],[12,56,9],2.24);
    bar(nose,m.bearing,[s*99,-19,32],[s*38,-48,53],7,9,1.44);
    bar(nose,m.edge,[s*97,-19,37],[s*101,-106,51],8,9,1.48);
    bar(nose,m.trim,[s*105,-14,14],[s*103,-29,46],8,9,1.64);
    tube(nose,m.trim,[[s*105,-14,26],[s*101,-18,43],[s*36,-44,56],[0,-55,58]],4.61);
    fasteners(nose,m,[s*80,-22,23],[s*80,102,23],5,3.44);
  }
  bar(nose,m.edge,[0,-56,57],[0,-109,58],9,9,1.3);
  box(nose,m.edge,[0,-117,26],[216,22,82],2.32);
  box(nose,m.bearing,[0,-142,11],[190,39,73],3.31);
  for(let j=-5;j<=5;j++)box(nose,m.edge,[17*j,-137,55],[7,39,41],1.13);
  box(nose,m.under,[0,-166,-39],[151,23,121],3.45);
  return h;
}

function tail(g,m,c) {
  const rear=group(g,'Troop compartment');
  for(const s of sides) {
    const wall=group(rear,'Rear gun');
    wall.scale.x=s;
    const socket=group(wall,'Upper socket',[136,662,-782],[0,Math.PI,0]);
    axial(socket,m.under,[[-94,57,68],[-68,76,74],[8,65,65],[35,60,58]],40);
    ballGun(wall,m,[136,663,-799],Math.PI-(c.fire==='split'?.32:.097),-.02,.871);
    const grille=group(wall,'Rear cooling vanes',[146,598,-854],[.343,Math.PI,0]);
    box(grille,m.edge,[0,0,-8],[59,77,26],3.23);
    vent(grille,m,[0,0,8],51,65,10,[0,0,0],m.bearing);
    for(const x of [14,-14])box(grille,m.skin,[x,0,11],[3,59,4],1.18);
    for(let i=0;i<5;i++)box(wall,m.bearing,[134+i*21,525,-848],[12,27,22],2.07);
    box(wall,m.under,[77,511,-825],[89,32,28],4.26);
  }
  const ramp=group(rear,'Troop access',[0,580,-859],[.393,Math.PI,0]);
  box(ramp,m.under,[0,0,-34],[196,144,82],6.3);
  box(ramp,m.edge,[0,0,6],[178,128,26],3.22);
  box(ramp,m.trim,[0,4,21],[171,112,9],1.91);
  for(const s of sides) {
    const x=s*41;
    cylinder(ramp,m.under,[x,-7,29],5.39,87);
    for(const y of [-39,5,29])box(ramp,m.edge,[x,y,34],[17,14,15],1.86);
    box(ramp,m.under,[s*81,6,26],[3,97,4],.7);
  }
  fasteners(ramp,m,[-69,50,27],[69,50,27],6,2.95);
  box(rear,m.under,[0,458,-653],[257,48,274],7.51);
  for(let j=0;j<6;j++)box(rear,m.bearing,[0,434,-771+j*42],[183,15,23],1.89);
}

function battery(g,m,c){
  const saddle=group(g,'Cannon ring',[0,870,237]);
  box(saddle,m.bearing,[0,-5,-79],[201,33,314],6.31);
  for(const s of sides)bar(saddle,m.under,[s*85,7,6],[s*187,-72,-72],19,34,3.74);
  cylinder(saddle,m.under,[0,4,0],97,27);
  cylinder(saddle,m.alloy,[0,17,0],83,21);
  cylinder(saddle,m.skin,[0,52,0],73,62);
  ring(saddle,m.edge,[0,28,0],74,3.46);
  ring(saddle,m.under,[0,73,0],73,3.23);
  const h=group(saddle,'Projectile cannon',[0,82,0],[0,c.turret==='turn'?-.59:0,0]);
  cylinder(h,m.bearing,[0,13,0],71,54);
  for(let j=0;j<34;j++) {
    const fin=group(h,'Cooling plate',[0,0,0],[0,tau*j/34,0]);
    box(fin,m.edge,[0,19,71],[6,41,5],1.07);
  }
  const pivotGroup=group(h,'Cannon on trunnion',[0,28,75],[c.turret==='rise'?-.184:-.014,0,0]);
  pivot(pivotGroup,m,[0,0,0],36,133,m.bearing,1);
  const gun=group(pivotGroup,'Mass driver');
  cylinder(gun,m.under,[0,0,72],33,95,'z');
  cylinder(gun,m.bearing,[0,0,139],29,157,'z');
  for(let j=0;j<7;j++) {
    const z=66+j*17;
    cylinder(gun,m.panel,[0,0,z],39,8,'z',39,36);
    ring(gun,m.oxide,[0,0,z+5],35,2.53,'z',28);
  }
  axial(gun,m.panel,[[167,31],[182,45],[191,49],[244,48],[263,43],[279,42]],44);
  for(const z of [207,249])ring(gun,m.oxide,[0,0,z],47,2,'z');
  axial(gun,m.bearing,[[272,34],[287,34],[338,32],[567,23],[602,24],[611,19],[621,15],[631,17],[714,14],[729,13]],50);
  ring(gun,m.black,[0,0,729],11.6,2.08,'z',28);
  cylinder(gun,m.recess,[0,0,730],9,4,'z');
  for(const z of [294,542,577,592,649,692])cylinder(gun,m.alloy,[0,0,z],z<360?36:z<612?25:17,7,'z');
  // Coaxial sight above the breech and its separate lens.
  box(gun,m.under,[0,46,-9],[63,67,119],6.32);
  cylinder(gun,m.metal,[0,66,32],24,179,'z');
  for(const z of [67,97,119])ring(gun,m.bearing,[0,66,z],24,2.52,'z',23);
  port(gun,m,[0,66,130],18,m.tinted,'z',m.under);
  for(const s of sides) {
    const guard=group(h,'Splinter shield',[s*61,46,14],[0,Math.PI/2,s*.13]);
    const outline=[[-133,-8],[-159,28],[-82,69],[-24,69],[71,45],[104,6],[81,2],[14,17],[-46,18]];
    panel(guard,m.skin,outline,23,2.16);
    panel(guard,m.panel,[[-133,-7],[-155,27],[-82,67],[-8,59],[17,35],[-27,17]],24,1.52);
    panel(guard,m.oxide,[[-142,18],[-83,58],[-28,57],[-106,34]],26,1.52);
    bar(guard,m.edge,[4,28,s*12],[87,12,s*12],6,7,1.19);
    for(const x of [26,48,76])rivet(guard,m,[x,20,s*12],2.31);
  }
  chine(h,m.skin,[[-253,0,-13,16,38,6,9],[-217,0,-26,18,54,8,6],[-158,0,-21,21,48,11,9],
    [-148,0,-21,19,17,6,6],[-78,0,-33,17,17,6,6],[-60,0,-31,17,39,9,10],[0,0,-22,17,59,8,11]]);
  const seat=group(h,'Gunner seat',[0,18,-175]);
  box(seat,m.under,[0,1,0],[65,11,73],2.21);
  box(seat,m.gun,[0,33,-36],[68,76,15],4.02,[-.073,0,0]);
  box(seat,m.skin,[0,35,-47],[76,82,14],2.03,[-.093,0,0]);
  box(seat,m.under,[0,74,-52],[49,17,17],2.21);
  box(h,m.bearing,[0,68,-88],[63,28,39],3.24,[.18,0,0]);
  for(const s of sides) {
    bar(h,m.under,[s*21,-15,-147],[s*28,-41,-96],11,11,1.34);
    box(h,m.under,[s*33,-37,-119],[27,8,53],1.66);
    box(h,m.edge,[s*49,5,-173],[9,13,81],1.33);
  }
  const {helmet}=controls(h,m,c,{position:[0,41,-171],scale:.23,lean:.274,grip:[149,185,331],knee:[124,-47,225],foot:[143,-322,187],toe:.085},[0,78,-80])||{};
  return {weapon:gun,head:helmet||h};
}
export {battery as driverBattery};
export function atte(g,m,c) {
  republicFinish(tooling(m,0xb9b6af,0x9a9893,0x484645,.389));
  m.copper=metal('Sleeve ribs',0x936950,.498,.481,1.181);
  m.redEdge=metal('Cockpit flange',0x812e2c,.419,.35,1.18);
  const front=group(g,'Front hull'),rear=group(g,'Rear hull');
  for(const [section,rows] of [[rear,stern],[front,bow]]){
    outer(section,m.edge,rows);
    plates(section,m,rows,section===rear);
    doors(section,m,section===rear);
  }
  joint(g,m);
  suspension(g,m,c);
  face(front,m,c);
  tail(rear,m,c);
  return battery(front,m,c);
}
