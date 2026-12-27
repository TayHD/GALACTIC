import {group,sides,surface,tau} from '../../model/geometry.js';
import {metal} from '../../machines/hardware.js';
import {hinge,slide} from '../hardware.js';
import {around,buildSite,debris,fobFinish,kit,rest} from './kit.js';

// Rally beacon. The low faceted base follows a Battlefront command post, the
// caged column and side screen a deployed field beacon, and the folding legs
// a mobile respawn beacon. A split halo tells it apart from every other mast.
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
    if(!(bare&&i%2))k.box(face,k.state==='hurt'&&i===1?m.char:m.paint,[0,228,284],[204,132,30],8,[-.72,0,0]);
    k.box(face,m.beam,[0,238,304],[112,34,12],3,[-.72,0,0]);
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
  k.fine(2,()=>k.box(arm,k.state==='hurt'&&i===2?m.char:m.paint,[0,280,42],[108,330,26],7));
  k.fine(2,()=>k.box(arm,m.brick,[0,402,-56],[124,38,12],2));
  k.box(arm,m.edge,[0,590,0],[62,420,46],6);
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
  k.facet(foot,m.paint,[[-24,126],[-14,130],[8,88],[8,56]],8);
  k.cyl(foot,m.lamp,[0,10,0],60,16,'y',46,16);
  k.fine(2,()=>k.box(foot,m.edge,[0,-2,0],[92,52,52],6));
}

function column(g,k) {
  const {m}=k,c=group(g,'Beacon column');
  k.turned(c,m.dark,[[284,230],[318,214],[352,176],[366,176],[366,40]],32);
  k.cyl(c,m.beam,[0,800,0],104,850,'y',104,24).name='Signal stack';
  k.fine(2,()=>{for(let i=0;i<(k.lod?4:9);i++)k.hoop(c,m.dark,430+i*(k.lod?230:93),96,34,k.lod?44:32,32);});
  around(4,(i,a)=>{
    // Tall rails between the legs, forked at the crown.
    const rail=group(c,'Column rail',undefined,[0,a,0]);
    k.box(rail,m.paint,[0,810,222],[164,940,52],10,undefined,[.82,1]);
    k.fine(2,()=>k.box(rail,m.frame,[0,800,184],[112,900,34],k.lod?0:4));
    k.fine(2,()=>k.box(rail,m.brick,[0,1110,250],[96,96,10],2));
    k.fine(1,()=>k.box(rail,m.cover,[0,690,251],[76,430,10],k.lod?0:3));
    k.fine(0,()=>{for(const y of [420,960,1200])k.screw(rail,[0,y,254],10,a+y);});
  },.5);
  k.facet(c,m.frame,[[1264,140],[1264,276],[1290,298],[1330,298],[1356,250],[1356,60]],8);
}

function controls(g,k) {
  const {m}=k,arm=group(g,'Beacon console',[0,770,214]);
  k.box(arm,m.edge,[0,0,70],[60,46,130],6);
  const face=group(arm,'Console screen',[0,34,172],[-.5,0,0]);
  k.box(face,m.dark,[0,0,0],[330,230,40],9);
  k.box(face,m.lamp,[0,16,22],[272,150,8],2);
  k.fine(1,()=>{for(let i=0;i<4;i++)k.box(face,i?m.cover:m.brick,[-96+i*64,-88,24],[42,24,10],k.lod?0:3);});
}

