import {BufferAttribute,BufferGeometry,Euler,Matrix3,Matrix4,Quaternion,Vector3} from 'three';
import {group,mesh,tube} from '../model/geometry.js';
import {bar} from '../machines/hardware.js';
import {cloud} from './weather.js';

// Ragged holes in curved shells. A hit is a bumpy ellipsoid. Skin inside it
// is cut away, its inner wall becomes the burnt cavity, and the metal at the
// rim curls outward. Points are in metres in the frame of the vehicle.

const mixRow=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
/** Keep the part of a mesh where FIELD(point) is above zero. Triangles near
 * the cut are divided first, so the edge can be ragged. Returns the cut. */
function clip(geometry,toFrame,field,limit,reach) {
  const g=geometry.index?geometry.toNonIndexed():geometry,keys=Object.keys(g.attributes),sizes=keys.map(k=>g.attributes[k].itemSize);
  const at=keys.indexOf('position'),from=sizes.slice(0,at).reduce((a,b)=>a+b,0),p=new Vector3();
  const place=r=>p.set(r[from],r[from+1],r[from+2]).applyMatrix4(toFrame).toArray();
  const row=i=>keys.flatMap((k,j)=>Array.from({length:sizes[j]},(_,c)=>g.attributes[k].array[i*sizes[j]+c]));
  // Whether a triangle runs against its shading normals, as in a mirrored part.
  const start=sizes.slice(0,keys.indexOf('normal')).reduce((a,b)=>a+b,0),facing=new Matrix3().getNormalMatrix(toFrame);
  const away=t=>{
    const [a,b,c]=t.map(r=>new Vector3(...place(r))),n=t.reduce((s,r)=>s.add(new Vector3(r[start],r[start+1],r[start+2])),new Vector3()).applyMatrix3(facing);
    return b.sub(a).cross(c.sub(a)).dot(n)<0;
  };
  const kept=[],cut=[];
  let touched=false;
  for(let i=0;i<g.attributes.position.count;i+=3) {
    const work=[[row(i),row(i+1),row(i+2)]];
    while(work.length) {
      const t=work.pop(),q=t.map(place),f=q.map(field),long=[0,1,2].map(k=>Math.hypot(...q[k].map((v,n)=>v-q[(k+1)%3][n])));
      const most=Math.max(...long);
      if(most>limit&&Math.min(...f)<reach+most) {
        const k=long.indexOf(most),a=t[k],b=t[(k+1)%3],c=t[(k+2)%3],m=mixRow(a,b,.5);
        work.push([a,m,c],[m,b,c]);continue;
      }
      const inside=f.filter(v=>v>0).length;
      if(inside===3){kept.push(...t);continue;}
      touched=true;
      if(!inside)continue;
      // Turn the triangle so that the lone corner comes first.
      const alone=f.findIndex(v=>(v>0)===(inside===1)),[a,b,c]=[0,1,2].map(k=>t[(alone+k)%3]),[x,y,z]=[0,1,2].map(k=>f[(alone+k)%3]);
      const ab=mixRow(a,b,x/(x-y)),ac=mixRow(a,c,x/(x-z));
      const turned=away(t);
      if(inside===1){kept.push(a,ab,ac);cut.push(turned?[ac,ab]:[ab,ac]);}
      else {kept.push(ab,b,c,ab,c,ac);cut.push(turned?[ab,ac]:[ac,ab]);}
    }
  }
  if(!touched)return null;
  const seen=new Map(),index=[],rows=[];
  for(const r of kept){const id=r.map(v=>Math.round(v*1e3)).join();if(!seen.has(id)){seen.set(id,rows.length);rows.push(r);}index.push(seen.get(id));}
  const out=new BufferGeometry();
  let n=0;
  keys.forEach((k,j)=>{out.setAttribute(k,new BufferAttribute(new Float32Array(rows.flatMap(r=>r.slice(n,n+sizes[j]))),sizes[j]));n+=sizes[j];});
  out.setIndex(index);
  const normal=sizes.slice(0,keys.indexOf('normal')).reduce((a,b)=>a+b,0),turn=new Matrix3().getNormalMatrix(toFrame);
  return {geometry:out,cut:cut.map(s=>s.map(r=>({p:place(r),n:new Vector3(...r.slice(normal,normal+3)).applyMatrix3(turn).normalize().toArray()})))};
}

