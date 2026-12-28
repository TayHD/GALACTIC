import {box,cylinder,group,mix,panel,ring,sides,surface,tau,tube} from '../model/geometry.js';
import {displayScale} from '../model/vehicleScale.js';
import {hinge,slide} from '../field/hardware.js';
import {turned} from '../props/fabrication.js';
import {plating} from '../vehicles/panels.js';
import {axial,metal,tooling} from './hardware.js';
import {facets} from './sheet.js';
import {bind,guns,legs,size} from './og9Motion.js';
import {ballWear,burntCoat,crash,snapped,sootyDish,weather} from './og9Wear.js';

// OG-9 homing spider droid in millimetres, +Z forward. A ball hull hangs
// between four stilts. Each stilt slides in a collar that a load arm and a ram
// carry. og9Motion.js holds the stations of the joints and moves them.
const K=1000,deg=180/Math.PI,mm=p=>p.map(n=>n*K);
const display=.17;
// Small angles away from the stand, for the pose checks of the rig.
const pose=(rest,step=0,look=0)=>({stand:rest,step:rest+step,aim:rest+look});

function coat(m) {
  tooling(m,0x5d6a76,0x47525d,0x242a30,.4);
  const as=(mat,matter)=>{mat.userData.matter=matter;return mat;};
  // Dark blue grey steel. A low orange sun warms it, so it starts out cool.
  m.skin=as(metal('Hull steel',0x476079,.55,.2,1.1),'paint');
  m.plate=as(metal('Hull relief',0x364d64,.55,.2,1.1),'paint');
  m.edge=as(metal('Machined casting',0x46596b,.5,.5,1.1),'cast');
  m.arm=as(metal('Arm casting',0x344658,.55,.5,1.1),'cast');
  m.leg=as(metal('Leg tube',0x546b82,.5,.4,1.1),'cast');
  m.bearing=as(metal('Dark bearing',0x2b3743,.45,.6,1),'cast');
  m.under=as(metal('Dark lining',0x1a1f24,.85,.1,.6),'recess');
  m.black=as(metal('Dark opening',0x0c0f12,.9,.05,.2),'recess');
  m.band=as(metal('Worn orange band',0x8a3f1c,.62,.1,1.3),'paint');
  m.bare=as(metal('Bare steel',0xa9b2ba,.34,.8,.7),'steel');
  m.dish=as(metal('Dish steel',0x6a7f93,.55,.3,.8),'paint');
  m.rusty=[0x6b452f,0x4d3022].map((c,i)=>as(metal('Rust '+(i+1),c,.85,.05,.6),'paint'));
  m.eye=metal('Photoreceptor',0x7a0000,.3,.1,.05,0xc00000);m.eye.emissiveIntensity=1.6;
  m.focus=metal('Laser focus',0xff8a5a,.3,.1,.05,0xff4a18);m.focus.emissiveIntensity=1.2;
}

// Turned part along local Y. PATH is [radius, station].
const lathe=(g,m,path,n)=>turned(g,m,path,n);
const collarRing=(g,m,y,r,h,n)=>cylinder(g,m,[0,y,0],r,h,'y',r,n);

