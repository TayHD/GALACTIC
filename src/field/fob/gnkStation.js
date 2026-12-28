import {group,sides,tau} from '../../model/geometry.js';
import {hinge,inventoryTag,slide} from '../hardware.js';
import {around,buildSite,burst,debris,flake,fobFinish,kit,rest,shard,weather} from './kit.js';

// A GNK walks onto the charging plate and feeds the cabinet behind it.
// Power cells stand in the bay on its right hand, ammunition in the other.
// The droid is 1.1 m tall, with the proportions of the Battlefront model.
const hip=[118,262];
const step={shut:0,serve:0,walk:16};
const lidOpen={shut:0,serve:104,walk:104},trayOut={shut:0,serve:250,walk:250};

export function gonk(g,k) {
  const {m}=k,hurt=k.state==='hurt',bare=k.state==='build';
  const skin=k.state==='wreck'?m.char:m.paint;
  // Upper body, equator band and tapered hull are three castings.
  k.box(g,m.frame,[0,1096,0],[438,18,520],5).name='Droid roof';
  k.box(g,skin,[0,868,0],[560,444,640],26,undefined,[.82,.83]).name='Droid upper hull';
  k.box(g,m.dark,[0,648,0],[584,18,664],3);
  k.fine(2,()=>k.box(g,skin,[30,1112,-110],[250,22,210],k.lod?0:6));
  for(const y of [624,672])k.box(g,y>650?m.brick:m.edge,[0,y,0],[610,28,690],8).name='Droid band';
  k.box(g,skin,[0,430,0],[436,376,500],24,undefined,[1.28,1.28]).name='Droid lower hull';
  k.box(g,m.frame,[0,238,0],[372,24,430],6);
  // Recessed instrument window in the sloped face.
  const face=group(g,'Droid face',[0,900,301],[-.12,0,0]);
  k.box(face,m.dark,[0,0,-6],[344,220,30],6);
  for(const s of sides){
    k.box(face,m.edge,[s*176,0,6],[24,250,32],5);
    k.box(face,m.edge,[0,s*118,6],[376,22,32],5);
  }
  k.fine(2,()=>{
    k.box(face,m.glass,[-104,44,12],[84,64,8],2);
    k.box(face,m.lamp,[-112,54,17],[44,8,4]);
    k.box(face,m.caution,[-104,-44,12],[40,18,8],2);
    for(let i=0;i<(k.lod?3:6);i++)k.box(face,m.cover,[86,(k.lod?52:62)-i*(k.lod?52:25),12],[124,k.lod?22:11,8]);
  });
  k.fine(0,()=>{for(let i=0;i<3;i++)k.cyl(face,i?m.brass:m.lamp,[-20,54-i*48,12],13,10,'z',11,14);});
  // Front access hatch, offset step and round socket of the lower hull.
  const hatch=group(g,'Droid hatch',[0,436,289],[.18,0,0]);
  k.fine(2,()=>{
    k.box(hatch,m.brick,[64,10,0],[136,34,14],3);
    k.box(hatch,m.cover,[80,-72,0],[104,116,14],4);
    k.cyl(hatch,m.edge,[-120,34,8],46,42,'z',38,18);
    k.cyl(hatch,m.dark,[-120,34,32],28,8,'z',28,14);
  });
  for(const s of sides){
    const flank=group(g,'Droid flank',[s*256,880,0],[0,0,s*.115]);
    // The vertical seam that splits the hull, and round side sockets.
    k.fine(1,()=>k.box(flank,m.dark,[s*4,0,-20],[12,400,16]));
    k.cyl(flank,m.edge,[s*14,56,-150],58,44,'x',58,18);
    k.fine(2,()=>k.cyl(flank,m.dark,[s*38,56,-150],38,10,'x',38,16));
    if(hurt&&s>0)burst(flank,k,[s*22,30,90],[0,s*tau/4,0],230);
    if(!bare&&k.state==='wreck')flake(flank,k,[s*4,-60,60],[0,s*tau/4,0],170);
    k.fine(1,()=>k.box(flank,m.cover,[s*8,20,130],[14,210,150],k.lod?0:4));
    k.fine(0,()=>{for(const y of [-60,100])k.screw(group(flank,'Droid bolt',[s*16,y,130],[0,s*tau/4,0]),[0,0,0],10,y);});
  }
  // Status lamp and whip aerial.
  k.box(g,m.edge,[-120,1122,-60],[120,40,150],6);
  if(!bare){
    const scope=hinge(g,'Droid scope',[104,1108,70],'scope','y',0,{shut:0,serve:0,walk:38});
    k.cyl(scope,m.dark,[0,22,0],26,46,'y',22,12);
    k.box(scope,skin,[0,76,8],[132,84,96],10);
    k.box(scope,m.glass,[0,76,58],[104,58,8],2);
    k.box(scope,m.lamp,[22,76,63],[30,24,6]);
  }
  k.fine(1,()=>k.cyl(g,m.dark,[-150,1290,-150],8,390,'y',4,8));
  if(bare)k.box(g,m.dark,[70,1112,-90],[230,20,250],3);
}

