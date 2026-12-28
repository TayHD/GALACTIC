import {BufferAttribute,BufferGeometry,Color,Matrix4,ShapeUtils,Vector2,Vector3} from 'three';
import {group,mesh} from '../model/geometry.js';
import {flat} from './slab.js';

// Repeatable value noise, so a build always gives the same marks.
const hash=(x,y,z)=>{const n=Math.sin(x*127.1+y*311.7+z*74.7)*43758.5453;return n-Math.floor(n);};
export function cloud(x,y,z) {
  const [i,j,k]=[x,y,z].map(Math.floor),s=t=>t*t*(3-2*t),[a,b,c]=[s(x-i),s(y-j),s(z-k)];
  let sum=0;
  for(let q=0;q<8;q++) {
    const [p,r,t]=[q&1,q>>1&1,q>>2];
    sum+=hash(i+p,j+r,k+t)*(p?a:1-a)*(r?b:1-b)*(t?c:1-c);
  }
  return sum;
}
const ramp=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t);};

// Split every edge longer than `limit` at its middle. Neighbors split the
// shared edge alike, so no gap opens between them.
function divide(rows,limit) {
  const out=[],work=[rows];
  const far=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);
  while(work.length) {
    const t=work.pop();
    let best=-1,len=limit;
    for(let i=0;i<3;i++){const d=far(t[i],t[(i+1)%3]);if(d>len){len=d;best=i;}}
    if(best<0){out.push(...t);continue;}
    const a=t[best],b=t[(best+1)%3],c=t[(best+2)%3],mid=a.map((v,i)=>(v+b[i])/2);
    work.push([a,mid,c],[mid,b,c]);
  }
  return out;
}

// Grime toward the lower edge of each plate and rubbed red, stored as
// a color factor on the vertices. `tint(p,low)` receives metres in the space
// of `root` and the height within the part from 0 to 1.
export function weather(root,meters,rules,limit=.42) {
  root.updateWorldMatrix(true,true);
  const inverse=root.matrixWorld.clone().invert(),local=new Matrix4(),p=new Vector3();
  root.traverse(o=>{
    const tint=o.isMesh&&!o.userData.whole&&rules.get(o.material);
    if(!tint)return;
    local.multiplyMatrices(inverse,o.matrixWorld);
    const scale=new Vector3().setFromMatrixScale(local).x*meters;
    const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry;
    const keys=['position','normal','cut'].filter(k=>g.attributes[k]);
    const sizes=keys.map(k=>g.attributes[k].itemSize);
    const row=i=>keys.flatMap((k,j)=>Array.from({length:sizes[j]},(_,c)=>g.attributes[k].array[i*sizes[j]+c]));
    const rows=[];
    for(let i=0;i<g.attributes.position.count;i+=3)rows.push(...divide([row(i),row(i+1),row(i+2)],limit/scale));
    // Join corners again, or the draw list would grow three times.
    const seen=new Map(),index=[],kept=[];
    for(const r of rows) {
      const id=r.map(v=>Math.round(v*1e4)).join();
      if(!seen.has(id)){seen.set(id,kept.length);kept.push(r);}
      index.push(seen.get(id));
    }
    const geo=new BufferGeometry();
    let from=0;
    keys.forEach((k,j)=>{
      geo.setAttribute(k,new BufferAttribute(new Float32Array(kept.flatMap(r=>r.slice(from,from+sizes[j]))),sizes[j]));
      from+=sizes[j];
    });
    geo.setIndex(index);
    const points=kept.map(r=>p.set(r[0],r[1],r[2]).applyMatrix4(local).multiplyScalar(meters).toArray());
    const ys=points.map(q=>q[1]),y0=ys.reduce((a,b)=>Math.min(a,b)),y1=ys.reduce((a,b)=>Math.max(a,b));
    geo.setAttribute('tint',new BufferAttribute(new Float32Array(points.flatMap(q=>tint(q,(q[1]-y0)/Math.max(.02,y1-y0),y1-y0))),3));
    geo.userData=o.geometry.userData;
    o.geometry=geo;
  });
}

// Factor that carries one color toward another, in linear light.
const toward=(from,to)=>{
  const a=new Color(from),b=new Color(to);
  return [b.r/a.r,b.g/a.g,b.b/a.b];
};
const blend=(f,k)=>f.map(v=>1+(v-1)*k);

