import * as T from 'three';
import {mesh,group,V,mix,through,signedPow} from '../model/geometry.js';

// Armour cut from one parent form. A form is a function (a, y, lift) that
// returns a point: `a` runs around the part from the front (+Z) toward +X
// and `lift` moves out from the surface. Neighbouring plates share a form,
// so the gaps between them keep their width and the dark core shows through.

/** Rows are [height, half width, front, rear, shift X]. */
export function hull(rows,power=1,smooth=.9) {
  return (a,y,lift=0)=>{
    let j=0;
    while(j<rows.length-2&&y>rows[j+1][0])j++;
    const f=(y-rows[j][0])/(rows[j+1][0]-rows[j][0]);
    const [,w,front,rear,x=0]=through(rows,(j+Math.min(1,Math.max(0,f)))/(rows.length-1),smooth);
    const c=Math.cos(a);
    return [x+(w+lift)*signedPow(Math.sin(a),power),y,((c>0?front:rear)+lift)*signedPow(c,power)];
  };
}

/** A grid of points used as a form. `a` and `y` both run from 0 to 1. */
export function skinned(rows,center,smooth=.9) {
  const at=(u,v)=>V(...through(rows.map(row=>through(row,u,smooth)),v,smooth));
  const mid=V(...center);
  return (u,v,lift=0)=>{
    const p=at(u,v),e=.004;
    if(!lift)return p.toArray();
    const n=at(Math.min(1,u+e),v).sub(at(Math.max(0,u-e),v))
      .cross(at(u,Math.min(1,v+e)).sub(at(u,Math.max(0,v-e)))).normalize();
    if(n.dot(p.clone().sub(mid))<0)n.negate();
    return p.addScaledVector(n,lift).toArray();
  };
}

/** One plate with a rolled edge and a visible thickness.
 * a and y are [from, to], or functions of the other coordinate. `inside`
 * faces a liner inward, for a shell whose hollow back can be seen. */
export function casting(g,mat,form,{a,y,nu=22,nv=12,t=6,bevel=1.6,lift=0,inside=false}) {
  const at=(f,x)=>typeof f==='function'?f(x):f;
  const [a0,a1]=a,[y0,y1]=y;
  const spot=(u,v)=>{
    const aa=mix(at(a0,v),at(a1,v),u);
    return [aa,mix(at(y0,aa),at(y1,aa),v)];
  };
  const gap=(p,q)=>V(...form(...p,lift)).distanceTo(V(...form(...q,lift)));
  const across=Math.max(4*bevel,gap(spot(0,.5),spot(.5,.5))+gap(spot(.5,.5),spot(1,.5)));
  const tall=Math.max(4*bevel,gap(spot(.5,0),spot(.5,.5))+gap(spot(.5,.5),spot(.5,1)));
  // Two rows turn each edge over: a rounded lip and then the cut wall.
  const lane=(n,length)=>{
    const e=bevel*1.3/length,out=[[0,t],[0,bevel]];
    for(let i=0;i<=n;i++)out.push([e+(1-2*e)*i/n,0]);
    out.push([1,bevel],[1,t]);
    return out;
  };
  const U=lane(nu,across),W=lane(nv,tall);
  const p=[],uv=[],cut=[],index=[],n=U.length;
  for(const [v,dv] of W)for(const [u,du] of U) {
    p.push(...form(...spot(u,v),lift-Math.max(du,dv)));
    uv.push(u,v);
    cut.push(Math.min(u,1-u)*across+du,Math.min(v,1-v)*tall+dv);
  }
  const q=k=>V(p[k*3],p[k*3+1],p[k*3+2]);
  // Which way is out follows from the form, so mirrored plates stay sound.
  const m=spot(.5,.5),e=.01,base=V(...form(...m,lift));
  const du=V(...form(...spot(.5+e,.5),lift)).sub(base),dv=V(...form(...spot(.5,.5+e),lift)).sub(base);
  const out=V(...form(...m,lift+1)).sub(base);
  const flip=(du.cross(dv).dot(out)<0)!==inside;
  const tri=(i,j,k)=>{
    if(q(j).sub(q(i)).cross(q(k).sub(q(i))).lengthSq()<1e-7)return;
    if(flip)index.push(i,k,j);else index.push(i,j,k);
  };
  for(let j=0;j<W.length-1;j++)for(let i=0;i<n-1;i++) {
    const k=j*n+i;
    tri(k,k+1,k+n);
    tri(k+n,k+1,k+n+1);
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(p,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geo.setAttribute('cut',new T.Float32BufferAttribute(cut,2));
  geo.setIndex(index);
  geo.computeVertexNormals();
  // The doubled corner of the cut wall has no face of its own.
  const {normal}=geo.attributes,plain=out.clone().normalize();
  for(let i=0;i<normal.count;i++)
    if(normal.getX(i)**2+normal.getY(i)**2+normal.getZ(i)**2<.5)normal.setXYZ(i,plain.x,plain.y,plain.z);
  return mesh(g,geo,mat);
}

/** Mirror a range of angles to the other side of the part. */
export const flank=(s,from,to)=>s>0?[from,to]:[neg(to),neg(from)];
const neg=f=>typeof f==='function'?v=>-f(v):-f;

/** A frame on the surface, +Z out and +Y up the plate, for fittings. */
export function seat(g,name,form,a,y,lift=0,da=.02,dy=2) {
  const p=V(...form(a,y,lift)),h=group(g,name,p.toArray());
  const up=V(...form(a,y+dy,lift)).sub(V(...form(a,y-dy,lift))).normalize();
  const x=V(...form(a+da,y,lift)).sub(V(...form(a-da,y,lift))).normalize();
  const z=x.clone().cross(up).normalize();
  if(z.dot(V(...form(a,y,lift+1)).sub(p))<0){z.negate();}
  x.crossVectors(up,z).normalize();
  up.crossVectors(z,x);
  h.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x,up,z));
  return h;
}
/** Points along a line drawn on a form, for joints and cables. */
export const trace=(form,path,lift=0,n=16)=>Array.from({length:n+1},(_,i)=>form(...path(i/n),lift));