function ball(g,m,fine) {
  const h=group(g,'Ball hull'),R=size.ball*K,n=fine?72:28,nv=fine?22:9,gap=.03;
  const on=(a,b,r=R)=>[r*Math.sin(a)*Math.cos(b),r*Math.sin(b),r*Math.cos(a)*Math.cos(b)];
  surface(h,m.skin,n,nv,(u,v)=>on(u*tau,mix(gap,Math.PI/2-.12,v)),{wrap:true,caps:[false,true]});
  surface(h,m.skin,n,nv,(u,v)=>on(u*tau,mix(-1.2,-gap,v)),{wrap:true,caps:[true,false]});
  // The halves meet in an open joint with a rolled lip on both sides.
  cylinder(h,m.under,[0,0,0],R*.965,90,'y',R*.965,n);
  for(const s of sides)ring(h,m.edge,[0,s*R*gap*1.25,0],R*1.004,17,'y',n);
  // Raised plates. U is a bearing in turns from the bow and V a latitude.
  const p=plating(h,(u,v)=>on(u*tau,v)),t=(mat,u,w,v0,v1,lift=16)=>p.tile(mat,u-w/2,u+w/2,v0,v1,lift,fine?5:1,fine?4:v1-v0>.3?2:1,fine?lift+4:0);
  // One tall engraved column over the bow and one below it, as on the studies.
  for(const d of sides) {
    t(m.plate,d*.0135,.024,.28,.53);
    t(m.plate,d*.017,.031,.1,.2);
  }
  for(const [v0,v1] of [[-.36,-.12],[-.62,-.39],[-.9,-.65]])for(const d of sides)t(m.plate,d*.019*(1+Math.abs(v0)*.25),.034*(1+Math.abs(v0)*.25),v0,v1);
  // Narrow bars and wells cut the plates into relief. They mean nothing.
  if(fine)for(const d of sides) {
    for(const [v,u,w,h] of [[.33,.0135,.015,.02],[.4,.009,.006,.05],[.4,.018,.006,.05],[.48,.0135,.015,.018],[.15,.017,.02,.016]])p.tile(m.under,d*u-w/2,d*u+w/2,v-h/2,v+h/2,19,1,1,0);
    for(const v of [-.17,-.24,-.31,-.44,-.52,-.58,-.72,-.83])p.tile(v%.02<-.01?m.edge:m.under,d*.021-.012,d*.021+.012,v-.012,v+.012,22,1,1,4);
  }
  if(fine)ballWear(h,m,(u,v)=>on(u*tau,v).map(n=>n/K));
  // Cooling slots beside the joint, all the way round.
  for(const u of [.115,.185,.315,.385,.5,.615,.685,.815,.885])for(const s of sides) {
    t(m.plate,u,.042,s>0?.09:-.2,s>0?.2:-.09,12);
    if(fine)for(let i=0;i<3;i++)p.tile(m.black,u-.016,u+.016,s*(.115+i*.03)-.007,s*(.115+i*.03)+.007,14,2,1,0);
  }
  // Service cover on the back.
  t(m.plate,.5,.11,.3,.62,18);t(m.edge,.5,.075,.36,.56,30);
  // Sight in a bezel that looks out over the bow.
  const a=.86,eye=group(h,'Range sensor',on(0,a,R-18),[Math.PI/2-(Math.PI/2-a)-Math.PI/2+.0,0,0]);
  eye.rotation.set(-a,0,0);
  const oval=(z,k,w=235,q=300)=>[z,w*k,q*k];
  axial(eye,m.edge,[oval(-60,1.1),oval(60,1.08),oval(95,.98),oval(95,.8),oval(20,.76)],fine?32:16,null,false);
  axial(eye,m.under,[oval(16,.8),oval(24,.8)],fine?32:16);
  cylinder(eye,m.edge,[0,70,40],112,60,'z',104,fine?28:14);
  cylinder(eye,m.eye,[0,70,66],88,16,'z',70,fine?28:14);
  for(const s of sides)cylinder(eye,m.eye,[s*70,-120,30],26,22,'z',22,10);
  if(fine)for(const [y,w] of [[-60,190],[-180,110]])box(eye,m.bearing,[0,y,28],[w,26,24],4);
  for(const s of sides) {
    const root=on(s*.62,.72,R);
    cylinder(h,m.edge,[root[0],root[1]+20,root[2]],34,70,'y',26,10);
    cylinder(h,m.bare,[root[0],root[1]+400,root[2]],9,760,'y',4,6);
  }
  // Ribbed neck to the lower gun.
  const y0=-Math.sin(1.2)*R;
  lathe(group(h,'Neck'),m.edge,[[250,-1560],[250,y0-60],[300,y0-60],[430,y0-20],[430,y0+20],[330,y0+40]],fine?36:16);
  for(let i=0;i<(fine?6:4);i++)ring(h,m.bearing,[0,mix(y0-90,-1530,i/(fine?5:3)),0],258,24,'y',fine?28:14);
  return h;
}

// Shoulders: beams from the ball to the two upright pins of one side.
function shoulder(g,m,s,fine) {
  const h=group(g,'Shoulder');h.scale.x=s;
  for(const y of [-250,230]) {
    facets(h,m.arm,[[1080,330,70],[1400,430,64],[1600,420,50]].map(([x,z,t])=>[[x,y-t,-z],[x,y-t,z],[x,y+t,z],[x,y+t,-z]]));
    if(fine)for(const z of [-300,0,300])cylinder(h,m.bearing,[1380,y+Math.sign(y)*66,z],42,20,'y',42,12);
  }
  box(h,m.bearing,[1260,-10,0],[330,330,430],fine?14:0);
  for(const z of [-150,150])cylinder(h,m.bare,[1420,-10,z],44,420,'x',44,fine?18:10);
  for(const z of sides)for(const y of [-120,110])cylinder(h,m.edge,[1300,y,z*290],56,300,'x',56,fine?16:8);
}

