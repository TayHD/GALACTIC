import {box,cylinder,group,mix,ring,sides,surface,tau,through,tube} from '../model/geometry.js';
import {axial,metal} from '../machines/hardware.js';
import {services} from './mttAft.js';
import {aperture,blasters,bore,lip} from './mttBay.js';
import {rub} from './aatLowPaint.js';
import {armour,ladder,shellPlates} from './mttPlates.js';
import {driveDetail,flankDetail,fresh,old,plane,prowDetail,second} from './mttFit.js';

// Wide MTT hull: two broad wings that spread outward and down behind a round
// nose, under a tall smooth tower. Sizes are in metres up from the ground and
// forward from the middle of the closed vehicle. The bay, both doors, the rack
// and the guns keep their places inside it.
const K=1700/35.94,m3=p=>p.map(n=>n*K);
const pow=(n,e)=>Math.sign(n)*Math.abs(n)**e;
const S=(g,mat,nu,nv,fn,o)=>surface(g,mat,nu,nv,(u,v,i,j)=>m3(fn(u,v,i,j)),o);
const T=(g,mat,pts,r,n=8,sub=1)=>tube(g,mat,pts.map(m3),r*K,false,n,sub);
// Straight runs between corners. A spline would swing past them.
const edges=(g,mat,pts,r)=>pts.slice(1).forEach((p,i)=>T(g,mat,[pts[i],p],r,8));
// Stern rake, shared with the open service well.
const rake=y=>(-847.4+Math.max(0,y*K-90)*.863)/K;

export function wideCoat(m) {
  const as=(mat,matter)=>{mat.userData.matter=matter;return mat;};
  // The film's red brown, darker and duller than the ground it stands on.
  m.skin=as(metal('Hull paint',0x634e46,.92,.05,1.05),'paint');
  m.plate=m.trim=m.skin;
  // The diagonal plates of the flanks are one clear step lighter.
  m.facet=as(metal('Light hull paint',0x7d6a5f,.9,.05,1),'paint');
  m.edge=as(metal('Worn hull edge',0x36302d,.6,.12,1),'paint');
  m.under=as(metal('Dark lining',0x1f1810,.84,.05,.5),'recess');
  m.black=m.recess=as(metal('Dark opening',0x0b0906,.9,0,.2),'recess');
  m.groove=as(metal('Panel grooves',0x140e0c,.85,0,.2),'recess');
  m.bare=as(metal('Chipped bright metal',0xb4b1ab,.36,.8,.5),'steel');
  m.rust=[0x7a4a28,0x5a3218].map((c,i)=>as(metal('Rust run '+(i+1),c,.82,.05,.6),'paint'));
  m.rusty=[m.rust[0],m.rust[1]];
  m.sand=[0xb39a7c,0xbfa88b].map((c,i)=>as(metal('Settled sand '+(i+1),c,.95,0,.6),'paint'));
  m.soot=as(metal('Drive soot',0x171411,.92,0,.3),'paint');
  m.steel=as(metal('Gun steel',0x86847f,.34,.8,.7),'steel');
}

// --- Nose --------------------------------------------------------------------
// Half outlines from the floor to the crown, all with the same count, so the
// skin runs smoothly from the door lip back into the flanks.
const collar=[[2.6,.95],[3.05,2.0],[3.2,3.4],[3.15,4.9],[2.95,6.4],[2.6,7.6],[1.9,8.75],[1.0,9.3],[0,9.45]];
const neck=[[2.7,.9],[3.1,2.1],[3.2,3.6],[3.16,5.2],[2.95,6.9],[2.36,8.2],[1.7,9.1],[.9,9.6],[0,9.7]];

