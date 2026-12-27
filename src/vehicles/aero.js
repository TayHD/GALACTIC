import {BufferGeometry,Float32BufferAttribute} from 'three';
import {tube,mesh,surface,through,mix,signedPow,tau,sides} from '../model/geometry.js';
import {rivet} from './chassis.js';

export const path=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n));
export const seam=(g,mat,curve,r=1.1,n=24)=>tube(g,mat,path(n,curve),r,false,6,1);

// Sample a deck or pressure hull at a station. The profile is a sequence
// of [Z, half beam, keel Y, crown Y, roundness]. Optional offset h follows
// the skin, so an inspection plate can roll around the shoulder.
export function hullPoint(rows) {
  return (angle,v,h=0)=>{
    const [z,x,b,t,p]=through(rows,v,.77);
    return [(x+h)*signedPow(Math.sin(angle),p),(t+b)*.5+((t-b)*.5+h)*signedPow(Math.cos(angle),p),z];
  };
}
export function shell(g,mat,rows,around=56) {
  const point=hullPoint(rows);
  surface(g,mat,around,(rows.length-1)*4,(u,v)=>point(tau*u,v),{wrap:true,caps:true,reverse:true});
  return point;
}

// A sheet with raised corners and an attached rim. p is parameterized
// over one face, u and v in [0,1]. A negative normal flips the front face.
export function skin(g,mat,p,nx=8,ny=8,flip=false){
  const map=(u,v,h)=>p(u,v,h);
  surface(g,mat,nx,ny,(u,v)=>map(u,v,1),{reverse:flip});
  for(const [a,b,c,d,n] of [[0,0,0,1,ny],[0,1,1,1,nx],[1,1,1,0,ny],[1,0,0,0,nx]]){
    surface(g,mat,n,1,(u,v)=>map(mix(a,c,u),mix(b,d,u),v),{reverse:!flip});
  }
}
export function panelLine(g,m,p,u0,u1,v0,v1,h=1.1,r=.92,bolt=0,axis='y'){
  const q=(u,v)=>p(mix(u0,u1,u),mix(v0,v1,v),h);
  const corners=[[.04,0],[.96,0],[1,.05],[1,.95],[.96,1],[.04,1],[0,.95],[0,.05],[.04,0]];
  seam(g,m.under,t=>q(...through(corners,t,.075)),r,32);
  if(bolt)for(const s of sides)for(const d of sides)rivet(g,m,q(.5+s*.413,.5+d*.418),bolt,axis);
}

// Replace one or more strips of keel with real landing gear recesses.
// Use the same stations, edges and interpolation for the underside,
// side walls and roof. The two outer skins meet on the dorsal centerline.
export function bayHull(g,m,finish,rows,first,last,bays,roof) {
  const count=rows.length-1,a=first/count,b=last/count;
  const point=hullPoint(rows);
  const beam=bays.at(-1)[1];
  const section=v=>through(rows,v,.77);
  const shoulder=(u,v)=>{
    const [,w,,,p]=section(v);
    const angle=Math.PI-Math.asin(Math.min(.86,beam/w)**(1/p));
    return point(mix(-angle,angle,u),v);
  };
  surface(g,finish,84,count*6,shoulder,{reverse:true});
  // Solve the superellipse for the bottom of the skin at a known X.
  const base=(x,v)=>{
    const [z,w,l,t,p]=section(v);
    const cx=x*Math.min(1,.86*w/beam);
    const power=(1-Math.abs(cx/w)**(2/p))**(p/2);
    return [cx,l+(t-l)*(1-power)*.5,z];
  };
  const steps=6*(last-first);
  const segments=[];
  let from=-beam;
  for(const [left,right] of bays) {
    if(left>from)segments.push([from,left,false]);
    segments.push([left,right,true]);
    from=right;
  }
  for(const [left,right,open] of segments) {
    const line=(u,v)=>base(mix(left,right,u),v);
    const sheet=(start,end)=>surface(g,finish,16,6*(end-start),(u,v)=>line(u,mix(start,end,v)/count));
    if(open) {
      sheet(0,first);
      sheet(last,count);
      const under=(u,v)=>line(u,mix(a,b,v));
      const inside=(u,v,f=1)=>{
        const [x,y,z]=under(u,v);
        return [x,mix(y,roof(z),f),z];
      };
      surface(g,m.under,16,steps,(u,v)=>inside(u,v));
      for(const k of [0,1]) {
        surface(g,m.bearing,steps,4,(u,v)=>inside(k,u,v),{reverse:!k});
        surface(g,m.bearing,16,4,(u,v)=>inside(u,k,v),{reverse:!!k});
        seam(g,m.edge,t=>under(k,t),1.9,steps);
        seam(g,m.edge,t=>under(t,k),1.9,16);
      }
    } else sheet(0,count);
  }
  for(const k of [0,1]) {
    const [z,,low,high]=section(k);
    // Keep the center fan independent of the curved skin normals.
    const rim=path(84,t=>shoulder(t,k)).slice(0,-1);
    for(const [l,r] of segments.slice().reverse())rim.push(...path(16,t=>base(mix(r,l,t),k)).slice(0,-1));
    cap(g,finish,[0,.5*(low+high),z],rim,k===1);
  }
  return point;
}

// Flat fan cap for a star-shaped section. Its winding is independent
// of the skin so the terminal ring keeps a sharp machined edge.
export function cap(g,finish,center,rim,reverse=false) {
  const geometry=new BufferGeometry();
  const positions=[center,...rim].flat(),uv=[.5,.5],edges=[1,1],indices=[];
  for(let i=0;i<rim.length;i++) {
    const t=i/rim.length;
    uv.push(.5+.5*Math.sin(tau*t),.5+.5*Math.cos(tau*t));
    edges.push(0,0);
    const a=i+1,b=(i+1)%rim.length+1;
    indices.push(0,reverse?b:a,reverse?a:b);
  }
  geometry.setAttribute('position',new Float32BufferAttribute(positions,3));
  geometry.setAttribute('uv',new Float32BufferAttribute(uv,2));
  geometry.setAttribute('cut',new Float32BufferAttribute(edges,2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return mesh(g,geometry,finish);
}
