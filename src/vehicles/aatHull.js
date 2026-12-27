import {group,panel,ellipsoid,loft,box,cylinder,ring,tube,sides,surface,V,through,clamp,tau,mix} from '../model/geometry.js';
import {port,pivot,bar,axial,vent} from '../machines/hardware.js';
import {formed} from '../machines/sheet.js';
import {opening,rivet,fasteners,flange} from './chassis.js';
import {loftMap,plating} from './panels.js';

// AAT. The flared half-disc has a compound roll at the leading edge.
// Its six shell ports go through the skin into deep lined chambers.
const bowSections=[[.984,0],[.998,.056],[1,.268],[.986,.443],[.971,.568],
  [.899,.709],[.79,.818],[.62,.904],[.42,.965],[.2,.996],[0,1.016]];
const shoulder=.155,cellHalfWidth=.093;
function noseAngle(a,v,lift=0) {
  const [r,t]=through(bowSections,v,.826);
  const notch=clamp((.38-Math.abs(a))/.066)*clamp((.49-v)/.33);
  // Carry the shoulder forward before turning into the central bow.
  // Both the beam and centerline tip remain at their original datums.
  const flare=1+shoulder*Math.cos(a)**2;
  return [Math.sin(a)*(680*r*flare+lift),118+t*170+notch*36+lift*v,-21+Math.cos(a)*(864*r+lift)];
}
function seam(g,m,curve,steps,r=1.57) {
  tube(g,m,Array.from({length:steps+1},(_,i)=>curve(i/steps)),r,false,6);
}

function aperture(g,m,az) {
  const phi=cellHalfWidth,v0=.034,v1=.424;
  // The three mouths have similar frontal diameters even though
  // the outer one sits on a more oblique part of the skirt.
  const halfAngle=.045/(Math.cos(az)*(1+shoulder*(1-3*Math.sin(az)**2)));
  const rim=opening(g,m.skin,noseAngle,az-phi,az+phi,v0,v1,halfAngle,.102,56);
  const mid=V(...noseAngle(az,(v0+v1)*.5));
  const n=V(Math.sin(az)*.49,0,Math.cos(az)).normalize();
  const toInner=(t,scale,depth,dy=0)=>V(...rim(t)).sub(mid).multiplyScalar(scale).add(mid).addScaledVector(n,-depth).add(V(0,dy,0)).toArray();
  const bare=(t,x)=>toInner(t,1-.072*x,5*x);
  surface(g,m.trim,56,2,bare,{wrap:true});
  surface(g,m.under,56,2,(t,x)=>toInner(t,.928-.06*x,5+23*x),{wrap:true,reverse:true});
  surface(g,m.black,56,4,(t,x)=>toInner(t,.868-.133*x,28+73*x,6*x),{wrap:true,caps:[false,true]});
  surface(g,m.bearing,56,1,(t,x)=>toInner(t,.848,31+x*5),{wrap:true});
  seam(g,m.edge,t=>rim(t),56,2.03);
  // A plain black backing stays dark when a distant level merges the
  // lining. The nose of a loaded shell stands in front of it.
  surface(g,m.black,16,1,(t,x)=>toInner(t,.93*(1-x)+.01,46));
  const base=group(g,'Launch chamber',mid.toArray(),[-.067,Math.atan2(n.x,n.z),0]);
  axial(base,m.gun,[[-44,27],[-26,26],[-10,18],[-2,8]],16);
  ring(base,m.edge,[0,0,-30],26,2.6,'z',18);
  cylinder(base,m.bearing,[0,4,-86],29,25,'z');
  cylinder(base,m.black,[0,4,-72],22,4,'z');
  for(const r of [18,27])ring(base,m.under,[0,4,-71],r,1.71,'z',28);
}
// Thick radial armor over the pressed skirt. Wide joints run down to the
// skin. The flank plates are darker, and the center plate stands proud.
function skirtArmor(h,m,holes) {
  for(const d of sides) {
    const shell=plating(h,(u,v)=>noseAngle(d*(d>0?u:1-u),v));
    const tile=(mat,a,b,...rest)=>d>0?shell.tile(mat,a,b,...rest):shell.tile(mat,1-b,1-a,...rest);
    for(const [mat,a,b,lo,lift] of [[m.skin,.17,.43,.535,8],[m.plate,.45,.985,.535,11],
      [m.skin,1.01,1.265,.535,8],[m.plate,1.29,1.55,.545,11]]) {
      tile(mat,a,b,lo,.775,lift,10,6,lift+3);
      tile(m.skin,a,b,.79,.95,8,8,5,11);
    }
    // A dark keel rail under the mouths. It cuts the tan skirt cleanly
    // from pale ground when the tank is seen from above.
    tile(m.edge,.01,1.56,.002,.034,7,40,1,9);
    // Lip course between the launch mouths and the deck.
    for(const [a,b] of [[.05,.39],[1.02,1.27],[1.29,1.55]])tile(m.plate,a,b,.445,.515,6,8,3,8);
    for(const a of [1.155,1.36])tile(m.skin,a,a+.18,.07,.41,6,6,5,8);
    // Blast from the shells has burnt the plates above each mouth. The
    // stain lies on the armor and narrows along the flow of the gas.
    for(const a of holes)for(const [w0,w1,end,lift] of [[.1,.03,.62,11.5],[.06,.01,.675,12]]) {
      const burn=plating(h,(u,v)=>noseAngle(d*a+(u-.5)*mix(w0,w1,v),mix(.539,end,v)));
      burn.tile(lift>11.8?m.soot:m.stain,0,1,0,1,lift,3,6,.3);
    }
  }
  const spine=plating(h,(u,v)=>noseAngle((u-.5)*.27,v));
  spine.tile(m.skin,.02,.98,.53,.74,13,8,6,16);
  for(const u of [.04,.9])spine.tile(m.plate,u,u+.06,.54,.73,16,2,6,8);
}

