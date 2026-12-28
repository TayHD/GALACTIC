import {BufferGeometry,Float32BufferAttribute} from 'three';
import {mesh,V} from '../model/geometry.js';

// Painted armor in one smooth sheet. Every patch, stripe, seam and chip is a
// convex outline cut into the sheet, so nothing stands proud of the hull and
// each paint edge stays sharp at any distance. Outlines use millimetres on
// the sheet, X along the first map axis and Y along the second.
const area=p=>p.reduce((n,[x,y],i)=>{const [a,b]=p[(i+1)%p.length];return n+x*b-a*y;},0)/2;
const bounds=p=>[0,1].flatMap(k=>[Math.min(...p.map(q=>q[k])),Math.max(...p.map(q=>q[k]))]);

// Both sides of one line. The left side of a counterclockwise edge is inside.
function split(poly,a,b) {
  const side=q=>(b[0]-a[0])*(q[1]-a[1])-(b[1]-a[1])*(q[0]-a[0]),inside=[],out=[];
  poly.forEach((p,i)=>{
    const q=poly[(i+1)%poly.length],s=side(p),t=side(q);
    if(s>=0)inside.push(p);
    if(s<=0)out.push(p);
    if(s*t<0){const w=s/(s-t),c=[p[0]+(q[0]-p[0])*w,p[1]+(q[1]-p[1])*w];inside.push(c);out.push(c);}
  });
  return [inside,out];
}
const solid=p=>p.length>2&&area(p)>.05;

// A straight band of even width, for seams and strokes.
export function band([x0,y0],[x1,y1],w,m) {
  const l=Math.hypot(x1-x0,y1-y0),a=(y1-y0)/l*w/2,b=(x1-x0)/l*w/2;
  return {m,p:[[x0+a,y0-b],[x1+a,y1-b],[x1-a,y1+b],[x0-a,y0+b]]};
}
// A stroke through several points with joined corners.
export function stroke(points,w,m) {
  const near=(a,b,d)=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1]);return [a[0]-(b[0]-a[0])/l*d,a[1]-(b[1]-a[1])/l*d];};
  return points.slice(1).map((q,i)=>band(near(points[i],q,w*.3),near(q,points[i],w*.3),w,m));
}
const hash=n=>{const s=Math.sin(n*127.1+31.7)*43758.5453;return s-Math.floor(s);};
// A small uneven flake.
export function flake([x,y],r,seed,m,stretch=1,turn=0) {
  const c=Math.cos(turn),s=Math.sin(turn);
  return {m,p:Array.from({length:5},(_,i)=>{
    const a=(i+.5*hash(seed+i))*Math.PI*.4,d=r*(.55+.45*hash(seed*3+i)),u=Math.cos(a)*d*stretch,v=Math.sin(a)*d;
    return [x+u*c-v*s,y+u*s+v*c];
  })};
}
// Bare metal along the edges of painted patches.
export function chipped(shapes,m,seed,{each=5,r=16}={}) {
  const out=[];
  let n=seed*100;
  for(const {p} of shapes)p.forEach((a,i)=>{
    const b=p[(i+1)%p.length],turn=Math.atan2(b[1]-a[1],b[0]-a[0]);
    for(let k=0;k<each;k++) {
      const t=hash(n++),d=(hash(n++)-.5)*r*.8;
      out.push(flake([a[0]+(b[0]-a[0])*t-Math.sin(turn)*d,a[1]+(b[1]-a[1])*t+Math.cos(turn)*d],r*(.35+.9*hash(n++)**2),n,m,1.2+1.8*hash(n++),turn));
    }
  });
  return out;
}

