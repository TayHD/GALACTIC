import {group,sides,tau} from '../../model/geometry.js';
import {hinge,slide} from '../hardware.js';
import {around,buildSite,burst,debris,flake,fobFinish,kit,rest,weather} from './kit.js';

// Portable squad generator, after the Battlefront II canister. Five petals
// fold up around the core as its shell and open into the feet. One collar on
// the mast carries all five stays, so the petals cannot move separately.
const petals=5,pin=[372,200],reach=893,stayAt=300,stayIn=40,collarR=190;
export const petalAngles={fold:0,half:47,deploy:100.4};
const rad=Math.PI/180;

// Solve the collar height and stay angle from the petal angle in degrees.
// A game can call this each frame. The rig poses use the same solution.
const stayPoint=t=>[pin[0]+stayAt*Math.sin(t)-stayIn*Math.cos(t),pin[1]+stayAt*Math.cos(t)+stayIn*Math.sin(t)];
const open=stayPoint(petalAngles.deploy*rad);
export const stayLength=Math.hypot(open[0]-collarR,400-open[1]);
export function umbrella(angle) {
  const [z,y]=stayPoint(angle*rad),run=z-collarR;
  const drop=Math.sqrt(stayLength**2-run**2);
  return {collar:y+drop,stay:Math.atan2(run,-drop)/rad};
}
const each=f=>Object.fromEntries(Object.entries(petalAngles).map(([key,a])=>[key,f(a)]));

function base(g,k) {
  const {m}=k,b=group(g,'Base drum');
  if(k.lod===3)k.cyl(b,m.dark,[0,80,0],340,160,'y',340,40);
  else{
  k.turned(b,m.dark,[[0,318],[8,330],[58,330],[66,318]],40);
  k.turned(b,m.frame,[[66,300],[74,344],[150,344],[164,330],[164,280]],40);
  }
  k.facet(b,m.cover,[[160,336],[172,350],[236,350],[270,306],[330,290],[346,262],[346,90]],10,0);
  k.fine(1,()=>around(k.lod>0?10:20,(i,a)=>{
    const vent=group(b,'Base vent',undefined,[0,a,0]);
    k.box(vent,m.edge,[0,112,342],[k.lod>0?96:52,50,14],k.lod?0:4);
  }));
  around(petals,(i,a)=>{
    const bracket=group(b,'Hinge bracket',undefined,[0,a,0]);
    if(k.lod===3)k.box(bracket,m.edge,[0,200,346],[430,70,60]);
    else for(const s of sides)k.box(bracket,m.edge,[s*196,200,352],[36,84,72],7);
    k.fine(0,()=>k.cyl(bracket,m.dark,[0,200,372],17,452,'x',17,14));
    k.fine(0,()=>{for(const s of sides)k.cyl(bracket,m.bearing,[s*221,200,372],24,12,'x',24,18);});
  });
}

