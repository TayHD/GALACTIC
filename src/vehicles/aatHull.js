import {group,panel,ellipsoid,loft,box,cylinder,ring,tube,sides,surface,V,through,clamp,tau,mix} from '../model/geometry.js';
import {port,pivot,bar,axial,vent} from '../machines/hardware.js';
import {formed} from '../machines/sheet.js';
import {opening,rivet,fasteners,flange} from './chassis.js';

// AAT. The flared half-disc has a compound roll at the leading edge.
// Its six shell ports go through the skin into deep lined chambers.
const bowSections=[[.984,0],[.998,.056],[1,.268],[.986,.443],[.953,.611],
  [.89,.778],[.792,.883],[.62,.953],[.42,.989],[.2,1.012],[0,1.016]];
function noseAngle(a,v,lift=0) {
  const [r,t]=through(bowSections,v,.826);
  const notch=clamp((.412-Math.abs(a))/.066)*clamp((.49-v)/.33);
  return [Math.sin(a)*(680*r+lift),118+t*170+notch*36+lift*v,-21+Math.cos(a)*(864*r+lift)];
}
function seam(g,m,curve,steps,r=1.57) {
  tube(g,m,Array.from({length:steps+1},(_,i)=>curve(i/steps)),r,false,6);
}

function aperture(g,m,az) {
  const phi=.1, v0=.034,v1=.424;
  const rim=opening(g,m.skin,noseAngle,az-phi,az+phi,v0,v1,.059,.126,56);
  const mid=V(...noseAngle(az,(v0+v1)*.5));
  const n=V(Math.sin(az)*1.27,0,Math.cos(az)).normalize();
  const toInner=(t,scale,depth,dy=0)=>V(...rim(t)).sub(mid).multiplyScalar(scale).add(mid).addScaledVector(n,-depth).add(V(0,dy,0)).toArray();
  const bare=(t,x)=>toInner(t,1-.072*x,5*x);
  surface(g,m.trim,56,2,bare,{wrap:true});
  surface(g,m.under,56,2,(t,x)=>toInner(t,.928-.06*x,5+23*x),{wrap:true});
  surface(g,m.black,56,4,(t,x)=>toInner(t,.868-.133*x,28+73*x,6*x),{wrap:true,caps:[false,true]});
  surface(g,m.bearing,56,1,(t,x)=>toInner(t,.848,31+x*5),{wrap:true});
  seam(g,m.edge,t=>rim(t),56,2.03);
  const base=group(g,'Launch chamber',mid.toArray(),[-.067,Math.atan2(n.x,n.z),0]);
  cylinder(base,m.bearing,[0,4,-86],29,25,'z');
  cylinder(base,m.black,[0,4,-72],22,4,'z');
  for(const r of [18,27])ring(base,m.under,[0,4,-71],r,1.71,'z',28);
}
export function bow(g,m) {
  const h=group(g,'Armored bow');
  const end=Math.PI/2;
  // Avoid a collapsed final ring at radius zero under the central hull.
  const top=.96;
  const skin=(a,b,v0,v1,n,j)=>surface(h,m.skin,n,j,(u,v)=>noseAngle(mix(a,b,u),mix(v0,v1,v)));
  const holes=[.563,.773,.985];
  for(const d of sides) {
    const center=holes.map(a=>a*d).sort((a,b)=>a-b);
    let prev=d===1?0:-end;
    for(const a of center) {
      const u0=a-.1,u1=a+.1;
      skin(prev,u0,0,top,Math.ceil((u0-prev)*52),36);
      skin(u0,u1,0,.034,16,3);
      skin(u0,u1,.424,top,16,24);
      aperture(h,m,a);
      prev=u1;
    }
    const last=d===1?end:0;
    skin(prev,last,0,top,Math.ceil((last-prev)*52),36);
    // Capped vertical backs of the two sponsons.
    const pts=Array.from({length:36},(_,j)=>{
      const [x,y]=noseAngle(d*end,j*top/35);
      return [x,y];
    });
    panel(h,m.edge,[[d*22,123],...pts,[d*22,284]],12,1.22,[0,0,-17]);
    box(h,m.edge,[d*369,175,-25],[335,102,23],5);
    vent(h,m,[d*378,171,-38],176,62,7,[0,Math.PI,0],m.under);
    for(const a of [.445,.668,.879,1.14,1.391]) {
      seam(h,m.edge,t=>noseAngle(a*d,t*.766,1.62),41,1.43);
      for(let j=0;j<9;j++) {
        const p=noseAngle((a+.009)*d,.36+j*.035,1.98);
        ellipsoid(h,m.edge,p,[2.09,2.09,2.09],undefined,8);
      }
    }
    seam(h,m.under,t=>noseAngle(d*1.571*t,.437,1.113),67,1.32);
    const rib=group(h,'Outer duct',[d*232,136,-12]);
    box(rib,m.under,[0,0,-16],[89,56,58],3.44);
    port(rib,m,[0,5,-46],21,m.black,'-z',m.edge);
  }
  for(const a of [-.174,0,.174]) {
    seam(h,m.edge,t=>noseAngle(a,.437*t,1.68),31,1.63);
    if(a===0)for(const d of sides)for(let j=0;j<10;j++) {
      const p=noseAngle(d*.011,.093+.039*j,1.91);
      ellipsoid(h,m.under,p,[2.6,2.6,2.6],undefined,8);
    }
  }
  // Bottom surface and stepped lip. A short overhang leaves the launch
  // chamber apertures clear from below.
  surface(h,m.under,180,5,(u,v)=>{
    const a=(u-.5)*Math.PI;
    const [x,y,z]=noseAngle(a,0);
    return [x*(1-v*.96),mix(y,137,clamp(v*2)),-21+(z+21)*(1-v*.96)];
  });
  surface(h,m.edge,180,3,(u,v)=>{
    const a=(u-.5)*Math.PI;
    const [x,y,z]=noseAngle(a,0);
    return [x*(1-v*.049),y-v*9,-21+(z+21)*(1-v*.049)];
  });
  // Underside service hatch and tapered side ribs beneath the skirt.
  const tray=group(h,'Keel panel',[0,135,287],[-Math.PI/2,0,0]);
  const rect=[[-186,176],[186,176],[178,-145],[81,-226],[-81,-226],[-178,-145]];
  for(const [s,d,mat] of [[1,-4,m.under],[.956,-9,m.edge],[.88,-11,m.skin]]) {
    panel(tray,mat,rect.map(([x,y])=>[x*s,y*s]),7,2.3,[0,0,d]);
  }
  for(const d of sides) {
    bar(h,m.edge,[d*293,130,23],[d*241,132,422],72,13,3,[0,1,0]);
    for(const z of [162,341])fasteners(h,m,[d*146,118,z],[d*146,118,z+40],3,3.2,'y');
  }
  for(const d of sides)for(const [x,z,r] of [[425,207,72],[134,593,48]]) {
    const duct=flange(h,m,[d*x,123,z],r,18,'-y',m.gun,12);
    cylinder(duct,m.black,[0,0,13],r*.611,7,'z');
    for(const t of [.28,.47,.55])ring(duct,m.bearing,[0,0,17],t*r,2.67,'z',32);
  }
}

