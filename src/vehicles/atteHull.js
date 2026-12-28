import {group,box,cylinder,sides} from '../model/geometry.js';
import {facets} from '../machines/sheet.js';
import {outlineOf,shrink,slab} from './slab.js';
import {at,axle,u,waist} from './atteFrame.js';

// Fold points of the two hull halves on the port side, [x, y, z] in metres.
// Each half is a few broad plates over a dark core. The plates overlap the
// core at the waist and leave a deep gap around the center drive.
const F={
  roofAft:[1.2,6.38,.12],roofMid:[1.05,6.08,2.15],roofFore:[.62,5.36,4.5],
  foldAft:[2.04,5.5,.2],foldMid:[1.9,5.14,3.0],foldFore:[1.36,4.62,5.02],
  sillAft:[2.64,4.08,.78],sillMid:[2.6,4.08,3.42],tip:[1.72,4.08,5.62],nose:[.74,4.08,6.14],
  skirtAft:[2.56,2.92,1.2],skirtFore:[2.56,2.92,2.14],brow:[.6,4.8,5.35]
};
const R={
  roofFore:[1.32,6.42,-2.0],roofMid:[1.22,6.26,-3.55],roofAft:[.84,5.2,-6.95],
  foldFore:[2.1,5.52,-1.9],foldMid:[2.0,5.3,-4.55],foldAft:[1.6,4.74,-7.3],
  sillFore:[2.64,4.08,-2.74],sillMid:[2.6,4.08,-5.05],sillAft:[1.95,4.08,-7.72],
  skirtFore:[2.56,2.92,-3.12],skirtAft:[2.56,2.92,-4.0],
  lip:[.94,4.84,-7.86],keel:[.94,4.08,-8.04]
};
const units=p=>at(...p);
const flip=([x,y,z])=>[-x,y,z];

function plate(g,mat,points,behind,o={}) {
  const shape=outlineOf(points.map(units),units(behind));
  const seam=shrink(shape,u(Array.isArray(o.seam)?.012:o.seam??.014));
  slab(g,mat,seam,{depth:u(o.depth??.11),bevel:u(o.bevel??.02),lift:u(o.lift??0)});
  return shape;
}
// One raised frame inside a plate, with quiet space around it.
function frame(g,mat,shape,margin,o={}) {
  slab(g,mat,shrink(shape,Array.isArray(margin)?margin.map(u):u(margin)),{depth:u(o.depth??.05),bevel:u(o.bevel??.025),lift:u(o.lift??.11)});
}

function door(g,mat,shape,name,margin) {
  const inner=shrink(shape,u(margin)),lowest=[...inner.p].sort((a,b)=>a.y-b.y);
  const h=group(g,name,lowest[0].clone().add(lowest[1]).multiplyScalar(.5).toArray());
  const local={...inner,p:inner.p.map(q=>q.clone().sub(h.position))};
  slab(h,mat,local,{depth:u(.05),bevel:u(.025),lift:u(.115)});
  slab(h,mat,shrink(local,u(.17)),{depth:u(.045),bevel:u(.02),lift:u(.165)});
  return h;
}

// Dark structure behind the plates. It stops short of every fold.
function core(g,m,name,rings) {
  const inset=.09;
  const loop=([z,rx,ry,fx,fy,sx,sy,bx,by])=>{
    const half=[[rx-inset,ry-inset],[fx-inset,fy-inset*.6],[sx-inset,sy+.02],[bx,by]];
    return [...half.map(([x,y])=>units([x,y,z])),...half.reverse().map(([x,y])=>units([-x,y,z]))];
  };
  facets(g,m.under,rings.map(loop)).name=name;
}