function petal(g,k,{torn=false,bare=false}={}) {
  const {m}=k;
  const leaf=group(g,'Petal leaf');
  // Seen from outside in the folded state. The width stays inside the
  // 72 degree share at the hinge so neighbours cannot touch when folded.
  const shape=[[-206,28],[206,28],[232,330],[214,700],[142,reach],[-142,reach],[-214,700],[-232,330]];
  const inset=(f,lo,hi)=>shape.map(([x,y])=>[x*f,lo+(y-28)*(hi-lo)/(reach-28)]);
  if(bare){
    // Frame only, before the armor and emitter are fitted.
    for(const s of sides){
      k.box(leaf,m.primer,[s*198,360,0],[42,664,34],5);
      k.box(leaf,m.primer,[s*172,785,0],[42,216,34],5,[0,0,s*.36]);
    }
    for(const y of [46,340,690,reach-20])k.box(leaf,m.primer,[0,y,0],[y>800?290:400,38,30],5);
  }else{
    k.slab(leaf,m.frame,shape,30,3,[0,0,2]);
    k.slab(leaf,torn?m.char:m.paint,inset(.88,64,reach-34),20,3,[0,0,24]);
    k.fine(2,()=>k.box(leaf,torn?m.char:m.brick,[-92,430,38],[64,470,9],2));
    k.fine(1,()=>k.box(leaf,m.cover,[96,430,37],[128,430,8],k.lod?0:3));
    // The inner tray is the face seen from above once the petal is down.
    k.slab(leaf,m.paint,inset(.93,40,reach-16),12,2,[0,0,-19]);
    k.fine(2,()=>k.slab(leaf,m.cover,inset(.66,330,reach-120),8,2,[0,0,-29]));
    // A maroon band near the tip marks the army from above.
    k.box(leaf,m.brick,[0,reach-72,-28],[258,42,8],2);
    k.fine(2,()=>{for(const s of sides)k.box(leaf,m.edge,[s*198,390,-29],[22,600,24],4,[0,0,s*-.035]);});
    if(torn){
      burst(leaf,k,[60,240,-27],[0,tau/2,0],230);
      burst(leaf,k,[-96,690,-54],[0,tau/2,0],210,{seed:4});
      if(k.state==='wreck')burst(leaf,k,[-40,470,-36],[0,tau/2,0],220,{hole:0});
    }
    // The emitter is a slim line in a dark channel, under four steel guards.
    k.box(leaf,m.dark,[0,570,-37],[124,420,14],k.lod?0:4);
    k.box(leaf,torn?m.dead:m.beam,[0,570,-45],[22,360,6]);
    k.fine(1,()=>{for(let i=0;i<(k.lod?2:4);i++)k.box(leaf,m.edge,[0,435+i*(k.lod?270:90),-50],[150,22,16]);});
    // Raised side armor thickens the plate and catches the light.
    k.fine(1,()=>{for(const s of sides)k.box(leaf,m.paint,[s*132,640,-40],[70,300,26],k.lod?0:7,[0,0,s*.05]);});
    k.fine(0,()=>{
      for(const s of sides)for(const y of [90,310,560,790])k.screw(leaf,[s*(y>700?142:176),y,37],9,y);
      for(const s of sides)for(let i=0;i<5;i++)k.box(leaf,m.frame,[s*96,130+i*34,-30],[86,16,10],3);
    });
  }
  // Rubber heel at the tip. It meets the ground when the petal is open.
  k.box(leaf,m.seal,[0,reach-14,-2],[250,38,52],8);
  k.fine(2,()=>{
    k.cyl(leaf,m.edge,[0,0,0],25,356,'x',25,14);
    k.box(leaf,m.edge,[0,stayAt,-stayIn+12],[84,54,34],6);
  });
  return leaf;
}

// A petal shot off beyond its stay. The hinge half keeps the joint and the
// pin of the stay. Two bent ribs reach out of the tear.
function stump(g,k) {
  const {m}=k,leaf=group(g,'Petal leaf');
  const tear=(w,y,j)=>[[-w,28],[w,28],[w+20,330],[w+4,470+j],[w*.62,410],[w*.3,520+j],[-w*.1,430],[-w*.45,560-j],[-w*.8,455],[-w-14,500]]
    .map(([x,v])=>[x,v+(v>340?y:0)]);
  k.slab(leaf,m.frame,tear(206,0,0),30,0,[0,0,2]);
  k.slab(leaf,m.paint,tear(182,-38,20),20,0,[0,0,24]);
  k.slab(leaf,m.paint,tear(188,-24,30),12,0,[0,0,-19]);
  burst(leaf,k,[20,290,-27],[0,tau/2,0],250,{hole:0,seed:7});
  for(const [x,h,a] of [[-150,250,.34],[128,330,-.2]])k.box(leaf,m.edge,[x,430+h/2,-4],[34,h,22],k.lod?0:4,[a,0,a*.5]);
  k.fine(1,()=>{for(const [x,e] of [[-40,90],[30,-60]])k.tube(leaf,m.seal,[[x,400,-26],[x+e*.3,520,-60],[x+e,600,-20],[x+e*1.3,660,6]],10,6,3);});
  k.fine(2,()=>{
    k.cyl(leaf,m.edge,[0,0,0],25,356,'x',25,14);
    k.box(leaf,m.edge,[0,stayAt,-stayIn+12],[84,54,34],6);
  });
}
// The part that came off, tip and all, face up on the ground.
function shed(g,k,p,turn) {
  const {m}=k,tip=group(g,'Shed petal tip',p,[tau/4+.13,0,turn]);
  const rag=(f,lo)=>[[-214*f,lo+90],[-120*f,lo+10],[-40*f,lo+110],[60*f,lo],[130*f,lo+80],[214*f,lo+30],[214*f,300],[142*f,470],[-142*f,470],[-214*f,300]];
  k.slab(tip,m.frame,rag(1,0),30,0,[0,0,2]);
  k.slab(tip,m.paint,rag(.93,30),12,0,[0,0,-19]);
  k.box(tip,m.brick,[0,420,-28],[258,42,8]);
  k.box(tip,m.dark,[0,250,-30],[124,240,14]);
  k.fine(2,()=>k.box(tip,m.dead,[0,250,-40],[22,210,6]));
  burst(tip,k,[90,140,-27],[0,tau/2,0],150,{hole:0,seed:9});
  rest(tip);
}

