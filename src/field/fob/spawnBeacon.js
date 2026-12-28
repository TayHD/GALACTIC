import {group,mix,sides,surface,tau} from '../../model/geometry.js';
import {metal} from '../../machines/hardware.js';
import {hinge,slide} from '../hardware.js';
import {around,buildSite,burst,debris,fobFinish,kit,rest,sandbags,shard,weather} from './kit.js';

// Rally beacon. The low faceted base follows a Battlefront command post, the
// caged column and side screen a deployed field beacon, and the folding legs
// a mobile respawn beacon. A ring of antenna panels in three folding arms
// tells it apart from every other mast. Its lights are small.
const legs=4,pin=[318,236],reach=790;
export const legAngle=Math.acos((62-pin[1])/reach)*180/Math.PI;
const travel={stow:0,half:330,raise:640},halo={stow:56,half:56,raise:0};
const spread={stow:0,half:legAngle,raise:legAngle};

function base(g,k,bare) {
  const {m}=k,b=group(g,'Beacon base');
  k.facet(b,m.dark,[[70,0],[70,300],[96,348],[140,348]],8);
  k.facet(b,m.frame,[[130,338],[140,362],[176,362],[272,262],[272,0]],8);
  around(4,(i,a)=>{
    const face=group(b,'Base panel',undefined,[0,a,0]);
    // Four sloped armor plates over the wide faces, a lamp in each.
    if(!(bare&&i%2))k.box(face,m.paint,[0,228,284],[204,132,30],8,[-.72,0,0]);
    k.box(face,m.dark,[0,238,303],[134,44,12],3,[-.72,0,0]);
    k.fine(1,()=>{for(const x of [-34,0,34])k.box(face,m.beam,[x,240,310],[18,16,8],0,[-.72,0,0]);});
    k.fine(1,()=>k.box(face,m.brick,[0,190,330],[190,22,20],3,[-.72,0,0]));
    k.fine(0,()=>{for(const s of sides)k.screw(face,[s*72,154,336],10,a+s);});
    k.fine(1,()=>k.box(face,m.edge,[0,116,326],[150,38,20],k.lod?0:4));
  },.5);
}

function leg(g,k,i,pose) {
  const {m}=k;
  const arm=hinge(g,'Leg',[0,pin[1],pin[0]],'leg_'+(i+1),'x',spread[pose],{...spread,ping:legAngle});
  k.box(arm,m.frame,[0,250,0],[96,500,74],9);
  k.box(arm,m.paint,[0,280,-40],[122,350,34],9);
  k.fine(2,()=>k.box(arm,m.paint,[0,280,42],[108,330,26],7));
  if(k.state==='hurt'&&i<2)burst(arm,k,[0,300-i*60,56],[0,0,0],96,{seed:i});
  k.fine(2,()=>k.box(arm,m.brick,[0,402,-56],[124,38,12],2));
  k.box(arm,m.edge,[0,590,0],[62,420,46],6);
  k.fine(1,()=>{for(const s of sides)if(k.lod)k.box(arm,m.dark,[s*62,300,0],[24,400,24]);else k.cyl(arm,m.dark,[s*62,300,0],13,400,'y',13,8);k.box(arm,m.paint,[0,690,0],[92,130,72],k.lod?0:8);});
  k.fine(1,()=>{
    k.cyl(arm,m.bearing,[0,0,0],52,148,'x',52,18);
    k.cyl(arm,m.dark,[0,470,0],42,118,'x',42,14);
  });
  k.fine(0,()=>{
    for(const y of [150,230,310])k.box(arm,m.dark,[0,y,-59],[72,12,8],2);
    for(const s of sides){k.screw(group(arm,'Leg bolt',[s*76,0,0],[0,s*tau/4,0]),[0,0,0],22,i);k.box(arm,m.dark,[s*36,640,0],[10,230,24],2);}
  });
  // The pad has its own pin and stays level while the leg travels.
  const foot=hinge(arm,'Leg pad',[0,reach,0],'pad_'+(i+1),'x',-spread[pose],
    Object.fromEntries(Object.entries({...spread,ping:legAngle}).map(([p,a])=>[p,-a])));
  k.fine(2,()=>k.facet(foot,m.dark,[[-62,0],[-62,150],[-40,150],[-22,120],[-22,0]],8));
  if(k.lod===3)k.box(foot,m.dark,[0,-41,0],[250,42,250]);
  if(k.lod===3)k.box(foot,m.paint,[0,-8,0],[180,34,180]);
  else k.facet(foot,m.paint,[[-24,126],[-14,130],[8,88],[8,56]],8);
  if(k.lod>1)k.box(foot,m.lamp,[0,10,0],[90,16,90]);
  else k.cyl(foot,m.lamp,[0,10,0],60,16,'y',46,16);
  k.fine(2,()=>k.box(foot,m.edge,[0,-2,0],[92,52,52],6));
}

