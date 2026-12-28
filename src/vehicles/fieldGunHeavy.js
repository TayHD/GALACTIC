import {Euler,Quaternion,Vector3} from 'three';
import {group,box,cylinder,ring,tube,sides,tau,mix} from '../model/geometry.js';
import {axial,bar,metal,shaft,strut,tooling} from '../machines/hardware.js';
import {facets} from '../machines/sheet.js';
import {turned} from '../props/fabrication.js';
import {displayScale} from '../model/vehicleScale.js';
import {rivet} from './chassis.js';
import {grille,leaf} from './jugFit.js';
import {bore,gunMeters} from './fieldGun.js';
import {walkerMeters} from './atteFrame.js';
import {onPlane,outlineOf,shrink,slab} from './slab.js';
import {cloud,patch,soiled,scorched,rubbed,weather} from './weather.js';
import {settle,shear,tear,tornRing} from './atteDamage.js';
import {bite,curl,hit as wound} from './bite.js';
import {faceOf} from './dress.js';

// J-1 proton cannon on its four legs. Points are in metres, in the space of
// their joint. The head turns and the tube elevates about one point, 2.08 m
// up, and shots leave 2.36 m down the bore, as on the dug-in gun.
const u=v=>v/gunMeters,at=(...p)=>p.map(u);
export const height=bore.pivot*gunMeters;
const display=1.9;
const steel=0x6b7177,plateSteel=0x7b8288,blue=0x37506f;

function materials(m,wreck) {
  tooling(m,steel,plateSteel,0x23262a,.36);
  const as=(mat,matter)=>{mat.userData.matter=matter;return mat;};
  const paint=(name,color,wear,matter='paint')=>{
    const mat=as(metal(name,color,.5,.3,wear),matter);
    mat.vertexColors=true;
    return mat;
  };
  m.skin=paint('Hull enamel',steel,1);
  m.edge=paint('Weathered enamel',plateSteel,1.1);
  m.band=paint('Separatist blue',blue,1.1,'coat');
  m.barrel=as(metal('Gun steel',0x868e95,.42,.66,1),'cast');
  m.bearing=as(metal('Worn grey casting',0x90959a,.46,.6,1.1),'cast');
  m.gun=as(metal('Dark gun casting',0x3b3e43,.42,.6,.9),'cast');
  m.rubbed=as(metal('Rubbed steel',0xc9cdd1,.34,.8,.6),'steel');
  m.copper=metal('Oxidised line',0x5a4234,.5,.48,1.1);
  m.under=as(metal('Shell underlayer',0x1b1d20,.85,.12,.8),'recess');
  m.black=as(metal('Dark opening',0x0c0d0f,.9,.05,.2),'recess');
  m.deck=as(metal('Nonskid deck',0x3c3e42,.88,.12,1.1),'recess');
  m.pad=metal('Rubber seat pad',0x24262a,.84,.02,.7);
  m.screen=metal('Target screen',0xe58a35,.33,.12,.14,0xf07a1c);
  m.eye=metal('Red optic',0x9c1410,.24,.2,0,0x7a0c06);
  m.bolt=m.bearing;
  m.char=as(metal('Charred steel',0x1b1918,.93,.14,1.2),'recess');
  m.scorch=as(metal('Heat scorched steel',0x3b3431,.7,.5,1.1),'cast');
  if(wreck) {
    for(const key of ['barrel','bearing','gun','rubbed','copper','deck','pad'])m[key].color.multiplyScalar(.42);
    m.eye=m.screen=m.amber=as(metal('Burnt out optics',0x0b0a0a,.8,.05,0),'recess');
  }
}
// What a hit took away. Keys are side, strip and segment of the hood.
const rnd=(i,k)=>cloud(i*7.31+k*3.7,k*5.13+.4,i*.77+.2);
const losses={
  ready:{gone:[],torn:[],prongs:[]},
  damaged:{gone:[],torn:['-1 1 0'],prongs:['-1 1'],gash:'-1 0 2'},
  wreck:{gone:['0 0 1','0 0 2','1 0 1','1 0 2','1 1 2'],torn:['1 1 1','-1 1 0','0 0 0','1 0 3'],prongs:['-1 1','1 0'],gash:'-1 0 2'}
};

// One plate in metres with a hairline around it. Holes are cut to its back.
function plate(g,mat,points,behind,{depth=.05,face=.008,bevel=.006,seam=.003,back=false,holes=[],cuts=[]}={}) {
  const shape=outlineOf(points.map(p=>at(...p)),at(...behind));
  slab(g,mat,shrink(shape,u(seam)),{depth:u(depth),bevel:u(bevel),lift:u(face-depth),float:.25,back,
    holes:[...holes.map(r=>r.map(p=>at(...p))),...cuts].map(r=>onPlane(shape,r))});
  return shape;
}
const prism=(g,mat,line,x0,x1)=>facets(g,mat,[x0,x1].map(x=>line.map(([z,y])=>at(x,y,z))));
const inset=(points,k)=>{
  const c=points.reduce((a,p)=>a.map((v,i)=>v+p[i]/points.length),[0,0,0]);
  return points.map(p=>p.map((v,i)=>mix(v,c[i],k)));
};