// The engine deck hangs over open space. Its lower edge steps up on
// either side of the central heat exchanger, exposing two return drums.
function stern(deck,m) {
  const rear=group(deck,'Aft plate',[0,0,-557],[0,Math.PI,0]);
  loft(rear,m.skin,[[553,131,135,0,-45,.46],[558,152,179,0,-13,.42],
    [597,199,239,0,0,.39],[639,211,249,0,2,.41],[695,206,248,0,1,.46],
    [718,197,237,0,2,.48],[732,176,212,0,-6,.53]],([x,y,z],{j})=>
    [x,y+(j<3?clamp((Math.abs(x)-88)/55)*clamp((128-Math.abs(z))/41)*(3-j)*22:0),z],64);
  box(rear,m.under,[0,555,6],[185,25,301],5.72);
  vent(rear,m,[0,541,7],161,255,15,[Math.PI/2,0,0],m.bearing);
  for(const s of sides) {
    const drum=group(rear,'Return cylinder',[s*149,570,8]);
    axial(drum,m.edge,[[-133,23],[-103,39],[83,39],[124,28]],28);
    for(const z of [-92,-51,43,85])cylinder(drum,m.under,[0,0,z],40,8,'z');
    for(let j=0;j<3;j++)box(drum,m.bearing,[s*31,-14+j*11,-2],[10,4,72],1.06);
    tube(rear,m.edge,[[s*188,699,-175],[s*210,690,-107],[s*211,690,93],
      [s*202,690,153],[s*173,689,222],[s*121,687,244],[s*65,686,254]],5,false,10);
    const latch=group(rear,'Recovery eye',[s*149,644,218],[0,s*.428,0]);
    box(latch,m.under,[0,0,4],[45,16,31],2.13);
    ring(latch,m.bearing,[0,-18,23],13.2,4.74,'x',24);
  }
  box(rear,m.edge,[0,653,246],[170,96,17],6.21);
  box(rear,m.under,[0,657,256],[131,63,7],1.84);
  box(rear,m.skin,[0,658,260],[123,57,4],1.58);
  for(const s of sides)fasteners(rear,m,[s*72,623,255],[s*72,674,255],4,2.29);
  box(rear,m.bearing,[0,677,260],[58,9,8],1.65);
}

