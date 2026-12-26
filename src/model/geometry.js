// Units are sculpting units. +Y points up, +Z is the front of the figure.
// The root group converts the completed sculpture to metres.
import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const V = (x=0,y=0,z=0) => new T.Vector3(x,y,z);
export const tau = Math.PI*2;
export const signedPow = (x,p) => Math.sign(x) * Math.pow(Math.abs(x),p);
export const mix = (a,b,t) => a+(b-a)*t;
export const clamp = (x, a=0,b=1) => Math.max(a,Math.min(b,x));
export const bell = (x,w) => Math.exp(-((x/w)**2));
export const sides = [-1,1];

export function group(parent,name,xyz=[0,0,0],angles=[0,0,0]) {
  const g = new T.Group();
  g.name = name;
  g.position.set(...xyz);
  g.rotation.set(...angles);
  parent?.add(g);
  return g;
}

export function mesh(parent,geo,material,pos,rot) {
  const m = new T.Mesh(geo,material);
  m.name = material.name;
  if (pos) m.position.set(...pos);
  if (rot) m.rotation.set(...rot);
  m.castShadow = true;
  m.receiveShadow = true;
  parent.add(m);
  return m;
}

export function box(g,m,p,d,r=0,rot) {
  const geo=r?new RoundedBoxGeometry(...d,r>2.5?3:1,r):new T.BoxGeometry(...d);
  geo.userData.box=d.map(n=>Math.abs(n)*.5);
  return mesh(g,geo,m,p,rot);
}

export function ellipsoid(g,m,p,d,rot,N=32) {
  return mesh(g,new T.SphereGeometry(1,N,N/2).scale(...d),m,p,rot);
}

export function cylinder(g,m,p,r,h,axis='y',r2=r,n=40) {
  const geo = new T.CylinderGeometry(r2,r,h,n);
  const {position:v}=geo.attributes;
  const edge=new T.BufferAttribute(new Float32Array(2*v.count),2);
  // Cap centres are duplicated per triangle on a Three cylinder. Measure
  // their radial distance before rotating it onto the machine's axis.
  for(let i=0;i<v.count;i++) {
    const cap=i>=2*(n+1);
    const d=cap?Math.max(0,(v.getY(i)>0?r2:r)-Math.hypot(v.getX(i),v.getZ(i))):0;
    edge.setXY(i,h/2-v.getY(i)+d,h/2+v.getY(i)+d);
  }
  geo.setAttribute('cut',edge);
  if (axis==='x') geo.rotateZ(-Math.PI/2);
  if (axis==='z') geo.rotateX(Math.PI/2);
  return mesh(g,geo,m,p);
}

export function ring(g,m,p,r,t,axis='y',n=52) {
  const geo = new T.TorusGeometry(r,t,8,n);
  if (axis==='x') geo.rotateY(Math.PI/2);
  if (axis==='y') geo.rotateX(Math.PI/2);
  return mesh(g,geo,m,p);
}

export function tube(g,m,points,r,rounded=false,n=8,subdivisions=5) {
  const pts = points.map(p=>V(...p));
  const curve = new T.CatmullRomCurve3(pts);
  if (rounded) {
    for (const p of [points[0],points.at(-1)]) ellipsoid(g,m,p,[r,r,r],undefined,12);
  }
  return mesh(g,new T.TubeGeometry(curve,pts.length===2?1:(pts.length-1)*subdivisions,r,n,false),m);
}

// Local Y runs from a to b. Choose where the front meridian faces.
export function span(parent,name,a,b,front=[0,0,1]) {
  const g = group(parent,name,a);
  const y=V(...b).sub(V(...a));
  const length=y.length();
  y.normalize();
  const x=V(...front).cross(y).negate().normalize();
  const z=V().crossVectors(x,y);
  g.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,z));
  return [g,length];
}

