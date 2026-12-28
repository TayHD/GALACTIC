// Back equipment for the squad roles. The play camera looks down from thirty
// meters, so each load has its own outline from above before any detail:
// two round magazines for the heavy, and a fan of rockets crossed by the
// launcher for the anti-armor trooper. Local +Z points away from the back
// and local +X is the wearer's right.
import {group,box,panel,cylinder,ring,tube,loft,sides,tau,insetScrew,hose,V} from './geometry.js';
import {bar} from '../machines/hardware.js';
import {raised,groove,studs,latch,over} from './plates.js';
import {rps6} from './specialWeapons.js';

// The plate that meets the vented backplate every trooper already wears, with a pad behind it and two hooks over
// the shoulder line.
function carrier(p,m,w,h) {
  const back=group(p,'Carrier frame');
  box(back,m.gasket,[0,0,-14],[w*.78,h*.84,18],5);
  panel(back,m.armor,[[-w*.5,-h*.38],[-w*.38,-h*.5],[w*.38,-h*.5],[w*.5,-h*.38],
    [w*.5,h*.34],[w*.42,h*.5],[-w*.42,h*.5],[-w*.5,h*.34]],14,2.4,[0,0,-2]);
  for(const s of sides) {
    for(const y of [-.3,.26])insetScrew(back,m,[s*w*.44,h*y,5.6],'z',3.6);
    const hook=group(back,'Shoulder hook',[s*w*.42,h*.5-4,-8]);
    tube(hook,m.gun,[[0,-18,2],[0,2,1],[0,9,-10],[0,8,-30],[0,-6,-46],[0,-42,-52]],5.2,false,8);
    box(hook,m.stock,[0,-12,4],[21,20,9],2);
    cylinder(hook,m.alloy,[0,-12,9.4],4.2,2.4,'z',3.7,14);
  }
  return back;
}

// Eight cells turn around a core between two end plates. The cells stay in
// view from the side and their contacts show in the top plate.
const reach=129;
function magazine(p,m,s) {
  const drum=group(p,'Cell magazine',[s*reach,0,31]);
  const r=73,half=95;
  cylinder(drum,m.gun,[0,0,0],25,half*2,'y',25,24);
  for(let i=0;i<8;i++) {
    const a=(i+.5)*tau/8,x=Math.sin(a)*48,z=Math.cos(a)*48;
    const cell=group(drum,'Power cell',[x,0,z]);
    cylinder(cell,m.stock,[0,0,0],17,half*2-8,'y',17,18);
    for(const y of [-41,41])cylinder(cell,m.bolt,[0,y,0],17.6,15,'y',17.6,18);
    for(const y of [-52,-30,30,52])cylinder(cell,m.graphite,[0,y,0],18,2.4,'y',18,18);
  }
  for(const end of sides) {
    const cap=group(drum,'End plate',[0,end*half,0],end<0?[Math.PI,0,0]:undefined);
    const rows=[[-21,r-3.4,r-3.4],[-19,r,r],[1,r,r],[5,r-1.4,r-1.4],[8.6,r-6.5,r-6.5],[9.6,r-9,r-9],[9.8,22,22]];
    const shell=loft(cap,m.armor,rows,null,48);
    const skin=over(shell,48);
    for(const row of [1.12,1.9])groove(cap,m,skin,t=>[t*tau,row],40,.9);
    studs(cap,m,skin,Array.from({length:8},(_,i)=>[(i+.5)*tau/8,1.5]),2.4,[.06,.2]);
    // Contacts and their dark wells, then the bayonet lock in the middle.
    for(let i=0;i<8;i++) {
      const a=(i+.5)*tau/8,x=Math.sin(a)*47,z=Math.cos(a)*47;
      cylinder(cap,m.recess,[x,9.9,z],14.4,1,'y',14.4,20);
      ring(cap,m.gun,[x,10.3,z],14,1.8,'y',20);
      cylinder(cap,m.bolt,[x,11,z],8.2,3.4,'y',7,14);
    }
    cylinder(cap,m.gun,[0,11,0],21,7,'y',18.6,28);
    ring(cap,m.alloy,[0,14.6,0],16.4,1.5,'y',28);
    for(let i=0;i<3;i++)box(cap,m.stock,[Math.sin(i*tau/3)*12,15.4,Math.cos(i*tau/3)*12],[9,3,5],.9,[0,i*tau/3,0]);
  }
  // Two guards and a girdle hold the end plates apart.
  for(const a of [.62,Math.PI-.62,Math.PI*.5]) {
    const post=group(drum,'Guard rail',[0,0,0],[0,s*a,0]);
    box(post,m.armor,[0,0,r-4],[17,half*2-30,9],2.6);
    for(const y of [-58,58]) {
      box(post,m.edging,[0,y,r+1.6],[13,17,3],1);
      cylinder(post,m.graphite,[0,y,r+3.6],2.5,1.8,'z',2.2,8);
    }
    tube(post,m.gasket,[[-6,-42,r+.9],[-6,42,r+.9]],.9,false,5,1);
    tube(post,m.gasket,[[6,-42,r+.9],[6,42,r+.9]],.9,false,5,1);
  }
  ring(drum,m.gun,[0,0,0],r-8,4.6,'y',48);
  // The arm that carries the drum on the frame.
  for(const y of [-52,52]) {
    const arm=group(drum,'Drum arm',[-s*68,y,-18]);
    box(arm,m.gun,[0,0,0],[58,19,17],2.4);
    box(arm,m.edging,[-s*4,0,9],[32,13,3],1);
    insetScrew(arm,m,[-s*12,0,11],'z',3);
  }
  return drum;
}

