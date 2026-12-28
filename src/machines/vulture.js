import {box,cylinder,group,mix,sides,surface,through,tube} from '../model/geometry.js';
import {displayScale} from '../model/vehicleScale.js';
import {axial,metal,tooling} from './hardware.js';
import {hinge,slide} from '../field/hardware.js';
import {plating} from '../vehicles/panels.js';
import {rivet} from '../vehicles/chassis.js';
import {fittings} from '../vehicles/fittings.js';
import {paintAll} from '../vehicles/vertexPaint.js';
import {sootOn} from '../vehicles/weather.js';
import {hurtPaint,hurtVulture} from './vultureDamage.js';
import {band,chipped,flake,splinter} from './splinter.js';

// Vulture droid in millimetres, +Z forward. Each side carries a stacked pair
// of long bowed blades on one shoulder. The same joints reach every stance:
//
//   shoulder   turns the pair about the lateral pin, level or straight down
//   hip        runs the pin out, which makes room for the lean
//   splay      leans the pair, so that the feet stand wider than the roots
//   toe        turns the front leg outward, so the cross also shows from the front
//   outrigger  carries the upper blade out past the lower one
//   carriage   runs each blade across the root block, from an open gap to a cross
//   blade      hinges each blade on its carriage and scissors the pair open
//   spar       runs the weapon out of the front of the blade
//   neck       swings the strut up and forward from the wing
//   reach      telescopes that strut
//   head       levels the sensor dome
const {grille,hatch,hose,ram,studs}=fittings();
export const bladeLength=6960,bodyWidth=3040;
const aft=-2750,front=aft+bladeLength,shellEnd=3444,rootX=1600;
const rad=Math.PI/180,scissor=21,splay=9.5,toe=7,footY=520;
// The legs cross at the hip, so the upper blade runs outboard of the lower.
export const outboard=480;
const walkGap=-500,tilt=14;
// Depth of a foot below the shoulder pin after the lean and the toe-out.
const foot=(x,side)=>{
  const c=Math.cos(scissor*rad),q=Math.sin(scissor*rad);
  const down=front*c-footY*q,out=side*(walkGap+footY*c+front*q);
  return down*Math.cos(splay*rad)-(x*Math.cos(toe*rad)+out*Math.sin(toe*rad))*Math.sin(splay*rad);
};
const inner=foot(-215,-1),outer=foot(outboard-215,1);
const at=(flight,walk,rack)=>({flight,walk,rack});
export const travel={
  // The feet are the spar tips, footY out from the pin line of a spread blade.
  height:at(1760,inner,1500),
  body:at(0,tilt,0),shoulder:at(0,90-tilt,0),
  hip:at(0,210,0),splay:at(0,splay,0),toe:at(0,-toe,0),
  // The jaws open to the front in the air and nearly touch at the rear.
  gap:at(130,walkGap,30),outrigger:at(0,outboard,0),
  blade:at(-6,-scissor,0),spar:at(0,0,-900),
  // Trims the outboard foot to the ground, because the pair leans.
  reachOut:at(0,(inner-outer)/Math.cos(scissor*rad)/Math.cos(splay*rad),-900),
  neck:at(0,90,0),reach:at(0,-450,0),head:at(6,-84,0)
};

// Blade outline by share of its length from the aft tip: inner edge beside
// the gap, then outer edge. The step near the front clears the weapon spar.
const outline=[[0,430,440],[.07,285,625],[.18,110,860],[.32,10,985],[.47,0,1000],
[.6,30,950],[.645,90,915],[.675,400,893],[.75,520,815],[.83,585,705],[.89,610,642]];
// Monotone cubic through the rows, so that the long edges carry no corners.
const slope=(i,k)=>{
  const d=j=>(outline[j+1][k]-outline[j][k])/(outline[j+1][0]-outline[j][0]);
  if(i===0)return d(0);
  if(i===outline.length-1)return d(i-1);
  const a=d(i-1),b=d(i);
  return a*b<=0?0:2*a*b/(a+b);
};
const edge=t=>{
  const j=Math.max(1,outline.findIndex(r=>r[0]>=t-1e-9)),a=outline[j-1],b=outline[j];
  const w=b[0]-a[0],q=(t-a[0])/w;
  return [1,2].map(k=>(1+2*q)*(1-q)**2*a[k]+q*(1-q)**2*w*slope(j-1,k)+
    q*q*(3-2*q)*b[k]+q*q*(q-1)*w*slope(j,k));
};
// Outboard distance of the shell. The outer edge curls in over the gap and
// both ends sweep toward the hull, as in the top views.
const bow=(y,z)=>455-350*Math.max(0,y/1000)**1.9-430*((z-300)/3600)**2;