// Ridge of the hood from the brow to the stern, [z, y] over the bore. Its
// strips lie inward of this line, so they nest like ribs around the stern.
const ridge=[[.92,.72],[.25,.77],[-.40,.75],[-.78,.55],[-1.0,.18],[-1.06,-.30]];
const normals=ridge.map((_,i)=>{
  const n=(a,b)=>{const [z,y]=[a[0]-b[0],a[1]-b[1]],l=Math.hypot(z,y);return [-y/l,z/l];};
  const list=[i&&n(ridge[i-1],ridge[i]),i<ridge.length-1&&n(ridge[i],ridge[i+1])].filter(Boolean);
  const s=list.reduce((a,b)=>[a[0]+b[0],a[1]+b[1]],[0,0]),k=list.length/(s[0]**2+s[1]**2);
  return s.map(v=>v*k);
});
// Point of the hood: station, half width and depth under the ridge.
const lie=(i,x,d)=>{
  const [z,y]=ridge[i],[a,b]=normals[i];
  return [x,y-b*d,z-a*d];
};
// The rear part of a plate [front, front, rear, rear], broken off in teeth.
const broken=([a,b,c,d],seed)=>{
  const l=(p,q,k)=>p.map((v,i)=>mix(v,q[i],k)),n=6;
  return [c,d,...Array.from({length:n+1},(_,i)=>{
    const across=i/n,back=mix(.22,.62,rnd(i*.45,seed))+.12*rnd(i,seed+3),slip=(rnd(i,seed+9)-.5)*.1;
    return l(l(a,d,back),l(b,c,back),i&&i<n?across+slip:across);
  })];
};
const strips=[[.215,.012,.475,.17],[.485,.215,.615,.46]];
const width=i=>[1,1,1,.985,.95,.92][i];

function hood(head,m,c) {
  const g=group(head,'Gun hood'),core=[0,-.2,-.1],loss=losses[c.condition]??losses.ready,wreck=c.condition==='wreck';
  // Bent hoops show wherever the plates over them are gone.
  if(wreck)for(const i of [1,2,3])for(const s of sides) {
    const p=[[0,.07],[.2,.07],[.46,.21],[.59,.48]].map(([x,d])=>{const q=lie(i,x,d);return at(q[0]*s,q[1]-(s>0&&i===2?.05:0),q[2]);});
    for(let j=0;j<3;j++)bar(g,(i+j)%2?m.char:m.scorch,p[j],p[j+1],8,6,1,[0,0,1]);
  }
  // Top strip in one width, open over the raised tube. Exhaust below it.
  for(let i=0;i<4;i++) {
    const front=i?ridge[i]:[.60,mix(ridge[0][1],ridge[1][1],.48)];
    const row=(q,j,x,d)=>i||j?lie(j,x*width(j),d):[x,q[1]-d,q[0]];
    const quad=(x,d)=>[row(front,i,x,d),row(front,i,-x,d),lie(i+1,-x*width(i+1),d),lie(i+1,x*width(i+1),d)];
    if(loss.gone.includes('0 0 '+i))continue;
    const q=quad(.205,0);
    plate(g,m.skin,loss.torn.includes('0 0 '+i)?broken([q[3],q[2],q[1],q[0]],4):q,core,{back:wreck});
    plate(g,m.under,quad(.23,.055),core,{depth:.02,back:true,seam:0});
  }
  for(const s of sides) {
    const w=group(g,s>0?'Port ribs':'Starboard ribs');w.scale.x=s;
    strips.forEach(([x0,d0,x1,d1],k)=>{
      for(let i=0;i<5-k;i++) {
        // The outer rib stops short, so the stern shows its machinery.
        const q=j=>width(j),a=lie(i,x0*q(i),d0),b=lie(i,x1*q(i),d1),c=lie(i+1,x1*q(i+1),d1),d=lie(i+1,x0*q(i+1),d0);
        const id=s+' '+k+' '+i,torn=loss.torn.includes(id);
        if(loss.gone.includes(id))continue;
        const louver=k===0&&i===1,cell=(u0,u1,v0,v1)=>[[u0,v0],[u0,v1],[u1,v1],[u1,v0]].map(([p,r])=>[0,1,2].map(n=>mix(mix(a[n],b[n],r),mix(d[n],c[n],r),p)));
        const hole=louver?cell(.3,.74,.24,.76):null;
        const flank=faceOf([b,c,d,a].map(p=>at(...p)),[1,.6,0],0),hit=loss.gash===id&&[.5,.5,wreck?.24:.2,wreck?8:5,.35,1.35];
        const shape=plate(w,k?m.edge:m.skin,torn?broken([a,b,c,d],i+k*3+s):[a,b,c,d],core,{holes:hole?[hole]:[],cuts:hit?[tornRing(flank,hit)]:[],depth:louver?.07:.05,back:torn});
        if(hit)tear(w,m,flank,hit);
        if(torn&&i===0)continue;
        if(hole)grille(w,m,shape,hole.map(p=>at(...p)),7);
        plate(w,m.under,[lie(i,(x0-.03)*q(i),d0+.055),lie(i,(x1-.01)*q(i),d1+.055),lie(i+1,(x1-.01)*q(i+1),d1+.055),lie(i+1,(x0-.03)*q(i+1),d0+.055)],core,{depth:.02,back:true,seam:0});
        const face=faceOf([a,b,c,d].map(p=>at(...p)),[1,.6,0],u(.008));
        if(!k&&i===0&&!wreck)patch(w,m.band,m.skin,face,[[.0,1,0],[.0,0,0],[.36,0,1],[.36,1,0]],{seed:s>0?3:8,ragged:9,step:5,lift:.5});
        for(const v of [.12,.88])for(const t of i<3?[.07,.93]:[.12])rivet(w,m,face.at(t,v,.6),1.7,'y');
      }
      // Two prongs run on past the brow, thinner and set under the strip.
      if(loss.prongs.includes(s+' '+k))return;
      const a=lie(0,x0+.012,d0+.03),b=lie(0,x1-.012,d1+.03),reach=k?.16:.21;
      const tip=p=>[p[0],p[1]-reach*.22,p[2]+reach];
      // A hit has thrown the upper port prong up and out.
      const kink=c.condition==='damaged'&&s>0&&!k,hang=kink?group(w,'Bent prong',at(...a),[-.75,.1,.42]):w;
      if(kink)hang.position.sub(new Vector3(...at(...a)).applyEuler(hang.rotation)).add(new Vector3());
      plate(hang,k?m.edge:m.skin,[a.map((v,n)=>n===2?v-.05:v),b.map((v,n)=>n===2?v-.05:v),b.map((v,n)=>n===2?v+.05:v),tip(a)],core,{depth:.026,back:true,face:0});
      // Struts that carry the prongs from below.
      bar(w,m.gun,at(mix(a[0],b[0],.4),mix(a[1],b[1],.4)-.045,.62),at(mix(a[0],b[0],.4),mix(a[1],b[1],.4)-.06,a[2]+reach*.5),5,5,.8,[0,1,0]);
    });
    // Ribs end in a dark foot that is bolted to the casemate.
    for(const [z,y] of [[.35,.18],[-.28,.18]])bar(w,m.gun,at(.47,y,z),at(.57,y+.1,z),10,8,1,[0,0,1]);
  }
  if(!wreck)crestOn(g,m);
}
// Aiming crest: a low wedge with a slotted flank and the sight in its nose.
function crestOn(g,m) {
  const crest=group(g,'Crest housing'),line=[[-.68,.62],[-.68,.88],[-.62,.895],[-.18,.90],[.27,.80],[.27,.75]];
  prism(crest,m.under,inset(line.map(([z,y])=>[0,y,z]),.06).map(([,y,z])=>[z,y]),-.10,.10);
  for(const s of sides) {
    const w=group(crest,'Crest flank');w.scale.x=s;
    const slot=[[.112,.785,-.56],[.112,.785,-.16],[.112,.855,-.16],[.112,.855,-.56]];
    const shape=plate(w,m.skin,line.map(([z,y])=>[.112,y,z]),[0,.78,-.3],{depth:.065,holes:[slot]});
    grille(w,m,shape,slot.map(p=>at(...p)),3);
  }
  for(let i=1;i<4;i++) {
    const [a,b]=[line[i],line[i+1]];
    plate(crest,i===3?m.edge:m.skin,[[.115,a[1],a[0]],[-.115,a[1],a[0]],[-.115,b[1],b[0]],[.115,b[1],b[0]]],[0,.8,-.3],{depth:.03});
  }
  plate(crest,m.edge,[[.115,.62,-.68],[-.115,.62,-.68],[-.115,.88,-.68],[.115,.88,-.68]],[0,.8,-.3],{depth:.03});
  return crest;
}