// Bellows of one leg, down from the hip, and the foot below its ankle.
export function gonkSleeve(leg,k) {
  const {m}=k;
  k.fine(2,()=>k.hoop(leg,m.seal,-14,66,22,24,20));
  k.cyl(leg,m.dark,[0,-90,0],72,216,'y',72,20);
  k.fine(1,()=>{for(let i=0;i<(k.lod?2:4);i++)k.hoop(leg,m.frame,-46-i*(k.lod?66:33),66,20,k.lod?20:9,18);});
}
export function gonkFoot(foot,k) {
  const {m}=k;
  k.box(foot,m.paint,[0,-2,-10],[196,70,270],10,undefined,[.84,.84]);
  k.box(foot,m.frame,[0,-37,-6],[204,28,292],4);
  k.fine(2,()=>{for(const x of [-60,0,60])k.box(foot,m.paint,[x,-18,152],[52,58,106],8,undefined,[.9,.6]);});
}

function gonkLeg(g,k,s) {
  const leg=hinge(g,'Droid leg',[s*hip[0],hip[1],0],s>0?'droid_leg_l':'droid_leg_r','x',0,
    {shut:0,serve:0,walk:s*step.walk});
  gonkSleeve(leg,k);
  gonkFoot(hinge(leg,'Droid foot',[0,-211,0],s>0?'droid_foot_l':'droid_foot_r','x',0,
    {shut:0,serve:0,walk:-s*step.walk}),k);
}

function cell(g,k,p,used=false) {
  const {m}=k,c=group(g,'Power cell',p);
  if(k.lod>1){k.box(c,m.cover,[0,75,0],[92,150,92]);k.box(c,m.dark,[0,158,0],[70,18,70]);k.fine(2,()=>k.box(c,used?m.dead:m.beam,[0,170,0],[34,8,12]));return;}
  k.cyl(c,m.cover,[0,75,0],54,150,'y',54,16);
  k.fine(0,()=>k.hoop(c,m.dark,60,50,8,46,16));
  k.cyl(c,m.dark,[0,158,0],44,20,'y',38,14);
  k.box(c,used?m.dead:m.beam,[0,170,0],[34,8,12]);
}
function round(g,k,p) {
  const {m}=k,c=group(g,'Ammunition pack',p);
  k.box(c,m.brick,[0,66,0],[92,132,150],k.lod?0:8);
  k.fine(2,()=>k.box(c,m.brass,[0,142,0],[62,22,116],k.lod?0:3));
  k.fine(1,()=>k.box(c,m.dark,[0,66,0],[96,18,154]));
}

