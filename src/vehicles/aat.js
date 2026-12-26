import {group,panel,ellipsoid,loft,box,cylinder,ring,tube,sides,surface,V,through,clamp,tau,mix,patch,hose} from '../model/geometry.js';
import {port,linkage,pivot,bar,strut,shaft,axial,vent,barrel,tooling,metal,mast} from '../machines/hardware.js';
import {facing,formed} from '../machines/sheet.js';
import {chine,opening,rivet,fasteners,flange,hatch} from './chassis.js';
import {b1Commander} from './droidCrew.js';

// AAT. The flared half-disc has a compound roll at the leading edge.
// Its six shell ports go through the skin into deep lined chambers.
const bowSections=[[.984,0],[.998,.056],[1,.268],[.986,.443],[.953,.611],
  [.89,.778],[.792,.883],[.62,.953],[.42,.989],[.2,1.012],[0,1.016]];
function noseAngle(a,v,lift=0) {
  const [r,t]=through(bowSections,v,.826);
  const notch=clamp((.288-Math.abs(a))/.031)*clamp((.49-v)/.33);
  return [Math.sin(a)*(612*r+lift),118+t*191+notch*36+lift*v,10+Math.cos(a)*(834*r+lift)];
}
function seam(g,m,curve,steps,r=1.57) {
  tube(g,m,Array.from({length:steps+1},(_,i)=>curve(i/steps)),r,false,6);
}

function aperture(g,m,az) {
  const phi=.105, v0=.048,v1=.439;
  const rim=opening(g,m.skin,noseAngle,az-phi,az+phi,v0,v1,.0691,.105,56);
  const mid=V(...noseAngle(az,(v0+v1)*.5));
  const n=V(Math.sin(az)*1.18,0,Math.cos(az)).normalize();
  const toInner=(t,scale,depth,dy=0)=>V(...rim(t)).sub(mid).multiplyScalar(scale).add(mid).addScaledVector(n,-depth).add(V(0,dy,0)).toArray();
  const bare=(t,x)=>toInner(t,1-.072*x,5*x);
  surface(g,m.trim,56,2,bare,{wrap:true});
  surface(g,m.under,56,2,(t,x)=>toInner(t,.928-.06*x,5+23*x),{wrap:true});
  surface(g,m.black,56,4,(t,x)=>toInner(t,.868-.133*x,28+73*x,6*x),{wrap:true,caps:[false,true]});
  surface(g,m.bearing,56,1,(t,x)=>toInner(t,.848,31+x*5),{wrap:true});
  seam(g,m.edge,t=>rim(t),56,2.03);
  const center=mid.clone().addScaledVector(n,-93);
  const base=group(g,'Launch chamber',center.toArray(),[-.067,Math.atan2(n.x,n.z),0]);
  cylinder(base,m.gun,[0,0,3],23,27,'z');
  ring(base,m.under,[0,0,18],19,1.71,'z',28);
}
function bow(g,m) {
  const h=group(g,'Armored bow');
  const end=Math.PI/2;
  // Avoid a collapsed final ring at radius zero under the central hull.
  const top=.96;
  const skin=(a,b,v0,v1,n,j)=>surface(h,m.skin,n,j,(u,v)=>noseAngle(mix(a,b,u),mix(v0,v1,v)));
  const holes=[.419,.789,1.139];
  for(const d of sides) {
    const center=holes.map(a=>a*d).sort((a,b)=>a-b);
    let prev=d===1?0:-end;
    for(const a of center) {
      const u0=a-.105,u1=a+.105;
      skin(prev,u0,0,top,Math.ceil((u0-prev)*52),36);
      skin(u0,u1,0,.048,16,3);
      skin(u0,u1,.439,top,16,24);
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
    panel(h,m.edge,[[d*21,119],...pts,[d*21,301]],20,1.22,[0,0,7]);
    box(h,m.edge,[d*343,161,-5],[329,111,33],5.14);
    vent(h,m,[d*396,162,-22],153,61,7,[0,Math.PI,0],m.under);
    for(const a of [.276,.598,.968,1.312]) {
      seam(h,m.edge,t=>noseAngle(a*d,t*.766,1.62),41,1.43);
      for(let j=0;j<9;j++) {
        const p=noseAngle((a+.009)*d,.36+j*.035,1.98);
        ellipsoid(h,m.edge,p,[2.09,2.09,2.09],undefined,8);
      }
    }
    seam(h,m.under,t=>noseAngle(d*(1.31+.26*t),.498,1.638),18,1.69);
    seam(h,m.under,t=>noseAngle(d*(.1+1.471*t),.44,1.113),67,1.32);
    // Recess cut into the center of the front skirt.
    const rib=group(h,'Outer duct',[d*243,128,1]);
    box(rib,m.under,[0,0,-16],[89,56,58],3.44);
    port(rib,m,[0,5,-46],21,m.black,'-z',m.edge);
  }
  for(const a of [-.12,0,.12]) {
    seam(h,m.edge,t=>noseAngle(a,.49*t,1.68),31,1.63);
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
    return [x*(1-v*.96),mix(y,137,clamp(v*2)),10+(z-10)*(1-v*.96)];
  });
  surface(h,m.edge,180,3,(u,v)=>{
    const a=(u-.5)*Math.PI;
    const [x,y,z]=noseAngle(a,0);
    return [x*(1-v*.049),y-v*9,10+(z-10)*(1-v*.049)];
  });
  for(const d of sides)for(const [x,z,r] of [[339,201,82],[146,529,67]]) {
    const duct=flange(h,m,[d*x,123,z],r,18,'-y',m.gun,12);
    cylinder(duct,m.black,[0,0,13],r*.611,7,'z');
    for(const t of [.28,.47,.55])ring(duct,m.bearing,[0,0,17],t*r,2.67,'z',32);
  }
}