// Two magazines and the feed for the Z-6.
export function cellPack(p,m) {
  p.position.set(0,800,-139);
  carrier(p,m,142,212);
  const core=group(p,'Feed housing',[0,-3,34]);
  const rows=[[-101,31,20,0,0,.42],[-94,39,29,0,0,.4],[-60,43,35,0,0,.36],[44,43,37,0,0,.36],
    [80,41,32,0,-3,.38],[94,35,23,0,-8,.42],[98,27,15,0,-10,.5]];
  const shell=loft(core,m.armor,rows,null,56),skin=over(shell,56);
  for(const row of [2.16,3.2])groove(core,m,skin,t=>[(t*2-1)*1.7,row],22,.95);
  raised(core,m.armor,skin,[-.5,.5],[2.28,2.9],{height:2.6,nu:8,nv:5,bevel:.07,cut:.08});
  studs(core,m,skin,[[-.62,2.3],[.62,2.3],[-.62,2.95],[.62,2.95],[-.5,3.5],[.5,3.5]],2.4,[.04,.1]);
  for(const s of sides)latch(core,m,skin,s*1.5,2.6,{w:18,h:10,options:[.04,.1]});
  // Heat leaves by a louvered bay low on the housing.
  box(core,m.recess,[0,-61,36],[50,34,3],1.2);
  for(let i=0;i<4;i++)box(core,m.gun,[0,-73+i*8,38],[47,4.6,3.4],.9,[-.4,0,0]);
  const gauge=group(core,'Charge gauge',[0,12,41]);
  box(gauge,m.gun,[0,0,0],[30,13,5],1.4);
  for(let i=0;i<4;i++)box(gauge,i<3?m.bolt:m.recess,[-9+i*6,0,2.8],[4,8,1.2],.4);
  tube(core,m.gun,[[-24,92,-4],[-24,112,-4],[-17,120,-4],[17,120,-4],[24,112,-4],[24,92,-4]],4.6,false,8).userData.relief=null;
  cylinder(core,m.stock,[0,120,-4],6.6,27,'x',6.6,16);
  for(const s of sides) {
    magazine(p,m,s);
    // A manifold joins both magazines above the housing.
    const pipe=tube(p,m.metal,[[s*36,72,38],[s*50,98,34],[s*76,119,30],[s*108,121,31],[s*reach,119,31]],6.4,false,10);
    pipe.userData.relief=null;
    cylinder(p,m.gun,[s*reach,115,31],12,12,'y',9,18);
    cylinder(p,m.gun,[s*37,72,38],10,14,'x',10,16);
  }
  // The armored feed leaves the right magazine, turns under the pack and
  // parks its coupling on the frame, clear of the arm.
  hose(p,m.stock,[[reach,-101,31],[reach+2,-136,31],[108,-164,31],[66,-166,30],[38,-142,31],[28,-112,31]],11.5,7,14).userData.relief=null;
  cylinder(p,m.gun,[reach,-108,31],16,12,'y',16,20);
  cylinder(p,m.bolt,[reach,-116,31],13.6,5,'y',13.6,20);
  const plug=group(p,'Feed coupling',[28,-112,31],[0,0,-.42]);
  cylinder(plug,m.gun,[0,0,0],15,17,'y',15,20);
  ring(plug,m.alloy,[0,-6,0],14.6,1.6,'y',20);
  for(const s of sides)box(plug,m.stock,[s*15,0,0],[5,14,9],1.2);
  // A second sleeve for one spare barrel cluster ring and tools, low left.
  const kit=group(p,'Tool roll',[-46,-122,18]);
  cylinder(kit,m.duck,[0,0,0],17,74,'x',17,24);
  for(const x of [-23,23]) {
    ring(kit,m.canvas,[x,0,0],17.4,2.2,'x',24);
    box(kit,m.gun,[x,0,18.5],[9,12,4],1);
  }
}