// Dirt that follows the shape: a broken dark hem along the foot of each
// plate. Broad smudges and dust belong to the paint of the game.
export function soiled(base,stain) {
  const f=toward(base,stain);
  return ([x,y,z],low,tall)=>{
    const fine=cloud(x*1.9+3,y*1.5,z*1.9+41);
    return blend(f,tall>.4?ramp(.45,0,low)*(.2+.7*fine):0);
  };
}
// Thin red paint: rubbed lighter in broad patches, dirty in others.
export function rubbed(base,worn,dirt) {
  const a=toward(base,worn),b=toward(base,dirt);
  return ([x,y,z])=>{
    const n=cloud(x*1.3+17,y*1.6+5,z*1.3+23)*.6+cloud(x*2.9,y*2.9+9,z*2.9)*.4;
    return n>.5?blend(a,ramp(.5,.74,n)*.8):blend(b,ramp(.5,.28,n)*.7);
  };
}

// Pale road dust on rubber, thickest toward the tread. `radius` gives the
// distance of a point from the nearest axle in metres.
export function dusted(base,dust,radius,from,to) {
  const f=toward(base,dust);
  return p=>blend(f,Math.min(.4,ramp(from,to,radius(p))*(.1+.42*cloud(p[0]*2.4,p[1]*2.4,p[2]*2.4))+.03));
}

// Soot over any paint. It darkens and keeps the hue, so red stays red.
// `spots` are [x, y, z, reach, drag, length] in metres and `char` covers
// everything. Smoke pulls a spot out along `drag` into uneven streaks.
export function sooted(tint,spots,char) {
  const soot=sootOn(spots,char);
  return (p,low,tall)=>{
    const k=soot(p);
    return tint(p,low,tall).map((v,i)=>v*k*[1,.97,.93][i]);
  };
}
// Burns for a strong sun, which lifts one coat of soot back to tan. Hits get
// two coats. A burnt out wreck, with CHAR above zero, is dark all over.
export function scorched(tint,spots,char) {
  const k=scorchOn(spots,char);
  return (p,low,tall)=>{const f=k(p);return tint(p,low,tall).map((v,i)=>v*f*[1,.97,.93][i]);};
}
export function scorchOn(spots,char) {
  const one=sootOn(spots,char),two=sootOn(spots,char*.7),rest=char?.42:1;
  return p=>one(p)*two(p)*rest;
}
// What the soot leaves of the light at a point.
export function sootOn(spots,char) {
  const pulled=spots.map(([,,,,drag])=>drag&&new Vector3(...drag).normalize().toArray());
  const far=([a,b,c,r,,length],w,[x,y,z])=>{
    const d=[x-a,y-b,z-c];
    if(!w)return Math.hypot(...d)/r;
    const t=d[0]*w[0]+d[1]*w[1]+d[2]*w[2],side=d.map((v,i)=>v-w[i]*t);
    const k=Math.max(0,t)/(r*length),[p,q,s]=side.map((v,i)=>v*2.3+w[i]*t*.35);
    const streak=cloud(p+a*3,q+b,s+c*2)-.5;
    return Math.hypot(t>0?k:t/(r*.6),Math.hypot(...side)/(r*(.85+.5*k)))+streak*(.35+1.1*Math.min(1,k));
  };
  return p=>{
    const [x,y,z]=p,n=cloud(x*1.4+5,y*1.4,z*1.4+9)*.6+cloud(x*3.3,y*3.3+2,z*3.3)*.4;
    let dark=char*(.55+.9*n);
    spots.forEach((s,i)=>{dark=Math.max(dark,ramp(1.05,.3,far(s,pulled[i],p)+(n-.5)*(pulled[i]?.5:.9)));});
    return 1-Math.min(.94,dark);
  };
}

