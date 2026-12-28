import {Vector3} from 'three';
import {group,box,cylinder,sides,mix} from '../model/geometry.js';
import {facets} from '../machines/sheet.js';
import {bareRibs,hits,lifted,shoulderBite,tear,tornCab,tornRing} from './atteDamage.js';
import {onPlane,outlineOf,shrink,slab} from './slab.js';
import {at,axle,u,waist} from './atteFrame.js';
import {engineGrille,cabWindow,cellOf,frontHatch,rearHatches,sideFace,bowFittings,bulkhead,cabFittings,keelFittings,sleeveFittings,sternFittings,tailRamp} from './atteFit.js';

// Lines of the hull on the port side, [x, y, z] in metres, listed along Z.
// The sill is the widest line and lies about 40 percent up. Plates run on
// below it to the hem, and blunt teeth hang over the leg roots. The bow is
// a falling wedge with a deep jaw. The stern is a tall flat block with one
// long sloped back, so the two halves do not mirror each other. From fold to
// sill each side is one true plane, and so carries one long clean plate.
const F={
  roof:[[1.16,6.26,.12],[1.0,5.98,2.1],[.62,5.34,4.5]],
  fold:[[2.0,5.46,.2],[1.844,5.096,3.0],[1.73,4.82,5.12]],
  sill:[[2.7,4.28,.72],[2.322,4.28,3.42],[1.98,4.28,5.86]],
  hem:[[2.54,3.54,.98],[2.19,3.52,3.5],[1.87,3.46,5.72]],
  nose:[.62,4.38,6.18],lip:[.62,3.34,6.08],jawSide:[1.66,2.98,5.42],jaw:[.56,2.92,5.82],
  jawBack:[1.42,2.98,4.3],jawIn:[.56,2.92,4.3],brow:[.6,4.86,5.42]
};
const R={
  roof:[[1.46,6.58,-2.06],[1.4,6.52,-4.7],[1.06,4.86,-8.02]],
  fold:[[2.18,5.74,-1.96],[1.93,5.66,-4.95],[2.036,4.72,-7.86]],
  sill:[[2.7,4.28,-2.66],[2.439,4.28,-5.45],[2.2,4.28,-8.0]],
  hem:[[2.535,3.5,-2.92],[2.29,3.52,-5.55],[2.07,3.58,-7.9]],
  foot:[1.02,3.66,-8.16]
};
const units=p=>at(...p);
const flip=([x,y,z])=>[-x,y,z];
// Point on one of the lines at a given Z.
function on(line,z) {
  const rows=[...line].sort((a,b)=>a[2]-b[2]);
  let i=rows.findIndex(p=>p[2]>=z);
  i=i<1?(i<0?rows.length-1:1):i;
  const [a,b]=[rows[i-1],rows[i]],t=(z-a[2])/(b[2]-a[2]);
  return a.map((v,k)=>mix(v,b[k],t));
}

// `tight` lists edges, by their first point, where two plates share a fold.
// The face lies `face` above the lines of the hull and the thickness goes
// inward. Raised plates would open a wedge along every fold.
function plate(g,mat,points,behind,o={}) {
  const list=points.map(units),n=list.length,shape=outlineOf(list,units(behind));
  const turned=shape.p[0].distanceTo(new Vector3(...list[0]))>1e-6;
  const gaps=Array(n).fill(u(o.seam??.004));
  for(const i of o.tight??[])gaps[turned?(2*n-2-i)%n:i]=0;
  slab(g,mat,shrink(shape,gaps),{depth:u(o.depth??.11),bevel:u(o.bevel??.006),lift:u((o.face??.02)-(o.depth??.11)),float:.25,back:o.back,
    holes:(o.holes??[]).map(ring=>onPlane(shape,ring))});
  return shape;
}
// A tall hatch set back into its plate. The leaf hinges along its foot.
function recessed(g,m,shape,ring,name) {
  const opening={...shape,p:onPlane(shape,ring)},low=[...opening.p].sort((a,b)=>a.y-b.y);
  const h=group(g,name,low[0].clone().add(low[1]).multiplyScalar(.5).toArray());
  const local={...opening,p:opening.p.map(q=>q.clone().sub(h.position))};
  slab(h,m.edge,shrink(local,-u(.02)),{depth:u(.05),bevel:u(.014),lift:-u(.17),float:.25});
  slab(h,m.skin,shrink(local,u(.13)),{depth:u(.035),bevel:u(.014),lift:-u(.12),float:.25});
  return h;
}

