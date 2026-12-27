import {group,box,loft,ring,surface,cylinder,ellipsoid,sides,tau,mix} from '../model/geometry.js';
import {bar,linkage,pivot} from '../machines/hardware.js';
import {rivet} from './chassis.js';
import {noise} from './turboPlate.js';

// Five sliding-pillar stations per side. The pillar carries the load and
// is also the kingpin. An inclined ram, ball mounted on the keel, takes
// the braking load. Station 1 is at the bow.
export const pitch=345,wheelbase=[2,1,0,-1,-2].map(k=>k*pitch-73);
export const wheelRadius=161,rideHeight=161,rimRadius=97;
export const steering=[-.19,-.098,0,.098,.19];
const pillar=202,track=319;
const anchor=[188,350,96],ball=[-12,10,26];

// Round shoulders and four drain grooves separate five ribs. The lugs
// sit on the ribs, leaving the grooves clear for the whole revolution.
const section=[[-66,85],[-78,88],[-81,97],[-81,122],[-77,141],[-69,153],[-60,157],[-47,157],[-45,147],[-39,147],[-37,157],
  [-15,157],[-13,147],[-8,147],[-6,157],[6,157],[8,147],[13,147],[15,157],[37,157],[39,147],[45,147],
  [47,157],[60,157],[69,153],[77,141],[81,122],[81,97],[78,88],[66,85]];

function lugs(h,m,skip=()=>false){
  for(let j=0;j<26;j++){
    if(skip(j/26))continue;
    const t=group(h,'Tread shoe',[0,0,0],[tau*(j+.5)/26,0,0]);
    for(const s of sides){
      box(t,m.tread,[s*61,150,0],[24,13,19],1.2,[0,0,-s*.33]);
      box(t,m.tread,[s*26,156,s*9],[21,6,20],0,[0,s*.31,0]);
    }
  }
}

function tire(h,m,state){
  if(state==='rim'){
    // Fire leaves the steel beads and part of the carcass on the floor.
    for(const x of [-54,-43,43,54])ring(h,m.char,[x,0,0],rimRadius+1,5,'x',40);
    for(const [a,b] of [[2.2,4.1],[4.9,5.9],[.4,1.1]]){
      surface(h,m.char,10,12,(u,v)=>{
        const t=mix(a,b,v),x=mix(-72,72,u);
        const r=rimRadius+3+7*Math.sin(u*9+v*13)*(1-Math.abs(v*2-1));
        return [x,Math.cos(t)*r,Math.sin(t)*r];
      },{reverse:true});
    }
    return;
  }
  if(state==='shred'){
    // The run-flat casing let go below the axle. Its torn ends hang free.
    surface(h,m.tire,section.length-1,44,(u,v,i)=>{
      const [x,r]=section[i],a=mix(-2.02,1.74,v)+(v<.03||v>.97?.21*(noise(i,3)-.5):0);
      const fray=v<.08||v>.92?6*noise(i,7):0;
      return [x,Math.cos(a)*(r-fray),Math.sin(a)*(r-fray)];
    },{reverse:true});
    lugs(h,m,t=>t>.255&&t<.7);
    for(const [a,x,l] of [[1.77,-46,60],[1.74,12,43],[-1.99,31,25],[-2.0,-34,21]]){
      const strip=group(h,'Loose tread',[x,Math.cos(a)*145,Math.sin(a)*145],[a>0?.38:-.38,0,.1]);
      box(strip,m.tire,[0,-l*.42,0],[33,l,8],1.2);
    }
    return;
  }
  const flat=state==='flat';
  const body=loft(h,m.tire,section,flat?([x,y,z],{s,c})=>{
    // Loft runs in local Y before turning on its side. The unsupported
    // casing collapses on the contact patch and spreads sideways.
    const drop=Math.max(0,x-126);
    return [x-drop,y+Math.sign(y)*drop*.86,z*(1+drop*.0021)];
  }:null,56);
  body.rotateZ(-Math.PI/2);
  if(flat)body.rotation.x=0;
  lugs(h,m,flat?t=>Math.abs(t-.5)<.13||Math.abs(t-.17)<.055:undefined);
  if(flat)for(const [a,z] of [[1.0,24],[1.24,-19]]){
    const strip=group(h,'Loose tread',[0,0,0],[a,0,0]);
    box(strip,m.tire,[z,171,10],[37,5,61],1.4,[-.37,.12,.1]);
  }
}