function repulsors(g,m) {
  const deck=group(g,'Repulsorlift chassis');
  loft(deck,m.under,[[69,133,304,0,-119,.35],[77,159,349,0,-121,.29],
    [105,173,368,0,-124,.27],[121,181,374,0,-126,.25],[174,188,399,0,-134,.27],
    [327,189,374,0,-162,.31],[411,166,307,0,-196,.47]],null,48);
  loft(deck,m.edge,[[85,158,341,0,-119,.35],[104,172,366,0,-123,.32],[123,173,367,0,-124,.31]],null,48);
  for(const y of [72,84])box(deck,m.bearing,[0,y,-134],[282,14,632],6);
  for(const d of sides) {
    const engine=group(deck,'Lift cylinder',[d*184,384,-348],[-.956,0,0]);
    for(const [y,r,l,mat] of [[-111,59,306,m.under],[-197,71,144,m.skin],[-126,72,12,m.edge],
      [-114,67,15,m.bearing],[-36,59,151,m.black],[28,67,12,m.bearing],[66,73,79,m.edge],
      [164,81,142,m.skin]])cylinder(engine,mat,[0,y,0],r,l);
    for(let i=0;i<12;i++){
      const rib=group(engine,'Turbine rail',[0,0,0],[0,tau*i/12,0]);
      box(rib,m.alloy,[0,-45,61],[13,117,9],1.32);
      box(rib,m.bearing,[0,-53,68],[6,76,4],1.05);
    }
    for(const l of [42,69,88,176,207])ring(engine,m.edge,[0,l,0],l>89?81:73,2.67);
    box(deck,m.skin,[d*151,177,-242],[74,133,452],5);
    box(deck,m.edge,[d*184,208,-221],[17,36,371],2.02);
    vent(deck,m,[d*191,155,-352],132,38,4,[0,d*Math.PI*.5,0]);
    fasteners(deck,m,[d*189,127,-413],[d*189,127,-51],6,4,'x');
  }
  for(const s of sides) {
    // Broad heel and an aft flange seat the lower end of each lift pod.
    const boot=group(deck,'Lift pod foot',[s*173,253,-154],[-.956,0,0]);
    cylinder(boot,m.edge,[0,0,0],77,101);
    box(deck,m.skin,[s*156,254,-136],[85,138,283],6);
    box(deck,m.under,[s*189,228,-139],[17,11,247],1.66);
  }
  const rear=group(deck,'Aft plate',[0,0,0],[0,Math.PI,0]);
  loft(rear,m.skin,[[352,156,136,0,541,.36],[361,161,147,0,556,.35],[408,199,187,0,574,.33],
    [475,222,217,0,569,.29],[599,236,227,0,556,.31],[637,225,216,0,554,.3],[651,209,184,0,562,.32]],null,60);
  box(rear,m.edge,[0,506,784],[181,158,18],4.21);
  box(rear,m.under,[0,509,796],[145,100,14],2.22);
  box(rear,m.skin,[0,511,804],[135,91,12],2.02);
  box(rear,m.bearing,[0,537,812],[57,22,7],1.74);
  for(const s of sides) {
    box(rear,m.edge,[s*151,521,773],[48,62,19],1.88,[0,s*.303,0]);
    vent(rear,m,[s*146,534,784],54,31,5,[0,s*.244,0]);
    fasteners(rear,m,[s*59,461,811],[s*59,544,811],4,2.42);
    const p=group(rear,'Recovery hook',[s*168,439,736],[0,s*.384,0]);
    box(p,m.under,[0,0,6],[43,16,35],2.13);
    ring(p,m.bearing,[0,-18,27],13.2,4.74,'x',24);
  }
}