function column(g,k) {
  const {m}=k,c=group(g,'Beacon column');
  k.turned(c,m.dark,[[284,230],[318,214],[352,176],[366,176],[366,40]],32);
  // A finned heat stack, dark, with one slim light between each pair of rails.
  k.cyl(c,m.dark,[0,800,0],96,850,'y',96,20).name='Signal stack';
  k.fine(2,()=>{for(let i=0;i<[15,6,4][k.lod];i++)k.hoop(c,m.frame,420+i*[55,148,235][k.lod],90,58,k.lod?46:18,24,k.lod?8:0);});
  around(4,(i,a)=>{
    const slot=group(c,'Signal slot',undefined,[0,a,0]);
    k.box(slot,m.frame,[0,820,158],[58,640,30],4);
    k.box(slot,m.beam,[0,900,175],[16,300,8]);
    k.fine(0,()=>{for(const y of [600,820,980])k.box(slot,m.edge,[0,y,176],[52,20,14]);});
  });
  around(4,(i,a)=>{
    // Tall armored rails between the legs, forked at the crown.
    const rail=group(c,'Column rail',undefined,[0,a,0]);
    k.box(rail,m.frame,[0,800,190],[118,960,56],k.lod?0:4);
    k.box(rail,m.paint,[0,560,226],[164,430,46],10,undefined,[.94,1]);
    k.box(rail,m.paint,[0,1005,222],[148,400,42],10,undefined,[.86,1]);
    k.fine(2,()=>k.box(rail,m.dark,[0,790,224],[136,32,38]));
    k.fine(1,()=>{
      k.box(rail,m.edge,[0,1228,214],[120,40,60],k.lod?0:6);
      k.box(rail,m.edge,[0,352,220],[150,34,60],k.lod?0:6);
    });
    if(i%2===0)k.fine(1,()=>{
      // Louvres on two rails, a service cover and conduit on the others.
      k.box(rail,m.dark,[0,560,248],[104,250,10]);
      for(let j=0;j<(k.lod?3:7);j++)k.box(rail,m.cover,[0,(k.lod?480:458)+j*(k.lod?80:34),254],[104,k.lod?30:12,14],0,[.5,0,0]);
    });
    else k.fine(1,()=>{
      k.box(rail,m.cover,[-14,570,252],[96,210,12],k.lod?0:4);
      k.box(rail,m.brick,[-14,650,260],[60,18,8]);
      k.cyl(rail,m.seal,[62,700,254],11,680,'y',11,8);
    });
    if(k.state==='hurt'){
      if(i===0)burst(rail,k,[8,1010,244],[0,0,0],190);
      if(i===3){burst(rail,k,[-10,620,262],[0,0,0],170,{seed:3});burst(rail,k,[0,960,244],[0,0,0],90,{hole:0});}
      if(i===1)burst(rail,k,[0,940,244],[0,0,0],160,{seed:5});
    }
    if(k.lod<3||i%2===0)k.box(rail,m.brick,[0,1130,244],[128,84,8]);
    k.fine(0,()=>{
      for(const y of [390,740,850,1180])for(const s of sides)k.screw(rail,[s*52,y,y>800?244:250],8,a+y);
      for(const y of [480,720,940])k.box(rail,m.edge,[62,y,262],[36,14,18],2);
    });
  },.5);
  k.facet(c,m.paint,[[1258,140],[1258,268],[1284,292],[1316,292],[1346,240],[1346,60]],8);
  k.fine(1,()=>k.facet(c,m.dark,[[1240,120],[1240,252],[1258,252]],8));
  k.fine(1,()=>around(4,(i,a)=>{
    const eye=group(c,'Lifting eye',undefined,[0,a,0]);
    k.box(eye,m.edge,[0,1336,222],[70,54,60],k.lod?0:6);
    k.fine(0,()=>k.cyl(eye,m.dark,[0,1344,224],14,76,'x',14,12));
  }));
  k.hoop(c,m.dark,1352,62,34,20,20);
}