function cabinet(g,k,pose) {
  const {m}=k,{state}=k,bare=state==='build',wreck=state==='wreck';
  const c=group(g,'Supply cabinet',[0,70,-390]);
  k.box(c,m.frame,[0,20,0],[1780,60,410],0);
  k.box(c,m.frame,[0,72,0],[1860,44,480],9);
  // Open-topped bays leave the stock visible from the play camera.
  for(const s of sides){
    const bay=group(c,'Supply bay',[s*600,0,0]);
    const panel=bare?m.primer:m.paint,body=panel;
    k.box(bay,m.cover,[0,330,-10],[560,520,400],0).name='Bay core';
    for(const x of sides)k.box(bay,body,[x*290,430,0],[36,700,460],8);
    k.box(bay,body,[0,430,-216],[560,700,28],7);
    // Outer flank: two posts, a sunken louvre bank and a charge bottle
    // held in brackets, so the end wall has depth from above and beside.
    const flank=group(bay,'Bay flank',[s*308,0,0]);
    for(const z of sides)k.box(flank,panel,[s*16,440,z*200],[52,730,68],k.lod?0:12);
    k.box(flank,m.frame,[s*8,772,0],[50,56,340],k.lod?0:10);
    k.fine(2,()=>k.box(flank,m.dark,[s*3,420,0],[10,600,330]));
    k.fine(1,()=>{for(let i=0;i<(k.lod?3:7);i++)k.box(flank,m.cover,[s*12,(k.lod?560:570)+i*(k.lod?68:28),0],[14,k.lod?34:14,310],0,[0,0,-s*.4]);});
    k.cyl(flank,wreck?m.char:m.cover,[s*62,300,0],62,380,'y',62,16);
    k.cyl(flank,m.edge,[s*62,510,0],46,44,'y',26,14);
    k.fine(2,()=>{for(const y of [180,420])k.box(flank,m.brick,[s*58,y,0],[142,30,136],0);});
    k.fine(1,()=>{for(const x of [-190,0,190])k.box(bay,m.frame,[x,430,-240],[64,660,24],k.lod?0:6);});
    // Rolled lip and kick plate step the front face in and out.
    if(!bare)k.box(bay,m.frame,[0,756,228],[640,44,62],12);
    k.box(bay,m.frame,[0,124,206],[590,74,70],12);
    if(!bare)k.box(bay,panel,[0,660,214],[560,150,30],7);
    if(state==='hurt'&&s>0)burst(bay,k,[90,640,230],[0,0,0],210);
    if(wreck)burst(bay,k,[-80*s,655,230],[0,0,0],130,{seed:s});
    k.box(bay,m.brick,[0,700,231],[560,62,6]);
    // A lamp strip under the lip, so the station is found in shade.
    k.box(bay,m.beam,[0,756,262],[430,18,8]);
    k.fine(1,()=>{for(const x of sides)k.box(bay,m.edge,[x*290,784,0],[44,16,470],k.lod?0:4);});
    for(let i=0;i<4;i++)for(let j=0;j<2;j++){
      const p=[(i-1.5)*132,592,(j-.5)*176];
      if(bare&&i>1)continue;
      if(wreck&&(i+j)%2)continue;
      if(state==='hurt'&&s>0&&i>1)continue;
      if(s<0)cell(bay,k,p,state==='hurt'&&i%2===1);else round(bay,k,p);
    }
    // Lids hinge along the rear edge and stand behind the stock.
    if(!bare&&!wreck){
      const angle=pose==='shut'?0:104;
      const lid=hinge(bay,'Bay lid',[0,800,-222],s>0?'lid_l':'lid_r','x',-angle,
        Object.fromEntries(Object.entries(lidOpen).map(([p,a])=>[p,-a])));
      if(state==='hurt'&&s>0){
        // Shot in half. The hinge side stands, buckled, with a ragged edge.
        const torn=group(lid,'Torn lid',undefined,[tau/4,0,0]);
        shard(torn,k,m.frame,590,300,26,[0,0,-6]);
        shard(torn,k,m.paint,560,270,14,[0,0,-28]);
        burst(torn,k,[-90,120,12],[0,0,0],190,{on:m.frame,hole:0});
        k.fine(1,()=>{for(const x of sides)k.cyl(lid,m.edge,[x*210,0,0],22,90,'x',22,14);});
      }else{
      // A pressed lid: a deep rim, a sunken middle and a ribbed lining.
      k.box(lid,m.paint,[0,14,226],[534,24,378]);
      for(const x of sides)k.box(lid,m.paint,[x*290,12,226],[44,62,456],10);
      for(const z of [16,436])k.box(lid,m.paint,[0,12,z],[540,62,40],10);
      k.box(lid,m.paint,[0,30,226],[430,26,290],8);
      k.fine(2,()=>{for(const x of [-150,0,150])k.box(lid,m.edge,[x,-4,226],[34,18,380]);});
      k.fine(1,()=>k.box(lid,m.seal,[0,-18,404],[180,26,24]));
      k.fine(2,()=>k.box(lid,m.brick,[0,-14,392],[500,8,70]));
      k.fine(1,()=>{for(const x of sides)k.cyl(lid,m.edge,[x*210,0,0],22,90,'x',22,14);});
      k.fine(0,()=>{for(const x of [-90,0,90])k.box(lid,m.frame,[x,45,226],[50,8,220],2);});
      }
    }
    if(!bare){
      const out=wreck?90:trayOut[pose];
      const tray=slide(bay,'Issue drawer',[0,330,0],s>0?'drawer_l':'drawer_r','z',out,trayOut);
      k.box(tray,m.frame,[0,-90,20],[500,22,390],4);
      k.box(tray,panel,[0,0,226],[540,220,28],7);
      for(const x of sides)k.box(tray,m.frame,[x*240,-30,20],[18,120,390],0);
      k.box(tray,m.dark,[0,42,248],[230,34,30],5);
      k.fine(1,()=>{for(const x of [-160,-55,50,155])k.box(tray,s<0?m.cover:m.brass,[x,-28,90],[78,96,190],k.lod?0:6);});
      if(k.lod===0)inventoryTag(tray,m,[-150,-54,241],1.2);
    }
  }
  // The coupling tower between the bays carries both droid leads.
  k.box(c,m.frame,[0,420,-20],[560,700,380],8);
  k.box(c,bare?m.primer:m.cover,[0,690,-40],[430,330,330],14,undefined,[.8,.72]).name='Coupling tower';
  k.fine(1,()=>{for(const x of sides)k.box(c,m.dark,[x*196,690,-40],[20,200,200],0,[0,0,x*.13]);});
  k.cyl(c,m.dark,[0,872,-40],122,40,'y',112,24);
  // The coupling sits in a clamp ring with three short lights.
  k.hoop(c,m.edge,896,66,34,26,24);
  k.cyl(c,m.dark,[0,900,-40],52,34,'y',44,14);
  k.fine(2,()=>around(3,(i,a)=>k.box(group(c,'Coupling light',[0,0,-40],[0,a,0]),m.beam,[0,906,84],[44,10,12])));
  k.fine(1,()=>{
    k.box(c,m.dark,[0,480,176],[330,150,14],k.lod?0:4);
    for(let i=0;i<4;i++)k.box(c,i<3?m.lamp:m.caution,[-105+i*70,480,186],[44,96,8]);
  });
}