function casemate(head,m,c) {
  const hit=c.condition!=='ready'&&c.condition!==undefined,wreck=c.condition==='wreck';
  const h=group(head,'Gun casemate');
  // Dark box around the breech, open in front for the travel of the tube.
  box(h,m.under,at(0,-.63,-.12),at(.94,.06,1.2),1);
  box(h,m.under,at(0,-.24,-.78),at(.86,.84,.14),2);
  for(const s of sides) {
    box(h,m.under,at(s*.445,-.17,-.12),at(.05,.92,1.28),1);
    const w=group(h,s>0?'Port wall':'Starboard wall');w.scale.x=s;
    const x=.515,back=[0,-.2,0];
    const rect=(z0,z1,y0,y1)=>[[x,y0,z0],[x,y0,z1],[x,y1,z1],[x,y1,z0]];
    const vents=rect(-.70,-.50,-.52,-.30);
    let shape=plate(w,m.skin,[[x,-.66,-.78],[x,-.66,-.43],[x,.24,-.43],[x,.24,-.62],[x,-.12,-.78]],back,{depth:.07,holes:s>0?[]:[vents]});
    if(s<0)grille(w,m,shape,vents.map(p=>at(...p)),5);
    const door=rect(-.30,.22,-.52,-.02),low=rect(-.3,.22,.05,.2);
    shape=plate(w,m.skin,rect(-.43,.34,-.66,.3),back,{depth:.07,holes:s>0?[]:[door,low]});
    if(s<0){leaf(w,m,shape,door.map(p=>at(...p)));grille(w,m,shape,low.map(p=>at(...p)),3);}
    plate(w,m.edge,rect(.34,.52,-.66,.38),back,{depth:.07});
    // Front cheeks beside the slot of the tube.
    plate(w,m.edge,[[.255,-.66,.525],[.255,.42,.525],[x,.38,.525],[x,-.66,.525]],[0,-.2,0],{depth:.07});
    plate(w,m.gun,[[.25,-.62,.52],[.25,-.62,.3],[.25,.42,.3],[.25,.42,.52]],[.4,-.2,.4],{depth:.03,back:true});
    for(const [z,y] of [[.38,-.6],[.38,.32],[.48,-.6],[.48,.32]])rivet(w,m,at(.523,y,z),2.4,'x');
    // Red optic in a deep hood, one at each lower corner.
    const loose=hit&&!wreck&&s<0,e=group(w,'Optic',loose?at(.42,-.64,.58):at(.39,-.44,.52),loose?[.95,.3,.35]:undefined);
    cylinder(e,m.gun,at(0,0,.05),u(.1),u(.14),'z',u(.1),28);
    ring(e,m.bearing,at(0,0,.12),u(.088),u(.014),'z',30);
    cylinder(e,hit&&s<0?m.black:m.eye,at(0,0,.112),u(.078),u(.02),'z',u(.07),28);
    box(e,m.gun,at(0,0,.126),at(.012,.15,.012),.6);
    box(e,m.edge,at(0,.09,.09),at(.2,.03,.2),2);
    tube(w,m.gun,[at(.46,-.5,.54),at(.5,-.6,.6),at(.4,-.68,.56),at(.3,-.68,.42)],3.4,false,8);
  }
  // Below the brow a cross beam ties the cheeks together.
  box(h,m.gun,at(0,-.62,.50),at(.5,.1,.08),2);
  // Stern: round exhaust between the ribs and two feed pipes.
  const e=group(h,'Exhaust port',at(0,-.06,-.9),[0,Math.PI,0]);
  cylinder(e,m.gun,at(0,0,.06),u(.23),u(.14),'z',u(.21),8);
  turned(group(e,'Exhaust lip',at(0,0,.12),[Math.PI/2,0,0]),m.bearing,[[u(.19),0],[u(.18),u(.06)],[u(.13),u(.06)],[u(.12),0]],32);
  cylinder(e,m.black,at(0,0,.125),u(.13),u(.01),'z',u(.13),28);
  for(let i=-2;i<=2;i++)box(e,m.gun,at(0,i*.045,.16),at(.23-Math.abs(i)*.03,.014,.03),.6);
  for(const s of sides)tube(h,s>0?m.copper:m.gun,[at(s*.16,-.34,-.9),at(s*.2,-.46,-.98),at(s*.34,-.5,-.94),at(s*.42,-.5,-.78)],5,false,10);
  plate(h,m.edge,[[-.42,-.66,-.91],[.42,-.66,-.91],[.42,-.34,-.91],[-.42,-.34,-.91]],[0,-.4,0],{depth:.03});
  loader(h,m,wreck);
  charger(h,m);
  // Loose cables hang from the shot side.
  if(hit)for(let i=0;i<3;i++)tube(h,i%2?m.copper:m.gun,[at(-.44,.3-i*.03,.42-i*.1),at(-.58,.2,.46-i*.12),at(-.62-i*.02,-.05-i*.08,.44-i*.13),at(-.57,-.22-i*.1,.47-i*.15)],2.4,false,7);
}