// `cuts` are the grid lines from 0 to 1. A shape with `sink` is a recess.
export function splinter(g,map,[w,h],cuts,base,shapes) {
  const [xs,ys]=cuts.map((c,k)=>(Array.isArray(c)?c:Array.from({length:c+1},(_,i)=>i/c)).map(t=>t*[w,h][k]));
  const point=(x,y)=>V(...map(x/w,y/h));
  const normal=(x,y)=>{
    const e=.002,u=Math.min(1-e,Math.max(e,x/w)),v=Math.min(1-e,Math.max(e,y/h)),at=(a,b)=>V(...map(a,b));
    return at(u+e,v).sub(at(u-e,v)).cross(at(u,v+e).sub(at(u,v-e))).normalize();
  };
  const list=shapes.map(s=>({...s,p:area(s.p)<0?s.p.toReversed():s.p})).filter(s=>area(s.p)>.05).map(s=>({...s,b:bounds(s.p)}));
  for(const {p} of list)p.forEach((a,i)=>{
    const b=p[(i+1)%p.length],c=p[(i+2)%p.length];
    if((b[0]-a[0])*(c[1]-b[1])-(b[1]-a[1])*(c[0]-b[0])<-1)throw Error('Painted outline is not convex: '+JSON.stringify(p));
  });
  const sets=new Map(),put=(m,rows)=>{if(!sets.has(m))sets.set(m,[]);sets.get(m).push(rows);};
  for(let j=0;j+1<ys.length;j++)for(let i=0;i+1<xs.length;i++) {
    const [x0,x1,y0,y1]=[xs[i],xs[i+1],ys[j],ys[j+1]];
    const c=[[x0,y0],[x1,y0],[x0,y1],[x1,y1]].map(q=>[point(...q),normal(...q)]);
    // Straight within a cell, so neighbors meet without a gap.
    const at=(q,k)=>{
      const u=(q[0]-x0)/(x1-x0),v=(q[1]-y0)/(y1-y0);
      return V().addScaledVector(c[0][k],(1-u)*(1-v)).addScaledVector(c[1][k],u*(1-v)).addScaledVector(c[2][k],(1-u)*v).addScaledVector(c[3][k],u*v);
    };
    let parts=[{m:base,p:[[x0,y0],[x1,y0],[x1,y1],[x0,y1]]}];
    for(const s of list) {
      if(s.b[0]>=x1||s.b[1]<=x0||s.b[2]>=y1||s.b[3]<=y0)continue;
      const next=[];
      for(const part of parts) {
        const b=bounds(part.p);
        if(s.b[0]>=b[1]||s.b[1]<=b[0]||s.b[2]>=b[3]||s.b[3]<=b[2]){next.push(part);continue;}
        let inside=part.p;
        const rest=[];
        for(let k=0;k<s.p.length&&inside.length>2;k++) {
          const [a,o]=split(inside,s.p[k],s.p[(k+1)%s.p.length]);
          if(solid(o))rest.push({...part,p:o});
          inside=a;
        }
        if(!solid(inside)){next.push(part);continue;}
        next.push(...rest,{m:s.m,sink:s.sink,p:inside});
      }
      parts=next;
    }
    const lower=(q,d)=>{const n=at(q,1).normalize();return [at(q,0).addScaledVector(n,-(d??0)),n];};
    for(const {m,p,sink} of parts)put(m,{p,rows:p.map(q=>lower(q,sink))});
    // Upright sides of each recess, within this cell.
    for(const s of list)if(s.sink)for(let k=0;k<s.p.length;k++) {
      const a=s.p[k],b=s.p[(k+1)%s.p.length];
      let t0=0,t1=1;
      for(const [d,lo,hi] of [[0,x0,x1],[1,y0,y1]]) {
        const run=b[d]-a[d];
        if(Math.abs(run)<1e-9){if(a[d]<lo||a[d]>=hi)t1=-1;continue;}
        const [p,q]=[(lo-a[d])/run,(hi-a[d])/run].sort((n,m)=>n-m);
        t0=Math.max(t0,p);t1=Math.min(t1,q);
      }
      if(t1-t0<1e-6)continue;
      const on=t=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t],[c0,c1]=[on(t0),on(t1)];
      const [p,q]=[lower(c0,0)[0],lower(c1,0)[0]],[r,t]=[lower(c1,s.sink)[0],lower(c0,s.sink)[0]];
      const n=q.clone().sub(p).cross(t.clone().sub(p)).normalize();
      put(s.wall??s.m,{p:[c0,c1,c1,c0],rows:[[p,n],[q,n],[r,n],[t,n]]});
    }
  }
  for(const [m,polys] of sets) {
    const pos=[],nor=[],uv=[],cut=[],index=[],seen=new Map();
    const vertex=([q,n],[x,y])=>{
      const key=[q.x,q.y,q.z,n.x*50,n.y*50,n.z*50].map(v=>Math.round(v*20)).join();
      if(!seen.has(key)){
        seen.set(key,pos.length/3);pos.push(q.x,q.y,q.z);nor.push(n.x,n.y,n.z);uv.push(x/w,y/h);
        cut.push(Math.min(x,w-x),Math.min(y,h-y));
      }
      return seen.get(key);
    };
    for(const {p,rows} of polys) {
      const k=rows.map((r,i)=>vertex(r,p[i]));
      for(let i=1;i+1<k.length;i++)if(k[0]!==k[i]&&k[i]!==k[i+1]&&k[0]!==k[i+1])index.push(k[0],k[i],k[i+1]);
    }
    const geo=new BufferGeometry();
    for(const [name,data,n] of [['position',pos,3],['normal',nor,3],['uv',uv,2],['cut',cut,2]])geo.setAttribute(name,new Float32BufferAttribute(data,n));
    geo.setIndex(index);
    mesh(g,geo,m);
  }
}