const beamSection=(z,w,b,t)=>[[-w,b,z],[w,b,z],[w,t,z],[-w,t,z]];
// Load arm: two deep flanges on a thin web, so that both sides are hollow.
function loadArm(h,m,fine) {
  const L=size.arm*K,at=t=>({z:mix(40,L-40,t),c:20-20*t,d:mix(185,120,t)});
  const stations=[0,.25,.6,1].map(at);
  for(const s of [1,-1])facets(h,m.arm,stations.map(({z,c,d})=>s>0?beamSection(z,88,c+d-52,c+d):beamSection(z,88,c-d,c-d+52)));
  facets(h,m.under,stations.map(({z,c,d})=>beamSection(z,34,c-d+40,c+d-40)));
  // Ribs stiffen the web.
  for(const t of fine?[.14,.3,.46,.62,.78]:[.3,.62]){const {z,c,d}=at(t);box(h,m.arm,[0,c,z],[150,2*d-60,34],0);}
  if(fine)for(const x of sides)tube(h,m.bare,[[x*60,-60,120],[x*62,-20,L*.4],[x*60,10,L-160]],20,false,8,3);
  for(const [z,r,w] of [[0,150,250],[L,118,230]]) {
    cylinder(h,m.edge,[0,0,z],r,w,'x',r,fine?28:14);
    cylinder(h,m.bare,[0,0,z],r*.45,w+36,'x',r*.45,fine?18:8);
    if(fine)for(const x of sides)for(let i=0;i<6;i++){const a=i*tau/6;cylinder(h,m.bearing,[x*(w/2+3),r*.72*Math.sin(a),z+r*.72*Math.cos(a)],13,14,'x',13,6);}
  }
}
function brace(h,m,fine) {
  // Sheath of two plates. The rod runs between them.
  for(const x of sides)facets(h,m.arm,[[0,70,70],[260,95,95],[1250,80,80],[1420,46,46]].map(([z,b,t])=>[[x*36,-b,z],[x*70,-b,z],[x*70,t,z],[x*36,t,z]]));
  for(const z of [320,760,1180])box(h,m.bearing,[0,0,z],[100,120,60],0);
  cylinder(h,m.edge,[0,0,0],92,190,'x',92,fine?24:12);cylinder(h,m.bare,[0,0,0],42,230,'x',42,fine?14:8);
}
function rod(h,m,fine) {
  cylinder(h,m.bare,[0,0,-560],30,1120,'z',30,fine?18:8);
  cylinder(h,m.edge,[0,0,0],78,150,'x',78,fine?22:12);
  box(h,m.arm,[0,0,-140],[96,96,200],0);
  cylinder(h,m.bare,[0,0,0],36,250,'x',36,fine?14:8);
}

function collar(h,m,fine) {
  const n=fine?36:16,e=size.offset*K,tubeOf=group(h,'Collar sleeve',[0,0,e]);
  lathe(tubeOf,m.leg,[[140,-430],[172,-430],[184,-415],[184,-300],[206,-285],[206,-150],[190,-135],[190,40],[208,55],[208,300],[190,315],[190,470],[214,485],[214,620],[190,640],[178,770],[140,770]],n);
  // Dark joints and engraved plates round the sleeve.
  for(const y of [-292,-142,48,308,478,630])collarRing(tubeOf,m.under,y,193,12,n);
  if(fine)for(let k=0;k<3;k++)for(let i=0;i<9;i++) {
    const a=i/9*tau,y=[-50,180,395][k],q=group(tubeOf,'Sleeve relief',[0,y,0],[0,a,0]);
    box(q,m.edge,[0,0,k===1?210:193],[88,k===1?170:120,16],0);
    box(q,m.under,[0,0,k===1?219:202],[14,k===1?120:80,4],0);
  }
  // Lugs hold both pins.
  for(const [y,r] of [[0,120],[size.collar*K,86]])for(const x of sides) {
    facets(h,m.edge,[-60,e-110].map((z,i)=>[[x*(y?84:122),y-r*(i?1.25:.7),z],[x*(y?130:172),y-r*(i?1.25:.7),z],[x*(y?130:172),y+r*(i?1.25:.7),z],[x*(y?84:122),y+r*(i?1.25:.7),z]]));
    cylinder(h,m.bearing,[x*(y?134:176),y,0],r*.72,20,'x',r*.6,fine?20:10);
  }
}