// Dished loading wheel on the port flank with its crank arm.
function loader(h,m,wreck) {
  const g=group(h,'Drum rim',at(.52,-.2,-.07),[0,0,-Math.PI/2]),r=.345;
  const row=list=>list.map(([q,x])=>[u(q),u(x)]);
  turned(g,m.edge,row([[r,0],[r,.09],[r-.04,.13],[r-.09,.135]]),56);
  turned(g,m.skin,row([[r-.095,.13],[.17,.095]]),56);
  turned(g,m.edge,row([[.17,.095],[.165,.12],[.115,.12],[.1,.05]]),40);
  cylinder(g,m.black,at(0,.045,0),u(.105),u(.01),'y',u(.105),32);
  cylinder(g,m.gun,at(0,.065,0),u(.05),u(.05),'y',u(.045),6);
  for(let i=0;i<12;i++) {
    const a=(i+.5)*tau/12;
    rivet(g,m,at(Math.cos(a)*(r-.065),.137,Math.sin(a)*(r-.065)),2.6,'y');
    if(i%2)continue;
    const f=group(g,'Wheel slot',[0,0,0],[0,i*tau/12,0]);
    box(f,m.black,at(.215,.107,0),at(.075,.012,.03),.6,[0,0,-.42]);
  }
  const a=[.70,.17,-.40],b=wreck?[.72,-.42,-.32]:[.70,-.15,.10];
  bar(h,m.skin,at(...a),at(...b),u(.1),u(.05),3,[1,0,0]);
  bar(h,m.edge,at(a[0]+.02,a[1]-.05,a[2]+.08),at(b[0]+.02,b[1]+.05,b[2]-.08),u(.045),u(.03),1.5,[1,0,0]);
  for(const p of [a,b]) {
    cylinder(h,m.bearing,at(...p),u(.062),u(.085),'x',u(.062),28);
    cylinder(h,m.gun,at(p[0]+.046,p[1],p[2]),u(.03),u(.02),'x',u(.026),6);
  }
  shaft(h,m.gun,at(.5,a[1],a[2]),at(...a),u(.045),u(.045),20);
  if(!wreck)shaft(h,m.gun,at(.6,b[1],b[2]),at(...b),u(.035),u(.035),20);
  tube(h,m.gun,[at(.64,.16,-.44),at(.62,.10,-.58),at(.61,-.2,-.60),at(.58,-.38,-.64),at(.5,-.42,-.72)],5.5,false,10);
  tube(h,m.copper,[at(.54,.0,-.52),at(.57,-.2,-.54),at(.56,-.5,-.5),at(.52,-.62,-.4)],3,false,8);
}
// A charge bottle in clamps along the starboard flank.
function charger(h,m) {
  const g=group(h,'Charge rack');
  const y=-.595,x=-.585;
  cylinder(g,m.bearing,at(x,y,-.05),u(.062),u(.62),'z',u(.062),28);
  for(const z of [-.27,.17])cylinder(g,m.gun,at(x,y,z),u(.07),u(.05),'z',u(.07),28);
  cylinder(g,m.copper,at(x,y,.29),u(.04),u(.08),'z',u(.03),20);
  tube(g,m.gun,[at(x,y,.32),at(x+.01,y+.03,.42),at(-.54,y+.12,.44),at(-.5,y+.16,.44)],3.4,false,8);
  for(const z of [-.27,.17])bar(g,m.gun,at(-.5,-.56,z),at(-.6,-.52,z),u(.05),u(.03),1,[0,0,1]);
  const a=faceOf([[-.52,.24,-.42],[-.52,.24,.33],[-.52,.3,.33],[-.52,.3,-.42]].map(p=>at(...p)),[-1,0,0]);
  tube(g,m.bearing,[a.at(.1,.4,2),a.at(.14,.4,9),a.at(.86,.4,9),a.at(.9,.4,2)],2.4,false,8);
}