export function bow(g,m) {
  const h=group(g,'Armored bow');
  const end=Math.PI/2;
  // Avoid a collapsed final ring at radius zero under the central hull.
  const top=.96;
  const skin=(a,b,v0,v1,n,j)=>surface(h,m.skin,n,j,(u,v)=>noseAngle(mix(a,b,u),mix(v0,v1,v)));
  const holes=[.502,.698,.9];
  skirtArmor(h,m,holes);
  for(const d of sides) {
    const center=holes.map(a=>a*d).sort((a,b)=>a-b);
    let prev=d===1?0:-end;
    for(const a of center) {
      const u0=a-cellHalfWidth,u1=a+cellHalfWidth;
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
    // The fine joints stop at the lip. A continuous stepped seam
    // turns back around the launch cells on top of the bow.
    for(const a of [.389,.6,.799,1.14,1.391]) {
      seam(h,m.edge,t=>noseAngle(a*d,t*.437,1.62),27,1.43);
    }
    const outline=[[0,.514],[.389,.514],[.66,.545],[.83,.584],
      [.91,.608],[.96,.573],[1.14,.573],[1.34,.528],[end,.528]];
    for(let i=1;i<outline.length;i++) {
      const [a,b]=outline[i-1],[e,f]=outline[i];
      const trace=(t,delta)=>noseAngle(d*mix(a,e,t),mix(b,f,t)+delta,1.56);
      seam(h,m.under,t=>trace(t,0),16,1.68);
      const count=Math.ceil((e-a)*25);
      for(let j=0;j<count;j++)ellipsoid(h,m.edge,trace((j+.5)/count,-.009),[2,2,2],undefined,8);
    }
    seam(h,m.under,t=>noseAngle(d*end*t,.437,1.113),67,1.32);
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
  },{reverse:true});
  surface(h,m.edge,180,3,(u,v)=>{
    const a=(u-.5)*Math.PI;
    const [x,y,z]=noseAngle(a,0);
    return [x*(1-v*.049),y-v*9,-21+(z+21)*(1-v*.049)];
  },{reverse:true});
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
  const deckRows=[[597,199,239,0,0,.39],[639,211,249,0,2,.41],[695,206,248,0,1,.46],[718,197,237,0,2,.48]];
  const belt=plating(rear,loftMap(deckRows));
  // Two courses around the engine deck over a dark working gap.
  const parts=[[.03,.135],[.145,.25],[.26,.37]];
  for(const s of sides)for(const [i,[a,b]] of parts.entries()) {
    const [u,w]=s>0?[a,b]:[-b,-a];
    belt.tile(m.plate,u,w,.03,.43,7,8,4,9);
    belt.tile(m.skin,u,w,.53,.95,9.5,8,5,12);
  }
  for(const s of sides)belt.tile(m.under,...(s>0?[.03,.37]:[-.37,-.03]),.44,.52,2,24,1);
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
  const slope=group(deck,'Inclined keel',[0,204,22],[-.887,0,0]);
  loft(slope,m.edge,[[-26,131,42,0,15,.42],[17,172,61,0,2,.29],
    [474,171,74,0,9,.32],[572,154,70,0,20,.37],[630,123,46,0,24,.41]],null,52);
  // Access plate with an octagonal recess on the underside.
  const door=group(slope,'Belly hatch',[0,267,-75],[0,Math.PI,0]);
  const oct=[[-124,-98],[-82,-150],[82,-150],[124,-98],[124,98],[82,150],[-82,150],[-124,98]];
  panel(door,m.under,oct,27,2,[0,0,-15]);
  for(const [size,z,mat] of [[1,0,m.skin],[.93,4,m.under],[.88,7,m.edge]]) {
    panel(door,mat,oct.map(([x,y])=>[x*size,y*size]),7,1.51,[0,0,z]);
  }
  for(const s of sides) {
    fasteners(door,m,[s*118,-94,5],[s*118,94,5],8,2.34);
    // Return lines and a latch pad on each side of the belly hatch.
    tube(door,m.bearing,[[s*92,153,8],[s*92,119,16],[s*98,95,16],
      [s*98,-95,16],[s*92,-118,16],[s*92,-151,7]],4.2);
    for(const y of [-84,83])box(door,m.edge,[s*98,y,15],[18,12,13],1.5);
    const engine=group(slope,'Lift cylinder',[s*194,258,18]);
    // A window through the outboard sleeve exposes the piston and
    // leaves a continuous protective saddle on its inboard side.
    const shield=group(engine,'Lift sleeve',[0,0,0],[0,s*Math.PI/2,0]);
    const curve=(a,y,r)=>[r*Math.sin(a),y,r*Math.cos(a)];
    const lip=.77;
    for(const [r,reverse,mat] of [[70,false,m.plate],[65,true,m.under]]) {
      surface(shield,mat,34,1,(u,v)=>curve(mix(lip,tau-lip,u),mix(-94,94,v),r),{reverse});
    }
    for(const sign of sides) {
      surface(shield,m.edge,1,1,(u,v)=>curve(sign*lip,mix(-94,94,v),65+u*5),{reverse:sign<0});
    }
    cylinder(engine,m.under,[0,0,0],50,546);
    cylinder(engine,m.black,[0,-3,0],55,228);
    for(let i=0;i<12;i++){
      const rib=group(engine,'Turbine rail',[0,0,0],[0,tau*i/12,0]);
      box(rib,m.alloy,[0,0,53],[15,172,12],1.32);
      box(rib,m.bearing,[0,0,62],[6,143,6],1.05);
    }
    for(const d of sides) {
      const end=group(engine,'Sleeve',[0,0,0],[0,0,d<0?Math.PI:0]);
      loft(end,m.plate,[[75,64],[81,70],[126,71],[214,80],[263,83],[275,80],[298,67]],null,44);
      for(const [y,r] of [[69,59],[79,69],[130,71],[211,80]])ring(end,m.edge,[0,y,0],r,2.67);
      cylinder(end,m.bearing,[0,70,0],60,16);
    }
    const joint=group(deck,'Lift socket',[s*178,558,-359]);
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
    [708,135,204,0,-333,.45],[723,107,122,0,-375,.56]];
  loft(h,m.skin,sections,null,68);
  // Roof armor behind the cab, split along the center line.
  const roof=plating(h,loftMap(sections,560,700));
  for(const [a,b] of [[-.135,-.008],[.008,.135]])roof.tile(m.plate,a,b,.3,.97,10,7,7,12);
  const face=group(h,'Pilot cover',[0,0,0]);
  // Separate prow spine, stepped lip, and curved windshield cover.
  const stem=[[-119,274],[119,274],[119,304],[35,357],[33,505],[-33,505],[-35,357],[-119,304]];
  formed(face,m.edge,stem,77,(x,y,z)=>[x,y,z+414-.685*(y-324)-.00235*x*x],undefined,undefined,14);
  formed(face,m.skin,[[-115,279],[115,279],[115,300],[28,352],[26,501],[-26,501],[-28,352],[-115,300]],19,
    (x,y,z)=>[x,y,z+449-.685*(y-324)-.00235*x*x],undefined,undefined,14);
  const cab=group(face,'Pilot dome',[0,538,252],[-.944,0,0]);
  ellipsoid(cab,m.under,[0,0,4],[100,122,39],undefined,40);
  ellipsoid(cab,m.trim,[0,0,11],[97,118,47],undefined,48);
  // Fair the flanks of the raised spine into the sloping casemate.
  loft(face,m.skin,[[316,34,17,0,399],[338,110,50,0,364,.62],
    [366,144,67,0,336,.64],[436,137,70,0,285,.75],
    [523,109,62,0,221],[588,72,48,0,180],[621,29,27,0,138]],null,56);
  for(const d of sides){
    const side=group(h,'Slab armor',[0,0,0]);
    side.scale.x=d;
    // Shell over the diagonal actuators, wrapping around the cockpit.
    const rim=[[-408,577],[-392,697],[-183,687],[34,638],[126,584],
      [291,356],[270,284],[-51,263],[-283,508]];
    // Turn the cheek around the pilot section. Keep the inspection
    // cover and the three handles on that same surface.
    const width=(z,y)=>214-.149*Math.max(0,y-319)-.00049*Math.max(0,z-120+.74*(y-401))**2;
    const armor=(mat,outline,depth,lift,n)=>formed(side,mat,outline,depth,
      (z,y,x)=>[z,y,x-width(z,y)+depth*.5-lift],undefined,[0,-Math.PI/2,0],n);
    armor(m.skin,rim,37,0,16);
    const hatch=[[42,318],[42,358],[130,358],[130,304],[64,304]];
    armor(m.under,hatch,6,3,4);
    armor(m.edge,hatch.map(([z,y])=>[86+(z-86)*.904,331+(y-331)*.837]),6,5,4);
    // Applied armor in two courses, with an open joint at the cab frame.
    armor(m.plate,[[-372,648],[-200,672],[-20,632],[-20,470],[-222,470],[-292,524]],16,13,12);
    armor(m.skin,[[-205,448],[-20,448],[-20,292],[-50,284]],14,11,10);
    armor(m.skin,[[24,612],[112,568],[252,372],[238,318],[150,310],[150,372],[24,372]],16,13,12);
    armor(m.plate,[[-46,254],[262,276],[282,308],[-60,290]],16,13,10);
    for(let i=0;i<6;i++)armor(m.black,[[-186+i*22,560],[-172+i*22,560],[-172+i*22,640-i*3],[-186+i*22,640-i*3]],5,17,2);
    tube(side,m.under,[285,319,380,455,540,610,645].map(y=>[width(1,y),y,1]),1.72);
    for(const z of [23,65,107]){
      const detail=group(side,'Holdfast',[width(z,541)+15,541,z],[-.162,.195,.157]);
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