// Paint and joints of one blade in millimetres: X from the inner to the outer
// edge, Y from the aft tip forward. Large splinters of near black and grey lie
// over slate blue. A row of pale triangles crosses each blade.
const sheet=[900,6194];
const field=(m,...p)=>({m,p});
function bladePaint(m,light,upper) {
  const q=upper?0:260;
  const patches=[
    field(m.dark,[-10,-10],[910,-10],[910,520],[-10,900]),
    field(m.blue,[-10,900],[910,520],[910,820],[420,1190],[-10,1330]),
    field(m.blue,[910,1500+q],[910,2560+q],[330,2050+q]),
    field(m.dark,[-10,1720+q],[430,2290+q],[-10,2980+q]),
    field(m.blue,[-10,2980+q],[330,2510+q],[620,3180+q],[-10,3560+q]),
    field(m.dark,[910,2700+q],[910,3900+q],[560,3620+q],[390,3010+q]),
    field(m.blue,[-10,4080+q],[910,3560+q],[910,4130+q],[-10,4560+q]),
    field(m.dark,[-10,4560+q],[620,4270+q],[910,4900],[910,5200],[-10,5290]),
    field(m.blue,[300,5250],[910,5080],[910,6200],[520,6200])];
  // One row of pale triangles, point beside point. The blue left between them
  // is the zigzag.
  const lo=upper?1800:2080,hi=lo+(upper?680:560),pale=[field(m.blue,[-10,lo-90],[910,lo-90],[910,hi+90],[-10,hi+90])];
  for(let i=-1;i<4;i++) {
    const [a,b]=i%2?[hi,lo]:[lo,hi],x=i*230,mid=[x+230,(2*a+b)/3],tri=[[x,a],[x+460,a],[x+230,b]].map(q=>q.map((n,k)=>mix(mid[k],n,.8)));
    pale.push(field(m.pale,...(i%2?tri.reverse():tri)));
  }
  if(light)return [...patches,...pale];
  const rows=[835,1340,1715,2770,3420,4100,4660,5360];
  const seams=[...rows.map(y=>band([-10,y],[910,y],10,m.seam)),
    ...[[620,1715,2770],[250,2770,3420],[660,3420,4100],[340,4100,4660],[560,4660,5360],[430,300,835]].map(([x,a,b])=>band([x,a],[x,b],8,m.seam))];
  // Recesses: cooling slots, a loading door and two service ports.
  const cut=[];
  for(let i=0;i<5;i++)cut.push({...band([720,3500+i*52],[850,3535+i*52],24,m.black),sink:18});
  for(let i=0;i<4;i++)cut.push({...band([90,4740+i*52],[230,4715+i*52],24,m.black),sink:18});
  for(let i=0;i<4;i++)cut.push({...band([300+i*85,1030],[330+i*85,1190],26,m.black),sink:16});
  const port=(x,y,w,h,mat)=>[{m:m.seam,p:[[x,y],[x+w,y],[x+w,y+h],[x,y+h]]},
    {m:mat,p:[[x+9,y+9],[x+w-9,y+9],[x+w-9,y+h-9],[x+9,y+h-9]],sink:7,wall:m.seam}];
  cut.push(...port(400,3520,190,330,upper?m.skin:m.plate),...port(90,3130,120,210,m.plate),...port(610,4790,190,290,m.dark));
  // Paint is gone along the joints, the rims and the edges of the patches.
  const wear=chipped(patches,m.bare,upper?3:9,{each:4,r:15});
  wear.push(...chipped(rows.map(y=>field(0,[20,y],[880,y+1],[880,y+2])),m.bare,upper?21:27,{each:4,r:17}));
  wear.push(...chipped([field(0,[4,300],[896,300],[896,6100],[4,6100])],m.bare,upper?41:47,{each:18,r:26}));
  const rust=rows.flatMap((y,i)=>[i%3].map(k=>{
    const n=i*3+k+(upper?0:40),x=60+((n*379)%780);
    return flake([x,y+((n*31)%46)-8],16+(n*17)%24,n,m.rust,1.4,1.2);
  }));
  return [...patches,...pale,...rust,...seams,...cut,...wear];
}

// Hot gas darkens the paint. Spots are in metres in the space of the part.
function sooty(g,m,spots) {
  const k=sootOn(spots,0);
  paintAll(g,[m.plate,m.blue,m.dark,m.pale,m.grey,m.slate],1000,p=>{const f=k([p.x,p.y,p.z]);return [f,f,f];});
}