export function wideProw(g,m,raised,fine,s) {
  const mouth=(v,k)=>{const [x,y]=aperture(v),cx=0,cy=4.9;return [(x/K-cx)*k,cy+(y/K-cy)*k];};
  const rows=v=>{
    const y0=aperture(v)[1],z=lip(y0)/K,[a,b]=mouth(v,1),[c,d]=mouth(v,1.05),[e,f]=mouth(v,1.13),[p,q]=through(collar,v),[r,s]=through(neck,v);
    const low=Math.max(.95,f);
    return [[a,b,z],[c,Math.max(.95,d),z+.06],[e,low,z-.12],[p,q,mix(11.6,10.4,v)],[r,s,8.8],[r-.45,s-.3,7.6]];
  };
  const skin=(u,v)=>through(rows(v),u),nv=fine?44:26;
  S(g,m.skin,fine?8:5,nv,(u,v)=>skin(u*.4,v));
  S(g,m.groove,9,fine?30:nv,(u,v)=>skin(mix(.4,1,u),v));
  // Cast plates over the shoulder of the nose. Their joints stay open.
  shellPlates(g,m,skin,[[.41,.62,.02,.33],[.41,.62,.35,.64],[.41,.62,.66,.985],[.64,.83,.1,.3],[.64,.83,.32,.6],[.64,.83,.62,.985]],fine);
  T(g,m.edge,[...Array(33)].map((_,i)=>{const [a,b]=mouth(i/32,1.012);return [a,b,lip(aperture(i/32)[1])/K+.03];}),.055,6);
  bore(g,m,true);
  const h=group(g,'Cheek housing');
  // One swollen housing per gun. It tapers up and back into the flank.
  const pod=[[14.9,1.0,1.0,3.097,1.776],[14.72,1.12,1.12,3.1,1.79],[14.2,1.24,1.26,3.1,1.86],[13.0,1.34,1.42,3.1,2.1],[11.6,1.3,1.5,3.1,2.6],[10.2,1.08,1.36,3.1,3.35],[9.0,.74,.98,3.1,4.15],[8.2,.36,.5,3.06,4.75],[7.8,.04,.06,3.0,5.0]];
  const casing=(u,v)=>{const [z,a,b,x,y]=through(pod,1-v);return [x+a*Math.cos(u*tau),y+b*Math.sin(u*tau),z];};
  S(h,m.skin,fine?36:22,fine?30:16,casing,{wrap:true});
  if(fine)prowDetail(h,m,{skin,pod:casing},s);
  axial(h,m.edge,[[14.9,1.0],[14.93,.97],[14.9,.925],[14.2,.925]].map(([z,r])=>[z*K,r*K,r*K,146.5,84]),fine?36:22,null,false);
  axial(h,m.black,[[14.15,.93],[14.2,.93]].map(([z,r])=>[z*K,r*K,r*K,146.5,84]),24);
  blasters(g,m,raised);
}

// --- Hull --------------------------------------------------------------------
// Corners of a section: deck edge, shoulder, widest crease, foot and keel.
const stern=(x,y)=>[x,y,rake(y)];
export const wing=[
  [[1.9,10.95,2.1],[5.25,3.1,2.1],[6.85,2.75,2.1],[7.05,2.05,2.1],[6.5,.75,2.35]],
  [[2.25,10.0,-5.5],[3.25,7.8,-5.5],[5.7,6.25,-5.5],[7.1,2.2,-5.5],[6.6,.75,-5.5]],
  [[2.2,9.55,-11.0],[3.25,7.75,-11.0],[5.72,6.22,-11.0],[7.35,2.2,-12.2],[6.85,.8,-12.2]],
  [stern(2.15,9.42),stern(3.25,7.75),stern(5.72,6.2),stern(7.3,3.2),stern(7.0,2.15)]
];
// Fields of the deck between bridge and stern, from its edge to the middle.
const roof=[
  {cols:[[.5],[.62],[]],kinds:{'1,1':['grille',1.9,1.0]}},
  {cols:[[.4],[.52],[]],kinds:{'1,0':['works',2.3,.95],'1,1':['grille',2.1,.95]},tones:{'2,0':'edge'}},
  {cols:[[],[],[]]}
];
const face=(g,mat,a,b,c,d,nu=2,nv=2,o={})=>S(g,mat,nu,nv,(u,v)=>a.map((n,i)=>mix(mix(n,b[i],u),mix(c[i],d[i],u),v)),o);

