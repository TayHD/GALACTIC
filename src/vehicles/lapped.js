import {Vector3} from 'three';
import {mix,surface} from '../model/geometry.js';

// Skin plates laid over a curved hull. `fn(u,v,d)` returns a point lifted
// by d along the surface normal. Gaps are given in modeling units, so a
// seam stays the same width where the parameters stretch. The groove is
// the hull itself seen between two returns. No line is drawn on top.
export function lap(g,mat,fn,[u0,u1,v0,v1],{lift=1.8,gap=1.3,rim=mat,n=9,m=9,reverse=false}={}) {
  const at=(u,v)=>new Vector3(...fn(u,v,0));
  const um=(u0+u1)/2,vm=(v0+v1)/2;
  const run=(a,b,point)=>{
    let length=0,last=point(a);
    for(let i=1;i<=6;i++){const next=point(mix(a,b,i/6));length+=next.distanceTo(last);last=next;}
    return length;
  };
  const du=Math.min(.3,gap/run(u0,u1,u=>at(u,vm)))*(u1-u0),dv=Math.min(.3,gap/run(v0,v1,v=>at(um,v)))*(v1-v0);
  const a=u0+du,b=u1-du,c=v0+dv,d=v1-dv;
  // A chamfer one third of the lift wide catches light along the rim.
  const ci=du/gap*lift*.45,cj=dv/gap*lift*.45;
  surface(g,mat,n,m,(u,v)=>fn(mix(a+ci,b-ci,u),mix(c+cj,d-cj,v),lift),{reverse});
  for(const s of [0,1]) {
    surface(g,rim,m,1,(v,h)=>fn(mix(s?b:a,s?b-ci:a+ci,h),mix(mix(c,c+cj,h),mix(d,d-cj,h),v),lift*h),{reverse:reverse?!!s:!s});
    surface(g,rim,n,1,(u,h)=>fn(mix(mix(a,a+ci,h),mix(b,b-ci,h),u),mix(s?d:c,s?d-cj:c+cj,h),lift*h),{reverse:reverse?!s:!!s});
  }
}
// Rows of plates between two lists of stations. `pick(i,j)` returns the
// finish of one cell, or nothing to leave the hull bare there.
export function lapGrid(g,fn,us,vs,pick,options) {
  for(let i=0;i<us.length-1;i++)for(let j=0;j<vs.length-1;j++) {
    const mat=pick(i,j);
    if(mat)lap(g,mat,fn,[us[i],us[i+1],vs[j],vs[j+1]],options);
  }
}