export function hit({at,r,turn=[0,0,0],seed=1,rough=.3}) {
  const q=new Quaternion().setFromEuler(new Euler(...turn)),back=q.clone().invert(),v=new Vector3(),c=new Vector3(...at);
  const edge=d=>1+rough*2*((cloud(d.x*1.6+seed*3.1,d.y*1.6+7,d.z*1.6+seed)-.5)*1.1+(cloud(d.x*5+seed,d.y*5,d.z*5+3)-.5)*.75);
  return {at,r,seed,
    // Distance outside the hit, in metres, close to its edge.
    field:p=>{
      v.set(...p).sub(c).applyQuaternion(back);v.set(v.x/r[0],v.y/r[1],v.z/r[2]);
      const l=v.length()||1e-6;return (l-edge(v.divideScalar(l)))*Math.min(...r);
    },
    wall:d=>{const k=edge(d);return new Vector3(d.x*r[0]*k,d.y*r[1]*k,d.z*r[2]*k).applyQuaternion(q).add(c).toArray();}
  };
}

/** Cut H out of every mesh below ROOTS. LIPS are the materials that curl,
 * and METRE is one metre in the units of FRAME. LIMIT is the longest edge
 * along the cut in metres. A hole of several metres can do with more. */
export function bite(frame,roots,h,{metre,lips,fine=true,limit=fine?.06:.14}) {
  frame.updateWorldMatrix(true,true);
  const back=frame.matrixWorld.clone().invert(),m=new Matrix4(),scale=new Matrix4().makeScale(1/metre,1/metre,1/metre),edges=[],gone=[];
  const far=Math.max(...h.r)*1.7,v=new Vector3();
  for(const root of roots)root.traverse(o=>{
    if(!o.isMesh)return;
    m.multiplyMatrices(back,o.matrixWorld).premultiply(scale);
    o.geometry.computeBoundingSphere();
    const s=o.geometry.boundingSphere,k=m.getMaxScaleOnAxis();
    if(v.copy(s.center).applyMatrix4(m).distanceTo(new Vector3(...h.at))>far+s.radius*k)return;
    const next=clip(o.geometry,m,h.field,limit,.02);
    if(!next)return;
    if(!next.geometry.index.count){gone.push(o);return;}
    next.geometry.userData=o.geometry.userData;
    o.geometry=next.geometry;
    if(lips.includes(o.material))edges.push(...next.cut);
  });
  gone.forEach(o=>o.parent.remove(o));
  return edges;
}

// Corners at one place share a vertex, so the game can reduce the sheet.
const sheet=(g,mat,triangles,metre)=>{
  const geometry=new BufferGeometry(),seen=new Map(),points=[];
  const index=triangles.flat().map(p=>{const id=p.map(v=>Math.round(v*1e5)).join();if(!seen.has(id)){seen.set(id,points.length);points.push(p);}return seen.get(id);});
  geometry.setAttribute('position',new BufferAttribute(new Float32Array(points.flat().map(v=>v*metre)),3));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  return mesh(g,geometry,mat);
};

/** Burnt inner wall. DEPTH(point) is positive below the skin. */
export function cavity(g,mat,h,depth,{metre,fine=true}) {
  const n=fine?30:24,k=n/2,list=[],at=(i,j)=>{const a=i/n*Math.PI*2,b=j/k*Math.PI;return h.wall(new Vector3(Math.sin(b)*Math.cos(a),Math.cos(b),Math.sin(b)*Math.sin(a)));};
  for(let i=0;i<n;i++)for(let j=0;j<k;j++) {
    const [a,b,c,d]=[at(i,j),at(i+1,j),at(i+1,j+1),at(i,j+1)];
    if(j)list.push([a,c,b]);if(j<k-1)list.push([a,d,c]);
  }
  // Seen from the middle of the hit.
  const [a,b,c]=list[Math.floor(list.length/2)].map(p=>new Vector3(...p)),mid=new Vector3(...h.at);
  if(b.clone().sub(a).cross(c.clone().sub(a)).dot(mid.sub(a))<0)list.forEach(t=>t.reverse());
  const whole=sheet(g,mat,list,metre),cut=clip(whole.geometry,new Matrix4().makeScale(1/metre,1/metre,1/metre),depth,fine?.09:.12,.02);
  if(cut) {
    if(!cut.geometry.index.count)return g.remove(whole);
    whole.geometry=cut.geometry;
  }
  return whole;
}