// Machinery in the hollow. It stays level with the frames.
function bladeBay(g,m,p) {
  const bays=[.17,.27,.37,.47,.57,.67,.77];
  for(const v of bays) {
    p.tile(m.steel,.1,.9,v-.0028,v+.0028,49,8,1,6);
    studs(g,m,p,[.12,v],[.88,v],5,48,{r:6,mat:m.bearing});
  }
  for(let i=0;i<6;i++) {
    const a=bays[i]+.012,b=bays[i+1]-.012,k=(x)=>mix(a,b,x);
    // Three kinds of bay repeat along the blade.
    if(i%3===0) {
      ram(g,m,p,.3,k(.04),k(.96),26,17);ram(g,m,p,.42,k(.04),k(.96),26,17);
      grille(g,m,p,[.7,.88,k(.12),k(.88)],16,6);
    } else if(i%3===1) {
      hatch(g,m,p,[.2,.5,k(.12),k(.88)],16,{door:m.edge,pull:true});
      for(let j=0;j<3;j++)p.tile(j%2?m.bearing:m.edge,.71,.87,k(.1+j*.29),k(.32+j*.29),34,3,3,28);
      studs(g,m,p,[.79,k(.2)],[.79,k(.78)],3,36,{r:10,mat:m.steel});
    } else {
      for(let j=0;j<5;j++)p.tile(j%2?m.steel:m.edge,.2,.5,k(.08+j*.17),k(.2+j*.17),30-(j%2)*7,4,2,24);
      ram(g,m,p,.79,k(.06),k(.94),24,20);
    }
  }
  hose(g,m,p,[[.13,.15],[.15,.24,3],[.12,.33],[.15,.44,4],[.12,.56],[.16,.66,3],[.14,.78]],20,9,m.under);
  hose(g,m,p,[[.56,.14],[.555,.27],[.575,.4],[.555,.52],[.57,.64],[.555,.8]],24,8,m.steel);
  hose(g,m,p,[[.92,.2],[.93,.33],[.92,.46],[.935,.6],[.92,.74]],16,7,m.under);
}

function shell(blade,m,light,upper) {
  const g=group(blade,'Blade shell');
  const span=(shellEnd-aft)/bladeLength;
  const outer=(u,v)=>{
    const t=v*span,[lo,hi]=edge(t),y=mix(lo,hi,u),z=aft+t*bladeLength;
    return [bow(y,z)+78*Math.sin(Math.PI*u)*Math.min(1,(hi-lo)/500),y,z];
  };
  const inner=(u,v)=>{
    const [x,y,z]=outer(u,v),t=v*span,[lo,hi]=edge(t);
    return [x-26-150*Math.sin(Math.PI*u)**.7*Math.min(1,(hi-lo)/700),y,z];
  };
  // One closed sheet at every distance. Only the small marks are left out.
  const n=light?18:48;
  splinter(g,outer,sheet,light?[6,18]:[12,48],m.plate,bladePaint(m,light,upper));
  // The cannons of the root block fire past the inner edge.
  sooty(g,m,[[.42,.02,1.15,.3,[0,.25,1],2.4]]);
  surface(g,m.lining,light?4:10,light?12:52,inner,{reverse:true});
  for(const i of [0,1]) {
    surface(g,m.edge,n,light?1:2,(u,v)=>outer(i,u).map((a,j)=>mix(a,inner(i,u)[j],v)),{reverse:i===1});
    surface(g,m.edge,light?6:12,1,(u,v)=>outer(u,i).map((a,j)=>mix(a,inner(u,i)[j],v)),{reverse:i===0});
  }
  // Low hoops close the joint behind the shoulder.
  const rings=group(g,'Collar ring'),collar=plating(rings,outer);
  for(let j=0;j<5;j++)collar.tile(m.dark,.01,.99,.219+j*.0125,.226+j*.0125,11,light?5:10,1,14);
  if(light) {
    const frame=plating(g,(u,v)=>inner(1-u,v));
    for(const v of [.27,.42,.57,.72])frame.tile(m.edge,.07,.93,v-.008,v+.008,40,2,1,30);
    return;
  }
  // Working parts in the hollow of the blade: frames, a stringer and two
  // actuators that lie below the rim.
  const frame=plating(g,(u,v)=>inner(1-u,v));
  for(const v of [.17,.27,.37,.47,.57,.67,.77])frame.tile(m.edge,.07,.93,v-.006,v+.006,44,8,1,50);
  for(const [v0,v1] of [[.18,.262],[.278,.362],[.378,.462],[.478,.562],[.578,.662]])
    frame.tile(m.under,.17,.56,v0+.008,v1-.008,14,4,4,18);
  frame.tile(m.bearing,.6,.655,.13,.84,34,1,28,40);
  bladeBay(g,m,frame);
  const x=(y,z)=>bow(y,z)-178;
  for(const [z0,z1,y,r] of [[-1490,-90,300,52],[60,1260,285,46]]) {
    axial(g,m.bearing,[[z0,r*.5,r*.5,x(y,z0),y],[z0+90,r,r,x(y,z0),y],[z1-300,r,r,x(y,z1),y],
      [z1-280,r*.55,r*.55,x(y,z1),y],[z1,r*.55,r*.55,x(y,z1),y]],16);
  }
}