function flank(g,m,s,fine) {
  // The long plane between tower and wing, from the nose to the wing root.
  const top=[2.42,8.75,9.7],low=[3.12,4.95,8.3],[t,l]=wing[0];
  // Plates on these planes need a mesh that follows their slight twist.
  const N=(a,b)=>fine?a:b;
  // As on the studies: a pair of windows, a bank of openings and the ladder of
  // slots that climbs the rear edge.
  const nose=plane(g,low,l,top,t);
  armour(g,m,nose,[0,.3,.62,1],[[.34,.76],[.26,.76],[.3,.76]],{fine,twist:2,
    kinds:{'1,0':['windows',.6,.5],'1,1':['bank',.5,.55,6,2]},tones:{'0,1':old,'1,0':second,'2,1':second}});
  ladder(m,nose,.87,.14,.92,11);
  face(g,m.skin,top,[0,top[1]+.2,top[2]],t,[0,t[1]+.2,t[2]],2,2,{reverse:true});
  // Overhang and dark wall of the open bay below it.
  const inner=p=>[2.5,p[1]-.35,p[2]];
  face(g,m.under,inner(low),low,inner(l),l,1,3,{reverse:true});
  face(g,m.under,[2.45,.95,8.6],inner(low),[2.45,.95,2.1],inner(l),2,3,{reverse:true});
  for(let j=1;j<wing.length;j++) {
    const [a,b]=[wing[j-1],wing[j]];
    // The deck is what the play camera sees: covers, a row of vents and a spine.
    const mid=p=>[0,p[1]+.2,p[2]],on=(i,...o)=>armour(g,m,plane(g,a[i],b[i],a[i-1],b[i-1]),...o);
    armour(g,m,plane(g,a[0],b[0],mid(a[0]),mid(b[0])),[0,.3,.86,1],roof[j-1].cols,{fine,...roof[j-1]});
    if(j===1)on(1,[0,.42,1],[[.55],[.55]],{fine,twist:2,kinds:{'1,1':['bank',.6,.6,7,3]},tones:{'0,1':second,'1,0':old}});
    else on(1,[0,1],[[.5]],{fine});
    // The first plate of the wing is the light diagonal, whole on every study.
    on(2,[0,1],[[[],[.5],[.5]][j-1]],{fine,twist:2,mat:j===1?m.facet:m.skin,tones:[{},{},{'0,1':second}][j-1]});
    on(3,j===1?[0,.5,1]:[0,.36,.7,1],[[[.5],[.6]],[[.64],[.5],[.3]],[[.34],[.6],[.4]]][j-1],{fine,twist:2,
      kinds:[{},{'2,1':['bank',.3,.5,5,1]},{'2,1':['bank',.4,.5,5,1]}][j-1],
      tones:[{'1,1':second},{'1,1':old},{'2,0':second,'0,1':s>0?fresh:old}][j-1]});
    face(g,m.skin,a[4],a[3],b[4],b[3],3,N(8,j===2?5:3),{reverse:true});
    face(g,m.under,a[4],[0,.9,a[4][2]],b[4],[0,.9,b[4][2]],1,1);
  }
  // Floor of the nose and of the open drive bay.
  face(g,m.under,[2.62,.9,15.25],[0,.9,15.25],[2.62,.9,2.1],[0,.9,2.1],1,4);
  // Front of the wing root, and the stern around the service well.
  const a=wing[0],z=wing.at(-1),w=1.77;
  for(let i=2;i<5;i++)face(g,i===2?m.skin:m.under,[2.45,a[i][1],2.12],a[i],[2.45,a[i-1][1],2.12],a[i-1],2,1);
  for(let i=1;i<5;i++)face(g,m.skin,z[i],stern(w,z[i][1]),z[i-1],stern(w,z[i-1][1]),3,2);
  // The upper stern above the service well: four plain plates.
  armour(g,m,plane(g,stern(w,6.5),stern(0,6.5),stern(2.15,9.42),stern(0,9.6)),[0,.6,1],[[.45],[.4]],{fine,tones:{'1,1':second}});
  // Soft edges along every crease.
  for(let i=0;i<5;i++)edges(g,i===4?m.edge:m.skin,wing.map(p=>p[i]),.06);
  edges(g,m.skin,[top,t],.06);edges(g,m.skin,[low,l,a[2],a[3],a[4]],.06);
  edges(g,m.skin,z,.07);
  edges(g,m.edge,[stern(w,1.1),stern(w,6.5),stern(0,6.5)],.06);
  // Two long cooling slots high on the flank, cut below the deck edge.
  const at=(u,v,d)=>{const p=v<.5?[wing[1],wing[2]]:[wing[2],wing[3]],q=v<.5?v*2:v*2-1,x=k=>p[0][k].map((n,i)=>mix(n,p[1][k][i],q)),[r,s]=[x(1),x(0)];return r.map((n,i)=>mix(n,s[i],u)+(i===0?d*.9:i===1?d*.42:0));};
  for(const [u0,u1] of [[.18,.44],[.56,.82]]) {
    S(g,m.black,1,8,(u,v)=>at(mix(u0,u1,u),mix(.03,.94,v),.03),{reverse:true});
    for(const u of [u0,u1])edges(g,m.skin,[.03,.5,.94].map(v=>at(u,v,.05)),.06);
    for(const v of [.03,.33,.64,.94])T(g,m.skin,[at(u0,v,.05),at(u1,v,.05)],.07,6);
  }
  const planes=fine?flankDetail(g,m,wing,top,low,s):{nose:plane(g,low,l,top,t),side:[plane(g,a[3],wing[1][3],a[2],wing[1][2])]};
  driveDetail(g,m,planes,s,fine);
}

