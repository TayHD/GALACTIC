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
//   splay      leans the pair, so that the feet stand wider than the roots
//   carriage   telescopes the root plate and sets the gap between the blades
//   blade      hinges each blade on its carriage and scissors the pair open
//   spar       runs the weapon out of the front of the blade
//   neck, head fold the sensor capsule onto the back or lift it clear
export const bladeLength=6960,bodyWidth=3040;
const aft=-2750,front=aft+bladeLength,shellEnd=3444,rootX=1560;
const rad=Math.PI/180,scissor=6.5,splay=3;
const at=(flight,walk,rack)=>({flight,walk,rack});
export const travel={
  // The feet are the spar tips, 440 out from the pin line of a spread blade.
  height:at(1760,Math.round((front*Math.cos(scissor*rad)-440*Math.sin(scissor*rad))*Math.cos(splay*rad)+188*Math.sin(splay*rad)),1500),
  body:at(0,30,0),shoulder:at(0,60,0),splay:at(0,splay,0),gap:at(270,75,30),blade:at(0,-scissor,0),
  spar:at(0,0,-900),neck:at(0,-92,0),head:at(0,114,0)
};

// Blade outline by share of its length from the aft tip: inner edge beside
// the gap, then outer edge. The step near the front clears the weapon spar.
const outline=[[0,430,440],[.07,285,625],[.18,110,860],[.32,10,985],[.47,0,1000],
  [.6,30,950],[.645,70,915],[.67,235,890],[.78,320,765],[.86,405,590],[.89,452,492]];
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
const bow=(y,z)=>455-420*Math.max(0,y/1000)**1.9-430*((z-300)/3600)**2;