// The spar slides on the inner edge. Its point is also the walking foot.
function spar(g,m,c,light,reach) {
  const h=slide(g,'Weapon spar',[0,0,0],'spar','z',reach[c.stance],reach);
  // A broad steel wedge follows the hollow of the blade. It starts at almost
  // half the depth of the blade and ends in a flat upright chisel.
  const start=1405,len=front-start;
  const low=t=>mix(92,footY-62,t**1.15),high=t=>mix(540,footY+62,t);
  const thick=t=>t>.93?mix(40,5,(t-.93)/.07):40;
  const face=(u,t,d)=>{
    const y=mix(low(t),high(t),u),z=start+t*len;
    return [bow(y,z)-mix(236,62,Math.min(1,t*1.5))+d*thick(t),y,z];
  };
  const nv=light?6:26,nu=light?1:6;
  surface(h,m.spar,nu,nv,(u,v)=>face(u,v,1));
  surface(h,m.spar,nu,nv,(u,v)=>face(u,v,-1),{reverse:true});
  for(const i of [0,1]) {
    // The ground and the wind keep the narrow edges bright.
    surface(h,m.bare,nv,1,(u,v)=>face(i,u,1-2*v),{reverse:i===1});
    surface(h,m.bare,nu,1,(u,v)=>face(u,i,1-2*v),{reverse:i===0});
  }
  const line=z=>{const t=(z-start)/len,p=face(.5,t,0);return [p[0],p[1]];};
  group(h,'Spar tip',[...line(front),front]);
  // A square actuator drives the spike at its root.
  const [ax,ay]=line(1960);
  box(h,m.edge,[ax+30,ay,1960],[92,310,430],light?0:14);
  if(light)return;
  box(h,m.black,[ax+77,ay,1960],[8,190,300],3);
  for(const z of [1880,2040])box(h,m.bearing,[ax+80,ay,z],[8,150,90],3);
  for(const a of sides)for(const b of sides)rivet(h,m,[ax+76,ay+a*125,1960+b*180],13,'x',m.steel);
  // The spike is one long flat face with a hollow line and a worn point.
  for(const d of [1,-1]) {
    const cover=plating(h,(u,v)=>face(d>0?u:1-u,v,d));
    cover.tile(m.black,.47,.53,.36,.74,1.5,1,8,1.5);
    for(const v of [.33,.77])cover.tile(m.black,.04,.96,v-.002,v+.002,1.5,4,1,1.5);
  }
  // Two gun tubes and their clamps lie against the inside.
  for(const d of sides){
    const tube=(z,w)=>{const [x,y]=line(z);return [z,w,w,x-88,y+d*36];};
    axial(h,m.bearing,[tube(1700,30),tube(2700,30),tube(2710,21),tube(3780,21),tube(3790,28),tube(3920,28)],12);
  }
  for(const z of [1850,2560,3180]){const [x,y]=line(z);box(h,m.edge,[x-80,y,z],[96,190,80],14);}
  for(const z of [3300,3420,3540,3660])for(const d of sides){const [x,y]=line(z);cylinder(h,m.steel,[x-88,y+d*36,z],27,24,'z',27,12);}
  const [x,y]=line(1405);
  for(const d of sides) {
    cylinder(h,m.bearing,[x,y+d*34,1315],24,200,'z',24,14);
    cylinder(h,m.steel,[x,y+d*34,1195],15,130,'z',15,12);
  }
}

// Overlapping leaves close the root. Those of the upper and lower blade run
// past each other, so the plate gets shorter without opening a hole.
function rootPlate(g,m,upper,light) {
  const x=upper?176:64;
  const h=group(g,'Root plate');
  box(h,m.under,[x,20,-170],[46,360,1120],light?0:12);
  if(light)return;
  box(h,m.edge,[x+26,24,-170],[26,300,1010],8);
  for(let i=0;i<4;i++)box(h,i%2?m.bearing:m.steel,[x+36,-100+i*72,-170+i*20],[34,36,1060-i*90],8);
  for(const z of [-620,-170,280]) {
    box(h,m.edge,[x+18,130,z],[110,220,120],16);
    for(const y of [60,200])for(const d of sides)rivet(h,m,[x+70,y,z+d*38],11,'x',m.steel);
  }
  // Rack teeth on the leaf show how the carriage is driven.
  if(!upper)for(let i=0;i<14;i++)for(const z of [-400,60])box(h,m.steel,[x-24,-140+i*25,z],[10,13,70],0);
}

