import * as T from 'three';
import {surface,mesh,V,mix} from '../model/geometry.js';

// Cold-formed panels: subdivide the two flat faces before bending, keep the
// edge normals crisp, and parallel transport the shape of each exposed edge.
// Works with concave outlines such as the vents on a tactical droid.
export function formed(g,mat,outline,depth,warp,position,rotation,n=8) {
  const loop=outline.map(([x,y])=>new T.Vector2(x,y));
  if(T.ShapeUtils.isClockWise(loop))loop.reverse();
  const faces=T.ShapeUtils.triangulateShape(loop,[]);
  const p=[], normals=[], index=[], trim=[];
  function point(x,y,z) {
    return V(...warp(x,y,z));
  }
  function vertex(x,y,z,normal) {
    const base=point(x,y,z);
    const norm=normal||point(x+.05,y,z).sub(base)
      .cross(point(x,y+.05,z).sub(base)).normalize().multiplyScalar(Math.sign(z));
    p.push(...base);normals.push(...norm);
    trim.push(50,50);
    return normals.length/3-1;
  }
  for(const s of [-1,1]) {
    for(const face of faces) {
      const [a,b,c]=face.map(i=>loop[i]),rows=[];
      for(let i=0;i<=n;i++) {
        const row=[];
        rows.push(row);
        for(let j=0;j<=n-i;j++) {
          const x=a.x+(b.x-a.x)*i/n+(c.x-a.x)*j/n;
          const y=a.y+(b.y-a.y)*i/n+(c.y-a.y)*j/n;
          const k=vertex(x,y,s*depth*.5);
          row.push(k);
          if(!i)continue;
          const prev=rows[i-1];
          if(s>0)index.push(prev[j],k,prev[j+1]);
          else index.push(prev[j+1],k,prev[j]);
          if(j) {
            if(s>0)index.push(prev[j],row[j-1],k);
            else index.push(k,row[j-1],prev[j]);
          }
        }
      }
    }
  }
  for(let k=0;k<loop.length;k++) {
    const a=loop[k],b=loop[(k+1)%loop.length];
    for(let j=0;j<=n;j++) {
      const x=mix(a.x,b.x,j/n),y=mix(a.y,b.y,j/n);
      const face=point(x+(b.x-a.x)*.001,y+(b.y-a.y)*.001,0).sub(point(x,y,0))
        .cross(point(x,y,depth*.5).sub(point(x,y,-depth*.5))).normalize();
      const left=vertex(x,y,-depth*.5,face);
      vertex(x,y,depth*.5,face);
      trim[left*2]=0;trim[(left+1)*2+1]=0;
      if(j)index.push(left-2,left,left-1,left-1,left,left+1);
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(p,3));
  geo.setAttribute('normal',new T.Float32BufferAttribute(normals,3));
  geo.setAttribute('cut',new T.Float32BufferAttribute(trim,2));
  geo.setIndex(index);
  return mesh(g,geo,mat,position,rotation);
}

// Read back a longitude strip from an existing lathe or loft. Offsets follow
// the finished normals even where the silhouette was sculpted after lofting.
export function facing(g,mat,parent,count,firstRow,lastRow,path,height=1,steps=3) {
  const a=parent.geometry.attributes;
  const sample=(j,x,attr)=>{
    const i=Math.floor(x),fract=x-i;
    const vertex=k=>V().fromBufferAttribute(a[attr],j*count+((k%count)+count)%count);
    return vertex(i).lerp(vertex(i+1),fract);
  };
  return surface(g,mat,steps,lastRow-firstRow,(u,v,i,j)=>{
    const x=path(u,v,j+firstRow);
    const normal=sample(j+firstRow,x,'normal').normalize();
    const offset=typeof height==='function'?height(u,v):height;
    return sample(j+firstRow,x,'position').addScaledVector(normal,offset).toArray();
  });
}

// A cast block with crisp corners. Each ring lists the same number of points
// around the part. Neighboring planes never share a normal, while each plane
// stays smooth along its length, so a tapering limb keeps broad clean faces.
export function facets(g,mat,rings,caps=true) {
  const p=[],trim=[],index=[];
  // Rings may run either way around. Enclosed volume tells which way is out.
  const base=V(...rings[0][0]);
  const solid=(a,b,c)=>V(...a).sub(base).dot(V(...b).sub(base).cross(V(...c).sub(base)));
  let volume=0;
  for(let j=0;j<rings.length-1;j++)rings[j].forEach((a,i)=>{
    const k=(i+1)%rings[j].length;
    volume+=solid(a,rings[j][k],rings[j+1][i])+solid(rings[j+1][i],rings[j][k],rings[j+1][k]);
  });
  for(const [ring,sign] of [[rings[0],-1],[rings.at(-1),1]])
    for(let i=1;i<ring.length-1;i++)volume+=sign*solid(ring[0],ring[i],ring[i+1]);
  if(volume<0)rings=rings.map(ring=>[...ring].reverse());
  const n=rings[0].length,rows=rings.length;
  const gap=(a,b)=>V(...a).distanceTo(V(...b));
  for(let i=0;i<n;i++) {
    const k=(i+1)%n,start=p.length/3;
    rings.forEach((ring,j)=>{
      const near=Math.min(gap(ring[i],rings[0][i]),gap(ring[i],rings.at(-1)[i]));
      for(const v of [ring[i],ring[k]]) {
        p.push(...v);
        trim.push(near,2);
      }
      if(j===rows-1)return;
      const a=start+j*2;
      index.push(a,a+1,a+2,a+2,a+1,a+3);
    });
  }
  if(caps)for(const end of [0,1]) {
    const ring=rings.at(end?-1:0),start=p.length/3;
    ring.forEach(v=>{p.push(...v);trim.push(1,1);});
    p.push(...ring.reduce((q,v)=>q.map((x,i)=>x+v[i]/n),[0,0,0]));
    trim.push(20,20);
    for(let i=0;i<n;i++) {
      const a=start+i,b=start+(i+1)%n;
      if(end)index.push(a,b,start+n);
      else index.push(b,a,start+n);
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(p,3));
  geo.setAttribute('cut',new T.Float32BufferAttribute(trim,2));
  geo.setIndex(index);
  geo.computeVertexNormals();
  return mesh(g,geo,mat);
}

// A form for details on a faceted cast. Takes [corner, ring] as fractions of
// the list, so 2.5 is the middle of the third plane.
export function onFacets(rings) {
  const n=rings[0].length,last=rings.length-1;
  const at=(u,r)=>{
    const j=Math.max(0,Math.min(last-1,Math.floor(r))),v=r-j;
    const i=Math.floor(u),f=u-i,wrap=k=>((k%n)+n)%n;
    const side=ring=>V(...ring[wrap(i)]).lerp(V(...ring[wrap(i+1)]),f);
    return side(rings[j]).lerp(side(rings[j+1]),v);
  };
  return (u,r,offset=0)=>{
    const p=at(u,r);
    if(!offset)return p.toArray();
    const i=Math.floor(u),j=Math.max(0,Math.min(last-1,Math.floor(r)));
    const normal=at(i+.8,r).sub(at(i+.2,r)).cross(at(u,j+.8).sub(at(u,j+.2))).normalize();
    const center=V();
    for(const q of rings[j])center.add(V(...q).divideScalar(n));
    if(normal.dot(p.clone().sub(center))<0)normal.negate();
    return p.addScaledVector(normal,offset).toArray();
  };
}