function rocket(parent,m) {
  const r=group(parent,'RPS-6 rocket');
  cylinder(r,m.armor,[0,0,0],17.5,150,'y',17.5,24);
  for(const y of [45,56])cylinder(r,m.graphite,[0,y,0],18,3,'y',18,24);
  cylinder(r,m.bolt,[0,68,0],18.2,8,'y',18.2,24);
  loft(r,m.stock,[[72,18,18],[76,21.4,21.4],[92,21.4,21.4],[110,18,18],[126,11.6,11.6],[134,6.4,6.4],[137,3,3]],null,24);
  ring(r,m.alloy,[0,77,0],20.8,1.3,'y',24);
  cylinder(r,m.bolt,[0,139,0],3.4,8,'y',2.4,12);
  for(let i=0;i<4;i++) {
    const fin=group(r,'Fin',[0,0,0],[0,(i+.5)*tau/4,0]);
    box(fin,m.gun,[0,34,19.4],[2.6,18,6],.7);
  }
  return r;
}

// The launcher rides across the back with its open end over the right
// shoulder, leaning forward so that its length also shows from the side. The
// game takes the same transform when the weapon is slung.
export const slungLauncher={position:[0,6,93],slope:.70,lean:.21,center:-184};
const slungFrame=(p,name)=>{
  const {position,slope,lean}=slungLauncher,frame=group(p,name,position);
  frame.rotation.set(0,lean,slope,'ZYX');
  return frame;
};
export function sling(p,m,config={}) {
  const frame=slungFrame(p,'Slung launcher');
  const weapon=rps6(frame,m,config);
  weapon.position.set(-slungLauncher.center,0,0);
  // Grip toward the lower right, sight toward the neck.
  weapon.rotation.set(0,0,0);
  return frame;
}