function wing(g,m,s,c,light) {
  const station=group(g,'Wing station',[s*rootX,0,0]);station.scale.x=s;
  const key=s>0?'l':'r';
  const turn=hinge(station,'Shoulder',[0,0,0],'shoulder_'+key,'x',travel.shoulder[c.stance],travel.shoulder);
  const hip=slide(turn,'Hip pin',[0,0,0],'hip_'+key,'x',travel.hip[c.stance],travel.hip);
  const lean=hinge(hip,'Splay',[0,0,0],'splay_'+key,'y',travel.splay[c.stance],travel.splay);
  const pair=hinge(lean,'Toe',[0,0,0],'toe_'+key,'z',travel.toe[c.stance],travel.toe);
  cylinder(hip,m.bearing,[-140,0,0],96,250,'x',96,light?10:24);
  cylinder(turn,m.bearing,[-25,0,0],140,110,'x',140,light?12:30);
  box(pair,m.edge,[-10,0,150],[44,230,760],light?0:16);
  // One block holds the pair. Its two short cannons look out through the jaws.
  for(const y of [-62,62])axial(pair,m.steel,[[250,34,34,-6,y],[640,34,34,-6,y],[655,25,25,-6,y],[1080,25,25,-6,y],
    [1090,31,31,-6,y],[1190,31,31,-6,y],[1192,15,15,-6,y]],light?6:16);
  if(!light) {
    for(const x of [-52,2])cylinder(turn,m.edge,[x,0,0],164,34,'x',164,30);
    for(let i=0;i<12;i++){const a=i*Math.PI/6;rivet(turn,m,[-70,144*Math.sin(a),144*Math.cos(a)],11,'x',m.steel);}
    for(const y of [-62,62])for(const z of [700,790,880,970])cylinder(pair,m.bearing,[-6,y,z],31,26,'z',31,12);
    for(const z of [-150,20,190,360])for(const y of [-84,84])rivet(pair,m,[-32,y,z],13,'x',m.steel);
  }
  for(const up of [1,-1]) {
    const half=group(pair,up>0?'Upper wing':'Lower wing');half.scale.y=up;
    const tag=key+(up>0?'_upper':'_lower');
    const track=up>0?slide(half,'Outrigger',[0,0,0],'outrigger_'+key,'x',travel.outrigger[c.stance],travel.outrigger):half;
    const carriage=slide(track,'Blade carriage',[0,0,0],'carriage_'+tag,'y',travel.gap[c.stance],travel.gap);
    rootPlate(carriage,m,up>0,light);
    const blade=hinge(carriage,'Blade',[0,0,0],'blade_'+tag,'x',travel.blade[c.stance],travel.blade);
    shell(blade,m,light,up>0);
    const run=group(blade,'Spar guide');
    run.userData.tag=tag;
    spar(run,m,c,light,up>0?travel.reachOut:travel.spar);
    // Rename the joint for its own blade. All four share one builder.
    run.getObjectByName('Weapon spar').userData.motion.key='spar_'+tag;
  }
}

