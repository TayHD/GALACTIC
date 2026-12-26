import {group,panel,ellipsoid,loft,box,cylinder,ring,tube,hose,sides,clamp,mix,tau,surface,V,through} from '../model/geometry.js';
import {port,linkage,pivot,bar,strut,shaft,axial,vent,barrel} from './hardware.js';

function pair(h,m,fold) {
  const h0=group(h,'Twin blaster',[0,0,0],[0,0,.261]);
  const core=group(h0,'Conduits');
  box(core,m.edge,[0,0,6],[52,59,137],2.33);
  box(core,m.under,[0,0,3],[73,40,124],2.15);
  for(const s of sides) {
    const gun=group(h0,'Emitter',[s*32,0,0]);
    const body=[[ -82,21,22],[-56,33,31],[27,33,32],[65,29,26],[93,19,18],[99,16,14]];
    axial(gun,m.edge,body,28);
    cylinder(gun,m.bearing,[0,0,-83],21,27,'z');
    cylinder(gun,m.black,[0,0,-95],16,24,'z');
    ring(gun,m.under,[0,0,-101],15.4,2.71,'z');
    for(let i=0;i<17;i++) ring(gun,m.under,[0,0,-53+i*5],32.6,2.16,'z',28);
    for(const i of [-1,1]) box(gun,m.bearing,[0,i*30,2],[11,7,115],1.73);
    axial(gun,m.copper,[[31,33,32],[48,32,31],[67,27,27],[80,22,22],[95,15,15]],28);
    cylinder(gun,m.bearing,[0,0,119],11.7,55,'z');
    for(const z of [102,122,151]) cylinder(gun,m.edge,[0,0,z],13.6,11,'z');
    cylinder(gun,m.gun,[0,0,180],10.3,79,'z');
    cylinder(gun,m.bearing,[0,0,217],13.1,26,'z');
    ring(gun,m.edge,[0,0,208],13.2,1.73,'z');
    port(gun,m,[0,0,230],12.8,m.black,'z',m.edge);
  }
  box(core,m.skin,[0,33,7],[22,12,94],1.18);
  pivot(h,m,[0,0,-88],31,73,m.edge,1);
}

function pad(g,m,s,p) {
  const guard=group(g,'Outer arm plate',p,[-.11,0,s*.21]);
  guard.scale.x=s;
  const xy=[[-69,-63],[-34,-92],[39,-70],[54,-32],[53,55],[36,91],[11,102],[-21,99],[-45,65]];
  const shape=(x,y,z)=>[z+22-.0018*y*y-.0023*x*x,y,-x];
  panel(guard,m.copper,xy,18,2.36,[0,0,0],null,shape);
  panel(guard,m.under,[[-16,-31],[14,-37],[14,60],[-16,65]],4,1.58,[10,0,0],null,shape);
  for(let j=0;j<3;j++) {
    const y=j*29-21;
    box(guard,m.edge,[36-.0018*y*y,y,0],[4.52,20,21],1.44,[0,0,.0036*y]);
  }
  box(guard,m.under,[0,-7,0],[29,58,72],2.18);
}