function shell(blade,m,light) {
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
  if(light)for(const [mat,v0,v1,rows] of [[m.plate,0,.135,2],[m.skin,.135,.213,1],[m.edge,.213,.277,1],[m.skin,.277,.405,2],[m.blue,.405,.445,1],
    [m.skin,.445,.58,2],[m.plate,.58,.69,2],[m.skin,.69,.866,3],[m.plate,.866,1,2]])
    surface(g,mat,6,rows,(u,v)=>outer(u,mix(v0,v1,v)));
  else surface(g,m.skin,14,64,outer);
  surface(g,m.lining,light?4:10,light?12:52,inner,{reverse:true});
  for(const i of [0,1]) {
    surface(g,m.edge,n,light?1:2,(u,v)=>outer(i,u).map((a,j)=>mix(a,inner(i,u)[j],v)),{reverse:i===1});
    surface(g,m.edge,light?4:10,1,(u,v)=>outer(u,i).map((a,j)=>mix(a,inner(u,i)[j],v)),{reverse:i===0});
  }
  if(light) {
    const frame=plating(g,(u,v)=>inner(1-u,v));
    for(const v of [.27,.42,.57,.72])frame.tile(m.edge,.07,.93,v-.008,v+.008,40,3,1,30);
    return;
  }
  // Long plates with open joints. One dark blue band is the only color.
  const skin=plating(g,outer);
  const row=(v0,v1,mats,lift=17)=>{
    const cuts=[.03,.36,.7,.97];
    for(let i=0;i<3;i++)skin.tile(mats[i],cuts[i]+.012,cuts[i+1]-.012,v0+.003,v1-.003,lift+(i===1?9:0),5,6,lift+9);
  };
  skin.tile(m.plate,.05,.95,.03,.135,15,6,6,20);
  row(.14,.206,[m.skin,m.skin,m.plate]);
  const rings=group(g,'Collar ring'),collar=plating(rings,outer);
  for(let j=0;j<5;j++)collar.tile(m.edge,.01,.99,.213+j*.0125,.22+j*.0125,42,10,1,40);
  row(.276,.4,[m.plate,m.skin,m.skin]);
  row(.405,.445,[m.blue,m.blue,m.blue],20);
  row(.45,.575,[m.skin,m.plate,m.skin]);
  row(.58,.69,[m.plate,m.skin,m.plate]);
  row(.755,.86,[m.skin,m.skin,m.plate]);
  skin.tile(m.plate,.06,.94,.866,.985,15,5,5,20);
  for(let k=0;k<4;k++)skin.tile(m.black,.2+k*.055,.23+k*.055,.3,.345,34,1,3,8);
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
function spar(g,m,c,light) {
  const h=slide(g,'Weapon spar',[0,0,0],'spar','z',travel.spar[c.stance],travel.spar);
  const line=z=>{
    const t=Math.max(0,(z-1405)/(front-1405));
    return [bow(mix(120,430,t),z)-74+26*t,mix(118,440,t)];
  };
  const row=(z,w,d,p=.34)=>{const [x,y]=line(z);return [z,w,d,x,y,p];};
  axial(h,m.steel,[row(1405,58,62),row(1465,84,104),row(2305,88,112),row(3105,78,98),
    row(3575,60,74),row(3935,36,45),row(4155,16,20,.6),row(front,5,6,1)],light?8:18);
  group(h,'Spar tip',[...line(front),front]);
  if(light)return;
  // Two raised rails, a dark service channel and the emitter slot.
  for(const [z0,z1,w,d,mat] of [[1605,2235,96,64,m.plate],[2335,3055,94,58,m.steel]])
    axial(h,mat,[row(z0,w,d),row(z1,w*.97,d*.95)],12);
  axial(h,m.black,[row(1655,99,20),row(3455,72,16)],8);
  for(const z of [1555,2275,3135])axial(h,m.edge,[row(z,102,124),row(z+58,102,124)],16);
  const [x,y]=line(1405);
  for(const d of sides) {
    cylinder(h,m.bearing,[x,y+d*34,1315],24,200,'z',24,14);
    cylinder(h,m.steel,[x,y+d*34,1195],15,130,'z',15,12);
  }
}

// Overlapping leaves close the root. Those of the upper and lower blade run
// past each other, so the plate gets shorter without opening a hole.
function rootPlate(g,m,upper,light) {
  const x=upper?214:158;
  const h=group(g,'Root plate');
  box(h,m.under,[x,-60,-150],[46,560,1500],12);
  if(light)return;
  box(h,m.edge,[x+26,-10,-150],[26,430,1380],8);
  for(let i=0;i<4;i++)box(h,i%2?m.bearing:m.steel,[x+36,-225+i*96,-150+i*24],[34,40,1430-i*110],8);
  for(const z of [-790,-150,490])box(h,m.edge,[x+18,150,z],[120,250,130],16);
}

function wing(g,m,s,c,light) {
  const station=group(g,'Wing station',[s*rootX,0,0]);station.scale.x=s;
  const key=s>0?'l':'r';
  const lean=hinge(station,'Splay',[0,0,0],'splay_'+key,'z',travel.splay[c.stance],travel.splay);
  const turn=hinge(lean,'Shoulder',[0,0,0],'shoulder_'+key,'x',travel.shoulder[c.stance],travel.shoulder);
  cylinder(turn,m.bearing,[60,0,0],196,250,'x',196,light?12:30);
  if(!light) {
    for(const x of [-52,40,130])cylinder(turn,m.edge,[x,0,0],222,34,'x',222,30);
    cylinder(turn,m.steel,[198,0,0],120,40,'x',110,24);
  }
  for(const up of [1,-1]) {
    const half=group(turn,up>0?'Upper wing':'Lower wing');half.scale.y=up;
    const tag=key+(up>0?'_upper':'_lower');
    const carriage=slide(half,'Blade carriage',[0,0,0],'carriage_'+tag,'y',travel.gap[c.stance],travel.gap);
    rootPlate(carriage,m,up>0,light);
    const blade=hinge(carriage,'Blade',[0,0,0],'blade_'+tag,'x',travel.blade[c.stance],travel.blade);
    shell(blade,m,light);
    const run=group(blade,'Spar guide');
    run.userData.tag=tag;
    spar(run,m,c,light);
    // Rename the joint for its own blade. All four share one builder.
    run.getObjectByName('Weapon spar').userData.motion.key='spar_'+tag;
  }
}

// Crescent hull. The leading edge is one wide arc, and the trailing edge runs
// back from each root to a point beneath the head.
const half=bodyWidth/2;
const plan=x=>{
  const k=Math.min(1,Math.abs(x)/half);
  return [1130-690*k**2.1,-850+560*k**1.15,mix(255,150,k**1.4),mix(205,125,k**1.4)];
};
function hull(g,m,c,light) {
  const h=group(g,'Crescent hull');
  const side=up=>(u,v)=>{
    const x=(2*u-1)*half,[z0,z1,t,b]=plan(x),k=2*v-1;
    const d=(up?t:-b)*(1-Math.abs(k)**2.6)**.62;
    return [x,d+(up?26:-26),mix(z1,z0,v)];
  };
  const top=side(true),belly=(u,v)=>side(false)(1-u,v);
  surface(h,m.skin,light?16:48,light?8:22,(u,v)=>top(1-u,v));
  surface(h,m.under,light?16:40,light?5:18,belly,{reverse:true});
  for(const i of [0,1]){
    // The rim is a thick band with a machined face, not a knife edge.
    surface(h,m.edge,light?16:60,light?1:2,(u,v)=>{
      const p=top(u,i);return [p[0],mix(-26,26,v),p[2]+(i?1:-1)*16*Math.sin(Math.PI*v)];
    },{reverse:i===0});
    surface(h,m.under,light?5:14,light?1:2,(u,v)=>{const a=top(i,u),b=side(false)(i,u);return a.map((n,j)=>mix(b[j],n,v));},{reverse:i===1});
  }
  const deck=plating(h,(u,v)=>top(1-u,v));
  const flat=plating(h,(u,v)=>top(u,1-v));
  const tile=(mat,a,b,v0,v1,lift=16)=>{for(const [p,q] of [[a,b],[1-b,1-a]])flat.tile(mat,p,q,1-v1,1-v0,lift,light?1:8,light?2:6,lift+6);};
  if(light) {
    tile(m.blue,.175,.225,.3,.6,30);tile(m.plate,.24,.4,.67,.93,26);tile(m.black,.2,.29,.79,.87,30);
    for(const s of sides) {
      box(h,m.exhaust,[s*900,0,plan(900)[1]-20],[560,72,60],0,[0,-s*.335,0]);
      box(h,m.skin,[s*(half-10),0,70],[120,318,740],0);
    }
    box(h,m.edge,[0,-210,120],[620,90,1150],0);
    return;
  }
  // Nose apron in three plates a side, shoulder plates and a blue flash.
  tile(m.skin,.335,.495,.67,.93,20);tile(m.plate,.18,.325,.67,.93,14);tile(m.skin,.05,.17,.62,.92,20);
  tile(m.plate,.235,.375,.3,.645,20);tile(m.blue,.175,.225,.3,.6,24);tile(m.skin,.05,.165,.25,.6,14);
  tile(m.skin,.1,.36,.09,.28,14);
  for(const s of sides) {
    // The nose cannons fire through two slots in the apron.
    const [z0]=plan(350);
    box(h,m.black,[s*350,78,z0-170],[92,70,420],14);
    axial(h,m.steel,[[z0-330,30,30,s*350,82],[z0-40,30,30,s*350,82],[z0-30,21,21,s*350,82],[z0+90,21,21,s*350,82]],16);
    axial(h,m.black,[[z0+91,13,13,s*350,82],[z0+92,13,13,s*350,82]],12);
    // Engine slots sit in the trailing edge, with louvres in the deck above.
    const [,z1]=plan(900);
    const drive=group(h,'Drive slot',[s*900,0,z1+42],[0,-s*.335,0]);
    box(drive,m.edge,[0,0,0],[640,150,170],22);
    box(drive,m.black,[0,0,-80],[580,100,30],6);
    for(let i=0;i<6;i++)box(drive,m.exhaust,[-230+i*92,0,-92],[70,72,20],5);
    // Collars where the wing roots meet the hull.
    box(h,m.skin,[s*(half-10),0,70],[120,318,740],34);
    cylinder(h,m.bearing,[s*(half+16),0,0],236,70,'x',236,30);
  }
  for(let i=0;i<5;i++){
    const u=.2+i*.022;
    for(const [p,q] of [[u,u+.01],[1-u-.01,1-u]])flat.tile(m.black,p,q,.77,.89,26,1,3,8);
  }
  // Keel and ventral radiator, seen when a droid walks or hangs overhead.
  box(h,m.edge,[0,-210,120],[620,90,1150],30);
  for(let i=0;i<7;i++)box(h,i%2?m.bearing:m.black,[0,-262,-300+i*140],[480,26,84],8);
  for(const u of [.2,.4])for(const v of [.35,.65,.82])for(const w of [u,1-u])
    rivet(h,m,deck.sample(w,v,20),12,'y',m.edge);
  // Trough for the folded neck.
  box(h,m.black,[0,222,-330],[330,120,900],20);
}

// Capsule head: a low blunt snout, widest and tallest behind the middle.
const capsule=[[820,30,-30,20],[790,110,-70,96],[660,235,-108,205],[420,360,-130,330],[120,455,-140,425],
  [-250,518,-140,475],[-560,500,-130,455],[-800,405,-105,360],[-940,250,-62,215],[-990,60,-5,55]];
function head(g,m,c,light) {
  const neck=hinge(g,'Neck',[0,150,-560],'neck','x',travel.neck[c.stance],travel.neck);
  for(const s of sides)box(neck,m.edge,[s*92,0,250],[44,120,620],14);
  box(neck,m.under,[0,0,250],[150,80,520],14);
  axial(neck,m.steel,[[60,34,34,0,64],[430,34,34,0,64]],14);
  cylinder(neck,m.bearing,[0,0,0],86,300,'x',86,24);
  const h=hinge(neck,'Head',[0,0,500],'head','x',travel.head[c.stance],travel.head);
  cylinder(h,m.bearing,[0,0,0],80,330,'x',80,24);
  const shape=group(h,'Sensor capsule',[0,160,-20]);
  const dome=(u,v)=>{
    const a=(.5-u)*Math.PI,[z,w,b,t]=through(capsule,1-v,.9);
    return [-.94*w*Math.sin(a),b+(t-b)*Math.max(0,Math.cos(a))**.86,z];
  };
  surface(shape,m.skin,light?16:40,light?14:44,(u,v)=>dome(u,1-v));
  surface(shape,m.under,light?4:20,light?14:30,(u,v)=>{const [x,,z]=dome(u,1-v);const [, ,b]=through(capsule,v,.9);return [x,b-26*Math.sin(Math.PI*u),z];},{reverse:true});
  const p=plating(shape,(u,v)=>dome(u,1-v));
  if(light) {
    for(const [a,b] of [[.32,.385],[.615,.68]])p.tile(m.blue,a,b,.53,.88,26,1,5,30);
    for(const d of sides)plating(shape,(u,v)=>dome(.5+d*(.06+(d>0?u:1-u)*.06),1-mix(.13,.5,v))).tile(m.eye,0,1,0,1,26,1,5,30);
    return shape;
  }
  // V runs from the snout to the back. Crown, cheeks and rear cap.
  p.tile(m.plate,.02,.98,.03,.1,12,22,3,16);
  for(const [a,b] of [[.03,.27],[.73,.97]]){p.tile(m.skin,a,b,.12,.5,17,8,10,20);p.tile(m.plate,a,b,.515,.83,17,8,9,20);}
  p.tile(m.skin,.29,.71,.53,.83,24,12,9,28);
  for(const [a,b] of [[.335,.385],[.615,.665]])p.tile(m.blue,a,b,.53,.83,32,2,9,8);
  p.tile(m.plate,.04,.96,.845,.95,14,22,4,18);
  p.tile(m.skin,.47,.53,.12,.515,30,3,10,34);
  for(const [a,b] of [[.29,.345],[.655,.71]])p.tile(m.plate,a,b,.12,.515,24,3,10,28);
  // Two long eyes set between the ridge and the brow plates.
  for(const d of sides) {
    const eye=(u,v)=>.5+d*(.052+.03*Math.sin(Math.PI*Math.min(1,v*1.2))+(d>0?u:1-u)*.036);
    const slit=plating(shape,(u,v)=>dome(eye(u,v),1-mix(.13,.5,v)));
    slit.tile(m.black,-.12,1.12,-.02,1.02,4,4,14,3);
    slit.tile(m.eye,.2,.8,.02,.98,11,3,14,6);
  }
  return shape;
}

export function vulture(g,m,c) {
  tooling(m,0x8d8f8a,0x5b6068,0x2f333b,.452);
  Object.assign(m.skin,{metalness:.24,roughness:.56});
  Object.assign(m.edge,{metalness:.36,roughness:.5});
  m.plate=metal('Second hull course',0x787b78,.6,.24,1.3);
  m.steel=metal('Weapon casting',0x76746e,.44,.62,1.25);
  m.lining=metal('Blade lining',0x53585c,.62,.36,1.2);
  m.eye=metal('Photoreceptor',0xd9281c,.3,.1,.05,0xf0190c);
  m.eye.emissiveIntensity=1.1;
  m.steel.userData.matter='steel';
  m.blue=metal('Unit band',0x34466b,.53,.3,1.3);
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