// Crescent hull. The leading edge is one wide arc, and the trailing edge runs
// back from each root to a point beneath the head.
const half=bodyWidth/2;
const plan=x=>{
  const k=Math.min(1,Math.abs(x)/half);
  return [1130-690*k**2.1,-850+560*k**1.15,mix(150,62,k**1.3),mix(105,48,k**1.3)];
};
// Depth in metres of a point below the skin of the body.
function deep([X,Y,Z]) {
  const x=X*1000,[z0,z1,t,b]=plan(x),k=2*(Z*1000-z1)/(z0-z1)-1;
  if(Math.abs(k)>=1||Math.abs(x)>=half)return -.05;
  const swell=(1-Math.abs(k)**2.1)**.85,mid=120*(1-(x/half)**2);
  return (Math.min(mid+t*swell-Y*1000,Y*1000-mid+b*swell,half-Math.abs(x),z0-Z*1000,Z*1000-z1)-14)/1000;
}
const disc=[bodyWidth,1500];
function discPaint(m,light) {
  // X runs from the right hip to the left, Y from the tail to the nose.
  const both=list=>list.flatMap(({p,...o})=>[{...o,p},{...o,p:p.map(([x,y])=>[bodyWidth-x,y])}]);
  const patches=both([
    field(m.slate,[-10,-10],[420,-10],[640,700],[-10,980]),
    field(m.grey,[420,-10],[900,-10],[1010,560],[640,700]),
    field(m.grey,[-10,980],[470,775],[700,1510],[-10,1510]),
    field(m.slate,[760,1510],[900,820],[1210,700],[1190,1510]),
    field(m.slate,[1080,-10],[1521,-10],[1521,420],[1240,520]),
    field(m.grey,[1290,620],[1521,560],[1521,1510],[1330,1510])]);
  // Two pale triangles sit at the rear edge beside the head, as on the study.
  const pale=both([field(m.pale,[330,250],[560,250],[445,560]),field(m.pale,[520,590],[750,590],[640,290])]);
  if(light)return [...patches,...pale];
  const seams=both([band([700,-10],[790,1510],9,m.seam),band([1130,-10],[1190,1510],9,m.seam),band([300,-10],[330,1510],8,m.seam),
    band([-10,1330],[1530,1330],8,m.seam),band([-10,330],[1130,330],8,m.seam),band([790,1130],[1190,1130],7,m.seam)]);
  const cut=both([...[0,1,2,3].map(i=>({...band([560+i*48,1180],[545+i*48,1290],22,m.black),sink:12})),
    ...[0,1,2].map(i=>({...band([150,180+i*48],[270,180+i*48],22,m.black),sink:9})),
    ]);
  const wear=[...chipped(patches,m.bare,61,{each:5,r:13}),
    ...chipped([field(0,[20,12],[3020,12],[3020,1488],[20,1488])],m.bare,71,{each:46,r:20})];
  const rust=Array.from({length:8},(_,n)=>flake([120+(n*733)%2800,[330,1330,1130][n%3]+(n*37)%50-12],13+(n*17)%22,n+90,m.rust,1.5,1.3));
  return [...patches,...pale,...rust,...seams,...cut,...wear];
}
function hull(g,m,c,light) {
  const h=group(g,'Crescent hull');
  const side=up=>(u,v)=>{
    const x=(2*u-1)*half,[z0,z1,t,b]=plan(x),k=2*v-1;
    const d=(up?t:-b)*(1-Math.abs(k)**2.1)**.85;
    // The sheet droops from the middle to both hips.
    return [x,d+(up?7:-7)+120*(1-(x/half)**2),mix(z1,z0,v)];
  };
  const top=side(true),belly=(u,v)=>side(false)(1-u,v);
  const crowd=n=>Array.from({length:n+1},(_,i)=>.5-.5*Math.cos(Math.PI*i/n));
  splinter(h,(u,v)=>top(1-u,v),disc,[light?12:30,crowd(light?6:16)],m.plate,discPaint(m,light));
  sooty(h,m,sides.flatMap(s=>[[s*.9,.16,-.42,.42,[0,0,1],1.1],[s*.47,.24,1.0,.2,[0,0,-1],1.6]]));
  surface(h,m.under,light?12:40,light?5:18,belly,{reverse:true});
  for(const i of [0,1]){
    // The rim is a thick band with a machined face, not a knife edge.
    surface(h,m.edge,light?12:60,light?1:2,(u,v)=>{
      const p=top(u,i);return [p[0],p[1]-14*(1-v),p[2]+(i?1:-1)*8*Math.sin(Math.PI*v)];
    },{reverse:i===0});
    surface(h,m.under,light?5:14,light?1:2,(u,v)=>{const a=top(i,u),b=side(false)(i,u);return a.map((n,j)=>mix(b[j],n,v));},{reverse:i===1});
  }
  const lay=x=>{const [z0,z1,t]=plan(x);return [120*(1-(x/half)**2)+7+t*(1-Math.abs(2*(430-z1)/(z0-z1)-1)**2.1)**.85,z0];};
  for(const s of sides) {
    // Two short slim gun tubes lie on the plate in front of the head.
    const [y]=lay(470);
    axial(h,m.spar,[[170,8,6,s*470,y+12],[250,40,30,s*470,y+24],[430,40,30,s*470,y+26],[540,21,21,s*470,y+26],
      [790,16,16,s*470,y+22],[800,22,22,s*470,y+22],[880,22,22,s*470,y+20]],light?6:16);
    // Drive slots sit in the trailing edge.
    const [,z1]=plan(900),lift=120*(1-(900/half)**2);
    const drive=group(h,'Drive slot',[s*900,lift,z1+42],[0,-s*.335,0]);
    box(drive,m.edge,[0,0,0],[640,104,170],light?0:18);
    box(drive,m.exhaust,[0,0,-80],[560,56,34],0);
    if(!light)for(let i=0;i<7;i++)box(drive,m.black,[-276+i*92,0,-90],[16,66,36],3);
    // A pointed fin stands on each end of the wing and hides the hip.
    const fin=(u,v)=>{
      const z=mix(560,-900,v),e=Math.min(1,v/.62),y=mix(0,260,e**1.4)*(1-.35*Math.max(0,(v-.62)/.38));
      const low=mix(-60,-150,Math.min(1,v*1.8))*(1-Math.max(0,(v-.7)/.3))+150*Math.max(0,(v-.7)/.3);
      return [half-16+22*Math.sin(Math.PI*u)*Math.min(1,4*v*(1-v)+.1),mix(low,y+12,u),z];
    };
    const f=group(h,'Hip fin');f.scale.x=s;
    const nu=light?2:8,nv=light?6:24;
    surface(f,m.dark,nu,nv,fin,{reverse:true});
    surface(f,m.under,nu,nv,(u,v)=>{const p=fin(u,v);p[0]-=70*Math.sin(Math.PI*Math.min(1,Math.max(.02,v)))+6;return p;});
    for(const i of [0,1]){
      surface(f,m.edge,nv,1,(u,v)=>{const p=fin(i,u);p[0]-=(1-v)*(70*Math.sin(Math.PI*Math.min(1,Math.max(.02,u)))+6);return p;},{reverse:!!i});
    }
  }
  // Keel and ventral radiator, seen when a droid walks or hangs overhead.
  box(h,m.edge,[0,10,120],[560,60,1000],light?0:24);
  if(light)return;
  for(let i=0;i<7;i++)box(h,i%2?m.bearing:m.black,[0,-24,-270+i*130],[430,22,76],6);
  const y='y';
  // Belly armor, access panels and pipes, seen from the ground.
  const under=plating(h,(u,v)=>side(false)(u,v));
  for(const [a,b] of [[.04,.15],[.165,.28],[.295,.4]])for(const [v0,v1] of [[.1,.32],[.35,.6],[.63,.92]])
    for(const [p,q] of [[a,b],[1-b,1-a]])under.tile(v0===.35?m.plate:m.lining,p,q,v0,v1,5,5,4,8);
  for(const [p,q] of [[.18,.265],[.735,.82]]){hatch(h,m,under,[p,q,.4,.56],16,{axis:y,door:m.edge});grille(h,m,under,[p,q,.68,.86],11,5,{axis:y});}
  for(const u of [.045,.145,.172,.273,.302,.393,.607,.698,.727,.828,.855,.955])studs(h,m,under,[u,.14],[u,.88],7,15,{r:7,axis:y,mat:m.bearing});
  for(const q of [-1,1])hose(h,m,under,[[.5+q*.12,.12],[.5+q*.125,.3],[.5+q*.115,.5],[.5+q*.125,.7],[.5+q*.12,.9]],20,10,m.steel);
  for(const s of sides) {
    // Fasteners and stiffeners on the hip fin.
    for(let i=0;i<5;i++)rivet(h,m,[s*(half-3),60+i*26,-120-i*95],10,'x',m.steel);
    for(let i=0;i<4;i++)box(h,m.edge,[s*(half-4),70,120-i*150],[16,120+i*22,18],3);
    const [,z1]=plan(900),lift=120*(1-(900/half)**2);
    for(let i=0;i<8;i++)for(const d of sides)rivet(h,m,[s*(900+(i-3.5)*76),lift+d*54,z1+42+(i-3.5)*76*.335],9,y,m.steel);
  }
}

