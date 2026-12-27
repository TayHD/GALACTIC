import {group,surface,tube,mix,V} from '../model/geometry.js';
import {fixture} from './chassis.js';

// A coordinate system over an already-designed armor surface. The user
// supplies a regular parametric patch, oriented so du cross dv points out.
// Positive offsets follow the surface normal, in modeling units.
export function plating(g,map) {
  const point=(u,v)=>V(...map(u,v));
  const normal=(u,v)=>{
    const b=point(u,v);
    const sx=u>.999?-.00013:.00013,sy=v>.999?-.00013:.00013;
    return point(u+sx,v).sub(b).cross(point(u,v+sy).sub(b)).normalize().multiplyScalar(Math.sign(sx*sy));
  };
  const sample=(u,v,d=0)=>d?point(u,v).addScaledVector(normal(u,v),d).toArray():map(u,v);
  const at=(name,u,v,d=0)=>fixture(g,name,sample(u,v,d),normal(u,v).toArray());
  function tile(m,u0,u1,v0,v1,d=4,nu=11,nv=11,depth=d) {
    const p=(u,v,h)=>sample(mix(u0,u1,u),mix(v0,v1,v),h);
    const face=surface(g,m,nu,nv,(u,v)=>p(u,v,d));
    if(depth>0) for(const s of [0,1]) {
      surface(g,m,nv,1,(u,v)=>p(s,u,d-depth+v*depth),{reverse:!s});
      surface(g,m,nu,1,(u,v)=>p(u,s,d-depth+v*depth),{reverse:!!s});
    }
    return face;
  }
  function line(mat,u0,v0,u1,v1,d,r,n=16) {
    const points=Array.from({length:n+1},(_,j)=>sample(mix(u0,u1,j/n),mix(v0,v1,j/n),d));
    return tube(g,mat,points,r,false,6);
  }
  return {sample,tile,line,at};
}

// The same section interpolation as a loft, for armor laid over one.
// U starts at the bow and turns toward +X. V runs up through the rows.
export function loftMap(rows,low=rows[0][0],high=rows.at(-1)[0],deform=null) {
  return (u,v)=>{
    const y=mix(low,high,v),j=Math.max(1,rows.findIndex(r=>r[0]>=y-1e-6));
    const [a,b]=[rows[j-1],rows[j]],t=(y-a[0])/(b[0]-a[0]);
    const at=(i,rest)=>mix(a[i]??rest,b[i]??rest,t);
    const w=at(1),d=mix(a[2]??a[1],b[2]??b[1],t),p=at(5,1);
    const s=Math.sin(u*2*Math.PI),c=Math.cos(u*2*Math.PI);
    const q=n=>Math.sign(n)*Math.abs(n)**p;
    const point=[at(3,0)+w*q(s),y,at(4,0)+d*q(c)];
    return deform?deform(point,{s,c,j}):point;
  };
}