// The head is no drum on a deck. Its sides lean out until they run into the
// flanks. Its rear half is the flat sided block of `housing`. Rows are
// [height, front, back, half width], each a rounded oblong seen from above.
const head=[[8.2,11.75,-1.5,2.6],[9.4,11.1,-.9,2.24],[10.4,10.55,-.2,1.98],[11.1,10.2,.3,1.85],[11.18,10.19,.35,1.84],[11.58,10.13,.6,1.79],[11.66,10.12,.65,1.78],[12.2,10.04,1.1,1.7],[12.75,9.9,1.6,1.56],[13.12,9.5,2.0,1.34],[13.38,8.85,2.5,1.02],[13.5,7.7,3.1,.62],[13.55,5.6,4.4,.03]];
export const onHead=(u,y)=>{
  let i=1;while(i<head.length-1&&head[i][0]<y)i++;
  const [a,b]=[head[i-1],head[i]],t=(y-a[0])/(b[0]-a[0]),[,f,r,w]=a.map((n,k)=>mix(n,b[k],t)),q=u*tau;
  // The visor is a recess at the front only. It runs out along the sides.
  const a1=Math.abs(u-Math.round(u)),deep=y>11.12&&y<11.64?.3*Math.max(0,1-(a1/.105)**6):0;
  return [w*pow(Math.sin(q),.5),y,(f+r)/2+(f-r)/2*pow(Math.cos(q),.5)-deep];
};

// The block behind the smooth hood. Its front edge runs up and back in one
// diagonal, its sides are flat, and its back falls straight to the roof.
function housing(g,m,fine) {
  const low=[[2.02,10.75,7.0],[2.02,10.75,-1.25]],side=[[1.8,12.55,5.1],[1.8,12.55,.55]],top=[[1.24,13.42,4.3],[1.24,13.42,1.45]],mid=p=>[0,p[1]+.13,p[2]];
  const on=(a,b,c,d,...o)=>armour(g,m,plane(g,a,b,c,d),...o);
  on(low[0],low[1],side[0],side[1],[0,1],[[.5]],{fine,tones:{'0,0':second}});
  on(side[0],side[1],top[0],top[1],[0,1],[[.55]],{fine});
  on(top[0],top[1],mid(top[0]),mid(top[1]),[0,1],[[.5]],{fine});
  const back=p=>[0,p[1]+(p===top[1]?.13:0),p[2]];
  on(low[1],back(low[1]),side[1],back(side[1]),[0,1],[[]],{fine});
  on(side[1],back(side[1]),top[1],back(top[1]),[0,1],[[]],{fine});
  // The front edge turns in to the hood, so no slit opens between them.
  const ring=[low[0],side[0],top[0],mid(top[0])],into=([x,y,z])=>[x*.88,y-.12,z-.15];
  for(let i=1;i<ring.length;i++)face(g,m.edge,into(ring[i-1]),ring[i-1],into(ring[i]),ring[i],1,1,{reverse:true});
  edges(g,m.skin,[low[1],side[1],top[1],mid(top[1])],.05);
}