// Egg head: long, narrow in front, widest and tallest behind the middle.
const capsule=[[820,24,-34,8],[790,72,-66,62],[660,168,-104,176],[420,300,-128,304],[120,430,-140,412],
  [-250,518,-140,475],[-560,500,-130,455],[-800,405,-105,360],[-940,250,-62,215],[-990,60,-5,55]];
const egg=[1500,1900];
function eggPaint(m,light) {
  const both=list=>list.flatMap(({p,...o})=>[{...o,p},{...o,p:p.map(([x,y])=>[1500-x,y])}]);
  // Y runs from the snout to the back of the head.
  const patches=[...both([field(m.dark,[-10,-10],[751,-10],[751,190],[-10,120]),field(m.blue,[-10,520],[400,860],[-10,1330]),
    field(m.dark,[400,860],[560,1060],[330,1560],[-10,1330])]),
    field(m.blue,[620,930],[880,930],[960,1480],[540,1480]),field(m.dark,[-10,1690],[1510,1690],[1510,1910],[-10,1910])];
  // Two narrow slits run side by side down the face, sharp at both ends, with
  // a small step in the outer edge. X is the real distance from the middle, so
  // they stay parallel although the head narrows.
  const spot=(x,y)=>[1500*(.5+Math.asin(Math.min(.98,x/(1.11*through(capsule,y/egg[1],.9)[1])))/Math.PI),y];
  const slit=(e,mat)=>[
    {m:mat,p:[[32,300-e*2.4],[66+e,500],[72+e,740],[24-e,740]]},
    {m:mat,p:[[24-e,740],[92+e,740],[86+e,960],[52,1150+e*2.4],[24-e,960]]}].map(q=>({...q,p:q.p.map(([x,y])=>spot(x,y))}));
  const eyes=both([...slit(12,m.black),...slit(0,m.eye)]);
  if(light)return [...patches,...eyes];
  const seams=[...[190,1500].map(y=>band([-10,y],[1510,y],8,m.seam)),
    ...both([band([1010,190],[1010,1500],8,m.seam),band([1010,900],[1510,900],8,m.seam)])];
  const cut=both([0,1,2,3].map(i=>({...band([1150,1180+i*46],[1300,1180+i*46],20,m.black),sink:9})));
  const wear=chipped(patches,m.bare,83,{each:5,r:10});
  const rust=Array.from({length:4},(_,n)=>flake([90+(n*521)%1330,[190,900,1500][n%3]+(n*37)%40-10],9+(n*7)%14,n+140,m.rust,1.5,1.3));
  return [...patches,...rust,...seams,...cut,...wear,...eyes];
}
function head(g,m,c,light) {
  const neck=hinge(g,'Neck',[0,90,-60],'neck','x',travel.neck[c.stance],travel.neck);
  // A short sloped arm of two dark struts in two stages. The slope counts
  // from the raised stance, so both stages lie on one line there.
  const rise=l=>-66+.34*l;
  const strut=(part,mat,from,to,off,w,d)=>{
    for(const s of sides)for(const [axis,t] of [[1,0],[-1,1],[0,2],[0,3]]) {
      const x=s*78;
      if(t<2)surface(part,mat,1,1,(u,v)=>{const l=mix(from,to,u);return [x+axis*w*(v-.5),rise(l+off)+axis*d/2,-l];});
      else surface(part,mat,1,1,(u,v)=>{const l=mix(from,to,u),q=t===2?1:-1;return [x+q*w/2,rise(l+off)-q*d*(v-.5),-l];});
    }
  };
  strut(neck,m.edge,-30,440,0,62,104);
  cylinder(neck,m.bearing,[0,-40,0],70,250,'x',70,light?10:24);
  const reach=slide(neck,'Neck stage',[0,0,0],'reach','z',travel.reach[c.stance],travel.reach);
  strut(reach,m.dark,-190,520,450,44,74);
  if(!light) {
    // Cross pins tie the pair and one cable runs between them.
    for(const l of [120,400])cylinder(neck,m.steel,[0,rise(l),-l],17,150,'x',17,12);
    for(const l of [60,250])cylinder(reach,m.steel,[0,rise(l+450),-l],15,150,'x',15,12);
    tube(reach,m.under,[-100,100,300,500].map(l=>[0,rise(l+450)-14,-l]),11,false,6);
  }
  const h=hinge(reach,'Head',[0,0,-560],'head','x',travel.head[c.stance],travel.head);
  cylinder(h,m.bearing,[0,0,0],70,240,'x',70,light?10:24);
  const shape=group(h,'Sensor capsule',[0,150,0]);
  const dome=(u,v)=>{
    const a=(.5-u)*Math.PI,[z,w,b,t]=through(capsule,1-v,.9);
    return [-1.11*w*Math.sin(a),b+1.04*(t-b)*Math.max(0,Math.cos(a))**1.02,.95*z];
  };
  splinter(shape,(u,v)=>dome(u,1-v),egg,[light?10:28,light?10:30],m.plate,eggPaint(m,light));
  // The belly is round as well, so the head is an egg from every side.
  surface(shape,m.dark,light?6:20,light?14:30,(u,v)=>{
    const [x,,z]=dome(u,1-v),[,w,b]=through(capsule,v,.9);return [x,b-Math.min(96,w*.3)*Math.sin(Math.PI*u),z];
  },{reverse:true});
  if(light)return shape;
  cylinder(shape,m.edge,[0,-228,0],150,34,'y',150,24);
  return shape;
}