// Dark structure behind the plates, a hand's width inside every line.
function core(g,m,name,lines,stations,floor) {
  facets(g,m.under,stations.map(z=>{
    const half=['roof','fold','sill','hem'].map(k=>on(lines[k],z)).map(([x,y],i)=>[x-.22,y-(i<2?.2:0)]);
    half.push([1.3,floor]);
    return [...half.map(([x,y])=>units([x,y,z])),...half.reverse().map(([x,y])=>units([-x,y,z]))];
  })).name=name;
}
// Skirt from the sill to the hem, one long plate for each bay. Teeth are
// [from, to, bottom] and share the plate, so no seam runs up beside them.
function skirt(w,m,lines,from,to,teeth,back) {
  const low=z=>on(lines.hem,z),high=z=>on(lines.sill,z),points=[high(from),high(to),low(to)];
  for(const [a,b,y,slope=.3] of [...teeth].reverse()) {
    const cut=(b-a)*slope,tip=q=>[low(q)[0]-.03,y,q];
    points.push(low(b),tip(b-cut),tip(a+cut),low(a));
  }
  points.push(low(from));
  plate(w,m.low,points,back,{depth:.16,bevel:.02,face:.1,back:true});
}

export function frontHull(g,m,c={}) {
  const h=group(g,'Front hull'),mid=[0,4.6,2.6];
  const {roof,fold,sill,hem}=F,broken=c.condition==='damaged'||c.condition==='wreck';
  core(h,m,'Bow shell',F,[.5,2.1,3.0,3.45,4.5,5.3],3.3);
  plate(h,m.skin,[roof[0],roof[1],flip(roof[1]),flip(roof[0])],mid);
  plate(h,m.skin,[roof[1],roof[2],flip(roof[2]),flip(roof[1])],mid);
  for(const s of sides) {
    const w=group(h,'Bow plating');w.scale.x=s;
    const back=[-2,4.4,2.6];
    plate(w,m.skin,[roof[0],fold[0],fold[1],roof[1]],back);
    plate(w,m.skin,[roof[1],fold[1],fold[2],roof[2]],back);
    const face=sideFace(sill[0],sill[2],fold[2],fold[0]),hatch=cellOf(face,frontHatch),torn=hits(c,'front',s);
    const wall=plate(w,m.skin,[fold[0],fold[2],sill[2],sill[0]],back,{depth:.12,holes:[hatch,...torn.map(t=>tornRing(face,t))]});
    torn.forEach(t=>tear(w,m,face,t));
    const leaf=recessed(w,m,wall,hatch,'Fore side door');
    if(broken&&s<0)leaf.rotation.set(.1,.05,-.9);
    // The forward apron on the starboard side is shot away to stumps.
    skirt(w,m,F,.76,5.8,broken&&s<0?[[.95,2.95,2.6,.47],[3.5,3.95,3.24,.3],[4.15,4.4,3.36,.2],[4.75,5.2,3.16,.4]]:[[.95,2.95,2.6,.47],[3.55,5.0,2.98,.47]],back);
    // Glacis beside the cab carries the upper ball gun.
    plate(w,m.skin,[roof[2],fold[2],sill[2],F.nose,F.brow],[0,4.2,4.2],{depth:.12});
    // Blunt front block. The lower gun sits in its face, above the jaw.
    plate(w,m.skin,[sill[2],F.nose,F.lip,hem[2]],[0,4,4],{depth:.14});
    plate(w,m.low,[hem[2],F.lip,F.jaw,F.jawSide],[0,4,4],{depth:.16});
    plate(w,m.under,[F.jawSide,F.jaw,F.jawIn,F.jawBack],[0,5,4.6],{depth:.05});
    plate(w,m.under,[hem[2],F.jawSide,F.jawBack,[1.9,3.46,4.3]],[0,4,4.6],{depth:.05});
    bowFittings(w,m,{roof,fold,sill,hem},torn.length);
  }
  facets(h,m.under,[[4.2,.56],[5.7,.56]].map(([z,x])=>[[x,3.9,z],[x,2.95,z],[-x,2.95,z],[-x,3.9,z]].map(units)));
  facets(h,m.under,[[.35,.95,2.72,1.2,3.6],[2.3,.9,2.72,1.15,3.6],[3.0,.7,3.1,1.0,3.6]].map(keelRing));
  keelFittings(h,m,1);
  bulkhead(h,m,[[1.0,6.1,.36],[1.76,5.36,.42],[2.36,4.4,.86]],1);
  if(c.condition==='damaged')shoulderBite(h,m,z=>[on(roof,z),on(fold,z),on(sill,z)]);
  return h;
}
const keelRing=([z,b,y,t,top])=>
  [[t,top,z],[b,y+.22,z],[b-.24,y,z],[-b+.24,y,z],[-b,y+.22,z],[-t,top,z]].map(units);

