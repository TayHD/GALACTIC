import {group,box,cylinder,ring,tube,sides,mix} from '../model/geometry.js';
import {bar,port} from '../machines/hardware.js';
import {hatch,rivet} from './chassis.js';
import {sheet} from './turboPlate.js';
import {flat,onPlane,shrink,slab} from './slab.js';

// Corners of an opening as [x, y, z] rows, given as a cell on a plate.
const inside=(shape,ring)=>({...shape,p:onPlane(shape,ring)});
const at=(shape,a,b,t,lift)=>a.clone().lerp(b,t).addScaledVector(shape.normal,lift).toArray();

// A hatch leaf set back into its plate, with a grip and two hinges.
export function leaf(g,m,shape,ring) {
  const h=group(g,'Inset hatch'),o=inside(shape,ring),[a,b,c,d]=o.p;
  slab(h,m.edge,shrink(o,-1),{depth:3,bevel:.8,lift:-2.5,float:.25});
  slab(h,m.skin,shrink(o,7),{depth:2.6,bevel:.9,lift:.6,float:.25});
  const [p,q]=[at(o,a,d,.5,3.4),at(o,b,c,.5,3.4)],l=t=>p.map((v,i)=>mix(v,q[i],t)),up=(v,k)=>v.map((x,i)=>x+o.normal.getComponent(i)*k);
  tube(h,m.rubbed,[l(.38),up(l(.42),5),up(l(.58),5),l(.62)],1.6,false,6);
  return h;
}
// Slats in a dark well. They run from the first edge to the third.
export function grille(g,m,shape,ring,n,mat=m.bearing) {
  const h=group(g,'Louver well'),o=inside(shape,ring),[a,b,c,d]=o.p;
  slab(h,m.black,shrink(o,-1),{depth:1,bevel:.3,lift:-4,float:.25});
  const pitch=a.distanceTo(d)/n;
  for(let i=0;i<n;i++) {
    const t=(i+.5)/n;
    bar(h,mat,at(o,a,d,t,2),at(o,b,c,t,2),pitch*.5,6,.8,o.normal.toArray());
  }
  return h;
}
// Two bottles, a manifold and a valve block in an open service bay.
export function serviceBay(g,m,shape,ring) {
  const h=group(g,'Service bay'),o=inside(shape,ring),[a,b,c,d]=o.p;
  slab(h,m.black,shrink(o,-1),{depth:1,bevel:.3,lift:-8,float:.25});
  const low=t=>at(o,a,b,t,-1),high=t=>at(o,d,c,t,-1),on=(t,k)=>low(t).map((v,i)=>mix(v,high(t)[i],k));
  for(const t of [.16,.36]) {
    tube(h,m.shin,[on(t,.1),on(t,.82)],6.5,false,14);
    for(const k of [.28,.66])tube(h,m.under,[on(t,k),on(t,k+.05)],7.6,false,14);
  }
  tube(h,m.copper,[on(.16,.82),on(.2,.93),on(.5,.92),on(.62,.7)],2.2,false,7);
  bar(h,m.edge,on(.72,.16),on(.72,.66),24,10,1.5,o.normal.toArray());
  bar(h,m.rubbed,on(.6,.84),on(.92,.84),5,6,1,o.normal.toArray());
  return h;
}
export function studs(g,m,a,b,n,axis='x',r=2.8) {
  for(let i=0;i<n;i++)rivet(g,m,a.map((v,k)=>mix(v,b[k],i/(n-1))),r,axis);
}
export function grab(g,m,a,b,out,r=2.2) {
  const add=p=>p.map((v,i)=>v+out[i]);
  tube(g,m.rubbed,[a,add(a),add(b),b],r,false,6,3);
}

// Door leaf with two tall sunk panels and a slit, in the plane of the door.
export function doorFace(face,m,w,tall) {
  const x=w/2,cells=[[-x+18,-14],[10,52]].map(([a,b])=>[[a,70],[b,70],[b,tall-24],[a,tall-24]]);
  sheet(face,m.skin,[[-x,5],[x,5],[x,tall-22],[x-22,tall],[-x+22,tall],[-x,tall-22]],cells,9,1.6);
  for(const [a,b,c] of cells) {
    const p=[(a[0]+b[0])/2,(b[1]+c[1])/2],size=[b[0]-a[0],c[1]-b[1]];
    box(face,m.edge,[...p,-2],[size[0]+2,size[1]+2,2]);
    box(face,m.window,[p[0],c[1]-17,0],[size[0]-14,13,2],.6);
    box(face,m.skin,[p[0],p[1]-14,-.5],[size[0]-14,size[1]-44,2],.7);
  }
  box(face,m.under,[-3,36,4],[w-34,22,4],1);
  for(let i=0;i<9;i++)box(face,m.bearing,[-x+31+i*(w-62)/8,36,6.5],[7,17,3],.7);
}
// Rack lid with one sunk field and three firing slits.
export function podFace(lid,m) {
  const well=[[-56,-44],[56,-44],[56,26],[38,44],[-56,44]];
  sheet(lid,m.skin,[[-74,-61],[74,-61],[74,40],[53,61],[-74,61]],[well],11,1.8);
  box(lid,m.edge,[0,0,-3],[114,90,2]);
  for(const y of [-24,0,24])box(lid,m.black,[-6,y,-1],[82,9,2]);
  for(const y of [-24,0,24])box(lid,m.bearing,[-6,y+7,1],[86,4,5],.8);
  for(const [x,y] of [[-65,-52],[65,-52],[-65,52],[65,34]])rivet(lid,m,[x,y,7],3);
}

// Things the crew uses on the roof, all near the edges.
export function roofFittings(h,m) {
  const g=group(h,'Roof fittings');
  for(const s of sides) {
    for(const [a,b] of [[-52,60],[190,330]])grab(g,m,[s*192,800,a],[s*192,800,b],[0,13,0]);
    for(const z of [-60,142,160,384])for(const x of [40,110])rivet(g,m,[s*x,802,z],3.2,'y');
    const eye=group(g,'Lift eye',[s*176,801,372]);
    box(eye,m.under,[0,1,0],[22,5,16],1);
    ring(eye,m.bearing,[0,7,0],7,2.4,'x',18);
  }
  hatch(group(g,'Escape hatch',[84,803,300],[0,Math.PI,0]),m,36,false);
  // Rolled tow cable strapped to the stern deck.
  const coil=group(g,'Tow cable',[-124,694,-576]);
  for(let i=0;i<3;i++)ring(coil,m.gun,[0,3+i*5,0],27-i*2,3,'y',26);
  for(const s of sides)box(coil,m.webbing,[s*25,8,0],[9,20,14],1.4);
  for(const s of sides)grab(g,m,[s*182,690,-530],[s*182,690,-640],[0,12,0]);
  return flat(g);
}
export function lamps(g,m,s,p) {
  box(g,m.under,p,[58,24,10],2.5);
  for(const x of [-16,0,16])port(g,m,[p[0]+x,p[1],p[2]+5],6.5,m.lamp,'z',m.edge);
  cylinder(g,m.edge,[p[0]+s*38,p[1],p[2]+1],5,8,'z',5,14);
}