export function vulture(g,m,c) {
  // All paint leans to blue. The low orange sun of a desert takes that away,
  // so a neutral grey here would turn to khaki there.
  tooling(m,0x3b4a5c,0x203b5e,0x10243c,.4);
  Object.assign(m.edge,{metalness:.4,roughness:.52});
  m.black.color.set(0x0f131a);
  m.bearing.color.set(0x34404f);
  m.plate=metal('Second hull course',0x3c5577,.66,.16,1.2);
  m.blue=metal('Hull blue',0x264a8a,.68,.14,1.2);
  m.dark=metal('Dark hull course',0x082548,.8,.1,1.2);
  // The body plate is divided into dark and light grey, leaning to blue.
  m.grey=metal('Light hull grey',0x687d97,.66,.12,1.2);
  m.slate=metal('Dark hull grey',0x1d2c41,.76,.1,1.2);
  m.pale=metal('Worn white',0xbdd0e8,.6,.08,.6);
  m.seam=metal('Hull joint',0x0a0d13,.7,.2,.3);
  m.rust=metal('Rust bloom',0x43302a,.86,.08,.6);
  m.steel=metal('Weapon casting',0x1f3a5c,.6,.4,1.1);
  // The weapon spars are bare metal, the one bright steel on the droid.
  m.spar=metal('Bare weapon spar',0x8495a8,.5,.4,1.1);
  m.spar.userData.matter='cast';
  m.lining=metal('Blade lining',0x1a3352,.8,.2,1.1);
  m.bare=metal('Chipped alloy',0x71879f,.4,.7,.5);
  m.bare.userData.matter='steel';
  m.eye=metal('Photoreceptor',0x7a0000,.3,.1,.05,0xb80000);
  m.eye.emissiveIntensity=1.5;
  m.steel.userData.matter='cast';
  // The drives are only lit in the air.
  m.exhaust=metal('Drive glow',c.stance==='flight'?0xff7d86:0x2a1719,.3,.1,.05,c.stance==='flight'?0xff3b52:0);
  if(c.stance==='flight')m.exhaust.emissiveIntensity=1.7;
  const hurt=c.condition&&c.condition!=='ready';
  if(hurt)hurtPaint(m,c.condition==='wreck');
  const display=.21,root=group(g,'Vulture');
  root.userData.fieldId='vulture';
  root.scale.setScalar(display);
  displayScale(g,.001,display);
  const lift=slide(root,'Flight datum',[0,0,0],'lift','y',travel.height[c.stance],travel.height);
  const frame=hinge(lift,'Airframe',[0,0,0],'body','x',travel.body[c.stance],travel.body);
  const light=c.detail==='light';
  hull(frame,m,c,light);
  for(const s of sides)wing(frame,m,s,c,light);
  const parts={head:head(frame,m,c,light),weapon:frame};
  if(hurt)hurtVulture(root,frame,m,c,deep);
  return parts;
}
