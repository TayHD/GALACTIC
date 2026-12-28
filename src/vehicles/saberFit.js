import {Vector3} from 'three';
import {box,cylinder,group,mix,tube} from '../model/geometry.js';
import {bar} from '../machines/hardware.js';
import {rivet} from './chassis.js';
import {faceOf} from './dress.js';
import {patch} from './weather.js';
import {onPlane,outlineOf,shrink,slab} from './slab.js';

// Flat armor of the TX-130 with its fittings cut in. Nothing is glued on top:
// a hatch, vent or door lies in an opening of its plate, below the face.
const at=(o,a,b,t,k)=>a.clone().lerp(b,t).addScaledVector(o.normal,k).toArray();

// Cell of a four sided plate, as parts of its first and last edge.
export const cell=([a,b,c,d],[u0,u1,v0,v1])=>[[u0,v0],[u1,v0],[u1,v1],[u0,v1]].map(([u,v])=>a.map((p,i)=>mix(mix(p,b[i],u),mix(d[i],c[i],u),v)));

const fit={
  // One leaf with a sunk grip, two hinge knuckles and four bolts.
  hatch(h,m,o,sink,n,mat) {
    const [a,b,c,d]=o.p;
    slab(h,m.under,shrink(o,-.5),{depth:.5,bevel:.1,lift:-sink,float:.1});
    slab(h,mat===m.skin?m.edge:mat,shrink(o,1.6),{depth:sink*.42,bevel:.8,lift:-sink*.82,float:.2});
    slab(h,mat,shrink(o,5),{depth:sink*.2,bevel:.7,lift:-sink*.42,float:.2});
    const l=(t,k)=>at(o,a.clone().lerp(d,.5),b.clone().lerp(c,.5),t,k);
    tube(h,m.rubbed,[l(.36,-sink*.3),l(.42,sink*.18),l(.58,sink*.18),l(.64,-sink*.3)],1.5,false,6,3);
    for(const t of [.2,.8]){const p=at(o,a,b,t-.07,-sink*.35),q=at(o,a,b,t+.07,-sink*.35);tube(h,m.bearing,[p,p.map((v,i)=>mix(v,q[i],.5)),q],2.3,false,8,1);}
  },
  // Slats over a dark well, across the short way.
  vent(h,m,o,sink,n=6) {
    const [a,b,c,d]=o.p,pitch=a.distanceTo(d)/n;
    slab(h,m.black,shrink(o,-.5),{depth:.5,bevel:.1,lift:-sink,float:.1});
    for(let i=0;i<n;i++)bar(h,m.bearing,at(o,a,d,(i+.5)/n,-sink*.45),at(o,b,c,(i+.5)/n,-sink*.45),pitch*.46,sink*.7,.6,o.normal.toArray());
  },
  // Two launcher doors that part along the middle.
  doors(h,m,o,sink) {
    const [a,b,c,d]=o.p,mid=[.5].map(t=>[a.clone().lerp(b,t),d.clone().lerp(c,t)])[0];
    slab(h,m.black,shrink(o,-.5),{depth:.5,bevel:.1,lift:-sink,float:.1});
    for(const p of [[a,mid[0],mid[1],d],[mid[0],b,c,mid[1]]]) {
      const half={...o,p};
      slab(h,m.edge,shrink(half,1.1),{depth:sink*.45,bevel:1,lift:-sink*.75,float:.2});
      slab(h,m.skin,shrink(half,4.6),{depth:sink*.2,bevel:.7,lift:-sink*.34,float:.2});
    }
    for(const [p,q] of [[a,d],[b,c]])for(const t of [.16,.5,.84])tube(h,m.bearing,[at(o,p,q,t-.06,-sink*.25),at(o,p,q,t,-sink*.25),at(o,p,q,t+.06,-sink*.25)],2.2,false,8,1);
  },
  // Shallow pan with a towing eye.
  tow(h,m,o,sink) {
    const [a,b,c,d]=o.p,l=(u,v,k)=>a.clone().lerp(b,u).lerp(d.clone().lerp(c,u),v).addScaledVector(o.normal,k).toArray();
    slab(h,m.under,shrink(o,-.5),{depth:.6,bevel:.1,lift:-sink,float:.1});
    slab(h,m.bearing,shrink(o,4),{depth:sink*.3,bevel:.8,lift:-sink*.9,float:.2});
    tube(h,m.rubbed,[l(.5,.16,-sink*.4),l(.2,.8,sink*.1),l(.8,.8,sink*.1),l(.5,.16,-sink*.4)],2.1,false,7,3);
  },
  // Plain sunk field, for a panel that is bolted in from below.
  field(h,m,o,sink,n,mat) {
    slab(h,m.under,shrink(o,-.5),{depth:.5,bevel:.1,lift:-sink,float:.1});
    slab(h,mat===m.skin?m.edge:mat,shrink(o,1.2),{depth:sink*.5,bevel:.7,lift:-sink*.8,float:.2});
    const inner=shrink(o,6).p;
    for(const p of inner)rivet(h,m,p.clone().addScaledVector(o.normal,-sink*.2).toArray(),1.6,Math.abs(o.normal.y)>.6?'y':Math.abs(o.normal.x)>.6?'x':'z',m.bearing);
  }
};

// One plate with a hairline around it. `cuts` are [kind, four corners, n].
export function armorPlate(g,m,mat,corners,behind,{cuts=[],depth=6,face=0,seam=.55,bevel=.8,sink=6.4,back=false}={}) {
  const shape=outlineOf(corners,behind);
  const rings=cuts.map(([,ring])=>onPlane(shape,ring));
  slab(g,mat,shrink(shape,seam),{depth,bevel,lift:face-depth,float:.25,back,holes:rings});
  cuts.forEach(([kind,,n],i)=>{
    const o={...shape,p:rings[i].map(p=>p.clone().addScaledVector(shape.normal,face))};
    fit[kind](group(g,{hatch:'Inset hatch',vent:'Louver well',doors:'Launcher doors',tow:'Runner latch',field:'Inset panel'}[kind]),m,o,sink,n,mat);
  });
  return shape;
}

// Paint rubbed off along one edge of a red plate, from its first corner to
// its second. The bone undercoat shows in an uneven strip with loose chips.
export function rubbedEdge(g,m,corners,out,{w=5,seed=1,lift=1.4}={}) {
  const s=faceOf(corners,out,0),k=Math.min(.45,w/s.tall);
  patch(g,m.skin,m.skin,s,[[.004,.02*k,0],[.996,.02*k,0],[.996,k,1],[.004,k,0]],{seed,lift,ragged:Math.min(3.4,w*.6),step:6,chips:.75,wear:-1});
}

// Row of knuckles on a pin, along a joint that opens.
export function hingeLine(g,m,a,b,n,r=2.6) {
  const l=t=>a.map((v,i)=>mix(v,b[i],t));
  const h=group(g,'Hinge line');
  for(let i=0;i<n;i++)tube(h,i%2?m.bearing:m.edge,[l((i+.06)/n),l((i+.5)/n),l((i+.94)/n)],r,false,9,1);
  return h;
}