function gunTube(head,m) {
  const g=group(head,'Gun tube');
  // Breech inside the casemate, short enough to swing between roof and floor.
  box(g,m.gun,at(0,0,-.13),at(.36,.32,.66),6);
  box(g,m.bearing,at(0,.165,-.13),at(.2,.03,.5),2);
  cylinder(g,m.bearing,at(0,0,-.49),u(.14),u(.08),'z',u(.12),32);
  for(const s of sides)cylinder(g,m.bearing,at(s*.21,0,0),u(.11),u(.09),'x',u(.11),32);
  axial(g,m.gun,[[u(.18),u(.15)],[u(.62),u(.15)]],40);
  // Fluted collar between two octagonal bands.
  const collar=group(g,'Fluted collar');
  axial(collar,m.gun,[[u(.56),u(.172)],[u(.92),u(.172)]],48);
  for(let i=0;i<20;i++) {
    const f=group(collar,'Flute',[0,0,0],[0,0,(i+.5)*tau/20]);
    box(f,m.barrel,at(0,.175,.735),at(.03,.03,.29),1.2);
  }
  const eight=(r,z)=>Array.from({length:8},(_,i)=>{const a=(i+.5)*tau/8,q=r/Math.cos(tau/16);return at(Math.cos(a)*q,Math.sin(a)*q,z);});
  facets(collar,m.barrel,[eight(.186,.545),eight(.194,.555),eight(.194,.595),eight(.186,.605)]);
  facets(collar,m.barrel,[eight(.186,.865),eight(.194,.875),eight(.194,.93),eight(.178,.96)]);
  const sleeve=group(g,'Barrel sleeve');
  axial(sleeve,m.barrel,[[u(.94),u(.172)],[u(1.30),u(.169)]],56);
  axial(sleeve,m.gun,[[u(1.29),u(.162)],[u(1.32),u(.162)]],48);
  axial(sleeve,m.barrel,[[u(1.31),u(.168)],[u(1.97),u(.16)]],56);
  for(let i=0;i<8;i++) {
    const a=(i+.5)*tau/8;
    rivet(sleeve,m,at(Math.cos(a)*.17,Math.sin(a)*.17,1.26),1.8,Math.abs(Math.cos(a))>.8?'x':'y');
  }
  // Octagonal nut and a plain nozzle with a deep bore.
  const nut=group(g,'Muzzle ring');
  facets(nut,m.barrel,[eight(.166,1.95),eight(.196,1.985),eight(.196,2.07),eight(.168,2.105)]);
  const nose=group(g,'Nozzle',[0,0,0],[Math.PI/2,0,0]);
  turned(nose,m.barrel,[[.15,2.09],[.15,2.33],[.138,2.36],[.112,2.36],[.104,2.34]].map(p=>p.map(u)),48);
  turned(nose,m.black,[[.104,2.34],[.1,1.9]].map(p=>p.map(u)),40);
  cylinder(g,m.black,at(0,0,1.9),u(.1),u(.01),'z',u(.1),32);
  return g;
}

// One leg along local +Z. A cast housing, a slim arm, a split greave over
// the knee and a foot with four toes.
export const legs={hip:.40,knee:[1.62,1.09],ankle:[1.70,.17],angle:tau/8,top:1.28};
function leg(root,m,angle,{bare=false,sheared=false,hip,tilt=0}={}) {
  const base=group(root,'Mount leg',[0,0,0],[0,angle,0]),[kz,ky]=legs.knee,[az,ay]=legs.ankle;
  // The arm swings at the hip and the rest of the leg at the knee.
  const arm=group(base,'Leg arm'),g=group(base,'Lower leg');
  const block=(mat,rows)=>facets(arm,mat,rows.map(([z,y,w,t,c=.03])=>[[w-c,t],[w,t-c],[w,-t+c],[w-c,-t],[-w+c,-t],[-w,-t+c],[-w,t-c],[-w+c,t]].map(([x,k])=>at(x,y+k,z))));
  block(m.skin,[[.36,1.13,.14,.115],[.98,1.10,.14,.13],[1.07,1.10,.115,.10]]);
  block(m.gun,[[1.0,1.10,.08,.07,.015],[1.36,1.10,.075,.065,.015]]);
  block(m.edge,[[1.32,1.10,.08,.075,.02],[1.58,1.09,.075,.07,.02]]);
  for(const s of sides) {
    // Sunk panel and pivot cap on each cheek of the housing.
    const w=group(arm,'Housing cheek');w.scale.x=s;
    plate(w,m.edge,[[.14,1.05,.46],[.14,1.05,.80],[.14,1.18,.80],[.14,1.2,.46]],[0,1.1,.6],{depth:.02,face:.012});
    cylinder(w,m.bearing,at(.145,1.10,.94),u(.095),u(.03),'x',u(.08),28);
    cylinder(w,m.gun,at(.165,1.10,.94),u(.05),u(.02),'x',u(.04),6);
  }
  tube(arm,m.copper,[at(.05,1.21,.5),at(.05,1.25,.7),at(.04,1.22,1.0),at(.05,1.17,1.3)],2.8,false,8);
  // Knee, shin and ankle.
  cylinder(g,m.bearing,at(0,ky,kz),u(.085),u(.32),'x',u(.085),32);
  bar(g,m.gun,at(0,ky,kz),at(0,.74,kz+.03),u(.13),u(.12),3,[0,0,1]);
  const shin=(y,w,t,z)=>[[-w,z-t],[w,z-t],[w,z+t*.4],[w*.5,z+t],[-w*.5,z+t],[-w,z+t*.4]].map(([x,q])=>at(x,y,q));
  facets(g,m.skin,[shin(.74,.14,.105,kz+.03),shin(.69,.155,.12,kz+.035),shin(.28,.095,.085,kz+.07)]);
  cylinder(g,m.bearing,at(0,.77,kz+.02),u(.075),u(.24),'x',u(.075),28);
  cylinder(g,m.bearing,at(0,ay+.03,az),u(.065),u(.17),'x',u(.065),28);
  bar(g,m.gun,at(0,.34,kz+.07),at(0,ay,az),u(.09),u(.09),2,[0,0,1]);
  // Ram from the arm to the shin and two rods down to the toes.
  if(!hip)strut(base,m,at(0,1.05,1.12),at(0,.52,kz-.05),u(.026),.42,m.gun);
  for(const s of sides)shaft(g,m.rubbed,at(s*.075,.46,kz+.12),at(s*.12,.1,az+.12),u(.011),u(.011),10);
  // Split greave. Each half has a ridge from its shoulder down both faces.
  for(const s of sides) {
    if(bare&&s>0)continue;
    const h=group(g,'Split greave');h.scale.x=s;
    const cut=(y,x0,x1,z0,z1)=>[[x0,z0],[x1,z0-.0],[x1,mix(z0,z1,.45)],[mix(x0,x1,.42),z1],[x0,z1-.01]].map(([x,z])=>at(x,y,z));
    facets(h,m.under,[cut(legs.top-.02,.037,.105,kz-.06,kz+.0),cut(1.03,.037,.215,kz-.01,kz+.195),cut(.62,.037,.11,kz+.05,kz+.145)]);
    const a=cut(legs.top,.024,.122,kz-.085,kz+.015).map(p=>p.map(v=>v*gunMeters)),b=cut(1.03,.024,.24,kz-.03,kz+.225).map(p=>p.map(v=>v*gunMeters)),c=cut(.60,.024,.125,kz+.03,kz+.17).map(p=>p.map(v=>v*gunMeters));
    for(const i of [1,2,3])for(const [p,q,mat] of [[a,b,m.skin],[b,c,m.edge]])plate(h,mat,[p[i],p[i+1],q[i+1],q[i]],[.06,mix(p[i][1],q[i][1],.5),kz-.2],{depth:.02,face:0,bevel:.004,seam:.002,back:true});
    plate(h,m.edge,[a[0],a[1],a[2],a[3],a[4]],[.05,1,kz],{depth:.02,face:0,seam:.002});
    plate(h,m.gun,[c[0],c[1],c[2],c[3],c[4]],[.05,1,kz],{depth:.02,face:0,seam:.002});
    rivet(h,m,at(.17,1.03,kz+.17),2.6,'z');
  }
  const foot=group(g,'Claw foot',at(0,0,az));
  facets(foot,m.gun,[[.02,.13],[.09,.11],[.15,.07]].map(([y,r])=>Array.from({length:8},(_,i)=>{const a=(i+.5)*tau/8;return at(Math.cos(a)*r,y,Math.sin(a)*r);})));
  for(const t of [-.95,0,.95,Math.PI]) {
    const toe=group(foot,'Toe',[0,0,0],[0,t,0]),k=t>3?.72:1;
    const cut=(z,w,y)=>[[-w,-.01],[w,-.01],[w,y*.45],[w*.45,y],[-w*.45,y],[-w,y*.45]].map(([x,q])=>at(x,q,z*k));
    facets(toe,m.skin,[cut(.07,.055,.095),cut(.17,.062,.085),cut(.31,.018,.02)]);
    rivet(toe,m,at(0,.088,.13*k),2.4,'y');
  }
  if(hip)collapse(base,arm,g,m,{hip,tilt,sheared});
}
// Lay a leg down: the hip has dropped to [z, y], the foot stays flat on the
// ground and the knee stands up. A sheared leg ends in a stub at the knee.
const swing=(part,[z,y],to,angle)=>{
  const q=new Quaternion().setFromEuler(new Euler(angle,0,0));
  part.quaternion.copy(q);
  part.position.set(...at(0,to[1],to[0])).sub(new Vector3(...at(0,y,z)).applyQuaternion(q));
};
function collapse(base,arm,lower,m,{hip,tilt,sheared}) {
  const root=[.36,1.13],[kz,ky]=legs.knee,span=Math.hypot(kz-root[0],ky-root[1]),rest=Math.atan2(ky-root[1],kz-root[0]);
  const high=sheared?.36:ky*Math.cos(tilt)+.03,lift=Math.asin(Math.max(-1,Math.min(1,(high-hip[1])/span)));
  const knee=[hip[0]+Math.cos(lift)*span,high];
  swing(arm,root,hip,rest-lift);
  if(!sheared)return swing(lower,[kz,ky],knee,tilt);
  // Off at the knee. It lies on its side a little way out.
  lower.position.set(...at(0,0,0));
  const from=at(0,ky,kz),h=group(base,'Broken leg');
  shear(base.parent,h,m,[lower],from,[.55,.4,2.05].map(v=>v*walkerMeters/gunMeters),.9);
  h.getObjectByName('Sheared stub').position.set(...at(0,knee[1],knee[0]));
}

