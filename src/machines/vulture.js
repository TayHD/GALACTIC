import {box,cylinder,group,mix,sides,surface,through} from '../model/geometry.js';
import {displayScale} from '../model/vehicleScale.js';
import {axial,metal,tooling} from './hardware.js';
import {hinge,slide} from '../field/hardware.js';
import {plating} from '../vehicles/panels.js';
import {rivet} from '../vehicles/chassis.js';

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

// A worn triangle of paint. The brush line wavers and the point is blunt.
function pennant(skin,mat,v0,v1,u0,u1,lift,n=12) {
  const at=(q,k)=>.0004*Math.sin(q*13+k*4+v0*90);
  plating(skin.group,(u,v)=>{
    const half=mix(.5,.025,u),mid=mix(v0,v1,.5+(v-.5)*2*half);
    return skin.sample(mix(u0,u1,u)+at(v,1)*10,mid+at(u,v>.5?2:3)*(1-u*.6),0);
  }).tile(mat,0,1,0,1,lift,n,3,8);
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
  // At a distance the bands are cut into the skin itself. Plates laid over a
  // skin would tear when a distant level is simplified.
  const n=light?16:64;
  if(light)for(const [mat,v0,v1,rows] of [[m.plate,0,.135,2],[m.skin,.135,.213,1],[m.edge,.213,.277,1],[m.blue,.277,.55,4],
    [m.skin,.55,.66,2],[m.plate,.66,.755,1],[m.blue,.755,.866,2],[m.plate,.866,1,2]])
    surface(g,mat,6,rows,(u,v)=>outer(u,mix(v0,v1,v)));
  else surface(g,m.skin,14,64,outer);
  surface(g,m.lining,light?4:10,light?12:52,inner,{reverse:true});
  for(const i of [0,1]) {
    surface(g,m.edge,n,light?1:2,(u,v)=>outer(i,u).map((a,j)=>mix(a,inner(i,u)[j],v)),{reverse:i===1});
    surface(g,m.edge,light?4:10,1,(u,v)=>outer(u,i).map((a,j)=>mix(a,inner(u,i)[j],v)),{reverse:i===0});
  }
  if(light) {
    if(upper)for(let k=0;k<4;k++)pennant({...plating(g,outer),group:g},m.pale,.284+k*.066,.35+k*.066,.05,.76,26,2);
    const frame=plating(g,(u,v)=>inner(1-u,v));
    for(const v of [.27,.42,.57,.72])frame.tile(m.edge,.07,.93,v-.008,v+.008,40,3,1,30);
    return;
  }
  // Irregular blocks of paint on long plates with open joints.
  const skin={...plating(g,outer),group:g};
  const row=(v0,v1,mats,cuts=[.03,.36,.7,.97],lift=17)=>{
    for(let i=0;i<mats.length;i++)skin.tile(mats[i],cuts[i]+.012,cuts[i+1]-.012,v0+.003,v1-.003,lift+(i%2?9:0),5,6,lift+9);
  };
  skin.tile(m.plate,.05,.95,.03,.135,15,6,6,20);
  row(.14,.212,[m.skin,m.plate,m.plate],[.03,.44,.72,.97]);
  const rings=group(g,'Collar ring'),collar=plating(rings,outer);
  for(let j=0;j<5;j++)collar.tile(m.edge,.01,.99,.219+j*.0125,.226+j*.0125,42,10,1,40);
  row(.28,.34,[m.plate,m.blue],[.03,.3,.97]);
  row(.345,.445,[m.blue,m.blue],[.03,.52,.97]);
  row(.45,.55,[m.plate,m.blue],[.03,.4,.97]);
  row(.555,.66,[m.skin,m.plate,m.blue],[.03,.24,.6,.97]);
  row(.665,.75,[m.plate,m.skin],[.03,.62,.97]);
  row(.755,.86,[m.blue,m.plate],[.03,.35,.97]);
  skin.tile(m.plate,.06,.94,.866,.985,15,5,5,20);
  if(upper)for(let k=0;k<4;k++)pennant(skin,m.pale,.284+k*.066,.35+k*.066,.05,.76,30);
  for(let k=0;k<4;k++)skin.tile(m.black,.1+k*.04,.12+k*.04,.575,.62,34,1,3,8);
  for(const v of [.17,.34,.51,.63,.8])for(const u of [.09,.63])
    rivet(g,m,skin.sample(u,v,24),11,'x',m.edge);
  // Working parts in the hollow of the blade: frames, a stringer and two
  // actuators that lie below the rim.
  const frame=plating(g,(u,v)=>inner(1-u,v));
  for(const v of [.17,.27,.37,.47,.57,.67,.77])frame.tile(m.edge,.07,.93,v-.006,v+.006,44,8,1,50);
  for(const [v0,v1] of [[.18,.262],[.278,.362],[.378,.462],[.478,.562],[.578,.662]])
    frame.tile(m.under,.17,.56,v0+.008,v1-.008,14,4,4,18);
  frame.tile(m.bearing,.6,.655,.13,.84,34,1,28,40);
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
  surface(h,m.steel,nu,nv,(u,v)=>face(u,v,1));
  surface(h,m.steel,nu,nv,(u,v)=>face(u,v,-1),{reverse:true});
  for(const i of [0,1]) {
    surface(h,m.edge,nv,1,(u,v)=>face(i,u,1-2*v),{reverse:i===1});
    surface(h,m.edge,nu,1,(u,v)=>face(u,i,1-2*v),{reverse:i===0});
  }
  const line=z=>{const t=(z-start)/len,p=face(.5,t,0);return [p[0],p[1]];};
  group(h,'Spar tip',[...line(front),front]);
  if(light)return;
  // Raised plates, a bolt row on both long edges, and dark service slots.
  for(const d of [1,-1]) {
    const cover=plating(h,(u,v)=>face(d>0?u:1-u,v,d));
    cover.tile(m.edge,.14,.86,.05,.3,9,5,6,11);
    cover.tile(m.edge,.14,.86,.33,.6,9,5,6,11);
    cover.tile(m.black,.44,.56,.12,.26,12,1,4,4);cover.tile(m.black,.44,.56,.38,.55,12,1,4,4);
    for(let k=0;k<9;k++)for(const u of [.07,.93])rivet(h,m,cover.sample(u,.04+k*.085,4),13,'x',m.bearing);
  }
  // Bolted blocks carry the load where the shell is cut away.
  for(const [z,w,l] of [[2330,250,250],[2960,205,220],[3480,160,170]]){
    const [x,y]=line(z);
    box(h,m.edge,[x+44,y,z],[56,w,l],16);box(h,m.bearing,[x+74,y,z],[18,w*.52,l*.5],8);
    for(const a of sides)for(const b of sides)rivet(h,m,[x+76,y+a*w*.36,z+b*l*.34],15,'x',m.steel);
  }
  // Two gun tubes and their clamps lie against the inside.
  for(const d of sides){
    const tube=(z,w)=>{const [x,y]=line(z);return [z,w,w,x-88,y+d*36];};
    axial(h,m.bearing,[tube(1700,30),tube(2700,30),tube(2710,21),tube(3780,21),tube(3790,28),tube(3920,28)],12);
  }
  for(const z of [1850,2560,3180]){const [x,y]=line(z);box(h,m.edge,[x-80,y,z],[96,190,80],14);}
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
  box(h,m.under,[x,20,-170],[46,360,1120],12);
  if(light)return;
  box(h,m.edge,[x+26,24,-170],[26,300,1010],8);
  for(let i=0;i<4;i++)box(h,i%2?m.bearing:m.steel,[x+36,-100+i*72,-170+i*20],[34,36,1060-i*90],8);
  for(const z of [-620,-170,280])box(h,m.edge,[x+18,130,z],[110,220,120],16);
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
function hull(g,m,c,light) {
  const h=group(g,'Crescent hull');
  const side=up=>(u,v)=>{
    const x=(2*u-1)*half,[z0,z1,t,b]=plan(x),k=2*v-1;
    const d=(up?t:-b)*(1-Math.abs(k)**2.1)**.85;
    // The sheet droops from the middle to both hips.
    return [x,d+(up?7:-7)+120*(1-(x/half)**2),mix(z1,z0,v)];
  };
  const top=side(true),belly=(u,v)=>side(false)(1-u,v);
  surface(h,m.skin,light?16:48,light?8:22,(u,v)=>top(1-u,v));
  surface(h,m.under,light?16:40,light?5:18,belly,{reverse:true});
  for(const i of [0,1]){
    // The rim is a thick band with a machined face, not a knife edge.
    surface(h,m.edge,light?16:60,light?1:2,(u,v)=>{
      const p=top(u,i);return [p[0],p[1]-14*(1-v),p[2]+(i?1:-1)*8*Math.sin(Math.PI*v)];
    },{reverse:i===0});
    surface(h,m.under,light?5:14,light?1:2,(u,v)=>{const a=top(i,u),b=side(false)(i,u);return a.map((n,j)=>mix(b[j],n,v));},{reverse:i===1});
  }
  const deck=plating(h,(u,v)=>top(1-u,v));
  const flat=plating(h,(u,v)=>top(u,1-v));
  const wedge=(mat,a,b,v0,v1,lift)=>{
    for(const q of [0,1])plating(h,(u,v)=>{
      const V=mix(v1,v0,v),w=.5-mix(b,a,q?1-u:u)*mix(.3,1,(V-v0)/(v1-v0));
      return top(q?1-w:w,V);
    }).tile(mat,0,1,0,1,lift,light?2:6,light?2:9,lift+4);
  };
  const mark=(a,b,v0,v1,lift)=>{
    for(const q of [0,1])plating(h,(u,v)=>{
      const w=mix(a,b,.5+(q?.5-v:v-.5)*mix(1,.1,u));return top(q?1-w:w,mix(v0,v1,u));
    }).tile(m.pale,0,1,0,1,lift,light?1:6,light?1:3,8);
  };
  const lay=x=>{const [z0,z1,t]=plan(x);return [120*(1-(x/half)**2)+7+t*(1-Math.abs(2*(430-z1)/(z0-z1)-1)**2.1)**.85,z0];};
  // Broad light and dark wedges fan out from the head.
  for(const [mat,a,b,lift] of [[m.plate,.004,.092,14],[m.skin,.1,.19,19],[m.blue,.198,.285,14],[m.skin,.293,.375,19],[m.plate,.383,.47,14]])
    wedge(mat,a,b,.26,.95,lift);
  mark(.225,.285,.3,.52,30);mark(.155,.21,.3,.5,30);mark(.29,.335,.24,.42,30);
  for(const s of sides) {
    // Two slim teardrop guns lie flat on the wing.
    const [y]=lay(470);
    axial(h,m.steel,[[60,6,5,s*470,y+16],[170,40,30,s*470,y+26],[330,54,40,s*470,y+34],[520,40,30,s*470,y+34],
      [700,17,17,s*470,y+34],[1160,14,14,s*470,y+34]],light?6:18);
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
    surface(f,m.plate,nu,nv,fin,{reverse:true});
    surface(f,m.under,nu,nv,(u,v)=>{const p=fin(u,v);p[0]-=70*Math.sin(Math.PI*Math.min(1,Math.max(.02,v)))+6;return p;});
    for(const i of [0,1]){
      surface(f,m.edge,nv,1,(u,v)=>{const p=fin(i,u);p[0]-=(1-v)*(70*Math.sin(Math.PI*Math.min(1,Math.max(.02,u)))+6);return p;},{reverse:!!i});
    }
  }
  // Keel and ventral radiator, seen when a droid walks or hangs overhead.
  box(h,m.edge,[0,10,120],[560,60,1000],light?0:24);
  if(light)return;
  for(let i=0;i<7;i++)box(h,i%2?m.bearing:m.black,[0,-24,-270+i*130],[430,22,76],6);
  for(let i=0;i<5;i++){
    const u=.2+i*.022;
    for(const [p,q] of [[u,u+.01],[1-u-.01,1-u]])flat.tile(m.black,p,q,.8,.9,26,1,3,8);
  }
  for(const u of [.2,.4])for(const v of [.35,.65,.82])for(const w of [u,1-u])
    rivet(h,m,deck.sample(w,v,20),12,'y',m.edge);
}

// Capsule head: a low blunt snout, widest and tallest behind the middle.
const capsule=[[820,30,-30,20],[790,110,-70,96],[660,235,-108,205],[420,360,-130,330],[120,455,-140,425],
  [-250,518,-140,475],[-560,500,-130,455],[-800,405,-105,360],[-940,250,-62,215],[-990,60,-5,55]];
function head(g,m,c,light) {
  const neck=hinge(g,'Neck',[0,90,-60],'neck','x',travel.neck[c.stance],travel.neck);
  // One slim strut in two stages. It lies back along the wing in flight.
  axial(neck,m.edge,[[-430,58,58],[-40,70,70],[0,60,60]],light?8:20);
  cylinder(neck,m.bearing,[0,0,0],84,230,'x',84,light?10:24);
  const reach=slide(neck,'Neck stage',[0,0,0],'reach','z',travel.reach[c.stance],travel.reach);
  axial(reach,m.steel,[[-560,40,40],[230,40,40]],light?8:18);
  const h=hinge(reach,'Head',[0,0,-560],'head','x',travel.head[c.stance],travel.head);
  cylinder(h,m.bearing,[0,0,0],70,240,'x',70,light?10:24);
  const shape=group(h,'Sensor capsule',[0,150,0]);
  const dome=(u,v)=>{
    const a=(.5-u)*Math.PI,[z,w,b,t]=through(capsule,1-v,.9);
    return [-1.11*w*Math.sin(a),b+1.04*(t-b)*Math.max(0,Math.cos(a))**1.02,.95*z];
  };
  surface(shape,m.skin,light?16:40,light?14:44,(u,v)=>dome(u,1-v));
  surface(shape,m.under,light?4:20,light?14:30,(u,v)=>{const [x,,z]=dome(u,1-v);const [, ,b]=through(capsule,v,.9);return [x,b-26*Math.sin(Math.PI*u),z];},{reverse:true});
  const p=plating(shape,(u,v)=>dome(u,1-v));
  // Each eye is a thin bar that steps out into a wider pointed blade below.
  const wide=v=>v<.2?mix(.006,.036,v/.2):v<.55?.036:v<.58?mix(.036,.013,(v-.55)/.03):.013;
  for(const d of sides) {
    const eye=grow=>plating(shape,(u,v)=>{
      const w=wide(v)+grow,x=.045-grow*.5+w*(d>0?u:1-u);
      return dome(.5+d*x,1-mix(.1,.37,v));
    });
    if(!light)eye(.016).tile(m.black,0,1,-.03,1.03,9,4,30,8);
    eye(0).tile(m.eye,0,1,0,1,light?26:14,light?1:3,light?10:30,8);
  }
  // Pale hexagon on the crown.
  const top=dome(.5,.4);
  for(const [r,y,mat] of [[128,6,m.pale],[88,12,m.plate],[46,18,m.pale]])cylinder(shape,mat,[0,top[1]+y,top[2]],r,16,'y',r,6);
  if(light)return shape;
  // V runs from the snout to the back. A smooth dome in few large plates.
  p.tile(m.plate,.02,.98,.03,.09,8,22,3,12);
  for(const [a,b] of [[.03,.3],[.7,.97]]){p.tile(m.skin,a,b,.1,.5,9,9,12,14);p.tile(m.plate,a,b,.512,.84,9,9,10,14);}
  p.tile(m.skin,.312,.688,.512,.84,11,14,10,14);
  p.tile(m.plate,.04,.96,.853,.95,8,22,4,12);
  return shape;
}

export function vulture(g,m,c) {
  tooling(m,0x646b72,0x4a5058,0x272b31,.44);
  Object.assign(m.skin,{metalness:.26,roughness:.5});
  Object.assign(m.edge,{metalness:.36,roughness:.5});
  m.plate=metal('Second hull course',0x41474e,.54,.28,1.45);
  m.steel=metal('Weapon casting',0x6b6e6f,.44,.62,1.25);
  m.lining=metal('Blade lining',0x3f454b,.62,.36,1.2);
  m.eye=metal('Photoreceptor',0xd9281c,.3,.1,.05,0xf0190c);
  m.eye.emissiveIntensity=1.1;
  m.steel.userData.matter='steel';
  m.blue=metal('Hull blue',0x2f3a4d,.56,.28,1.45);
  m.pale=metal('Worn white',0x92948e,.66,.16,1.45);
  // The drives are only lit in the air.
  m.exhaust=metal('Drive glow',c.stance==='flight'?0xff7d86:0x2a1719,.3,.1,.05,c.stance==='flight'?0xff3b52:0);
  if(c.stance==='flight')m.exhaust.emissiveIntensity=1.7;
  const display=.21,root=group(g,'Vulture');
  root.userData.fieldId='vulture';
  root.scale.setScalar(display);
  displayScale(g,.001,display);
  const lift=slide(root,'Flight datum',[0,0,0],'lift','y',travel.height[c.stance],travel.height);
  const frame=hinge(lift,'Airframe',[0,0,0],'body','x',travel.body[c.stance],travel.body);
  const light=c.detail==='light';
  hull(frame,m,c,light);
  for(const s of sides)wing(frame,m,s,c,light);
  return {head:head(frame,m,c,light),weapon:frame};
}
