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

export function slab(g,mat,shape,{depth,bevel=depth*.5,lift=0,back=false}) {
  const {p,center,normal}=shape,n=p.length;
  const inner=shrink(shape,bevel).p;
  const at=(q,h)=>q.clone().addScaledVector(normal,lift+h);
  const rows=[p.map(q=>at(q,0)),p.map(q=>at(q,depth-bevel)),inner.map(q=>at(q,depth))];
  const position=[];
  const face=(a,b,c)=>position.push(...a,...b,...c);
  for(let j=0;j<2;j++)for(let i=0;i<n;i++) {
    const k=(i+1)%n,[a,b,c,d]=[rows[j][i],rows[j][k],rows[j+1][k],rows[j+1][i]];
    face(a,b,c);face(a,c,d);
  }
  // Outlines may be concave, as on a skirt with a tooth.
  const x=p[1].clone().sub(p[0]).normalize(),y=normal.clone().cross(x);
  const flat=p.map(q=>new Vector2(q.dot(x),q.dot(y)));
  const triangles=ShapeUtils.triangulateShape(flat,[]);
  const turn=([a,b,c])=>flat[b].clone().sub(flat[a]).cross(flat[c].clone().sub(flat[a]))<0;
  const cap=(row,flip)=>triangles.forEach(t=>{
    const [a,b,c]=t.map(i=>row[i]);
    turn(t)!==flip?face(a,c,b):face(a,b,c);
  });
  cap(rows[2],false);
  if(back)cap(rows[0],true);
  const geometry=new BufferGeometry();
  geometry.setAttribute('position',new BufferAttribute(new Float32Array(position),3));
  geometry.computeVertexNormals();
  geometry.setIndex([...Array(position.length/3).keys()]);
  return mesh(g,geometry,mat);
}