// The wreck rests on its hub, nose down and leaning to the lost leg.
export const slump={pitch:.15,roll:-.13};
function mount(root,m,c) {
  const mounted=group(root,'Gun mount'),g=group(mounted,'Gun hub'),wreck=c.condition==='wreck';
  const plan=(r,y,c=.16)=>[[r-c,r],[r,r-c],[r,-r+c],[r-c,-r],[-r+c,-r],[-r,-r+c],[-r,r-c],[-r+c,r]].map(([x,z])=>at(x,y,z));
  facets(g,m.under,[plan(.40,.94),plan(.48,1.0),plan(.48,1.26),plan(.44,1.28)]);
  for(let i=0;i<4;i++) {
    const f=group(g,'Frame side',[0,0,0],[0,i*tau/4,0]);
    plate(f,m.skin,[[-.31,1.02,.49],[.31,1.02,.49],[.31,1.24,.49],[-.31,1.24,.49]],[0,1.1,0],{depth:.03});
    if(i%2)for(const x of [-.17,0,.17])box(f,m.gun,at(x,1.13,.505),at(.1,.12,.02),1);
  }
  // Turning ring with a toothed race.
  cylinder(g,m.gun,at(0,1.33,0),u(.45),u(.12),'y',u(.45),56);
  cylinder(g,m.bearing,at(0,1.305,0),u(.5),u(.045),'y',u(.49),56);
  for(let i=0;i<40;i++) {
    const f=group(g,'Turning gear',[0,0,0],[0,i*tau/40,0]);
    box(f,m.bearing,at(0,1.355,.455),at(.035,.045,.03),.8);
  }
  // Paired charge cylinders under the chin.
  for(const s of sides)for(const y of [1.0,1.16]) {
    cylinder(g,m.gun,at(s*.13,y,.58),u(.075),u(.22),'z',u(.075),28);
    ring(g,m.bearing,at(s*.13,y,.69),u(.062),u(.012),'z',28);
    cylinder(g,m.black,at(s*.13,y,.688),u(.056),u(.01),'z',u(.05),24);
    cylinder(g,m.bearing,at(s*.13,y,.695),u(.022),u(.02),'z',u(.018),12);
  }
  const place=new Quaternion();
  if(wreck) {
    g.rotation.set(slump.pitch,0,slump.roll);
    settle(root,g,u(.04));
    place.copy(g.quaternion);
  }
  for(let i=0;i<4;i++) {
    const a=legs.angle+i*tau/4;
    if(!wreck){leg(mounted,m,a,{bare:c.condition==='damaged'&&i===3});continue;}
    const p=new Vector3(...at(Math.sin(a)*.36,1.13,Math.cos(a)*.36)).applyQuaternion(place).add(g.position).multiplyScalar(gunMeters);
    leg(mounted,m,a,{bare:i===3,sheared:i===0,hip:[p.x*Math.sin(a)+p.z*Math.cos(a),p.y],tilt:[0,.12,-.1,.16][i]});
  }
  const deck=station(mounted,m);
  // The tail jacks still stand while the booms have gone down with the hub.
  if(wreck) {
    const q=new Quaternion().setFromEuler(new Euler(.37,0,-.05)),back=new Vector3(...at(0,0,-2.24));
    deck.quaternion.copy(q);
    deck.position.copy(back).sub(back.clone().applyQuaternion(q));
  }
  return g;
}