export function frontHull(g,m) {
  const h=group(g,'Front hull'),mid=[0,4.6,2.6];
  core(h,m,'Bow shell',[
    [.42,1.18,6.3,1.98,5.4,2.52,4.1,1.35,3.55],[2.15,1.05,6.06,1.94,5.26,2.58,4.08,1.5,3.45],[3.0,.9,5.8,1.9,5.12,2.58,4.08,1.5,3.45],
    [4.5,.63,5.34,1.48,4.76,2.12,4.08,1.3,3.5],[5.4,.56,4.76,1.15,4.4,1.72,4.08,1.0,3.62]]);
  plate(h,m.skin,[F.roofAft,F.roofMid,flip(F.roofMid),flip(F.roofAft)],mid);
  plate(h,m.skin,[F.roofMid,F.roofFore,flip(F.roofFore),flip(F.roofMid)],mid);
  for(const s of sides) {
    const w=group(h,'Bow plating');w.scale.x=s;
    const back=[-2,4.4,2.6];
    plate(w,m.skin,[F.roofAft,F.foldAft,F.foldMid,F.roofMid],back);
    plate(w,m.skin,[F.roofMid,F.foldMid,F.foldFore,F.roofFore],back);
    const wall=plate(w,m.skin,[F.foldAft,F.sillAft,F.sillMid,F.foldMid],back,{depth:.14,seam:[0,.02,0,.02],bevel:.02});
    door(w,m.skin,wall,'Fore side door',.34);
    plate(w,m.skin,[F.foldMid,F.sillMid,F.tip,F.foldFore],back,{depth:.14});
    // The skirt hangs over the thigh and comes down to a blunt point.
    plate(w,m.skin,[F.sillAft,F.skirtAft,F.skirtFore,F.sillMid],back,{depth:.14,seam:0,bevel:.02});
    // Glacis beside the cab. It carries the upper ball gun.
    plate(w,m.skin,[F.roofFore,F.foldFore,F.tip,F.nose,F.brow],[0,4.2,4.2],{depth:.12});
    // Blunt lip and the chin below it.
    plate(w,m.edge,[F.tip,F.nose,[.74,3.86,5.98],[1.64,3.86,5.5]],[0,4.3,4.5],{depth:.07});
    plate(w,m.under,[[.5,3.88,5.9],[1.64,3.88,5.48],[1.5,3.5,4.4],[.5,3.5,4.4]],[0,5,4.6],{depth:.05});
    plate(w,m.edge,[F.sillMid,F.tip,[1.64,3.86,5.5],[2.48,3.86,3.5]],[0,4.4,4],{depth:.05});
  }
  // Machinery keel. Air shows on both sides of it and all the way below.
  facets(h,m.under,[[.35,.95,2.72,1.2,3.6],[2.3,.9,2.72,1.15,3.6],[3.0,.7,3.15,1.0,3.6]].map(([z,b,y,t,top])=>
    [[t,top,z],[b,y+.22,z],[b-.24,y,z],[-b+.24,y,z],[-b,y+.22,z],[-t,top,z]].map(units)));
  return h;
}

export function rearHull(g,m) {
  const h=group(g,'Rear hull'),mid=[0,4.6,-4.6];
  core(h,m,'Stern shell',[
    [-7.72,.92,4.84,1.52,4.66,1.86,4.08,1.0,3.7],[-6.9,.84,5.2,1.64,4.8,2.1,4.08,1.3,3.5],
    [-4.55,1.1,5.94,2.0,5.28,2.58,4.08,1.5,3.45],[-3.55,1.22,6.24,2.03,5.37,2.58,4.08,1.5,3.45],[-2.15,1.3,6.36,2.06,5.42,2.42,4.3,1.35,3.55]]);
  plate(h,m.skin,[R.roofFore,R.roofMid,flip(R.roofMid),flip(R.roofFore)],mid);
  plate(h,m.skin,[R.roofMid,R.roofAft,flip(R.roofAft),flip(R.roofMid)],mid);
  plate(h,m.skin,[R.roofAft,R.lip,flip(R.lip),flip(R.roofAft)],mid,{depth:.09});
  // A raised spine runs down between the two aft guns.
  const spine=outlineOf([[.46,6.2,-4.3],[.3,5.24,-6.8],[-.3,5.24,-6.8],[-.46,6.2,-4.3]].map(units),units(mid));
  slab(h,m.skin,spine,{depth:u(.22),bevel:u(.1),lift:u(.06)});
  for(const s of sides) {
    const w=group(h,'Stern plating');w.scale.x=s;
    const back=[-2,4.4,-4.6];
    plate(w,m.skin,[R.roofFore,R.foldFore,R.foldMid,R.roofMid],back);
    plate(w,m.skin,[R.roofMid,R.foldMid,R.foldAft,R.roofAft],back);
    const wall=plate(w,m.skin,[R.foldFore,R.sillFore,R.sillMid,R.foldMid],back,{depth:.14,bevel:.02});
    door(w,m.skin,wall,'Aft side door',.34);
    plate(w,m.skin,[R.foldMid,R.sillMid,R.sillAft,R.foldAft],back,{depth:.14});
    plate(w,m.skin,[R.sillFore,R.skirtFore,R.skirtAft,R.sillMid],back,{depth:.14,seam:0,bevel:.02});
    plate(w,m.skin,[R.roofAft,R.foldAft,R.lip],[0,4,-6.5],{depth:.09});
    plate(w,m.edge,[R.foldAft,R.sillAft,R.keel,R.lip],[0,4.6,-6],{depth:.12});
    plate(w,m.edge,[R.sillMid,R.sillAft,[1.82,3.86,-7.5],[2.48,3.86,-5.1]],[0,4.4,-6],{depth:.05});
  }
  // Troop door in the blunt tail, over a dark sill.
  const tail=plate(h,m.edge,[R.lip,R.keel,flip(R.keel),flip(R.lip)],[0,4.4,-6],{depth:.1});
  frame(h,m.under,tail,.12,{depth:.05,lift:.1});
  facets(h,m.under,[[-7.4,.8,3.6,1.1,4.0],[-5.3,.85,3.3,1.1,3.7],[-4.7,.95,2.72,1.2,3.6],[-2.35,.95,2.72,1.2,3.6]].map(([z,b,y,t,top])=>
    [[t,top,z],[b,y+.22,z],[b-.24,y,z],[-b+.24,y,z],[-b,y+.22,z],[-t,top,z]].map(units)));
  return h;
}