function mast(g,k,h=1080) {
  const {m}=k,rods=group(g,'Core cage');
  around(petals,(i,a)=>{
    // The two rods over the lost petal have snapped.
    const top=h;h=k.state==='hurt'&&(i===0||i===4)?[620,0,0,0,760][i]:top;
    const rod=group(rods,'Cage rod',undefined,[0,a,0]);
    k.cyl(rod,m.dark,[0,(330+h)/2,254],21,h-330,'y',21,12);
    k.fine(0,()=>{for(const y of [372,h-40])k.cyl(rod,m.edge,[0,y,254],30,40,'y',30,12);});
    h=top;
  },.5);
}

function core(g,k) {
  const {m}=k,c=group(g,'Ray core');
  k.turned(c,m.dark,[[336,168],[366,168],[388,142],[470,96],[508,64],[508,20]],32);
  k.fine(2,()=>k.turned(c,m.dark,[[930,20],[930,64],[968,96],[1040,150],[1084,168],[1084,20]],32));
  k.cyl(c,m.beam,[0,720,0],26,424,'y',26,14).name='Ray column';
  // Coils and three bars shroud the column, so that it glows from inside.
  k.fine(2,()=>{for(let i=0;i<[7,4,2][k.lod];i++)k.hoop(c,m.frame,545+i*[58,116,250][k.lod],44,34,[24,40,54][k.lod],24,k.lod?8:0);});
  k.fine(1,()=>around(3,(i,a)=>k.box(group(c,'Column bar',undefined,[0,a,0]),m.edge,[0,720,72],[22,420,22]),.5));
  k.fine(0,()=>around(8,(i,a)=>{
    const fin=group(c,'Core fin',undefined,[0,a,0]);
    k.box(fin,m.edge,[0,430,122],[12,80,42],2,[-.42,0,0]);
  }));
}

const bail={fold:0,half:0,deploy:84};
function crown(g,k,bare=false,pose='deploy') {
  const {m}=k,c=group(g,'Crown');
  const shell=k.state==='wreck'?m.char:bare?m.primer:m.paint;
  k.facet(c,m.frame,[[0,120],[0,292],[34,330],[104,358],[116,358],[116,320]]);
  k.facet(c,shell,[[112,336],[122,350],[176,338],[216,276],[216,180]]);
  if(k.state!=='work'&&!(bare&&k.state==='build'))around(5,(i,a)=>{
    if(i%2)return;
    const at=group(c,'Crown hit',undefined,[0,a,0]);
    if(k.state==='wreck')flake(at,k,[0,196,293],[-.975,0,0],90);else burst(at,k,[10,196,293],[-.975,0,0],i?80:110,{seed:i});
  });
  around(5,(i,a)=>{
    // Cast claws on every second face, over the cage rods.
    if(bare&&i%2)return;
    const lug=group(c,'Crown claw',undefined,[0,a,0]);
    k.box(lug,m.edge,[0,86,340],[112,150,36],9);
    k.fine(2,()=>k.box(lug,m.dark,[0,86,360],[66,92,10],3));
    k.fine(2,()=>k.box(lug,m.edge,[0,196,306],[84,24,86],6,[.72,0,0]));
    k.fine(0,()=>{for(const s of sides)k.screw(lug,[s*43,86,360],9,a);});
  },.5);
  k.fine(1,()=>around(5,(i,a)=>{
    const face=group(c,'Crown face',undefined,[0,a,0]);
    k.box(face,m.brick,[0,148,330],[120,30,12],3,[-.2,0,0]);
    k.box(face,m.cover,[0,64,330],[128,40,16],4,[.36,0,0]);
  }));
  k.cyl(c,m.dark,[0,216,0],208,18,'y',196,32);
  const rotor=hinge(c,'Phase rotor',[0,225,0],'rotor','y',0,{fold:0,half:0,deploy:0,run:72});
  k.hoop(rotor,m.edge,9,128,44,14,36);
  around(5,(i,a)=>k.box(group(rotor,'Rotor light',undefined,[0,a,0]),m.beam,[0,18,150],[56,8,14]),.5);
  k.fine(2,()=>around(5,(i,a)=>{
    const blade=group(rotor,'Rotor vane',undefined,[0,a,0]);
    k.box(blade,m.cover,[0,18,150],[44,22,92],k.lod?0:5);
  }));
  k.cyl(rotor,m.edge,[0,16,0],112,32,'y',94,28);
  k.cyl(rotor,m.dark,[0,36,0],62,14,'y',54,20);
  k.box(rotor,m.lamp,[0,45,0],[46,10,46]);
  // The carry bail folds flat around the rotor in service.
  const loop=hinge(c,'Carry bail',[0,222,-214],'bail','x',bail[pose],{...bail,run:84});
  for(const s of sides)k.box(loop,m.dark,[s*168,92,0],[28,184,30],6);
  k.box(loop,m.dark,[0,184,0],[364,30,34],7);
  k.fine(1,()=>k.cyl(loop,m.seal,[0,184,0],25,210,'x',25,16));
  return c;
}