// Gunner's deck on two booms, with the seat and the fire control where the
// operator already sits. Nothing may stand between the side rails.
function station(root,m) {
  const g=group(root,'Crew station');
  for(const s of sides) {
    bar(g,m.skin,at(s*.27,1.08,-.42),at(s*.27,.77,-1.36),u(.1),u(.12),3,[0,1,0]);
    bar(g,m.gun,at(s*.36,.765,-1.3),at(s*.36,.765,-2.32),u(.07),u(.08),2,[0,1,0]);
    // Jack with a spade at the tail.
    strut(g,m,at(s*.36,.74,-2.18),at(s*.36,.05,-2.24),u(.034),.45,m.gun);
    cylinder(g,m.gun,at(s*.36,.03,-2.24),u(.12),u(.05),'y',u(.09),8);
    bar(g,m.gun,at(s*.36,.70,-2.16),at(s*.36,.72,-1.6),u(.03),u(.03),1,[0,1,0]);
    // Rail beside the seat and an armored cheek below it.
    tube(g,m.bearing,[at(s*.445,.84,-1.44),at(s*.445,1.18,-1.47),at(s*.445,1.32,-1.6),at(s*.445,1.33,-2.1),at(s*.445,1.2,-2.27),at(s*.445,.84,-2.3)],3.6,false,10);
    const w=group(g,'Seat cheek');w.scale.x=s;
    plate(w,m.skin,[[.45,.86,-1.62],[.45,.86,-2.26],[.45,1.16,-2.2],[.45,1.2,-1.72]],[0,1,-1.9],{depth:.025,back:true});
    bar(g,m.gun,at(s*.36,.6,-2.2),at(s*.24,.77,-1.7),u(.03),u(.03),1,[0,1,0]);
  }
  bar(g,m.gun,at(-.36,.42,-2.21),at(.36,.42,-2.21),u(.035),u(.035),1);
  box(g,m.gun,at(0,.765,-1.84),at(.72,.05,.1),2);
  box(g,m.deck,at(0,.825,-1.82),at(.9,.05,1.02),2);
  for(const x of [-.36,.36])for(let j=0;j<8;j++)box(g,m.bearing,at(x,.852,-2.24+j*.115),at(.1,.008,.05),.6);
  // Boarding step behind the deck.
  tube(g,m.bearing,[at(-.16,.8,-2.3),at(-.16,.5,-2.38),at(.16,.5,-2.38),at(.16,.8,-2.3)],3.4,false,8);
  // Seat on a sprung post.
  cylinder(g,m.gun,at(0,1.07,-2.03),u(.12),u(.44),'y',u(.1),24);
  for(let j=0;j<5;j++)ring(g,m.bearing,at(0,.95+j*.055,-2.03),u(.13),u(.015),'y',28);
  box(g,m.gun,at(0,1.32,-2.03),at(.5,.09,.46),3);
  for(let j=0;j<4;j++)box(g,m.pad,at(0,1.41,-2.23+j*.115),at(.48,.09,.105),4);
  // Fire control. The grip recess faces the seat and the envelope is kept.
  prism(g,m.under,[[-1.42,.85],[-1.40,1.80],[-1.62,1.80],[-1.62,.85]],-.31,.31);
  plate(g,m.skin,[[-.33,.86,-1.395],[.33,.86,-1.395],[.33,1.34,-1.395],[-.33,1.34,-1.395]],[0,1.3,-1.6],{depth:.02});
  plate(g,m.edge,[[-.33,1.34,-1.395],[.33,1.34,-1.395],[.33,1.8,-1.395],[-.33,1.8,-1.395]],[0,1.3,-1.6],{depth:.02});
  plate(g,m.skin,[[-.33,1.8,-1.395],[.33,1.8,-1.395],[.33,1.8,-1.63],[-.33,1.8,-1.63]],[0,1.3,-1.5],{depth:.02});
  for(const s of sides) {
    const w=group(g,'Console side');w.scale.x=s;
    plate(w,m.skin,[[.325,.86,-1.4],[.325,.86,-1.63],[.325,1.8,-1.63],[.325,1.8,-1.4]],[0,1.3,-1.5],{depth:.02});
    cylinder(g,s>0?m.copper:m.edge,at(s*.3,1.69,-1.70),u(.038),u(.02),'z',u(.034),18);
  }
  for(let i=0;i<7;i++)box(g,m.gun,at(0,1.0+i*.055,-1.63),at(.48,.028,.03),1,[.3,0,0]);
  box(g,m.black,at(0,1.48,-1.64),at(.48,.13,.02),1.4);
  box(g,m.gun,at(0,1.68,-1.64),at(.75,.28,.11),4);
  box(g,m.black,at(0,1.685,-1.695),at(.46,.19,.01),1);
  box(g,m.screen,at(-.09,1.69,-1.70),at(.24,.14,.008),.6);
  for(let i=0;i<4;i++)for(let j=0;j<2;j++)box(g,(i+j)%3?m.bearing:m.amber,at(.085+i*.04,1.65+j*.065,-1.70),at(.025,.035,.01),.6);
  for(const s of sides)tube(g,m.gun,[at(s*.24,.9,-1.42),at(s*.2,.84,-1.2),at(s*.17,.98,-.8),at(s*.16,1.1,-.46)],5,false,9);
  return g;
}