// The stilt from the ankle at zero to the cap of the mast.
export const mast=7270;
function mastTop(h,m,fine) {
  const n=fine?32:12;
  // Bellows over the spring, then a tapered sleeve and the cap.
  collarRing(h,m.under,5790,128,900,n);
  const folds=fine?13:7,step=800/folds;
  surface(h,m.bearing,fine?24:12,folds*2,(u,v,i,j)=>{const r=j%2?162:130;return [r*Math.sin(u*tau),5390+j*step/2,r*Math.cos(u*tau)];},{wrap:true});
  lathe(h,m.leg,[[128,6190],[166,6200],[166,6270],[140,6290],[104,6640],[70,6660],[70,6800]],n);
  lathe(h,m.band,[[70,6800],[116,6810],[116,6930],[70,6940]],n);
  lathe(h,m.edge,[[70,6940],[62,mast-20],[40,mast]],n);
  collarRing(h,m.edge,mast-10,46,16,n);
}
function stilt(h,m,fine,broken=0) {
  const n=fine?32:12;
  lathe(h,m.leg,[[95,120],[118,190],[118,300],[136,310],[136,400],[124,410],[124,900],[134,910],[134,1000],[122,1010],...(broken?[[122,broken]]:[[122,4950],[150,5000],[168,5010],[168,5330],[150,5350]])],n);
  if(broken)snapped(h,m,broken,122,fine);
  if(fine)for(const y of [350,470,540,610,680,1500,2150])collarRing(h,m.edge,y,y>1000?126:140,y>1000?20:30,n);
  // The run of the sleeve is polished bright.
  collarRing(h,m.bare,3180,124,330,n);
  // Worn orange bands below the collar, as on the studies.
  for(const [y,w] of [[2720,300],[2420,46],[1290,60]])collarRing(h,m.band,y,125.5,w,n);
  if(!broken)mastTop(h,m,fine);
}
function foot(h,m,fine) {
  const n=fine?40:18;
  lathe(h,m.edge,[[120,-0],[420,0],[440,18],[440,52],[405,70],[330,82],[322,104],[250,124],[238,150],[150,170],[60,176]],n);
  for(const [r,y] of [[334,86],[244,132]])collarRing(h,m.under,y,r,8,n);
  // Cheeks hold the ball of the ankle.
  for(const x of sides)facets(h,m.arm,[[x*70,1],[x*118,.9]].map(([a,k])=>[[a,120,-120*k],[a,120,120*k],[a,300*k,60*k],[a,300*k,-60*k]]));
  cylinder(h,m.bare,[0,215,0],48,270,'x',48,fine?18:8);
  // Hooked claws lie over the dish and grip outside it.
  for(const a of [0,2.35,-2.35]) {
    const q=group(h,'Claw',[0,0,0],[0,a,0]);
    facets(q,m.arm,[[190,170,64,60],[400,96,56,44],[470,74,52,40],[600,8,46,34]].map(([z,y,w,t])=>[[-w,y,z],[w,y,z],[w,y+t,z],[-w,y+t,z]]));
    for(const x of sides)box(q,m.bare,[x*28,30,630],[26,34,90],0);
    if(fine)cylinder(q,m.bearing,[0,150,330],34,40,'y',30,12);
  }
}