// A patch of paint on a face `s` with at(u,v,lift). Corners are [u, v, rough]
// and `rough` breaks up the edge that starts there. Loose chips lie outside
// a rough edge, and the plate shows through where paint is gone.
export function patch(g,mat,bare,s,corners,{seed=1,lift=1.3,ragged=16,step=8,chips=1,wear=1}={}) {
  const h=group(g,'Worn paint'),W=s.wide,T=s.tall,line=[],loose=[];
  const rnd=(i,k)=>hash(i*1.7+seed*13.1,k*3.3,seed);
  corners.forEach(([u,v,rough],i)=>{
    const [a,b]=corners[(i+1)%corners.length],x=u*W,y=v*T,dx=a*W-x,dy=b*T-y,len=Math.hypot(dx,dy);
    line.push([x,y]);
    if(!rough)return;
    const n=Math.max(2,Math.round(len/step)),nx=-dy/len,ny=dx/len;
    for(let j=1;j<n;j++) {
      // Long bites with small teeth on them.
      const t=(j+(rnd(j,i+9)-.5)*.5)/n,end=Math.min(1,Math.min(t,1-t)*6);
      const bite=(cloud(t*len/42+seed*7,i*5,seed)-.5)*2.6+(rnd(j,i)-.5)*1.3;
      line.push([x+dx*t+nx*bite*ragged*end,y+dy*t+ny*bite*ragged*end]);
      if(rnd(j,i+20)<.34*chips)loose.push([x+dx*t-nx*ragged*(1.1+1.5*rnd(j,i+30)),y+dy*t-ny*ragged*(1.1+1.5*rnd(j,i+30)),1.2+2.4*rnd(j,i+40),mat,lift]);
      if(rnd(j,i+50)<.5*chips)loose.push([x+dx*t+nx*ragged*(1+3*rnd(j,i+60)**2),y+dy*t+ny*ragged*(1+3*rnd(j,i+60)**2),1.2+3.4*rnd(j,i+70)**2,bare,lift+.7]);
    }
  });
  const inside=([x,y],ring)=>ring.reduce((c,[ax,ay],i)=>{
    const [bx,by]=ring[(i+1)%ring.length];
    return ay>y!==by>y&&x<(bx-ax)*(y-ay)/(by-ay)+ax?!c:c;
  },false);
  const sheet=(points,m,up)=>{
    const flatPoints=points.map(([x,y])=>new Vector2(Math.min(W,Math.max(0,x)),Math.min(T,Math.max(0,y))));
    const position=[],outward=new Vector3(...s.at(.5,.5,10)).sub(new Vector3(...s.at(.5,.5,0))).normalize();
    for(const t of ShapeUtils.triangulateShape(flatPoints,[]))
      for(const q of divideFlat(t.map(i=>flatPoints[i].toArray()),46))position.push(s.at(q[0]/W,q[1]/T,up));
    const tri=[];
    for(let i=0;i<position.length;i+=3) {
      const [a,b,c]=position.slice(i,i+3).map(q=>new Vector3(...q));
      const n=b.clone().sub(a).cross(c.clone().sub(a));
      if(n.length()<1e-3)continue;
      tri.push(...(n.dot(outward)<0?[a,c,b]:[a,b,c]).flatMap(q=>q.toArray()));
    }
    const geo=new BufferGeometry();
    geo.setAttribute('position',new BufferAttribute(new Float32Array(tri),3));
    geo.computeVertexNormals();
    mesh(h,geo,m);
  };
  sheet(line,mat,lift);
  // A game rubs a coat back softly by itself. Hard flakes on top of it would
  // stay sharp, so only the outline is broken.
  if(mat.userData.matter==='coat')return flat(h);
  // Paint is thin in the middle too. Bare spots gather in a few worn areas.
  for(let gx=12;gx<W;gx+=17)for(let gy=9;gy<T;gy+=14) {
    const x=gx+(rnd(gx,gy)-.5)*15,y=gy+(rnd(gy,gx+3)-.5)*12,k=cloud(x/62+seed*3.1,y/48,seed*1.7)*.75+rnd(gx+5,gy)*.25;
    const bar=.58+(1-wear)*.12;
    if(k>bar)loose.push([x,y,2.2+(k-bar)*34*(.5+rnd(gx,gy+9)),bare,lift+.7]);
  }
  loose.forEach(([x,y,r,m,up],i)=>{
    const home=inside([x,y],line);
    if(home!==(m===bare)||x<r||y<r||x>W-r||y>T-r)return;
    const n=5+Math.floor(rnd(i,80)*3),turn=rnd(i,81)*6;
    sheet(Array.from({length:n},(_,k)=>{
      const a=turn+k/n*Math.PI*2,q=r*(.55+.75*rnd(i,82+k));
      return [x+Math.cos(a)*q*1.5,y+Math.sin(a)*q];
    }),m,up);
  });
  return flat(h);
}
const divideFlat=(t,limit)=>divide(t.map(([x,y])=>[x,y,0]),limit);