// Soot, as [x, y, z, reach, drag, length] in metres over the ground.
const burns={
  damaged:[[-.4,2.66,-.5,.5,[0,.4,-1],2.2],[-.6,2.45,.6,.75,[0,.3,-1],2],[-.5,1.9,.5,.5,[0,1,-.2],1.8],[.35,2.8,.5,.42,[0,.2,-1],2]],
  wreck:[[.2,1.75,.1,.7,[0,1,-.5],1.6],[.55,1.2,.2,.5,[0,1,-.3],1.8],[-.4,1.7,-.4,.5,[0,1,-.6],1.8],[1.0,.4,1.0,.6]]
};
// Hits that an attacker sees from in front: the shoulder of the hood is
// bitten off, a hole lets the sky through the brow, one prong is bent up and
// an optic hangs from its lead. Points are in metres from the pivot.
const breaches=[
  {at:[-.64,.46,.22],r:[.37,.40,1.02],turn:[0,.06,.2],seed:4,rough:.24,peel:[.7,.7,.2]},
  {at:[-.58,.34,-.78],r:[.36,.40,.46],seed:8,rough:.26,peel:[-1,0,.2]},
  {at:[.35,.73,.52],r:[.15,.24,.24],seed:11,rough:.34,peel:[.3,.2,-1]},
  {at:[-.53,-.12,.44],r:[.13,.24,.17],seed:17,rough:.34,peel:[-.2,-1,0]}
];
function breach(head,m) {
  const hood=head.getObjectByName('Gun hood'),wall=head.getObjectByName('Starboard wall'),metre=u(1);
  for(const q of breaches) {
    const h=wound(q),s=group(head,'Torn opening');
    const edges=bite(head,[hood,wall],h,{metre,lips:[m.skin,m.edge,m.band]});
    curl(s,m,h,edges,{metre,peel:q.peel,size:.13});
  }
  // Frames that carried the lost shoulder.
  const f=group(head,'Bare frames'),p=(...q)=>at(...q);
  bar(f,m.char,p(-.24,.64,.62),p(-.50,.45,.50),8,7,1,[0,0,1]);
  bar(f,m.scorch,p(-.50,.45,.50),p(-.60,.17,.60),7,7,1,[0,0,1]);
  bar(f,m.char,p(-.26,.62,.60),p(-.44,.60,.98),7,6,1,[0,1,0]);
  // Two hoops still stand in the gap. One has lost its foot.
  for(const i of [1,2]) {
    const q=[[.16,.06],[.44,.17],[.60,.44]].map(([x,d])=>{const [a,b,z]=lie(i,x,d);return at(-a,b,z);});
    bar(f,i%2?m.scorch:m.char,q[0],q[1],7,6,1,[0,0,1]);
    if(i>1)bar(f,m.char,q[1],q[2],7,6,1,[0,0,1]);
    else bar(f,m.char,q[1],q[1].map((v,k)=>v+(q[2][k]-v)*.55+(k===2?14:0)),7,6,1,[0,0,1]);
  }
  bar(f,m.char,p(-.40,.60,.30),p(-.43,.56,-.42),6,6,1,[0,1,0]);
  tube(f,m.copper,[p(-.30,.60,.52),p(-.42,.38,.62),p(-.40,.16,.68),p(-.46,-.02,.62)],2.6,false,7);
  tube(f,m.gun,[p(-.34,.62,.46),p(-.50,.36,.56),p(-.54,.14,.62)],2.2,false,7);
}
// Plates that were blown off lie around the wreck.
function litter(root,m) {
  const g=group(root.getObjectByName('Gun mount'),'Loose plates');
  const crest=crestOn(group(g,'Lost crest'),m).parent;
  crest.rotation.set(.2,.9,1.45);crest.position.set(...at(1.5,0,-.55));settle(root,crest,u(.02));
  const list=[[1.75,.35,.5,[.12,.5,.1],.34,.5],[-1.05,1.75,1.1,[-.2,1.1,.12],.28,.3],[.5,-1.05,.2,[.1,2.2,-.16],.3,.42]];
  for(const [i,[x,z,,turn,w,l]] of list.entries()) {
    const h=group(g,'Lost plate',at(x,.5,z),turn);
    plate(h,i%2?m.edge:m.skin,broken([[w/2,0,l/2],[-w/2,0,l/2],[-w/2,.03,-l/2],[w/2,.03,-l/2]],i+20),[0,-1,0],{depth:.03,back:true});
    settle(root,h,u(.01));
  }
}

export function fieldGunHeavy(model,m,c) {
  const {condition}=c,wreck=condition==='wreck';
  materials(m,wreck);
  const root=group(model,'Gun emplacement');
  root.scale.setScalar(display);
  displayScale(model,gunMeters,display);
  const hub=mount(root,m,c);
  const head=group(root,'Gun head',[0,bore.pivot,0]);
  casemate(head,m,c);hood(head,m,c);
  if(condition==='damaged')breach(head,m);
  const barrel=gunTube(head,m);
  head.rotation.y=c.aim==='slew'?-.62:0;
  barrel.rotation.x=c.aim==='high'?-.45:c.aim==='low'?.31:0;
  if(wreck) {
    head.position.applyQuaternion(hub.quaternion).add(hub.position);
    head.quaternion.copy(hub.quaternion).multiply(new Quaternion().setFromEuler(new Euler(0,-.22,0)));
    barrel.rotation.x=.3;
    litter(root,m);
  }
  model.userData.finish={undercoat:'#'+steel.toString(16),cloud:.5,satin:.3};
  const dust=0x9a8c78,spots=burns[condition]??[],char=wreck?.46:0;
  const burnt=tint=>spots.length?scorched(tint,spots,char):tint;
  weather(root,gunMeters,new Map([[m.skin,burnt(soiled(steel,dust))],[m.edge,burnt(soiled(plateSteel,dust))],[m.band,burnt(rubbed(blue,0x5b7088,0x26364a))]]),.24);
  return {head,weapon:barrel};
}