export function wheel(h,m,state='ready'){
  tire(h,m,state);
  const worn=state==='rim';
  const skin=worn?m.char:m.skin,dark=worn?m.burnt:m.under;
  // A drop center rim, exposed once the casing has gone.
  const bare=worn||state==='shred';
  if(bare)loft(h,dark,[[-64,85],[-76,97],[-66,97],[-52,79],[52,79],[66,97],[76,97],[64,85]],null,40).rotateZ(-Math.PI/2);
  else cylinder(h,dark,[0,0,0],82,128,'x',82,40);
  ring(h,worn?m.char:m.gun,[78,0,0],91,4,'x',48);
  ring(h,worn?m.char:m.bearing,[-78,0,0],91,4,'x',40);
  // Pale outer cap, a raised bar in a shallow slot and eight studs.
  const face=group(h,'Hub cap',[63,0,0]);
  cylinder(face,m.black,[1,0,0],86,9,'x',86,44);
  cylinder(face,skin,[7,0,0],76,9,'x',70,44);
  ring(face,worn?m.char:m.edge,[11,0,0],64,2.2,'x',40);
  cylinder(face,skin,[13,0,0],54,5,'x',51,36);
  box(face,dark,[15.4,0,0],[2,29,91],.8);
  box(face,worn?m.char:m.bearing,[18,0,0],[6,15,79],1.8);
  for(let j=0;j<8;j++){
    const a=tau*(j+.5)/8;
    rivet(face,m,[12,69*Math.cos(a),69*Math.sin(a)],4.2,'x',m.bearing);
  }
  for(let j=0;j<12;j++){
    const a=group(h,'Rim section',[0,0,0],[tau*j/12,0,0]);
    box(a,m.gun,[70,84,0],[9,8,13],1);
  }
  // Hub motor on the inboard side, inside the tyre bead.
  cylinder(h,m.gun,[-72,0,0],74,20,'x',78,36);
  ring(h,m.bearing,[-82,0,0],57,3,'x',36);
}

export function station(side,m,i,{travel=0,steer=0,state='ready',spin=0,lost=false}={}){
  const mount=group(side,'Suspension station',[0,0,wheelbase[i]]);
  const metalOf=state==='rim'?m.burnt:m.bearing;
  // Pillar housing, twin clamp bands and the tie back to the keel.
  cylinder(mount,m.under,[pillar,330,0],32,118,'y',32,28);
  cylinder(mount,m.keel,[pillar,331,0],35,55,'y',35,28);
  for(const y of [294,369]){
    ring(mount,metalOf,[pillar,y,0],33,3.6,'y',28);
    box(mount,metalOf,[176,y,0],[31,19,49],2);
  }
  cylinder(mount,m.black,[pillar,267,0],28,14,'y',31,28);
  for(const z of sides)bar(mount,m.under,[165,372,z*57],[pillar,296,z*22],15,21,2);

  const carrier=group(mount,'Suspension carrier',[pillar,rideHeight+travel,0]);
  cylinder(carrier,m.pin,[0,108,0],19,206,'y',19,24);
  for(const y of [47,59,71])ring(carrier,m.black,[0,y,0],21,3,'y',24);
  box(carrier,m.under,[0,0,0],[37,79,54],5);
  cylinder(carrier,metalOf,[0,38,0],27,15,'y',27,24);
  cylinder(carrier,metalOf,[0,-42,0],24,9,'y',24,24);
  ellipsoid(carrier,metalOf,ball,[17,17,17],null,16);

  const knuckle=group(carrier,'Steering knuckle',[0,0,0],[0,steer,0]);
  for(const y of sides)box(knuckle,m.gun,[15,y*30,0],[37,14,47],2.5);
  cylinder(knuckle,m.gun,[27,0,0],47,20,'x',56,28);
  bar(knuckle,metalOf,[2,31,-23],[6,31,-55],9,11,1.6);
  if(lost)cylinder(knuckle,m.char,[41,0,0],21,30,'x',17,18);
  else{
    const road=group(knuckle,'Road wheel',[track-pillar,0,0],[spin,0,0]);
    wheel(road,m,state);
  }
  // The two halves share an axis and overlap throughout the travel.
  const [bx,by,bz]=[pillar+ball[0],rideHeight+travel+ball[1],ball[2]];
  cylinder(mount,m.under,[174,anchor[1],anchor[2]],41,24,'x',41,30);
  cylinder(mount,metalOf,[187,anchor[1],anchor[2]],34,10,'x',31,30);
  const [housing,span]=linkage(mount,'Radius ram',anchor,[bx,by,bz]);
  ellipsoid(housing,metalOf,[0,0,0],[24,24,24],null,18);
  cylinder(housing,m.under,[0,62,0],15,96,'y',15,22);
  cylinder(housing,metalOf,[0,109,0],18,13,'y',18,22);
  const [rod]=linkage(carrier,'Radius rod',ball,[anchor[0]-pillar,anchor[1]-rideHeight-travel,anchor[2]]);
  cylinder(rod,m.pin,[0,span*.5-15,0],9,span-34,'y',9,16);
  return mount;
}

// Folded trusses at both ends carry the outer pillars and the tow points.
export function bumper(g,m,z,s){
  const h=group(g,'End frame',[0,0,z],[0,s<0?Math.PI:0,0]);
  for(const x of sides){
    cylinder(h,m.keel,[x*185,305,-13],34,150,'y',34,28);
    cylinder(h,m.under,[x*185,203,-13],29,74,'y',29,28);
    for(const y of [237,262,356])ring(h,m.bearing,[x*185,y,-13],y===237?31:35,3.5,'y',28);
    box(h,m.under,[x*157,150,-13],[42,26,38],3);
  }
  pivot(h,m,[0,92,8],15,268,m.bearing,0);
  return h;
}