export function blasterArm(g,m,s,fold) {
  const h=group(g,s<0?'Right cannon':'Left cannon');
  const base=fold?[s*38,585,82]:[s*46,797,31];
  const shoulder=fold?[s*147,617,-91]:[s*288,791,66];
  const elbow=fold?[s*166,451,159]:[s*346,512,113];
  const firing=fold?[s*160,274,270]:[s*354,367,407];
  const tilt=fold?[2.095,-s*.227,.149*s]:[.036,-s*.046,.14*s];
  const gun=group(h,'Blaster mount',firing,tilt);
  const world=p=>V(...p).applyQuaternion(gun.quaternion).add(gun.position).toArray();
  const wrist=world([0,0,-88]);
  const brace=world([0,18,15]);
  const [trans,len]=linkage(h,'Shoulder beam',base,shoulder,[0,1,0]);
  box(trans,m.edge,[0,len*.5,0],[56,len,62],2.4);
  for(const a of sides) {
    box(trans,m.under,[a*28,len*.56,0],[9,len*.75,51],1.95);
    box(trans,m.bearing,[a*32,len*.62,0],[6,len*.63,29],1.8);
    strut(trans,m,[a*36,len*.19,0],[a*36,len*.86,0],6.81,.52,m.skin);
  }
  cylinder(trans,m.under,[0,14,0],44,25,'y');
  pivot(h,m,shoulder,39,91,m.edge,1).rotation.y=-.41*s;
  const [arm,d]=linkage(h,'Link arm',elbow,shoulder,[0,0,1]);
  pivot(arm,m,[0,0,0],35.3,79,m.edge,1);
  box(arm,m.under,[0,d*.73,-11],[52,d*.321,61],2.24);
  for(const a of sides) {
    panel(arm,m.edge,[[-23,13],[-27,d*.215],[-12,d*.51],[-17,d*.82],[0,d-10],[24,d-10],[19,d*.36],[12,27]],11,1.92,[a*19,0,-11],[0,Math.PI/2,0]);
  }
  strut(arm,m,[0,d-25,0],[0,27,0],17,.33,m.bearing);
  cylinder(arm,m.copper,[0,d*.455,0],21.9,36,'y');
  const plate=fold?[s*191,608,-85]:[s*332,785,69];
  pad(h,m,s,plate);
  const [fore,l]=linkage(h,'Forearm spar',elbow,wrist,[0,1,0]);
  for(const a of sides) {
    bar(fore,m.edge,[a*22,0,0],[a*22,l,0],19,38,2.15);
    bar(fore,m.under,[a*31,23,0],[a*31,l-21,0],4,13,1.41);
  }
  cylinder(fore,m.black,[0,l*.5,0],14,l);
  pivot(fore,m,[0,0,0],31.3,54,m.skin,1);
  pair(gun,m,fold);
  const top=V(...shoulder).lerp(V(...elbow),.24).toArray();
  strut(h,m,top,brace,17.41,.61,m.under);
  const [link,L]=linkage(h,'Compression fitting',top,brace);
  for(const a of [.12,.186,.825]) {
    cylinder(link,m.edge,[0,L*a,0],22.6,29,'y');
    for(const j of [-1,1]) ring(link,m.bearing,[0,L*a+j*9,0],22.5,2.5);
  }
  const hoseBegin=V(...shoulder).lerp(V(...elbow),.39).toArray();
  const route=fold?
    [hoseBegin,[s*198,481,-3],[s*209,295,46],[s*219,245,211],world([s*38,0,-89])]:
    [hoseBegin,[s*375,618,-11],[s*397,394,41],[s*394,295,206],world([s*38,0,-89])];
  tube(h,m.black,route,11.62,false,16);
  tube(h,m.bearing,route.map(([x,y,z])=>[x+s*12,y+10,z+6]),4.26,false,9);
  return gun;
}

// The sniper's firing shield sits directly in front of the spine. Two
// quarter shells leave a vertical aperture for the single centerline gun.
export function sniperMount(g,m,open=false) {
  const h=group(g,'Sniper mantlet',[0,618,61]);
  if(!open) for(const s of sides) {
    const wing=group(h,'Forward shield');
    wing.scale.x=s;
    const front=(u,v,d)=>{
      const theta=u*1.295;
      const cut=52+Math.pow(Math.sin(v*Math.PI),4)*13;
      const x=cut+Math.sin(theta)*(250+34*Math.sin(v*Math.PI)+d);
      return [x,-236+v*540+Math.sin(theta)*(.53-v)*74,2+Math.cos(theta)*(278+d)-Math.pow(v-.51,2)*384];
    };
    for(const depth of [0,-26]) surface(wing,depth===0?m.copper:m.under,24,36,(u,v)=>front(u,v,depth),{reverse:depth<0});
    for(const i of [0,1]) {
      surface(wing,m.edge,22,2,(u,v)=>front(i,u,-26*v));
      surface(wing,m.edge,22,2,(u,v)=>front(u,i,-26*v));
      tube(wing,m.under,Array.from({length:19},(_,j)=>front(i,j/18,0)),5);
    }
    for(const t of [.267,.708]) tube(wing,m.under,Array.from({length:26},(_,j)=>front(j/25,t,1)),2.48);
    for(const t of [.24,.73]) {
      const a=[68,t*445-180,-36];
      bar(wing,m.edge,a,front(.46,t,-24),42,47,2.24);
      pivot(wing,m,a,37,77,m.edge,1);
    }
  }
  cylinder(h,m.under,[0,0,134],54,253,'z');
  cylinder(h,m.edge,[0,0,259],42,148,'z');
  for(let j=0;j<11;j++) ring(h,m.bearing,[0,0,302+9*j],34,5.4,'z');
  barrel(h,m,[0,0,367],419,21.4,m.gun,1.5);
  for(const z of [421,426,620,715,733]) cylinder(h,m.edge,[0,0,z],26.2,9.7,'z');
  box(h,m.under,[0,34,391],[19,22,133],1.8);
  return h;
}