// Steel dish with an open bowl. Z is the axis and R the radius of the rim.
function dish(g,m,z,r,depth,fine) {
  const n=fine?48:20,rows=fine?8:4,at=(u,k,d)=>{const q=mix(.16,1,k)*r;return [q*Math.sin(u*tau),q*Math.cos(u*tau),z-depth+depth*mix(.0256,1,(q/r)**2)+d];};
  surface(g,m.dish,n,rows,(u,v)=>at(u,v,0),{wrap:true});
  surface(g,m.edge,n,rows,(u,v)=>at(u,v,-14),{wrap:true,reverse:true});
  ring(g,m.edge,[0,0,z-4],r,r*.036,'z',n);
  for(const k of [.42,.7])ring(g,m.edge,[0,0,z-depth+depth*k*k+4],r*k,r*.012,'z',n);
  if(fine)for(let i=0;i<12;i++){const a=i/12*tau;const [x0,y0,z0]=at(i/12,.35,8),[x1,y1,z1]=at(i/12,.98,8);tube(g,m.edge,[[x0,y0,z0],[mix(x0,x1,.5),mix(y0,y1,.5),z0+(z1-z0)*.36],[x1,y1,z1]],r*.011,false,5,2);}
}
function emitter(g,m,from,to,r,fine) {
  const n=fine?20:10;
  axial(g,m.bearing,[[from-20,r*2.1],[from+40,r*2.1],[from+60,r*1.5],[from+130,r*1.5]].map(([z,q])=>[z,q,q]),n);
  axial(g,m.bare,[[from+120,r],[to-90,r*.8],[to-80,r*1.25],[to-14,r*1.25]].map(([z,q])=>[z,q,q]),n);
  cylinder(g,m.focus,[0,0,to-8],r*.95,18,'z',r*.7,n);
}

function upperGun(g,m,fine) {
  const [x,y,z]=mm(guns.upper.p),yaw=hinge(g,'Upper laser',[x,y,z],'upper_yaw','y',0,pose(0,0,24));
  const base=size.ball*K-y;
  lathe(yaw,m.edge,[[250,base-40],[250,base+20],[205,base+60],[150,base+70]],fine?32:14);
  // A flat post on each side of the breech.
  for(const s of sides)facets(yaw,m.arm,[[base+30,150,60],[base+330,96,50],[60,84,44]].map(([q,d,w])=>[[s*92-w*.5,q,-d-60],[s*92+w*.5,q,-d-60],[s*92+w*.5,q,d-60],[s*92-w*.5,q,d-60]]));
  box(yaw,m.bearing,[0,base+190,-70],[150,260,150],fine?10:0);
  const gun=hinge(yaw,'Upper gun',[0,0,0],'upper_pitch','x',0,pose(0,0,-38));
  axial(gun,m.edge,[[-330,50],[-300,92],[-60,104],[90,104],[130,70]].map(([q,r])=>[q,r,r]),fine?28:12);
  cylinder(gun,m.bare,[0,0,0],46,290,'x',46,fine?18:8);
  dish(gun,m,300,315,150,fine);emitter(gun,m,140,guns.upper.muzzle*K,24,fine);
  tube(gun,m.under,[[60,-70,-260],[190,-160,-150],[200,-170,60],[150,-120,190]],18,false,fine?8:5,fine?5:2);
  return gun;
}
function lowerGun(g,m,fine) {
  const [x,y,z]=mm(guns.lower.p),yaw=hinge(g,'Lower laser',[x,y,z],'lower_yaw','y',0,pose(0,0,-16));
  lathe(yaw,m.edge,[[230,240],[290,270],[290,335],[200,345]],fine?32:14);
  for(const s of sides)facets(yaw,m.arm,[[260,190],[60,160],[-130,110]].map(([q,d])=>[[s*190,q,-d],[s*250,q,-d],[s*250,q,d],[s*190,q,d]]));
  box(yaw,m.bearing,[0,230,0],[420,70,330],fine?12:0);
  // Small sensors stand out on both sides.
  for(const s of sides) {
    const a=group(yaw,'Side sensor',[s*250,150,30]);
    cylinder(a,m.bearing,[s*110,0,0],30,240,'x',30,fine?14:8);
    axial(group(a,'Sensor head',[s*250,0,0]),m.edge,[[-110,40],[-80,62],[70,62],[110,40],[150,18]].map(([q,r])=>[q,r,r]),fine?18:8);
    cylinder(a,m.eye,[s*250,0,150],15,20,'z',12,8);
  }
  const gun=hinge(yaw,'Lower gun',[0,0,0],'lower_pitch','x',0,pose(0,0,10));
  axial(gun,m.edge,[[-420,70],[-390,150],[-120,172],[180,172],[210,140],[330,128]].map(([q,r])=>[q,r,r]),fine?32:14);
  cylinder(gun,m.bare,[0,0,0],64,540,'x',64,fine?20:10);
  for(const q of fine?[-330,-270,-210,240,290]:[-270])ring(gun,m.bearing,[0,0,q],q>0?136:164,15,'z',fine?32:14);
  dish(gun,m,600,475,210,fine);emitter(gun,m,370,guns.lower.muzzle*K,36,fine);
  for(const s of sides)tube(gun,m.under,[[s*110,-90,-330],[s*250,-200,-160],[s*240,-210,120],[s*170,-140,330]],24,false,fine?8:5,fine?5:2);
  return gun;
}