// Everything between the halves is dark. The bellows sit well inside the
// plates, and the cross shaft carries the two center drives.
export function sleeve(g,m) {
  const h=group(g,'Flexible sleeve',at(0,4.5,waist));
  // Flat sided frames with deep gaps, so the join stays a dark break.
  const loop=(z,k)=>[[.62,1.5],[.98,1.02],[1.02,-1.0],[.7,-1.45]].flatMap(([x,y],i,all)=>[[x,y]])
    .concat([[-.7,-1.45],[-1.02,-1.0],[-.98,1.02],[-.62,1.5]]).map(([x,y])=>at(x*k,y*k,z));
  facets(h,m.black,[loop(-1.4,.86),loop(1.5,.86)]);
  for(let i=0;i<7;i++) {
    const z=-1.05+i*.36;
    facets(h,m.under,[loop(z-.09,.94),loop(z-.05,1),loop(z+.05,1),loop(z+.09,.94)]);
  }
  const y=axle[1]-4.5;
  cylinder(h,m.bearing,at(0,y,0),u(.52),u(3.6),'x',u(.52),36);
  for(const s of sides)cylinder(h,m.under,at(s*1.55,y,0),u(.7),u(.36),'x',u(.7),40);
  box(h,m.under,at(0,-1.62,0),at(1.5,.42,3.2),u(.08));
  return h;
}

// Tall narrow cab. The window leans back a little between two side walls.
export function cab(front,m) {
  const h=group(front,'Forward casemate');
  const side=[[3.4,5.72],[5.3,6.34],[6.2,6.3],[6.44,5.1],[6.44,4.34],[6.12,4.02],[4.3,4.02]];
  facets(h,m.under,[-.44,.44].map(x=>side.map(([z,y])=>units([x,y,z]))));
  for(const s of sides) {
    const w=group(h,'Cab wall');w.scale.x=s;
    const wall=outlineOf(side.map(([z,y])=>units([.44,y,z])),units([0,5,5.3]));
    slab(w,m.skin,wall,{depth:u(.1),bevel:u(.035)});
    slab(w,m.skin,shrink(wall,u(.2)),{depth:u(.045),bevel:u(.02),lift:u(.1)});
  }
  const pane=(a,b,w,behind)=>outlineOf([[w,...a],[w,...b],[-w,...b],[-w,...a]].map(([x,y,z])=>units([x,y,z])),units(behind));
  const face=pane([6.3,6.2],[4.42,6.45],.48,[0,5,5]);
  slab(h,m.trim,face,{depth:u(.09),bevel:u(.03)});
  slab(h,m.window,shrink(face,[.12,.14,.12,.14].map(u)),{depth:u(.03),bevel:u(.01),lift:u(.09)});
  slab(h,m.skin,pane([6.34,5.3],[6.3,6.2],.5,[0,5,5.5]),{depth:u(.08),bevel:u(.03)});
  slab(h,m.skin,pane([5.72,3.4],[6.34,5.3],.5,[0,5,5.5]),{depth:u(.08),bevel:u(.03)});
  slab(h,m.under,pane([4.42,6.45],[4.02,6.12],.48,[0,5,5]),{depth:u(.1),bevel:u(.03)});
  return h;
}
