import {BufferAttribute,BufferGeometry,ShapeUtils,Vector2,Vector3} from 'three';
import {mesh} from '../model/geometry.js';

// Hard edged armor from an outline in space. Points are given in order around
// the plate and `out` is any point behind it. The face lifts off along one
// normal, so a slightly twisted outline still gives a plate of even depth.
const vec=p=>new Vector3(...p);

export function outlineOf(points,behind) {
  const p=points.map(vec),center=p.reduce((a,b)=>a.add(b),new Vector3()).divideScalar(p.length);
  const normal=new Vector3();
  p.forEach((a,i)=>{const b=p[(i+1)%p.length];normal.add(a.clone().sub(center).cross(b.clone().sub(center)));});
  normal.normalize();
  if(normal.dot(center.clone().sub(vec(behind)))<0){p.reverse();normal.negate();}
  return {p,center,normal};
}

// Move every edge inward by `d` in the plane of the plate. `d` may be a
// list with one distance for each edge, in the order of the outline.
export function shrink({p,center,normal},d) {
  const n=p.length,line=p.map((a,i)=>{
    const b=p[(i+1)%n],dir=b.clone().sub(a).normalize();
    const inward=normal.clone().cross(dir).normalize();
    return {a:a.clone().addScaledVector(inward,Array.isArray(d)?d[i]:d),dir,inward};
  });
  return {center,normal,p:p.map((_,i)=>{
    const u=line[(i+n-1)%n],v=line[i],den=u.dir.dot(v.inward);
    if(Math.abs(den)<.02)return v.a.clone();
    return u.a.clone().addScaledVector(u.dir,v.a.clone().sub(u.a).dot(v.inward)/den);
  })};
}

const convex=(p,normal)=>p.every((a,i)=>{
  const b=p[(i+1)%p.length],c=p[(i+2)%p.length];
  return b.clone().sub(a).cross(c.clone().sub(b)).dot(normal)>=-1e-6;
});
export function slab(g,mat,shape,{depth,bevel=depth*.5,lift=0,back=false,float=0,holes=[]}) {
  const {p,center,normal}=shape,n=p.length;
  const inner=shrink(shape,bevel).p;
  // An opening that cuts through the rim would tear the face open.
  for(const q of holes.flat())inner.forEach((a,i)=>{
    const side=inner[(i+1)%n].clone().sub(a).cross(q.clone().sub(a)).dot(normal);
    if(convex(inner,normal)&&side<=0)throw Error('Opening crosses the edge of its plate');
  });
  const at=(q,h)=>q.clone().addScaledVector(normal,lift+h);
  const rows=[p.map(q=>at(q,0)),p.map(q=>at(q,depth-bevel)),inner.map(q=>at(q,depth))];
  const position=[];
  const face=(a,b,c)=>position.push(...a,...b,...c);
  for(let j=0;j<2;j++)for(let i=0;i<n;i++) {
    const k=(i+1)%n,[a,b,c,d]=[rows[j][i],rows[j][k],rows[j+1][k],rows[j+1][i]];
    face(a,b,c);face(a,c,d);
  }
  // An opening has upright sides, down to the shell behind the plate.
  for(const ring of holes)ring.forEach((a,i)=>{
    const b=ring[(i+1)%ring.length],[q,r,t,v]=[at(a,-depth),at(b,-depth),at(b,depth),at(a,depth)];
    face(q,t,r);face(q,v,t);
  });
  // Outlines may be concave, as on a skirt with a tooth.
  const x=p[1].clone().sub(p[0]).normalize(),y=normal.clone().cross(x);
  const plane=list=>list.map(q=>new Vector2(q.dot(x),q.dot(y))),cuts=holes.map(ring=>ring.toReversed());
  const flat=plane([...p,...cuts.flat()]);
  const triangles=ShapeUtils.triangulateShape(plane(p),cuts.map(plane));
  const turn=([a,b,c])=>flat[b].clone().sub(flat[a]).cross(flat[c].clone().sub(flat[a]))<0;
  const cap=(row,flip)=>triangles.forEach(t=>{
    const [a,b,c]=t.map(i=>row[i]);
    turn(t)!==flip?face(a,c,b):face(a,b,c);
  });
  // A face that floats a hair over its bevel keeps its own corners, so a far
  // version cannot pull the dark of the seam across the plate.
  cap([...inner,...cuts.flat()].map(q=>at(q,depth+float)),false);
  if(back)cap([...p,...cuts.flat()].map(q=>at(q,0)),true);
  const geometry=new BufferGeometry();
  geometry.setAttribute('position',new BufferAttribute(new Float32Array(position),3));
  geometry.computeVertexNormals();
  geometry.setIndex([...Array(position.length/3).keys()]);
  return mesh(g,geometry,mat);
}

// One armor plate in the units of the model, with a hairline seam around it.
// Its face lies `face` above the outline and the thickness goes inward.
export function armor(g,mat,points,behind,{seam=.4,depth=9,bevel=.6,face=1.5,back=false,holes=[]}={}) {
  const shape=outlineOf(points,behind);
  slab(g,mat,shrink(shape,seam),{depth,bevel,lift:face-depth,back,float:.25,holes:holes.map(ring=>onPlane(shape,ring))});
  return shape;
}

// Point on a line of the hull at a given Z.
export function along(line,z) {
  const rows=[...line].sort((a,b)=>a[2]-b[2]);
  let i=rows.findIndex(p=>p[2]>=z);
  i=i<1?(i<0?rows.length-1:1):i;
  const [a,b]=[rows[i-1],rows[i]],t=(z-a[2])/(b[2]-a[2]);
  return a.map((v,k)=>v+(b[k]-v)*t);
}

// Thin covers cast no baked shade. The far version drops them, and the
// plate below must not keep a dark patch where they were.
export function flat(o) {
  o.traverse(q=>{if(q.isMesh)q.userData.flat=true;});
  return o;
}

// Lay the corners of an opening on a plate, in the order of its outline.
export const onPlane=({p,center,normal},ring)=>{
  const q=ring.map(v=>{const w=new Vector3(...v);return w.addScaledVector(normal,-w.clone().sub(center).dot(normal));});
  const turn=q[1].clone().sub(q[0]).cross(q[2].clone().sub(q[0])).dot(normal);
  return turn<0?q.reverse():q;
};