// The field radio hangs behind the column. Its lead runs to a power case on
// the ground, which also weighs one leg down.
function stores(g,k) {
  const {m}=k,radio=group(g,'Field radio',[0,770,-262]);
  k.box(radio,m.frame,[0,0,-10],[270,380,120],10);
  k.box(radio,m.paint,[0,-30,-80],[250,280,44],10);
  k.fine(1,()=>k.box(radio,m.dark,[0,150,-74],[220,54,14]));
  k.fine(1,()=>{
    for(const x of [-70,-24])k.cyl(radio,m.edge,[x,150,-86],15,22,'z',12,10);
    k.box(radio,m.lamp,[62,152,-83],[38,14,6]);
    k.box(radio,m.brick,[0,70,-104],[170,16,8]);
    k.cyl(radio,m.dark,[-96,430,-10],7,500,'y',4,6);
    k.cyl(radio,m.edge,[-96,200,-10],16,40,'y',12,8);
  });
  const pack=group(g,'Beacon power case',[-560,0,-420],[0,.62,0]);
  k.box(pack,m.frame,[0,34,0],[430,68,270],6);
  k.box(pack,m.paint,[0,160,0],[400,190,240],18);
  k.fine(2,()=>{
    k.box(pack,m.dark,[0,258,0],[300,16,130]);
    k.box(pack,m.brick,[0,214,123],[210,18,8]);
    if(k.lod<2)for(const s of sides)k.box(pack,m.edge,[s*150,150,0],[34,206,254],k.lod?0:4);
  });
  k.fine(1,()=>{k.box(pack,m.seal,[0,284,0],[190,24,30],k.lod?0:6);k.box(pack,m.lamp,[-90,150,123],[26,26,6]);});
  k.fine(2,()=>k.tube(g,m.seal,[[-400,150,-430],[-300,60,-520],[-120,24,-560],[-40,60,-430],[-20,330,-330],[-10,560,-300]],17,8,k.lod?2:5));
  sandbags(g,k,[[985,51,215,1.45],[1000,51,-205,1.72],[985,158,10,1.6]].slice(0,k.state==='hurt'?2:3));
}

function controls(g,k) {
  const {m}=k,arm=group(g,'Beacon console',[0,770,214]);
  k.box(arm,m.edge,[0,0,70],[60,46,130],6);
  const face=group(arm,'Console screen',[0,34,172],[-.5,0,0]);
  k.box(face,m.dark,[0,0,0],[330,230,40],9);
  k.box(face,m.glass,[0,16,22],[272,150,8],2);
  // A hood shades the glass. Only a few lines of the display are lit.
  k.fine(2,()=>{k.box(face,m.paint,[0,112,52],[326,18,100],k.lod?0:5);for(const s of sides)k.box(face,m.paint,[s*160,34,44],[16,160,78],k.lod?0:5);});
  k.box(face,m.lamp,[-62,40,28],[96,56,4]);
  k.fine(1,()=>{
    for(let i=0;i<4;i++)k.box(face,m.lamp,[70,68-i*30,28],[[96,64,82,46][i],8,4]);
    for(let i=0;i<4;i++)k.box(face,i?m.cover:m.brick,[-96+i*64,-88,24],[42,24,10],k.lod?0:3);
  });
}