function driver(g,m) {
  const h=group(g,'Sloped casemate');
  const sections=[[196,141,246,0,-104,.42],[244,174,344,0,-68,.38],[294,185,396,0,-62,.4],
    [322,184,435,0,-54,.47],[379,179,426,0,-83,.51],[462,173,395,0,-111,.48],
    [554,151,335,0,-142,.466],[629,140,301,0,-187,.56],[663,134,269,0,-209,.62],
    [695,123,226,0,-239,.71],[721,87,141,0,-266,.75],[731,42,62,0,-266,.86]];
  loft(h,m.skin,sections,null,68);
  const face=group(h,'Pilot cover',[0,0,0]);
  // Separate prow spine, stepped lip, and curved windshield cover.
  const stem=[[-132,286],[132,286],[132,339],[69,401],[58,514],[-58,514],[-69,401],[-132,339]];
  formed(face,m.edge,stem,29,(x,y,z)=>[x,y,z+434-.705*(y-324)-.00163*x*x],undefined,undefined,14);
  formed(face,m.skin,[[-116,294],[116,294],[116,344],[57,401],[48,500],[-48,500],[-57,401],[-116,344]],19,
    (x,y,z)=>[x,y,z+449-.705*(y-324)-.00163*x*x],undefined,undefined,14);
  box(face,m.skin,[0,347,435],[167,18,35],3.34);
  box(face,m.under,[0,331,442],[159,12,27],2.22);
  box(face,m.trim,[0,342,453],[173,7,12],1.25);
  const cab=group(face,'Pilot dome',[0,545,201],[-.934,0,0]);
  ellipsoid(cab,m.under,[0,0,4],[99,163,36],undefined,40);
  ellipsoid(cab,m.trim,[0,0,11],[95,149,47],undefined,48);
  for(const d of sides){
    const side=group(h,'Slab armor',[0,0,0]);
    side.scale.x=d;
    // Shell over the diagonal actuators, wrapping around the cockpit.
    const rim=[[-581,563],[-467,645],[-177,658],[64,618],[236,474],[334,336],[230,299],[-263,284],[-532,443]];
    formed(side,m.skin,rim,52,(z,y,x)=>[z,y,x-178+Math.max(0,y-407)*.144+Math.max(0,z-90)*.277],undefined,[0,-Math.PI/2,0],15);
    // Scribed access seam and three cast handles on the forward flank.
    tube(side,m.edge,[[209,309,-281],[193,369,-352],[188,477,-437],[199,544,-517]],3.1);
    tube(side,m.under,[[201,327,-74],[204,412,-74],[185,538,-85],[175,627,-87],[147,648,-81]],1.86);
    for(const z of [2,52,102]){
      const detail=group(side,'Holdfast',[184,511,z],[-.19,0,.122]);
      tube(detail,m.under,[[0,-24,0],[12,-24,0],[13,0,0],[12,24,0],[0,24,0]],4.61,false,10);
      for(const y of [-25,25])cylinder(detail,m.edge,[0,y,0],9,13,'x');
    }
    // Small forward guns along the lower hull.
    const pop=group(side,'Hull blaster',[148,372,304],[-.038,-.024,0]);
    axial(pop,m.edge,[[-96,28],[-44,34],[13,30],[41,22],[57,12]],28);
    barrel(pop,m,[0,0,44],139,6.82,m.bearing,1.28);
    const p=group(side,'Flank hatch',[227,524,-594],[0,Math.PI/2,.026]);
    box(p,m.under,[0,0,2],[144,82,11],3);
    box(p,m.skin,[0,0,7],[135,76,9],2);
    vent(p,m,[-21,6,12],53,22,3);
    for(const y of [-23,18])box(p,m.bearing,[48,y,15],[12,27,8],1.59);
    for(const y of [471,558])bar(side,m.skin,[215,y,-475],[224,y,-645],9,9,1.32,[0,1,0]);
  }
  cylinder(h,m.under,[0,644,-509],227,15);
  cylinder(h,m.edge,[0,658,-509],222,25);
  ring(h,m.bearing,[0,678,-509],201,8);
  flange(h,m,[0,672,-513],197,9,'y',m.under,16);
}