function tower(g,m,fine) {
  const n=fine?56:36,at=(u,v,i,j)=>onHead(u,head[j][0]),part=(mat,a,b)=>S(g,mat,n,b-a,(u,v,i,j)=>at(u,v,i,a+j),{wrap:true});
  part(m.skin,0,3);
  // A dark visor lies in the recess under the brow. It fades into the sides.
  part(m.skin,3,4);part(m.skin,4,5);part(m.skin,5,6);
  S(g,m.black,fine?24:14,1,(u,v)=>{const p=onHead(mix(-.1,.1,u),mix(11.18,11.58,v));p[2]+=.02;p[0]*=1.004;return p;});
  part(m.skin,6,12);
  // Two curved slits cut the crown over the brow.
  for(const s of sides)S(g,m.black,1,8,(u,v)=>{
    const y=mix(12.0,13.2,v),p=onHead(s*(.075-.012*v+(s>0?u-.5:.5-u)*.026*Math.sin(Math.PI*mix(.12,1,v))),y);p[2]+=.06;p[1]+=.03;return p;
  });
  // On top the slits run back as two long grooves.
  for(const s of sides)S(g,m.black,1,8,(u,v)=>{const p=onHead(s*(mix(.064,.215,v)+(s>0?u-.5:.5-u)*.014),mix(13.18,13.4,v**.7));p[1]+=.05;return p;});
  for(const s of sides)T(g,m.groove,[...Array(5)].map((_,i)=>{const p=onHead(s*mix(.135,.2,i/4),mix(11.7,12.15,i/4));p[0]*=1.004;return p;}),.05,5);
  if(fine){
    // Bare metal along the brow and its corners.
    rub(g,m,(u,v)=>{const p=onHead(mix(.15,-.15,u),11.72+v);p[2]+=.01;return p;},4.4,{clusters:15,seed:811,spread:.22,size:.1,lift:.012,unit:K,flip:true});
    for(const s of sides)rub(g,m,(u,v)=>onHead(s*.125+(v-.06)*.12,mix(12.95,11.75,u)),1.4,{clusters:5,seed:830+s*9,spread:.12,size:.09,lift:.014,unit:K});
  }
  for(const s of sides){const h=group(g,'Bridge housing');h.scale.x=s;housing(h,m,fine);}
  // A round cover lies nearly flush in the sloping back.
  const cap=group(g,'Bridge rear lens',m3([0,12.05,.1]),[.79,Math.PI,0]);
  axial(cap,m.groove,[[-.2,.98],[.03,.98],[.035,.9]].map(([z,r])=>[z*K,r*K,r*K]),fine?40:24);
  axial(cap,m.skin,[[0,.9],[.06,.9],[.1,.82],[.12,.03]].map(([z,r])=>[z*K,r*K,r*K]),fine?40:24);
}

// Round drive in the open bay between nose and wing.
function drive(g,m,fine) {
  const h=group(g,'Exposed repulsor'),n=fine?28:18,u=list=>list.map(([z,r])=>[z*K,r*K,r*K,3.75*K,2.35*K]);
  axial(h,m.skin,u([[5.05,.6],[5.1,.8],[5.3,.86],[8.2,.86],[8.45,.8],[8.65,.62],[8.7,.3]]),n);
  axial(h,m.steel,u([[4.3,.5],[5.1,.5]]),n);
  axial(h,m.skin,u([[3.6,.6],[3.18,.74],[3.2,.86],[3.4,.86],[4.3,.72],[4.35,.62]]),n,null,false);
  axial(h,m.black,u([[3.55,.62],[3.6,.62]]),n);
  for(const z of [7.6,6.0])ring(h,m.edge,[3.75*K,2.35*K,z*K],.87*K,.05*K,'z',n);
  for(const z of [7.7,5.9])box(h,m.under,m3([3.0,2.4,z]),m3([1.0,.5,.4]),2);
  for(const y of [1.75,2.95])cylinder(h,m.steel,m3([3.55,y,4.3]),.1*K,2.4*K,'z',.1*K,12);
  // Ribs close the front of the wing root.
  for(let i=0;i<6;i++)box(h,m.steel,m3([4.5+i*.38,1.75,2.2]),m3([.14,1.2-i*.05,.36]),1);
}

export function wideHull(g,m,fine=true) {
  const h=group(g,'Command tower');
  tower(h,m,fine);
  const rear=group(g,'Aft propulsion');
  for(const s of sides) {
    const side=group(rear,'Drive armor');side.scale.x=s;
    flank(side,m,s,fine);
    drive(side,m,fine);
    services(side,m);
    // Lift pads carry the wings as well as the spine.
    for(const [x,z] of [[1.3,11.4],[1.3,6.6],[4.9,-.6],[4.9,-5.4],[4.9,-10.4],[1.2,-3],[1.2,-8]])
      axial(group(side,'Lift pad',m3([x,.95,z]),[Math.PI/2,0,0]),m.under,[[-.1,.8],[.4,.8],[.55,.66],[.56,.4]].map(r=>r.map(n=>n*K)),fine?24:16);
  }
  return h;
}