function haloRing(g,k,pose,few=3) {
  const {m}=k;
  for(let i=0;i<few;i++){
    const station=group(g,'Halo station',undefined,[0,i*tau/3,0]);
    const wing=hinge(station,'Halo wing',[0,0,86],'wing_'+(i+1),'x',halo[pose],{...halo,ping:0});
    // Two spars meet the ring wide apart. A web joins them near the hub.
    for(const s of sides)k.box(wing,m.frame,[s*62,0,196],[26,44,400],k.lod?0:5,[0,s*.24,0]);
    k.box(wing,m.frame,[0,-4,96],[96,30,150],k.lod?0:5);
    k.fine(1,()=>{k.box(wing,m.edge,[0,0,250],[128,26,24]);k.cyl(wing,m.bearing,[0,0,0],36,92,'x',36,14);});
    const n=[20,8,5,4][k.lod],span=1.98,scar=k.state==='hurt'&&i===1,from=scar?-.32:-span/2;
    const at=(a,r,y)=>[r*Math.sin(a),y,r*Math.cos(a)-86];
    // A hoop with a constant section. Every face keeps its own flat normals.
    const arc=(mat,rows,name,a0=from,a1=span/2,steps=n)=>{
      const w=rows.length;
      for(let j=0;j<w;j++)surface(wing,mat,1,steps,(u,v)=>at(mix(a0,a1,v),...rows[(j+u)%w])).name=name;
      if(k.lod<2)for(const e of [0,1]){
        const mid=rows.reduce(([p,q],[r,y])=>[p+r/w,q+y/w],[0,0]);
        surface(wing,mat,w,1,(u,v,q)=>at(e?a1:a0,...(v?rows[q%w]:mid)),{wrap:true,reverse:!!e});
      }
    };
    arc(scar?m.char:m.frame,[[434,-26],[434,22],[486,22],[486,-26]],'Halo spar');
    arc(scar?m.char:m.paint,[[482,-40],[482,36],[520,46],[566,22],[566,-34],[540,-46]],'Halo casting');
    // Antenna panels stand on the ring in tilted frames.
    const panels=k.lod===3?2:5;
    for(let j=0;j<panels;j++){
      const a=((j+.5)/panels-.5)*(span-.12),seat=group(wing,'Antenna panel',at(a,524,62),[0,a,0]),w=k.lod===3?380:158;
      k.box(seat,m.dark,[0,34,14],[w,96,26],k.lod?0:5,[-.42,0,0]);
      k.fine(1,()=>k.box(seat,scar?m.ash:m.cover,[0,37,30],[w-26,72,8],0,[-.42,0,0]));
      k.fine(0,()=>{for(const x of [-34,0,34])k.box(seat,m.dark,[x,38,35],[5,70,5],0,[-.42,0,0]);k.box(seat,m.dark,[0,38,35],[w-28,5,5],0,[-.42,0,0]);});
    }
    // Short lights below the ring. They mark it at night without filling it.
    for(let j=0;j<(k.lod>1?2:3);j++){
      const a=(j-(k.lod>1?.5:1))*.62;
      if(k.lod)k.box(wing,scar?m.dead:m.beam,at(a,478,-29),[94,10,16],0,[0,a,0]).name='Halo emitter';
      else arc(scar?m.dead:m.beam,[[470,-34],[470,-24],[486,-24],[486,-34]],'Halo emitter',a-.1,a+.1,2);
    }
    k.fine(2,()=>k.box(wing,m.brick,[0,-6,481],[150,30,12],2));
  }
}

function mast(g,k,pose) {
  const {m}=k;
  const low=slide(g,'Lower mast',[0,0,0],'mast_low','y',travel[pose],{...travel,ping:travel.raise});
  // Sections along each tube. With two ends alone, the shade baked where they
  // sit in their sockets would darken the whole length.
  const tubeOf=(g,mat,r,ys)=>k.turned(g,mat,(k.lod>1?[ys[0],ys[1],ys.at(-2),ys.at(-1)]:ys).map(y=>[y,r]),20);
  tubeOf(low,m.paint,60,[-650,-540,-340,-140,0,50]);
  k.fine(1,()=>{for(const y of [-560,-390,-220])k.hoop(low,m.edge,y,56,14,26,20,k.lod?7:0);});
  k.fine(1,()=>k.box(low,m.dark,[0,-300,60],[34,640,10]));
  k.hoop(low,m.dark,40,52,28,46,24);
  k.fine(1,()=>k.hoop(low,m.brick,-40,56,10,44,24));
  const high=slide(low,'Upper mast',[0,30,0],'mast_high','y',travel[pose]*.85,
    {stow:0,half:travel.half*.85,raise:travel.raise*.85,ping:travel.raise*.85});
  tubeOf(high,m.cover,40,[-590,-450,-260,-60,50]);
  k.fine(0,()=>{for(const y of [-470,-330,-190])k.hoop(high,m.dark,y,37,8,12,16,k.lod?6:0);});
  k.fine(1,()=>k.box(high,m.brick,[0,-60,0],[86,34,86],k.lod?0:6));
  const head=hinge(high,'Halo head',[0,90,0],'halo','y',0,{stow:0,half:0,raise:0,ping:60});
  k.facet(head,m.frame,[[-66,0],[-66,74],[-44,104],[44,104],[70,76],[70,0]],6);
  k.cyl(head,m.lamp,[0,104,0],52,76,'y',34,16);
  // Crossed aerials below the ring and one whip above it.
  k.fine(1,()=>around(3,(i,a)=>k.box(group(head,'Cross aerial',undefined,[0,a,0]),m.dark,[0,-30,150],[12,12,200]),.5));
  k.fine(1,()=>k.cyl(head,m.dark,[58,230,0],7,330,'y',4,8));
  haloRing(head,k,pose);
  return head;
}