export function rayShield(g,m,c) {
  fobFinish(m,c.state);
  const k=kit(m,c),{state}=k;
  if(state==='wreck')return ruin(g,k);
  const pose=state==='build'?'half':c.legs??'deploy';
  base(g,k);
  mast(g,k);
  core(g,k);
  const top=group(g,'Crown seat',[0,1080,0],state==='hurt'?[.2,0,-.16]:undefined);
  crown(top,k,state==='build',pose);
  const link=each(umbrella);
  const collar=slide(g,'Stay collar',[0,0,0],'collar','y',link[pose].collar,
    {...each(a=>umbrella(a).collar),run:link.deploy.collar});
  k.hoop(collar,m.edge,0,collarR-34,46,52,36);
  around(petals,(i,a)=>{
    const spoke=group(g,'Petal station',undefined,[0,a,0]);
    const leaf=hinge(spoke,'Petal',[0,pin[1],pin[0]],'petal_'+(i+1),'x',petalAngles[pose],
      {...petalAngles,run:petalAngles.deploy});
    if(state==='hurt'&&i===0)stump(leaf,k);
    else petal(leaf,k,{torn:state==='hurt'&&i===3,bare:state==='build'&&i%2===1});
    const arm=group(collar,'Stay station',undefined,[0,a,0]);
    const stay=hinge(arm,'Stay',[0,0,collarR],'stay_'+(i+1),'x',link[pose].stay,
      {...each(a=>umbrella(a).stay),run:link.deploy.stay});
    if(k.lod>0)k.box(stay,m.dark,[0,stayLength/2,0],[52,stayLength,22]);
    else for(const s of sides)k.box(stay,m.dark,[s*24,stayLength/2,0],[13,stayLength,24],3);
    k.fine(0,()=>{for(const y of [0,stayLength])k.cyl(stay,m.edge,[0,y,0],22,76,'x',22,12);});
  });
  if(state==='build')buildSite(g,k,1120,1120);
  if(state==='hurt')shed(g,k,[-330,40,900],.75);
  if(state==='hurt')debris(g,k,[[760,620,150,90,.4],[-820,300,110,140,1.1],[640,-760,90,120,.2]]);
  weather(g,m);
}

function ruin(g,k) {
  const {m}=k;
  base(g,k);
  // Four rods snapped at different heights. The crown lies beside them.
  around(petals,(i,a)=>{
    const h=[210,120,300,90,160][i];
    const rod=group(g,'Broken rod',undefined,[0,a,0]);
    k.cyl(rod,m.char,[0,330+h/2,254+h*.09],21,h,'y',17,12).rotation.x=.18+.05*i;
  },.5);
  k.turned(g,m.char,[[336,168],[366,168],[388,142],[440,104],[448,30]],28);
  const top=group(g,'Fallen crown',[700,322,450],[1.32,.3,-.5]);
  crown(top,k,true);
  rest(top);
  const lay=[100,95,58,99,83];
  around(petals,(i,a)=>{
    const loose=i===3;
    const spoke=group(g,'Petal station',undefined,[0,a+(loose?.35:0),0]);
    const leaf=group(spoke,'Bent petal',[0,loose?70:pin[1],loose?620:pin[0]],[(loose?92:lay[i])*Math.PI/180,0,[.05,-.16,.12,.5,-.1][i]]);
    petal(leaf,k,{torn:i%2===0});
    if(loose)rest(leaf);
  });
  debris(g,k,[[-420,820,170,110,.7],[180,960,120,90,.2],[-900,-240,140,150,1.3],[380,-820,190,80,.5],
    [-260,-1010,90,110,.9],[980,-180,120,120,.1],[-760,560,80,80,.4]]);
  weather(g,m,.25);
}