function flankWeapons(g,m,s) {
  const yoke=group(g,s<0?'Starboard repeater':'Port repeater',[s*148,556,-77]);
  const traverse=group(yoke,'Sponson');
  traverse.scale.x=s;
  pivot(traverse,m,[31,0,0],77,84,m.edge,1);
  cylinder(traverse,m.under,[80,0,0],72,22,'x');
  cylinder(traverse,m.skin,[159,0,0],84,185,'x',41,48);
  cylinder(traverse,m.edge,[249,0,0],39,26,'x');
  ring(traverse,m.bearing,[253,0,0],41,4,'x');
  box(traverse,m.under,[250,0,-3],[34,71,117],6.36);
  const cradle=group(traverse,'Repeater housing',[270,3,25],[-.044,0,0]);
  axial(cradle,m.edge,[[-92,25,27],[-75,42,44],[-29,44,44],[24,36,34],[62,25,19]],36);
  const bezel=group(cradle,'Gun shield',[0,26,0]);
  axial(bezel,m.skin,[[-86,18,11],[-55,34,20],[0,39,22],[53,34,16],[81,26,15]],28);
  box(bezel,m.under,[0,16,43],[46,7,43],1);
  for(let i=0;i<5;i++)box(bezel,m.edge,[0,20,29+i*6],[38,4,3],.7);
  for(const [x,y,r,length] of [[0,25,10,343],[13,-16,7.4,211],[-13,-16,7.4,211]]) {
    const gun=group(cradle,'Light blaster',[x,y,59]);
    cylinder(gun,m.edge,[0,0,21],1.6*r,77,'z',1.31*r);
    barrel(gun,m,[0,0,24],length-24,r,m.alloy,1.031);
    for(const z of [53,97])ring(gun,m.under,[0,0,z],r*1.16,1.63,'z',18);
  }
}