function signal(g,k) {
  // Light, not a shape. Dark albedo with strong emission and little opacity
  // adds to the scene behind it. Four bands fade to nothing at the top. A
  // game should export with SIGNAL off and draw one additive cone itself.
  const beam=group(g,'Rally projection'),n=k.seg(36);
  const radius=v=>54+v*250,height=v=>150+v*1050;
  const stops=[0,.16,.36,.62,1],strength=[.11,.065,.032,.012];
  for(const [i,opacity] of strength.entries()){
    const mat=metal('Rally light '+(i+1),0x000000,1,0,0,0x2f9df0);
    Object.assign(mat,{transparent:true,opacity,depthWrite:false,emissiveIntensity:2.6});
    mat.userData.light=true;
    for(const core of [1,.45]){
      const part=surface(beam,mat,core<1?Math.max(5,n>>1):n,1,(u,v)=>{
        const t=stops[i]+(stops[i+1]-stops[i])*v,r=radius(t)*core;
        return [r*Math.sin(u*tau),height(t),r*Math.cos(u*tau)];
      },{wrap:true});
      // Upward normals keep the studio's edge reflection off the beam.
      const {normal}=part.geometry.attributes;
      for(let j=0;j<normal.count;j++)normal.setXYZ(j,0,1,0);
      part.castShadow=part.receiveShadow=false;
    }
  }
}

export function spawnBeacon(g,m,c) {
  fobFinish(m,c.state);
  const k=kit(m,c),{state}=k;
  if(state==='wreck')return ruin(g,k);
  const pose=state==='build'?'half':c.mast??'raise';
  base(g,k,state==='build');
  around(legs,(i,a)=>leg(group(g,'Leg station',undefined,[0,a,0]),k,i,pose));
  column(g,k);
  if(state!=='build'){controls(g,k);stores(g,k);}
  const tilt=group(g,'Mast seat',[0,1300,0],state==='hurt'?[.09,0,.1]:undefined);
  const head=mast(tilt,k,pose);
  if(state==='work'&&pose==='raise'&&c.signal!=='off')signal(head,k);
  if(state==='build')buildSite(g,k,1000,1000);
  if(state==='hurt')debris(g,k,[[520,640,150,110,.3],[-760,240,90,120,.8]]);
  weather(g,m);
}

function ruin(g,k) {
  const {m}=k;
  base(g,k,true);
  around(legs,(i,a)=>{
    if(i===2)return;
    leg(group(g,'Leg station',undefined,[0,a+[0,.12,0,-.2][i],0]),k,i,'raise');
  });
  // The column has torn off two rails up. The mast and halo lie downhill.
  k.cyl(g,m.dead,[0,400,0],78,190,'y',60,20);
  for(const [i,h] of [[0,420],[1,250],[3,330]]){
    const rail=group(g,'Torn rail',undefined,[0,(i+.5)*tau/4,0]);
    shard(rail,k,i===1?m.char:m.paint,164,h+90,40,[0,300,226],[.16*(i-1)-.05,0,.08*i]);
  }
  const fallen=group(g,'Fallen mast',[240,470,120],[0,.62,-1.87]);
  k.cyl(fallen,m.ash,[0,560,0],62,900,'y',58,18);
  k.cyl(fallen,m.char,[0,1160,0],42,420,'y',42,14);
  const loose=group(g,'Fallen halo',[1270,120,-880],[.16,.7,.1]);
  k.facet(loose,m.char,[[-66,0],[-66,74],[-44,104],[44,104],[70,76],[70,0]],6);
  haloRing(loose,k,'raise',2);
  rest(loose);
  for(const [x,z,a] of [[-620,560,.5],[330,900,1.9]]){
    const rail=group(g,'Shed rail',[x,42,z],[tau/4,0,a]);
    shard(rail,k,m.paint,164,700,40,[0,-350,0]);
    burst(rail,k,[0,-60,-20],[0,tau/2,0],120,{hole:0});
    rest(rail);
  }
  debris(g,k,[[-420,-760,190,140,.6],[620,520,110,100,.2],[-860,-120,120,90,1.2],[260,-820,90,140,.4]]);
  weather(g,m,.25);
}