export function repulsors(g,m) {
  const deck=group(g,'Repulsorlift chassis');
  const slope=group(deck,'Inclined keel',[0,204,22],[-.8,0,0]);
  loft(slope,m.edge,[[-26,131,42,0,15,.42],[17,172,61,0,2,.29],
    [474,171,74,0,9,.32],[572,154,70,0,20,.37],[630,123,46,0,24,.41]],null,52);
  // Access plate with an octagonal recess on the underside.
  const door=group(slope,'Belly hatch',[0,267,-66],[0,Math.PI,0]);
  const oct=[[-124,-98],[-82,-150],[82,-150],[124,-98],[124,98],[82,150],[-82,150],[-124,98]];
  for(const [size,z,mat] of [[1,0,m.skin],[.93,4,m.under],[.88,7,m.edge]]) {
    panel(door,mat,oct.map(([x,y])=>[x*size,y*size]),7,1.51,[0,0,z]);
  }
  for(const s of sides) {
    fasteners(door,m,[s*118,-94,5],[s*118,94,5],8,2.34);
    const engine=group(slope,'Lift cylinder',[s*184,258,18]);
    cylinder(engine,m.under,[0,0,0],50,546);
    cylinder(engine,m.black,[0,-3,0],55,228);
    for(let i=0;i<12;i++){
      const rib=group(engine,'Turbine rail',[0,0,0],[0,tau*i/12,0]);
      box(rib,m.alloy,[0,0,53],[15,172,12],1.32);
      box(rib,m.bearing,[0,0,62],[6,143,6],1.05);
    }
    for(const d of sides) {
      const end=group(engine,'Sleeve',[0,0,0],[0,0,d<0?Math.PI:0]);
      loft(end,m.skin,[[75,64],[81,70],[126,71],[214,80],[263,83],[275,80],[298,67]],null,44);
      for(const [y,r] of [[69,59],[79,69],[130,71],[211,80]])ring(end,m.edge,[0,y,0],r,2.67);
      cylinder(end,m.bearing,[0,70,0],60,16);
    }
    const joint=group(deck,'Lift socket',[s*178,579,-347]);
    pivot(joint,m,[0,0,0],74,117,m.skin,1);
    panel(joint,m.edge,[[-103,-3],[-48,110],[36,124],[95,76],[51,-53]],107,4.5,[-s*23,0,0],[0,Math.PI/2,0]);
  }
  stern(deck,m);
  cylinder(deck,m.under,[0,725,-552],187,22);
  cylinder(deck,m.edge,[0,736,-552],182,13);
  ring(deck,m.bearing,[0,741,-552],170,5);
  flange(deck,m,[0,741,-552],163,8,'y',m.under,16);
}