function turret(g,m,c) {
  const command=c.hatch==='open';
  const h=group(g,'Rotating gun platform',[0,674,-508],[0,c.bearing==='slew'?.657:0,0]);
  const low=[[0,158,202,0,-22,.57],[8,179,222,0,-26,.66],[32,198,239,0,-37,.685],
    [89,199,242,0,-39,.67],[122,187,217,0,-46,.69],[145,162,169,0,-41,.76],
    [161,119,122,0,-32,.86],[164,90,105,0,-31,.91]];
  const butress=([x,y,z],{j,c})=>[x,y+(j>1?0:clamp(c)*24),z];
  loft(h,m.skin,low,butress,64);
  loft(h,m.edge,low.slice(0,3).map(([y,w,d,...q])=>[y-4,w*.98,d*.98,...q]),butress,56);
  for(const s of sides) {
    const p=group(h,'Rear pod',[s*129,72,-209]);
    axial(p,m.edge,[[-69,35],[-61,44],[-41,48],[-17,49],[46,39]],32);
    port(p,m,[0,0,-65],34,m.under,'-z',m.edge);
    const guard=group(h,'Turret cheek',[0,0,0]);
    guard.scale.x=s;
    // Large swept cheeks flow into the barrel trunnions.
    const plates=[
      [[38,35,127],[98,9,63],[156,16,-36],[181,44,-124],[179,37,-175]],
      [[55,69,217],[126,61,108],[185,51,5],[204,57,-91],[197,60,-164]],
      [[74,138,263],[147,115,139],[215,113,9],[220,84,-85],[202,82,-151]],
      [[73,155,248],[135,144,140],[190,129,26],[209,103,-64],[202,99,-144]],
      [[58,156,183],[96,155,105],[132,150,13],[157,133,-77],[154,132,-154]]];
    patch(guard,m.skin,plates,.84,5);
    patch(guard,m.edge,[plates.map(row=>row[0]),plates.map(row=>[6,row[0][1],row[0][2]-34])],.44,3,true);
    patch(guard,m.edge,[plates.map(row=>row[4]),plates.map(row=>[106,row[4][1],row[4][2]-16])],.71,4);
    tube(guard,m.edge,plates[2],2.3);
    ellipsoid(guard,m.trim,[89,136,55],[24,26,24]);
    for(let i=0;i<4;i++)rivet(guard,m,[147+i*9,134-i*3,29-i*12],3.4,'y');
    mast(h,m,[s*99,126,-141],s<0?143:117,2.24,m.edge,[-.071,0,0]);
  }
  const cup=group(h,'Command hatch',[0,165,-57]);
  hatch(cup,m,95,command);
  if(command)b1Commander(cup,c,.355);
  const gun=group(h,'Main cannon',[0,130,208],[c.bearing==='rise'?-.149:.002,0,0]);
  pivot(gun,m,[0,0,0],42,234,m.edge,2);
  axial(gun,m.under,[[-85,64,49],[-31,78,46],[11,72,42],[83,54,43],[116,48,33],[168,39,28],[219,24,17]],36);
  axial(gun,m.skin,[[-109,43,36,0,19,.51],[-36,79,43,0,20,.46],[19,78,43,0,20,.58],
    [106,61,37,0,19,.59],[164,43,26,0,18,.76],[205,23,14,0,12,.83]],40);
  for(const s of sides) {
    ellipsoid(gun,m.edge,[s*92,0,2],[29,45,46]);
    panel(gun,m.edge,[[11,52],[47,9],[122,2],[169,22],[116,40]],11,1.43,[s*58,0,0],[0,-Math.PI/2,0]);
    bar(gun,m.trim,[s*55,62,16],[s*35,45,137],6,6,1.04,[0,1,0]);
  }
  // Long main barrel, telescoping from the armored breech.
  axial(gun,m.edge,[[135,31],[184,28],[263,23],[281,20]],36);
  axial(gun,m.gun,[[242,15],[304,15],[635,13],[667,12],[921,11],[986,9]],40);
  for(const [z,r,l,f] of [[268,23,11,m.under],[280,18,14,m.edge],[466,16,9,m.edge],[628,16,18,m.edge],
    [650,13,14,m.under],[793,14,19,m.bearing],[921,14,23,m.edge],[961,13,29,m.under]])cylinder(gun,f,[0,0,z],r,l,'z');
  axial(gun,m.edge,[[957,11],[969,15],[1013,16],[1048,13]],28);
  port(gun,m,[0,0,1049],12.4,m.recess,'z',m.bearing);
  for(const s of sides)box(gun,m.under,[s*14,0,1012],[3,7,39],1.18);
  return {head:h,weapon:gun};
}
export function aat(g,m,c) {
  const specialist=c.machine==='ddt';
  if(specialist)tooling(m,0x85868b,0x626771,0x43414a,.394);
  else tooling(m,0xc6aa80,0x9f835e,0x594934,.36);
  m.trim=metal('Pale cap',0xe2ca9d,.422,.36,1.07);
  if(specialist)m.trim=metal('Hatch trim',0xaaa796,.442,.36,1.11);
  bow(g,m);
  repulsors(g,m);
  driver(g,m);
  for(const s of sides)flankWeapons(g,m,s);
  return specialist?launcher(g,m,c):turret(g,m,c);
}