export function rearHull(g,m,c={}) {
  const h=group(g,'Rear hull'),mid=[0,4.6,-4.6];
  const {roof,fold,sill,hem,foot}=R;
  core(h,m,'Stern shell',R,[-7.8,-6.4,-4.95,-4.7,-2.72],3.3);
  if(c.condition==='wreck')bareRibs(h,m,[roof[0],roof[1],flip(roof[1]),flip(roof[0])],7);
  else plate(h,m.skin,[roof[0],roof[1],flip(roof[1]),flip(roof[0])],mid,{depth:.13});
  // Three plates close the slope a player follows from behind. The middle one
  // lies deeper and carries the engine grille, so the back has a real relief.
  const inset=([x,y,z],k)=>[x*k,y,z],slope=[[-1,-.44],[-.44,.44],[.44,1]];
  slope.forEach(([a,b],i)=>plate(h,m.skin,[inset(roof[1],b),inset(roof[2],b),inset(roof[2],a),inset(roof[1],a)],mid,i===1?{depth:.03}:{}));
  engineGrille(h,m,roof);
  for(const s of sides) {
    const w=group(h,'Stern plating');w.scale.x=s;
    const back=[-2,4.4,-4.6];
    // A blast has thrown the starboard shoulder plate up on its roof hinge.
    const lid=c.condition==='damaged'&&s<0?lifted(w,roof[0],roof[1],-1.8):null;
    plate(lid??w,m.skin,[roof[0],fold[0],fold[1],roof[1]],back,{back:!!lid});
    if(lid)bareRibs(w,m,[roof[0],fold[0],fold[1],roof[1]],6);
    plate(w,m.skin,[roof[1],fold[1],fold[2],roof[2]],back);
    const face=sideFace(sill[0],sill[1],fold[1],fold[0]),cells=rearHatches.map(q=>cellOf(face,q)),torn=hits(c,'rear',s);
    const wall=plate(w,m.skin,[fold[0],sill[0],sill[2],fold[2],fold[1]],back,{depth:.12,holes:[...cells,...torn.map(t=>tornRing(face,t))]});
    torn.forEach(t=>tear(w,m,face,t));
    cells.forEach((ring,i)=>recessed(w,m,wall,ring,i?'Tall hatch':'Aft side door'));
    skirt(w,m,R,-7.95,-2.72,[[-7.1,-5.6,2.95,.47],[-4.9,-2.95,2.6,.47]],back);
    plate(w,m.edge,[fold[2],sill[2],hem[2],foot,roof[2]],[0,4.4,-6],{depth:.12});
    sternFittings(w,m,{roof,fold,sill,hem},torn.length,c.condition==='wreck',lid);
  }
  const tail=plate(h,m.edge,[roof[2],foot,flip(foot),flip(roof[2])],[0,4.4,-6],{depth:.1});
  tailRamp(h,m,tail);
  facets(h,m.under,[[-7.7,.8,3.4,1.1,3.7],[-5.3,.85,3.1,1.1,3.7],[-4.7,.95,2.72,1.2,3.6],[-2.35,.95,2.72,1.2,3.6]].map(keelRing));
  keelFittings(h,m,-1);
  bulkhead(h,m,[[1.26,6.4,-2.3],[1.98,5.58,-2.24],[2.42,4.4,-2.82]],-1);
  return h;
}