function leads(g,k) {
  const {m}=k;
  for(const s of sides){
    k.tube(g,m.seal,[[s*300,948,110],[s*420,930,60],[s*440,700,-60],[s*330,560,-150],[s*190,600,-212]],24,10,6);
    k.fine(1,()=>k.cyl(g,m.edge,[s*190,600,-206],38,40,'z',38,14));
  }
}

function deck(g,k) {
  const {m}=k,d=group(g,'Charging deck');
  // An open skid: runners on corner jacks, a sunken grated floor between
  // raised side sills, and a ramp at the front for carts and the droid.
  k.box(d,m.frame,[0,36,-20],[1960,40,1210],0);
  for(const s of sides){
    k.box(d,m.paint,[s*985,76,-30],[150,112,1250],14);
    k.box(d,m.paint,[s*985,137,150],[104,20,760],6);
    k.fine(1,()=>{for(const z of [-250,60,370])k.box(d,m.dark,[s*1061,78,z],[14,54,190],0);});
    for(const z of sides){
      const jack=group(d,'Corner jack',[s*1010,0,z*560-30]);
      k.box(jack,m.edge,[0,92,0],[170,150,170],16,undefined,[.82,.82]);
      k.fine(2,()=>k.cyl(jack,m.dark,[0,11,0],104,22,'y',88,12));
      k.fine(2,()=>k.box(jack,m.brick,[0,169,0],[84,10,84]));
    }
      k.fine(2,()=>k.box(d,m.caution,[s*600,59,496],[420,8,22]));
  }
  k.box(d,m.paint,[0,52,622],[1800,74,150],8,[.42,0,0]);
  // Steel treads on both sides of the pad, with dark joints between them.
  for(const s of sides)k.box(d,m.edge,[s*640,60,170],[500,22,500],k.lod?0:4);
  k.fine(1,()=>{for(const s of sides)for(let i=0;i<(k.lod?3:7);i++)k.box(d,m.dark,[s*640,72,k.lod?i*125+45:i*62-16],[480,4,k.lod?14:9]);});
  k.facet(d,m.frame,[[54,400],[70,400],[76,384],[76,40]],8);
  k.facet(d,m.cover,[[74,340],[84,328],[84,40]],8);
  for(const part of d.children.slice(-2))part.position.z=250;
  const ring=group(d,'Charge ring',[0,0,250]);
  k.hoop(ring,m.edge,86,276,40,10,32,8);
  around(8,(i,a)=>{if(i%2)k.box(group(ring,'Charge light',undefined,[0,a,0]),m.beam,[0,93,277],[90,6,16]);},.5);
}