export function driver(g,m) {
  const h=group(g,'Sloped casemate');
  const sections=[[184,145,146,0,124,.33],[216,175,208,0,117,.32],
    [278,203,297,0,111,.39],[319,205,310,0,86,.44],
    [372,195,316,0,42,.48],[461,183,334,0,-22,.49],
    [547,173,339,0,-102,.49],[614,159,337,0,-161,.46],
    [651,155,317,0,-208,.46],[679,151,289,0,-233,.5],
    [708,135,204,0,-296,.45],[723,107,122,0,-354,.56]];
  loft(h,m.skin,sections,null,68);
  const face=group(h,'Pilot cover',[0,0,0]);
  // Separate prow spine, stepped lip, and curved windshield cover.
  const stem=[[-132,286],[132,286],[132,339],[69,401],[58,514],[-58,514],[-69,401],[-132,339]];
  formed(face,m.edge,stem,29,(x,y,z)=>[x,y,z+429-.685*(y-324)-.00235*x*x],undefined,undefined,14);
  formed(face,m.skin,[[-116,294],[116,294],[116,344],[57,401],[48,500],[-48,500],[-57,401],[-116,344]],19,
    (x,y,z)=>[x,y,z+445-.685*(y-324)-.00235*x*x],undefined,undefined,14);
  box(face,m.skin,[0,347,435],[167,18,35],3.34);
  box(face,m.under,[0,331,442],[159,12,27],2.22);
  box(face,m.trim,[0,342,453],[173,7,12],1.25);
  const cab=group(face,'Pilot dome',[0,547,219],[-.944,0,0]);
  ellipsoid(cab,m.under,[0,0,4],[110,153,39],undefined,40);
  ellipsoid(cab,m.trim,[0,0,11],[107,149,47],undefined,48);
  for(const d of sides){
    const side=group(h,'Slab armor',[0,0,0]);
    side.scale.x=d;
    // Shell over the diagonal actuators, wrapping around the cockpit.
    const rim=[[-415,587],[-392,709],[-183,694],[61,663],[143,589],[322,356],
      [270,284],[-51,263],[-283,508]];
    formed(side,m.skin,rim,52,(z,y,x)=>[z,y,x-188+Math.max(0,y-407)*.168+Math.max(0,z-46)*.227],
      undefined,[0,-Math.PI/2,0],15);
    tube(side,m.edge,[[218,294,-42],[211,371,-114],[192,474,-226],[184,531,-272]],3.2);
    tube(side,m.under,[[212,327,2],[212,412,1],[192,538,1],[177,627,1],[171,663,0]],1.57);
    for(const z of [23,65,107]){
      const detail=group(side,'Holdfast',[192-Math.max(0,z-46)*.227,541,z],[-.162,.195,.157]);
      bar(detail,m.under,[0,-29,0],[0,29,0],12,11,1.45);
      box(detail,m.edge,[5,0,1],[7,52,8],1.25);
      for(const y of [-27,27])cylinder(detail,m.edge,[0,y,0],8,17,'x');
    }
    const pop=group(side,'Hull blaster',[136,351,307],[.054,0,0]);
    axial(pop,m.edge,[[-96,35],[-29,31],[33,23],[79,17],[92,14]],28);
    cylinder(pop,m.bearing,[0,0,99],13,25,'z',11);
    port(pop,m,[0,0,112],10.6,m.black,'z',m.gun);
  }
}