function launcher(g,m,c) {
  // The Defoliator uses the AAT lower vehicle, but replaces its low
  // gun platform with a heavy, forked launcher and new recoil yoke.
  m.safety=metal('Ochre shell',0xc0984c,.496,.455,1.275);
  m.tan=metal('Device casing',0x9c783f,.443,.491,1.147);
  const h=group(g,'DDT turntable',[0,677,-501],[0,c.bearing==='slew'?.577:0,0]);
  loft(h,m.tan,[[0,163,168],[12,193,193],[44,189,189],[66,168,164],[74,149,151]],null,48);
  ring(h,m.under,[0,24,0],191,4.45);
  for(const s of sides){
    const p=group(h,'Launch yoke');
    p.scale.x=s;
    panel(p,m.under,[[-104,44],[-41,202],[57,199],[148,49]],71,5,[113,0,0],[0,Math.PI/2,0]);
    panel(p,m.safety,[[-88,54],[-42,196],[54,192],[124,51]],63,4.3,[135,0,0],[0,Math.PI/2,0]);
    panel(p,m.tan,[[-56,56],[-37,113],[57,114],[98,54]],11,2.13,[168,0,0],[0,Math.PI/2,0]);
    bar(p,m.under,[146,36,-137],[146,171,-41],18,24,3);
    strut(p,m,[153,58,104],[161,157,41],16,.53,m.edge);
    for(const z of [-84,-43,4])rivet(p,m,[175,75,z],4.16,'x');
    if(s>0) {
      const obs=group(p,'Commander hatch',[206,106,-132]);
      box(obs,m.tan,[-56,-52,24],[131,66,111],6.32);
      cylinder(obs,m.under,[0,-49,0],79,59,'y',81,41);
      cylinder(obs,m.tan,[0,-24,0],81,32,'y',78,41);
      for(let j=0;j<6;j++)box(obs,m.edge,[72,-44,-32+j*13],[17,27,5],1.28);
      hatch(obs,{...m,skin:m.tan,edge:m.safety},68,c.hatch==='open');
      if(c.hatch==='open')b1Commander(obs,c,.291);
    }
  }
  const angle=c.bearing==='low'?-.144:c.bearing==='high'?-.728:-.44;
  const gun=group(h,'Defoliator weapon',[0,168,7],[angle,0,0]);
  pivot(gun,m,[0,0,0],67,347,m.under,2);
  for(const s of sides)flange(gun,m,[s*185,0,0],57,18,s>0?'x':'-x',m.tan,8);
  axial(gun,m.under,[[-216,62],[-186,87],[-98,92],[81,87],[146,78],[275,69],[391,93],[437,86]],48);
  for(const [z,w,r,mat] of [[-147,104,91,m.tan],[104,106,97,m.safety],[169,13,83,m.tan],[211,65,80,m.tan],[259,16,83,m.safety],
    [303,37,86,m.tan],[343,36,92,m.safety],[391,58,99,m.tan],[424,14,97,m.under]]){
    cylinder(gun,mat,[0,0,z],r,w,'z',r,44);
  }
  for(const z of [-107,-168,137,214,297,384])ring(gun,m.bearing,[0,0,z],z<171?95:z<330?83:97,4.43,'z',44);
  port(gun,m,[0,0,426],81,m.black,'z',m.edge);
  ring(gun,m.black,[0,0,451],62,5.2,'z');
  vent(gun,m,[0,0,-217],84,76,7,[0,Math.PI,0],m.bearing);
  for(const s of sides){
    const arm=group(gun,'Split guide');
    arm.scale.x=s;
    chine(arm,m.tan,[[348,71,-39,36,32,10,7],[411,93,-46,45,29,11,12],[472,124,-61,62,21,11,5],[597,129,-63,72,26,13,9]]);
    chine(arm,m.safety,[[458,128,-74,78,33,14,9],[487,129,-93,107,44,18,17],[551,130,-93,102,39,18,11],
      [685,114,-33,83,16,9,7],[712,98,16,78,8,4,4]]);
    chine(arm,m.under,[[471,91,-45,43,9,5,3],[543,93,-46,59,8,4,4],[670,98,-6,52,9,5,4]]);
    box(arm,m.tan,[161,8,551],[9,55,92],2.13);
    pivot(arm,m,[124,0,472],31,104,m.tan,2);
    for(let i=0;i<4;i++)box(arm,m.under,[165,-6,512+21*i],[8,23,8],1.32,[-.116,0,0]);
    bar(arm,m.bearing,[57,59,113],[57,69,325],13,21,2,[0,1,0]);
  }
  return {head:h,weapon:gun};
}