// Everything between the halves is dark and well inside the plates. Behind
// each drive a broad inner drum carries the cross shaft.
export function sleeve(g,m) {
  const h=group(g,'Flexible sleeve',at(0,4.5,waist));
  const loop=(z,k)=>{
    const half=[[.52,1.36],[.82,.95],[.86,-.95],[.6,-1.35]];
    return [...half,...half.map(([x,y])=>[-x,y]).reverse()].map(([x,y])=>at(x*k,y*k,z));
  };
  facets(h,m.black,[loop(-1.75,.84),loop(1.6,.84)]);
  for(let i=0;i<8;i++) {
    const z=-1.35+i*.36;
    facets(h,m.under,[loop(z-.08,.92),loop(z-.04,1),loop(z+.04,1),loop(z+.08,.92)]);
  }
  const y=axle[1]-4.5;
  cylinder(h,m.under,at(0,y,0),u(.5),u(3.8),'x',u(.5),32);
  for(const s of sides) {
    cylinder(h,m.bearing,at(s*1.36,y,0),u(.78),u(.5),'x',u(.78),40);
    cylinder(h,m.under,at(s*1.72,y,0),u(.66),u(.24),'x',u(.66),36);
  }
  box(h,m.under,at(0,-1.6,0),at(1.4,.36,3.2),u(.06));
  sleeveFittings(h,m,y);
  return h;
}

// Tall narrow cab between two side walls. It runs down to the front lip.
export function cab(front,m,c={}) {
  const h=group(front,'Forward casemate');
  const side=[[3.4,5.72],[5.3,6.3],[6.24,6.26],[6.5,5.1],[6.5,4.2],[6.3,3.62],[4.3,3.62]];
  if(c.condition==='wreck') {
    tornCab(h,m,side);
    slab(h,m.skin,outlineOf([[.5,5.72,3.4],[.5,6.3,5.3],[-.5,6.3,5.3],[-.5,5.72,3.4]].map(units),units([0,5,5.5])),{depth:u(.08),bevel:u(.02)});
    cabFittings(h,m,true);
    return h;
  }
  facets(h,m.under,[-.44,.44].map(x=>side.map(([z,y])=>units([x,y,z]))));
  for(const s of sides) {
    const w=group(h,'Cab wall');w.scale.x=s;
    const wall=outlineOf(side.map(([z,y])=>units([.44,y,z])),units([0,5,5.3]));
    slab(w,m.skin,wall,{depth:u(.1),bevel:u(.02)});
    // Side window: a triangle on its tip, upright along the front corner.
    const pane=outlineOf(cabWindow.map(([z,y])=>units([.44,y,z])),units([0,5,5.3]));
    slab(w,m.rim,shrink(pane,-u(.03)),{depth:u(.016),bevel:u(.006),lift:u(.1)});
    slab(w,m.window,pane,{depth:u(.012),bevel:u(.004),lift:u(.118)});
  }
  const pane=(a,b,w,behind)=>outlineOf([[w,...a],[w,...b],[-w,...b],[-w,...a]].map(([x,y,z])=>units([x,y,z])),units(behind));
  // Bone front with one tall upright pane.
  const face=pane([6.26,6.3],[4.3,6.52],.48,[0,5,5]);
  slab(h,m.skin,face,{depth:u(.09),bevel:u(.02)});
  const rake=(x,y)=>units([x,y,6.3+(6.26-y)*.1122]),glass=outlineOf([rake(.31,5.98),rake(.33,4.62),rake(-.33,4.62),rake(-.31,5.98)],units([0,5,5]));
  slab(h,m.under,shrink(glass,-u(.045)),{depth:u(.03),bevel:u(.01),lift:u(.085)});
  slab(h,m.window,glass,{depth:u(.012),bevel:u(.004),lift:u(.116)});
  // Three guard bars cross the tall pane.
  for(const y of [4.95,5.3,5.65]){const w=.33-(y-4.62)*.0147,z=6.3+(6.26-y)*.1122+.135;box(h,m.rubbed,units([0,y,z]),units([w*2+.06,.045,.035]),u(.01));}
  slab(h,m.skin,pane([6.3,5.3],[6.26,6.3],.5,[0,5,5.5]),{depth:u(.08),bevel:u(.02)});
  slab(h,m.skin,pane([5.72,3.4],[6.3,5.3],.5,[0,5,5.5]),{depth:u(.08),bevel:u(.02)});
  slab(h,m.edge,pane([4.28,6.52],[3.62,6.32],.5,[0,5,5]),{depth:u(.12),bevel:u(.02)});
  cabFittings(h,m);
  return h;
}