// Loose stores on the deck: a crate with a can on it and two more cans. They
// stand clear of the drawers and of the droid's way down the ramp.
function stores(g,k) {
  const {m}=k,pile=group(g,'Loose stores');
  const crate=group(pile,'Ration crate',[-715,96,335],[0,.12,0]);
  k.box(crate,m.paint,[0,130,0],[330,260,430],12);
  k.box(crate,m.frame,[0,190,0],[346,26,446]);
  k.fine(1,()=>{for(const z of [-130,130])k.box(crate,m.dark,[0,132,z],[342,268,34]);});
  k.fine(2,()=>k.box(crate,m.brick,[120,268,120],[60,12,90]));
  for(const [i,[x,y,z,a]] of [[-700,358,300,.5],[790,96,205,-.1],[800,96,360,.22]].entries()){
    const can=group(pile,'Fluid can',[x,y,z],[0,a,0]);
    k.box(can,i===1?m.brick:m.cover,[0,115,0],[210,230,116],k.lod?0:14);
    k.fine(2,()=>k.box(can,m.dark,[0,250,0],[110,24,30],k.lod?0:6));
    k.fine(1,()=>k.box(can,m.dark,[76,240,0],[34,30,40]));
  }
}

export function gnkStation(g,m,c) {
  fobFinish(m,c.state);
  const k=kit(m,c),{state}=k,pose=c.bays??'serve';
  deck(g,k);
  cabinet(g,k,pose);
  if(state==='wreck'){
    // The droid has gone over onto its side. Stock has spilled forward.
    const droid=group(g,'Fallen droid',[210,392,430],[.05,.5,1.51]);
    const shell=group(droid,'Droid body',[0,-600,0]);
    gonk(shell,k);
    for(const s of sides)gonkLeg(shell,k,s);
    rest(droid,82);
    for(const [x,z,r] of [[-420,520,.4],[-610,760,1.7],[-250,790,2.3],[640,860,.9]]){
      const loose=group(g,'Spilled stock',[x,z>700?56:124,z],[tau/4,0,r]);
      if(x<0)cell(loose,k,[0,-75,0],true);else round(loose,k,[0,-66,0]);
      rest(loose,z>700?0:90);
    }
    for(const s of sides){
      const lid=group(g,'Torn lid',[s*(s<0?1230:640),s<0?270:893,s<0?-80:-300],[s<0?.1:-.05,.24,s<0?1.2:.03]);
      k.box(lid,s<0?m.paint:m.char,[0,0,0],[612,34,456],8);
      if(s<0)burst(lid,k,[40,18,0],[-tau/4,0,0],210);else flake(lid,k,[-60,18,40],[-tau/4,0,0],190);
      if(s<0)rest(lid);
    }
    debris(g,k,[[-880,860,180,120,.5],[300,960,120,120,1.2],[880,620,120,90,.2],[-120,1000,90,130,.7]]);
    weather(g,m,.25);
    return;
  }
  const droid=group(g,'GNK droid',[0,84,250]);
  gonk(droid,k);
  if(state==='hurt'){burst(droid,k,[60,440,276],[.16,0,0],210,{seed:2});burst(droid,k,[-120,1106,-150],[-tau/4,0,0],170,{on:m.frame});}
  for(const s of sides)gonkLeg(droid,k,s);
  if(state!=='build'){leads(droid,k);stores(g,k);}
  if(state==='build')buildSite(g,k,1230,900);
  if(state==='hurt'){
    const half=group(g,'Shed lid',[430,30,1290],[.08,.35,.05]);
    shard(half,k,m.paint,560,300,26,[0,0,0],[-tau/4,0,0]);
    rest(half);
  }
  if(state==='hurt')debris(g,k,[[700,820,150,110,.4],[420,960,100,130,1.1],[-880,840,90,100,.3]]);
  weather(g,m);
}