/** Torn metal along the cut. It stands highest toward PEEL, a direction. */
export function curl(g,m,h,edges,{metre,peel=[0,-1,0],size=.16}) {
  const c=new Vector3(...h.at),to=new Vector3(...peel).normalize(),front=[],back=[];
  const tip=({p,n})=>{
    const q=new Vector3(...p),up=new Vector3(...n),out=q.clone().sub(c);
    out.addScaledVector(up,-out.dot(up)).normalize();
    const slow=Math.max(0,out.dot(to))**4,teeth=cloud(p[0]*13+h.seed,p[1]*13,p[2]*13);
    const l=size*(.12+.5*Math.max(0,teeth-.35)+1.25*slow*(.55+.6*teeth));
    return q.addScaledVector(up,l*.72).addScaledVector(out,l*(.25+.75*slow)).toArray();
  };
  // The sheet is a few millimetres thick, so its two sides never coincide.
  const under=(q,n)=>{const out=new Vector3(...q).sub(c).normalize().toArray();return q.map((v,i)=>v+(out[i]-n[i])*.006);};
  for(const [a,b] of edges) {
    const [x,y]=[tip(a),tip(b)],[p,q,r,s]=[[a.p,a.n],[b.p,b.n],[x,a.n],[y,b.n]].map(k=>under(...k));
    front.push([a.p,b.p,y],[a.p,y,x]);back.push([p,s,q],[p,r,s]);
  }
  if(!front.length)return;
  const s=group(g,'Torn rim');
  sheet(s,m.scorch,front,metre);sheet(s,m.char,back,metre);
}

/** Bent frames and loose cables within the cavity. DEPTH keeps them inside:
 * nothing may stand out through the skin on another side. */
export function innards(g,m,h,{metre,out,along,n=3,depth=()=>1}) {
  const s=group(g,'Bare frames'),o=new Vector3(...out).normalize(),a=new Vector3(...along).normalize(),b=o.clone().cross(a),c=new Vector3(...h.at),r=Math.max(...h.r);
  const at=(x,y,z)=>c.clone().addScaledVector(a,x*r).addScaledVector(b,y*r).addScaledVector(o,z*r),w=.05*metre;
  const beam=(mat,p,q,k)=>{
    // Longest stretch that lies well under the skin.
    let best=[0,0],from=null;
    for(let i=0;i<=24;i++) {
      const ok=depth(p.clone().lerp(q,i/24).toArray())>.06;
      if(ok)from??=i;
      if(ok&&i-from>best[1]-best[0])best=[from,i];
      if(!ok)from=null;
    }
    if(best[1]-best[0]<5)return;
    const [x,y]=best.map(i=>p.clone().lerp(q,i/24).multiplyScalar(metre).toArray());
    bar(s,mat,x,y,w*k,w*1.3*k,1,o.toArray());
  };
  for(let i=0;i<n;i++) {
    const x=(i+.5)/n*1.3-.65,k=cloud(i*3.1,h.seed,2)-.5;
    beam(i%2?m.char:m.scorch,at(x,-.75,-.42),at(x+.2*k,.7,-.3-.2*k),1);
  }
  beam(m.char,at(-.8,.12,-.5),at(.8,-.1,-.46),.8);
  for(let i=0;i<3;i++) {
    const line=[at(-.35+i*.3,.6,-.38),at(-.28+i*.3,.1,-.16),at(-.2+i*.26,-.4,-.12),at(-.24+i*.3,-.72,-.3)];
    if(line.every(q=>depth(q.toArray())>.02))tube(s,i%2?m.copper:m.gun,line.map(q=>q.multiplyScalar(metre).toArray()),.014*metre,false,6);
  }
}
