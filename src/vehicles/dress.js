import {bar,shaft} from '../machines/hardware.js';
import {group,tube,mix,V} from '../model/geometry.js';
import {rivet} from './chassis.js';
import {lap} from './lapped.js';

// Second layer of armor and fittings for one face of a vehicle.
// `f(u,v,h)` comes from the plate below. u runs along the hull and v from
// the lower fold to the upper one. Everything stays inside its own cell,
// so the main folds and their open seams keep the measured outline.
export function skinOf(f,base=5) {
  const at=(u,v,d)=>f(u,v,base+d),p=(...q)=>V(...at(...q));
  const du=p(.6,.5,0).sub(p(.4,.5,0)),dv=p(.5,.6,0).sub(p(.5,.4,0)),n=p(.5,.5,1).sub(p(.5,.5,0));
  const reverse=du.clone().cross(dv).dot(n)<0;
  const wide=p(1,.5,0).distanceTo(p(0,.5,0)),tall=p(.5,1,0).distanceTo(p(.5,0,0));
  return {at,reverse,wide,tall};
}
export function plate(g,mat,s,cell,lift=3,o={}) {
  lap(g,mat,s.at,cell,{lift,gap:1.5,n:4,m:4,reverse:s.reverse,...o});
}
export function screws(g,m,s,[u0,u1,v0,v1],d,r=2.5) {
  const a=7/s.wide,b=7/s.tall;
  for(const u of [u0+a,u1-a])for(const v of [v0+b,v1-b])rivet(g,m,s.at(u,v,d),r,'x');
}
// Slats stand in a raised frame. The well between them stays dark.
export function louvers(g,m,s,[u0,u1,v0,v1],n,upright=true) {
  const h=group(g,'Louver bank');
  plate(h,m.edge,s,[u0,u1,v0,v1],3.4,{gap:.4});
  const a=6/s.wide,b=6/s.tall,U=[u0+a,u1-a],W=[v0+b,v1-b];
  plate(h,m.black,s,[...U,...W],4.1,{gap:.2,n:1,m:1});
  for(let i=0;i<n;i++) {
    const t=(i+.5)/n;
    if(upright)bar(h,m.edge,s.at(mix(...U,t),W[0],6),s.at(mix(...U,t),W[1],6),s.wide*(U[1]-U[0])/n*.5,4,.7);
    else bar(h,m.edge,s.at(U[0],mix(...W,t),6),s.at(U[1],mix(...W,t),6),s.tall*(W[1]-W[0])/n*.5,4,.7);
  }
}
// A bay with its cover off: bottles, a pipe loop and a junction block
// behind a deep coaming.
export function openBay(g,m,s,[u0,u1,v0,v1]) {
  const h=group(g,'Service bay'),a=7/s.wide,b=7/s.tall;
  plate(h,m.black,s,[u0,u1,v0,v1],1.4,{gap:.3,n:1,m:1});
  for(const [x0,x1,y0,y1] of [[u0,u1,v0,v0+b],[u0,u1,v1-b,v1],[u0,u0+a,v0+b,v1-b],[u1-a,u1,v0+b,v1-b]])
    plate(h,m.edge,s,[x0,x1,y0,y1],9,{gap:.2,n:2,m:2});
  const u=t=>mix(u0+a*1.6,u1-a*1.6,t),v=t=>mix(v0+b*1.6,v1-b*1.6,t),r=Math.min(6.5,s.wide*(u1-u0)*.085);
  for(const t of [.1,.32]) {
    shaft(h,m.edge,s.at(u(t),v(.12),4),s.at(u(t),v(.84),4),r,r,14);
    for(const k of [.24,.68])shaft(h,m.under,s.at(u(t),v(k),4),s.at(u(t),v(k+.05),4),r*1.2,r*1.2,14);
    shaft(h,m.bearing,s.at(u(t),v(.84),4),s.at(u(t),v(.93),4),r*.5,r*.5,10);
  }
  tube(h,m.copper??m.bearing,[s.at(u(.52),v(.04),4),s.at(u(.52),v(.6),4),s.at(u(.62),v(.76),5),s.at(u(.93),v(.76),4)],3,false,8);
  tube(h,m.gun,[s.at(u(.63),v(.04),4),s.at(u(.63),v(.42),5),s.at(u(.74),v(.55),5),s.at(u(.93),v(.55),4)],3,false,8);
  lap(h,m.bearing,s.at,[u(.72),u(.95),v(.08),v(.4)],{lift:8,gap:.3,n:2,m:2,reverse:s.reverse});
  for(const t of [.16,.3])rivet(h,m,s.at(u(.83),v(t),8),2.4,'x',m.amber);
}
export function access(g,m,s,cell,mat) {
  const h=group(g,'Access panel'),[u0,u1,v0,v1]=cell;
  plate(h,m.under,s,cell,2.4,{gap:.2,n:1,m:1});
  plate(h,mat,s,cell,5.2,{gap:3});
  screws(h,m,s,[u0+4/s.wide,u1-4/s.wide,v0+4/s.tall,v1-4/s.tall],5.8);
  const um=mix(u0,u1,.5),w=Math.min(.18,11/s.wide),y=mix(v0,v1,.3);
  tube(h,m.bearing,[s.at(um-w,y,5),s.at(um-w*.8,y,10),s.at(um+w*.8,y,10),s.at(um+w,y,5)],1.9,false,6);
}
export function rail(g,m,s,a,b,d=9) {
  const h=group(g,'Grab rail');
  const p=t=>[mix(a[0],b[0],t),mix(a[1],b[1],t)];
  tube(h,m.bearing,[s.at(...a,3),s.at(...p(.05),d),s.at(...p(.95),d),s.at(...b,3)],2.8,false,8);
}

// Coordinates on a flat face from its corners. `out` points off the hull.
// The corners run u first: (0,0), (1,0), (1,1), (0,1).
export function faceOf([a,b,c,d],out,base=1.6) {
  const [A,B,C,D]=[a,b,c,d].map(p=>V(...p));
  const n=B.clone().sub(A).add(C).sub(D).cross(D.clone().sub(A).add(C).sub(B)).normalize();
  if(n.dot(V(...out))<0)n.negate();
  return skinOf((u,v,h)=>A.clone().lerp(B,u).lerp(D.clone().lerp(C,u),v).addScaledVector(n,h).toArray(),base);
}