function leg(frame,m,l,fine,broken) {
  const b=bind[l.key],k=l.key,front=k==='fl',d=(rest,step=0)=>pose(rest*deg,front?step:0);
  const hip=hinge(frame,'Hip',mm([l.x*size.hip[0],size.hip[1],l.z*size.hip[2]]),'hip_'+k,'y',b.yaw*deg,d(b.yaw,-10*l.x));
  const n=fine?32:14;
  lathe(hip,m.edge,[[70,-480],[128,-470],[150,-440],[150,-360],[172,-350],[172,-150],[138,-140],[138,120],[172,130],[172,330],[150,340],[150,430],[110,450],[70,450]],n);
  for(const y of [-355,-145,125,335])collarRing(hip,m.under,y,146,12,n);
  if(fine)for(let i=0;i<8;i++){const a=i/8*tau;cylinder(hip,m.bearing,[108*Math.sin(a),452,108*Math.cos(a)],14,14,'y',14,6);}
  for(const [y,w] of [[size.low*K,150],[size.high*K,96]])for(const x of sides)
    facets(hip,m.edge,[60,size.pin*K+70].map((z,i)=>[[x*w-22,y-(i?70:110),z],[x*w+22,y-(i?70:110),z],[x*w+22,y+(i?70:110),z],[x*w-22,y+(i?70:110),z]]));
  const arm=hinge(hip,'Load arm',mm([0,size.low,size.pin]),'arm_'+k,'x',-b.lift*deg,d(-b.lift,-16));
  loadArm(arm,m,fine);
  const hub=hinge(arm,'Collar',mm([0,0,size.arm]),'collar_'+k,'x',(b.lift-b.lean)*deg,d(b.lift-b.lean,16));
  collar(hub,m,fine);
  const post=slide(hub,'Stilt',mm([0,0,size.offset]),'stilt_'+k,'y',-b.d*K,pose(-b.d*K,front?160:0));
  stilt(post,m,fine,broken);
  foot(hinge(post,'Foot',[0,0,0],'foot_'+k,'x',b.lean*deg,d(b.lean)),m,fine);
  const up=hinge(hip,'Brace',mm([0,size.high,size.pin]),'brace_'+k,'x',-b.brace*deg,d(-b.brace,-16));
  brace(up,m,fine);
  rod(slide(up,'Brace ram',[0,0,0],'ram_'+k,'z',b.ram*K,pose(b.ram*K)),m,fine);
}

export function homing(g,m,c) {
  coat(m);
  const fine=c.detail!=='light',wreck=c.condition==='wreck',root=group(g,'OG-9');
  if(wreck)burntCoat(m);
  g.userData.finish={undercoat:'#7f8b96',cloud:.25,satin:wreck?0:.2};
  root.userData.fieldId='og9';root.scale.setScalar(display);displayScale(g,.001,display);
  const frame=slide(root,'Hull frame',[0,0,0],'body','y',size.height*K,pose(size.height*K));
  const head=ball(frame,m,fine);
  for(const s of sides)shoulder(frame,m,s,fine);
  const weapon=upperGun(frame,m,fine),low=lowerGun(frame,m,fine);
  for(const l of legs)leg(frame,m,l,fine,wreck&&l.z>0?l.x>0?3300:2900:0);
  weather(root,m);
  sootyDish(weapon,m,.315);sootyDish(low,m,.475);
  if(wreck)crash(root,frame,m,c,h=>{const part=group(h,'Mast',[0,-6000,0]);mastTop(part,m,fine);snapped(group(part,'Break',[0,5200,0],[Math.PI,0,0]),m,-160,122,fine);cylinder(part,m.leg,[0,5270,0],122,240,'y',122,fine?32:12);});
  return {head,weapon};
}
