import {group,panel,ellipsoid,loft,box,cylinder,ring,tube,hose,sides,clamp,mix,tau,surface,V,through} from '../model/geometry.js';
import {bolts,lead,port,linkage,pivot,bar,strut,shaft,axial,vent,barrel} from './hardware.js';
import {facets,formed,onFacets} from './sheet.js';
import {groove,studs} from '../model/plates.js';

function pair(h,m,side) {
  const h0=group(h,'Twin blaster',[0,0,0],[0,0,side*.318]);
  const core=group(h0,'Conduits');
  box(core,m.edge,[0,0,6],[52,59,137],2.33);
  box(core,m.under,[0,0,3],[73,40,124],2.15);
  for(const s of sides) {
    const gun=group(h0,'Emitter',[s*49,0,0],[0,s*.026,0]);
    gun.scale.set(.88,.88,1);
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
  for(const z of [-54,20])box(core,m.bearing,[0,-4,z],[108,41,19],2.27);
  box(core,m.skin,[0,33,7],[22,12,94],1.18);
  for(const z of [-32,-6,20,46])cylinder(core,m.graphite,[0,39.4,z],2.4,1.6,'y',2.1,8);
  for(const s of sides)for(const z of [-48,60])cylinder(core,m.graphite,[s*18,30.4,z],2.4,2,'y',2.1,8);
  for(let i=0;i<5;i++)box(core,m.recess,[0,-24.6,-2+i*7],[34,1.4,3.2],.4);
  pivot(h,m,[0,0,-88],31,73,m.edge,1);
}

function pad(g,m,s,p) {
  const guard=group(g,'Outer arm plate',p,[-.11,0,s*.21]);
  guard.scale.x=s;
  const xy=[[-62,-60],[-34,-92],[36,-72],[52,-34],[52,55],[36,90],[11,102],[-21,99],[-46,62]];
  const shape=(x,y,z)=>[z+22-.0018*y*y-.0023*x*x,y,-x];
  // A thin curved shell. The slot shows a dark backing and three lugs.
  formed(guard,m.under,xy.map(([x,y])=>[x*.93,y*.93]),9,shape,[-8,0,0]);
  formed(guard,m.copper,xy,9,shape);
  formed(guard,m.under,[[-14,-34],[12,-39],[14,-33],[14,58],[-10,64],[-16,58]],4,shape,[5,0,0]);
  for(let j=0;j<3;j++) {
    const y=j*29-21;
    box(guard,m.edge,[30-.0018*y*y,y,0],[4.52,15,18],1.44,[0,0,.0036*y]);
  }
  box(guard,m.under,[0,-7,0],[29,58,72],2.18);
  for(const [x,y] of [[-50,-52],[-28,-78],[30,-62],[43,-30],[43,48],[29,79],[8,89],[-17,87],[-37,56],[-47,4]]) {
    const [a,b,c]=shape(x,y,4.6);
    cylinder(guard,m.graphite,[a,b,c],2.3,2,'x',2.3,8);
  }
  tube(guard,m.gasket,Array.from({length:7},(_,i)=>shape(-33,-46+i*16,4.7)),.9,false,5,1);
  tube(guard,m.gasket,Array.from({length:7},(_,i)=>shape(28,-46+i*16,4.7)),.9,false,5,1);
}

// The sleeve and sliding rod have separate attachment points. Leave the
// hidden end inside the sleeve through the full elbow check.
function actuator(g,m,base,end) {
  const [sleeve,len]=linkage(g,'Ram sleeve',base,end);
  const rod=group(g,'Piston rod',end);
  rod.quaternion.copy(sleeve.quaternion);
  cylinder(sleeve,m.under,[0,len*.215,0],17.41,len*.43,'y',17.41,24);
  cylinder(rod,m.pin,[0,-len*.34,0],9.58,len*.68,'y',9.58,18);
  cylinder(sleeve,m.black,[0,len*.43,0],18,8);
  cylinder(rod,m.under,[0,-10,0],14,19);
  for(const [part,f] of [[sleeve,.12],[sleeve,.186],[rod,-.175]]) {
    cylinder(part,m.edge,[0,len*f,0],22.6,29,'y');
    for(const j of [-1,1])ring(part,m.bearing,[0,len*f+j*9,0],22.5,2.5);
  }
}

export function blasterArm(g,m,s,fold) {
  const h=group(g,s<0?'Right cannon':'Left cannon');
  const base=fold?[s*38,585,82]:[s*46,797,31];
  const shoulder=fold?[s*147,617,-91]:[s*303,795,66];
  const elbow=fold?[s*166,451,159]:[s*377,520,113];
  const firing=fold?[s*170,302,264]:[s*436,475,452];
  const tilt=fold?[2.095,-s*.227,.149*s]:[.036,-s*.046,.14*s];
  const gun=group(h,'Blaster mount',firing,tilt);
  const world=p=>V(...p).applyQuaternion(gun.quaternion).add(gun.position).toArray();
  const wrist=world([0,0,-88]);
  const brace=world([0,18,15]);
  const [trans,len]=linkage(h,'Shoulder beam',base,shoulder,[0,1,0]);
  // The beam is deepest where it enters the center block.
  const face=(y,w,d)=>[[-w,y,-d*.62],[-w*.7,y,-d],[w*.7,y,-d],[w,y,-d*.62],[w,y,d*.62],[w*.7,y,d],[-w*.7,y,d],[-w,y,d*.62]];
  const beam=[face(0,37,45),face(len*.3,33,40),face(len*.86,26,29),face(len,25,28)];
  facets(trans,m.edge,beam);
  const web=onFacets(beam);
  for(const r of [.55,1.86])groove(trans,m,web,t=>[t*8,r],16,.95);
  for(const u of [.5,1.5,2.5,4.5,5.5,6.5])studs(trans,m,web,[[u,.8],[u,1.72]],2.4,[.08,.05]);
  for(const z of [-1,1])lead(trans,m,[[0,len*.14,z*46],[z*6,len*.36,z*43],[z*6,len*.66,z*37],[0,len*.9,z*32]],4.2);
  for(const a of sides) {
    // Recessed trough with a sliding rod, following the taper.
    const lie=y=>a*(37-12*y/len);
    bar(trans,m.under,[lie(len*.24),len*.24,0],[lie(len*.86),len*.86,0],7,30,1.6,[0,0,1]);
    bar(trans,m.black,[lie(len*.28)+a*1.6,len*.28,0],[lie(len*.82)+a*1.6,len*.82,0],6,21,1.2,[0,0,1]);
    strut(trans,m,[lie(len*.3)+a*4,len*.3,0],[lie(len*.8)+a*4,len*.8,0],6.4,.5,m.skin);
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
  for(const a of sides) {
    for(const [y,z] of [[.2,-8],[.36,-10],[.55,-9],[.74,-8],[.88,-4]])cylinder(arm,m.graphite,[a*27,d*y,z],2.4,2,'x',2.4,8);
    bolts(arm,m,a*41.4,24,8,2.3);
    lead(arm,m,[[a*12,d*.86,-34],[a*14,d*.66,-38],[a*14,d*.36,-30],[a*10,d*.14,-22]],4);
  }
  const plate=fold?[s*191,608,-85]:[s*347,785,69];
  pad(h,m,s,plate);
  const [fore,l]=linkage(h,'Forearm spar',elbow,wrist,[0,1,0]);
  for(const a of sides) {
    bar(fore,m.edge,[a*22,0,0],[a*22,l,0],19,38,2.15);
    bar(fore,m.under,[a*31,23,0],[a*31,l-21,0],4,13,1.41);
  }
  cylinder(fore,m.black,[0,l*.5,0],14,l);
  for(const a of sides) {
    for(const y of [.14,.38,.62,.86])cylinder(fore,m.graphite,[a*33.4,l*y,0],2.3,1.8,'x',2.3,8);
    for(const y of [.26,.74])box(fore,m.bearing,[a*23,l*y,0],[23,10,42],1.8);
  }
  pivot(fore,m,[0,0,0],31.3,54,m.skin,1);
  pair(gun,m,s);
  const top=V(...shoulder).lerp(V(...elbow),.24).toArray();
  actuator(h,m,top,brace);
  const hoses=group(h,'Feed hoses');
  const hoseBegin=V(...shoulder).lerp(V(...elbow),.39).toArray();
  const route=fold?
    [hoseBegin,[s*198,481,-3],[s*209,295,46],[s*219,245,211],world([s*38,0,-89])]:
    [hoseBegin,[s*380,618,3],[s*411,480,41],[s*440,431,206],world([s*38,0,-89])];
  tube(hoses,m.black,route,11.62,false,16);
  tube(hoses,m.bearing,route.map(([x,y,z])=>[x+s*12,y+10,z+6]),4.26,false,9);
  return gun;
}

// The sniper's firing shield sits directly in front of the spine. Two
// quarter shells leave a vertical aperture for the single centerline gun.
export function sniperMount(g,m,open=false) {
  const h=group(g,'Sniper mantlet',[0,758,61]);
  if(!open) for(const s of sides) {
    const wing=group(h,'Forward shield');
    wing.scale.x=s;
    const front=(u,v,d)=>{
      const theta=u*1.24;
      const cut=10+Math.exp(-((v-.76)**2)/.022)*35;
      const x=cut+Math.sin(theta)*(123-cut+19*v+d);
      return [x,-245+v*321+u*61*(.5-v),268-(1-Math.cos(theta))*49+d-148*(v-.82)**2];
    };
    for(const depth of [0,-26]) surface(wing,depth===0?m.copper:m.under,24,36,(u,v)=>front(u,v,depth),{reverse:depth<0});
    for(const i of [0,1]) {
      surface(wing,m.edge,22,2,(u,v)=>front(i,u,-26*v),{reverse:i===1});
      surface(wing,m.edge,22,2,(u,v)=>front(u,i,-26*v),{reverse:i===0});
      tube(wing,m.under,Array.from({length:19},(_,j)=>front(i,j/18,0)),5);
    }
    for(const t of [.267,.708]) tube(wing,m.under,Array.from({length:26},(_,j)=>front(j/25,t,1)),2.48);
    // Narrow side ribs frame the exposed optical slot above the gun.
    bar(wing,m.copper,[114,37,233],[119,191,185],23,39,2.1);
    bar(wing,m.under,[98,70,218],[104,176,182],18,30,1.92);
    for(const t of [.24,.73]) {
      const a=[68,t*310-240,-36];
      bar(wing,m.edge,a,front(.46,t,-24),42,47,2.24);
      pivot(wing,m,a,37,77,m.edge,1);
    }
  }
  const gun=group(h,'Centerline rifle');
  cylinder(gun,m.under,[0,0,134],54,253,'z');
  cylinder(gun,m.edge,[0,0,259],37,114,'z',27);
  for(let j=0;j<9;j++) ring(gun,m.bearing,[0,0,303+9*j],20.5,3.8,'z');
  barrel(gun,m,[0,0,367],428,11.4,m.gun,1.09);
  for(const z of [421,426,620,715,733]) cylinder(gun,m.edge,[0,0,z],14.2,6,'z');
  return h;
}