// A rectangular parametric patch. Shared vertices on each ring keep the
// specular highlight continuous across the seam.
export function surface(g,m,nu,nv,evalPoint,{wrap=false,reverse=false,caps=false}={}) {
  const verts=[],indices=[],uv=[],stride=wrap ? nu : nu+1;
  function tri(a,b,c) { if (reverse) indices.push(a,c,b); else indices.push(a,b,c); }
  for(let j=0;j<=nv;j++) {
    for(let i=0;i<stride;i++) {
      verts.push(...evalPoint(i/nu,j/nv,i,j));
      uv.push(i/nu,j/nv);
      if(j<nv && i<nu) {
        const k=j*stride+i, l=j*stride+(i+1)%stride;
        tri(k,l,k+stride);
        tri(k+stride,l,l+stride);
      }
    }
  }
  if (caps) {
    for(let k=0;k<2;k++) {
      if(Array.isArray(caps) && !caps[k]) continue;
      const start=verts.length/3;
      const c=V();
      for(let i=0;i<nu;i++) {
        const v=V().fromArray(verts,(k*nv*stride+i)*3);
        c.add(v);
        verts.push(...v);
        uv.push(i/nu,k);
        const a=start+i,b=start+((i+1)%nu);
        if(k===1) tri(start+nu,a,b); else tri(start+nu,b,a);
      }
      verts.push(...c.divideScalar(nu)); uv.push(.5,.5);
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  // Physical distances to cut edges drive abrasion, not UV coordinates.
  const edge=new Float32Array(verts.length/3*2);
  function distance(a,b) {
    const dx=verts[a*3]-verts[b*3];
    const dy=verts[a*3+1]-verts[b*3+1];
    const dz=verts[a*3+2]-verts[b*3+2];
    return Math.sqrt(dx*dx+dy*dy+dz*dz);
  }
  for(let j=0;j<=nv;j++) for(let i=0;i<stride;i++) {
    const k=j*stride+i;
    edge[k*2]=distance(k,i);
    edge[k*2+1]=distance(k,nv*stride+i);
  }
  for(let i=(nv+1)*stride;i<verts.length/3;i+=nu+1) {
    const radius=distance(i,i+nu);
    edge[(i+nu)*2]=edge[(i+nu)*2+1]=radius;
  }
  geo.setAttribute('cut',new T.BufferAttribute(edge,2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return mesh(g,geo,m);
}

// Cross-sections: [height, half width, half depth, shift X, shift Z,
// superellipse power]. A deformer can vary the cut line around each rim.
export function loft(g,m,sections,deform=null,nu=56,caps=true) {
  return surface(g,m,nu,sections.length-1,(u,v,i,j)=>{
    const [y,w,d=w,x=0,z=0,p=1]=sections[j];
    const a=u*tau,s=Math.sin(a),c=Math.cos(a);
    const point=[x+w*signedPow(s,p), y,z+d*signedPow(c,p)];
    return deform ? deform(point,{s,c,a,j,v,u,i}) : point;
  },{wrap:true,caps});
}

// A closed, bevelled profile. Its local faces are in XY before deformation.
export function panel(g,m,coords,thickness,bevel=0,pos,rot,warp) {
  const shape = new T.Shape(coords.map(p=>new T.Vector2(...p)));
  const geo = new T.ExtrudeGeometry(shape,{
    depth:thickness,bevelEnabled:bevel>0,bevelSize:bevel,bevelThickness:bevel,
    bevelSegments:2,curveSegments:6,steps:1
  });
  geo.translate(0,0,-thickness/2);
  if(bevel>0) {
    const {position:v,normal:n}=geo.attributes;
    const edge=new T.BufferAttribute(new Float32Array(2*v.count),2);
    for(let i=0;i<v.count;i++) {
      const face=Math.abs(n.getZ(i))>.999;
      const d=thickness*.5+bevel;
      edge.setXY(i,face?32:d-v.getZ(i),face?32:d+v.getZ(i));
    }
    geo.setAttribute('cut',edge);
  }
  if(warp) {
    const p=geo.attributes.position;
    for(let i=0;i<p.count;i++) p.setXYZ(i,...warp(p.getX(i),p.getY(i),p.getZ(i)));
    geo.computeVertexNormals();
  }
  return mesh(g,geo,m,pos,rot);
}

// Piecewise cubic Hermite interpolation for hand-placed contour points.
// Low tension values preserve the deliberately sharp armor creases.
export function through(pts,t,smooth=1) {
  const q=clamp(t)*(pts.length-1);
  const j=Math.min(Math.floor(q),pts.length-2);
  const u=q-j, u2=u*u, u3=u2*u;
  const a=pts[Math.max(0,j-1)], b=pts[j], c=pts[j+1], d=pts[Math.min(j+2,pts.length-1)];
  return b.map((n,i)=>{
    const cubic=(2*u3-3*u2+1)*n+(u3-2*u2+u)*(c[i]-a[i])/2+
      (3*u2-2*u3)*c[i]+(u3-u2)*(d[i]-n)/2;
    return mix(mix(n,c[i],u),cubic,smooth);
  });
}

export function patch(g,m,rows,smooth=.65,subdivisions=4,reverse=false) {
  return surface(g,m,(rows[0].length-1)*subdivisions,(rows.length-1)*subdivisions,
    (u,v)=>through(rows.map(row=>through(row,u,smooth)),v,smooth),{reverse});
}

export function insetScrew(g,mat,p,axis='z',r=2) {
  const cap=group(g,'Slotted fastener',p);
  if(axis==='x') cap.rotation.y=Math.PI/2;
  cylinder(cap,mat.recess,[0,0,0],r,1,'z',r,16);
  cylinder(cap,mat.alloy,[0,0,.48],r*.76,.65,'z',r*.76,16);
  box(cap,mat.graphite,[0,0,.85],[r*1.04,r*.26,.2],0,[0,0,.65]);
  return cap;
}

// Transfinite interpolation across four adjoining edge curves. The edges
// can use different point counts without introducing triangular pinches.
export function coons(bottom,top,start,end,bulge=0) {
  return (u,v)=>{
    const b=bottom(u),t=top(u),l=start(v),r=end(v);
    const c00=bottom(0),c10=bottom(1),c01=top(0),c11=top(1);
    const point=b.map((x,i)=>mix(x,t[i],v)+mix(l[i],r[i],u)-
      mix(mix(c00[i],c10[i],u),mix(c01[i],c11[i],u),v));
    point[2]+=bulge*16*u*(1-u)*v*(1-v);
    return point;
  };
}

// A continuous corrugated hose, using an arc-length frame so the
// corrugations keep their pitch even around a tight bend.
export function hose(parent,material,knots,radius,pitch=4.3,n=14) {
  const curve=new T.CatmullRomCurve3(knots.map(p=>V(...p)));
  const turns=Math.max(2,Math.round(curve.getLength()/pitch));
  const steps=turns*4;
  const frame=curve.computeFrenetFrames(steps,false);
  const points=curve.getSpacedPoints(steps);
  const lead=surface(parent,material,n,steps,(u,v,i,j)=>{
    const d=radius*(.928-.072*Math.cos(v*tau*turns));
    return points[j].clone().addScaledVector(frame.normals[j],d*Math.cos(u*tau))
      .addScaledVector(frame.binormals[j],d*Math.sin(u*tau)).toArray();
  },{wrap:true,caps:true});
  // Keep the longitudinal parameter at the center of both end caps too.
  // This gives both skinning and the surface the same arc-length frame.
  const uv=lead.geometry.attributes.uv;
  uv.setY(uv.count-n-2,0);
  uv.setY(uv.count-1,1);
  return lead;
}