export function rocketPack(p,m,config={}) {
  p.position.set(0,800,-139);
  carrier(p,m,150,206);
  const body=group(p,'Fire control case',[38,-22,14]);
  const rows=[[-74,30,15,0,0,.4],[-68,37,22,0,0,.38],[-30,39,25,0,0,.36],[46,39,25,0,0,.36],[66,36,20,0,-2,.4],[72,28,13,0,-3,.5]];
  const shell=loft(body,m.armor,rows,null,48),skin=over(shell,48);
  for(const row of [1.9,3.2])groove(body,m,skin,t=>[(t*2-1)*1.7,row],20,.95);
  studs(body,m,skin,[[-.8,1.6],[.8,1.6],[-.8,3.4],[.8,3.4]],2.4,[.04,.1]);
  latch(body,m,skin,1.5,2.5,{w:18,h:10,options:[.04,.1]});
  // Quiver: three open sleeves fanned over the left shoulder.
  const quiver=group(p,'Rocket quiver',[-14,-78,16]);
  for(const [i,x] of [-74,-28,18].entries()) {
    const tubeGroup=group(quiver,'Rocket sleeve',[x*.62,0,0],[0,0,[.5,.25,0][i]]);
    const sleeve=[[0,17,17],[4,22.6,22.6],[18,23.4,23.4],[22,22.4,22.4],[128,22.4,22.4],[132,24.4,24.4],[146,24.4,24.4],[149,22.8,22.8],[149,19,19],[120,18.6,18.6]];
    const wall=loft(tubeGroup,m.armor,sleeve,null,32,false),on=over(wall,32);
    for(const row of [3.1,3.9])groove(tubeGroup,m,on,t=>[t*tau,row],26,.9);
    studs(tubeGroup,m,on,Array.from({length:6},(_,k)=>[(k+.5)*tau/6,5.5]),2,[.08,.1]);
    // A window shows whether the sleeve is loaded.
    raised(tubeGroup,m.gun,on,[-.42,.42],[3.24,3.42],{height:1.6,nu:5,nv:3,bevel:.12,cut:.1});
    cylinder(tubeGroup,m.gun,[0,-3,0],15,8,'y',18,20);
    const round=rocket(tubeGroup,m);
    round.position.y=86;
    box(tubeGroup,m.gasket,[0,138,24],[13,18,6],1.6);
    box(tubeGroup,m.alloy,[0,138,27.4],[8,9,2],.7);
  }
  // Two straps and a rail tie the fan together.
  for(const [y,w] of [[30,118],[96,170]]) {
    const rail=group(quiver,'Quiver rail',[-26-(y>50?14:0),y,-20]);
    box(rail,m.gun,[0,0,0],[w,13,8],2);
    for(const x of [-w*.42,w*.42])insetScrew(rail,m,[x,0,4.6],'z',2.8);
  }
  // Two open jaws carry the launcher clear of the quiver.
  const cradle=slungFrame(p,'Launcher cradle');
  for(const [x,r] of [[-146,16],[84,31]]) {
    const jaw=group(cradle,'Launcher jaw',[x,0,0]);
    const arc=Array.from({length:13},(_,i)=>{
      const a=Math.PI*.98+i/12*Math.PI*1.04;
      return [0,Math.cos(a)*(r+4),Math.sin(a)*(r+4)];
    });
    for(const s of sides)tube(jaw,m.gun,arc.map(([,y,z])=>[s*6,y,z]),4.2,false,8,2).userData.relief=null;
    box(jaw,m.stock,[0,0,-r-5],[25,r*1.25,9],2.2);
    for(const s of sides) {
      box(jaw,m.edging,[0,s*(r+5),1],[23,9,16],1.8);
      cylinder(jaw,m.alloy,[0,s*(r+5),10],3.6,2.6,'z',3.1,12);
    }
    // The upper jaw stands on the frame. The lower one hangs outside it, so
    // its arm runs back to the bottom edge, under the sleeves.
    const base=group(p,'Cradle foot',x>0?[62,58,5]:[-42,-94,5]);
    cradle.updateWorldMatrix(true,true);
    p.updateWorldMatrix(true,false);
    const from=p.worldToLocal(jaw.localToWorld(V(0,0,-r-8))).toArray();
    bar(p,m.gun,from,base.position.toArray(),17,19,2);
    box(base,m.edging,[0,0,2],[36,x>0?36:24,8],2.2);
    for(const s of sides)for(const t of sides)cylinder(base,m.graphite,[s*13,t*(x>0?13:7),6.4],2.6,2,'z',2.2,8);
  }
  if(config.weapon!=='rps6'&&config.stow!==false)sling(p,m,config);
}