function haloRing(g,k,pose,few=3) {
  const {m}=k;
  for(let i=0;i<few;i++){
    const station=group(g,'Halo station',undefined,[0,i*tau/3,0]);
    const wing=hinge(station,'Halo wing',[0,0,86],'wing_'+(i+1),'x',halo[pose],{...halo,ping:0});
    k.box(wing,m.frame,[0,0,190],[54,44,400],6);
    k.fine(1,()=>k.cyl(wing,m.bearing,[0,0,0],36,92,'x',36,14));
    const n=[16,8,5,4][k.lod],span=1.98;
    const arc=(mat,r0,r1,y0,y1,name)=>{
      const rows=[[r0,y0],[r0,y1],[r1,y1],[r1,y0],[r0,y0]];
      // Separate faces keep the four long edges of the hoop sharp.
      for(let j=0;j<4;j++)surface(wing,mat,1,n,(u,v)=>{
        const [r,y]=rows[j+u],a=(v-.5)*span;
        return [r*Math.sin(a),y,r*Math.cos(a)-86];
      },{reverse:true}).name=name;
      if(k.lod<2)for(const s of sides)k.box(wing,mat,[Math.sin(s*span/2)*(r0+r1)/2,(y0+y1)/2,Math.cos(span/2)*(r0+r1)/2-86],
        [14,y1-y0,r1-r0],0,[0,s*span/2,0]);
    };
    arc(k.state==='hurt'&&i===1?m.char:m.paint,430,560,-34,30,'Halo casting');
    arc(k.state==='hurt'&&i===1?m.dead:m.beam,466,524,30,44,'Halo emitter');
    k.fine(2,()=>k.box(wing,m.brick,[0,2,480],[176,30,10],2));
  }
}

function mast(g,k,pose) {
  const {m}=k;
  const low=slide(g,'Lower mast',[0,0,0],'mast_low','y',travel[pose],{...travel,ping:travel.raise});
  k.cyl(low,m.edge,[0,-300,0],62,700,'y',62,20);
  k.hoop(low,m.dark,40,52,28,46,24);
  k.fine(1,()=>k.hoop(low,m.brick,-40,56,10,44,24));
  const high=slide(low,'Upper mast',[0,30,0],'mast_high','y',travel[pose]*.85,
    {stow:0,half:travel.half*.85,raise:travel.raise*.85,ping:travel.raise*.85});
  k.cyl(high,m.cover,[0,-270,0],42,640,'y',42,16);
  const head=hinge(high,'Halo head',[0,90,0],'halo','y',0,{stow:0,half:0,raise:0,ping:60});
  k.facet(head,m.frame,[[-66,0],[-66,74],[-44,104],[44,104],[70,76],[70,0]],6);
  k.cyl(head,m.lamp,[0,104,0],52,76,'y',34,16);
  k.fine(1,()=>k.cyl(head,m.dark,[58,230,0],7,330,'y',4,8));
  haloRing(head,k,pose);
  return head;
}

function signal(g,k) {
  // Light, not a shape. Dark albedo with strong emission and little opacity
  // adds to the scene behind it. Four bands fade to nothing at the top. A
  // game can hide this group and draw one additive cone with a gradient.
  const beam=group(g,'Rally projection'),n=k.seg(36);
  const radius=v=>54+v*250,height=v=>150+v*1050;
  const stops=[0,.16,.36,.62,1],strength=[.2,.115,.055,.02];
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
  if(state!=='build')controls(g,k);
  const tilt=group(g,'Mast seat',[0,1300,0],state==='hurt'?[.05,0,.07]:undefined);
  const head=mast(tilt,k,pose);
  if(state==='work'&&pose==='raise'&&c.signal!=='off')signal(head,k);
  if(state==='build')buildSite(g,k,1000,1000);
  if(state==='hurt')debris(g,k,[[520,640,150,110,.3],[-760,240,90,120,.8]]);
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
    k.box(rail,i===1?m.char:m.paint,[0,300+h/2,226],[164,h,52],9,[.13*(i-1),0,.1*i],[.6,.7]);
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
    k.box(rail,m.paint,[0,0,0],[164,700,52],9,undefined,[.8,1]);
  }
  debris(g,k,[[-420,-760,150,110,.6],[620,520,110,100,.2],[-860,-120,120,90,1.2],[260,-820,90,140,.4]]);
}
