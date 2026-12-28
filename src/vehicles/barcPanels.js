import {Vector3} from 'three';
import {group,mix,surface,tube} from '../model/geometry.js';
import {lap} from './lapped.js';
import {rivet} from './chassis.js';
import {outlineOf,shrink,slab,onPlane} from './slab.js';
import {cloud} from './weather.js';

// Plates over a lathed shell. Stations are its own columns, 0 to 64 from the
// keel over the left side, and its rows from the tail forward. The shell
// below is dark, so the gaps between plates are the seams.
export function skinOver(shell,count=64) {
  shell.updateMatrix();
  const {position,normal}=shell.geometry.attributes,rows=Math.floor(position.count/count)-1;
  const read=(a,i,j)=>new Vector3().fromBufferAttribute(a,j*count+((i%count)+count)%count);
  const blend=(a,u,v)=>{
    const j=Math.max(0,Math.min(rows-1,Math.floor(v))),i=Math.floor(u),s=u-i,t=v-j;
    return read(a,i,j).lerp(read(a,i+1,j),s).lerp(read(a,i,j+1).lerp(read(a,i+1,j+1),s),t);
  };
  const at=(u,v,d=0)=>blend(position,u,v).addScaledVector(blend(normal,u,v).normalize(),d).applyMatrix4(shell.matrix).toArray();
  // Whether column by row runs out of the shell or into it.
  const [o,a,b]=[[20,1.5],[21,1.5],[20,1.6]].map(p=>new Vector3(...at(...p)));
  at.reverse=a.sub(o).cross(b.sub(o)).dot(blend(normal,20,1.5).transformDirection(shell.matrix))<0;
  return at;
}
const fine=([u0,u1,v0,v1],dense=1)=>({n:Math.max(2,Math.ceil((u1-u0)*dense/1.5)),m:Math.max(3,Math.ceil((v1-v0)*4))});
export function skinPlate(g,mat,at,cell,{lift=2,gap=.45,dense=1}={}) {
  lap(g,mat,at,cell,{lift,gap,...fine(cell,dense),reverse:at.reverse});
}
// A band of paint on one plate. It ends short of the seams and both long
// edges are worn back unevenly. `rough` is given in rows.
export function wornBand(g,mat,at,[u0,u1,v0,v1],{rough=.1,seed=1,lift=2.35,edge=.28}={}) {
  const n=Math.ceil((u1-u0)*3),k=(u,s)=>{
    const slow=cloud(u*.35+seed*3,s,seed)-.5,quick=cloud(u*1.7,s+4,seed)-.5;
    return Math.max(-.1,slow*1.5+quick)*rough;
  };
  surface(g,mat,n,4,(a,b)=>{
    const u=mix(u0+edge,u1-edge,a);
    return at(u,mix(v0+k(u,1),v1-k(u,7),b),lift);
  },{reverse:at.reverse});
}
// A plate with a hatch sunk into it: four strips around a lower leaf.
export function hatchPlate(g,m,at,[u0,u1,v0,v1],[a,b,c,d],leaf=m.edge) {
  for(const cell of [[u0,a,v0,v1],[b,u1,v0,v1],[a,b,v0,c],[a,b,d,v1]])skinPlate(g,m.skin,at,cell);
  const h=group(g,'Inset hatch');
  skinPlate(h,leaf,at,[a,b,c,d],{lift:.7,gap:1.3});
  const u=mix(a,b,.5),v=mix(c,d,.5),s=(d-c)*.14;
  tube(h,m.bearing,[at(u,v-s,.6),at(u,v-s*.8,3.2),at(u,v+s*.8,3.2),at(u,v+s,.6)],.85,false,6);
  for(const x of [.16,.84])for(const y of [.14,.86])rivet(h,m,at(mix(a,b,x),mix(c,d,y),1),1.3,'x',m.under);
}

// Flat cover on the side of the beam with a slotted opening.
export function beamCover(g,m,points,behind,n=5) {
  const shape=outlineOf(points,behind),l=(p,q,t)=>p.map((v,i)=>mix(v,q[i],t)),[a,b,c,d]=points;
  const spot=(u,v)=>l(l(a,b,u),l(d,c,u),v),ring=[[.1,.24],[.9,.24],[.9,.76],[.1,.76]].map(p=>spot(...p)),hole=onPlane(shape,ring);
  slab(g,m.skin,shrink(shape,.5),{depth:4,bevel:.7,float:.25,holes:[hole]});
  slab(g,m.black,shrink({...shape,p:onPlane(shape,ring)},-1),{depth:.8,bevel:.2});
  for(let i=0;i<n;i++) {
    const t=mix(.14,.86,(i+.5)/n),w=.3/n;
    slab(g,m.bearing,outlineOf([spot(t-w*.8,.26),spot(t+w*.5,.26),spot(t+w*.8,.74),spot(t-w*.5,.74)],behind),{depth:2.2,bevel:.4,lift:.5});
  }
}

// Plates over a shell that keeps its own paint. A dark liner a hair above it
// shows in the seams. `cols` and `rows` are the lines between plates and
// `hatches` lists the cells that carry one, as [column, row].
export function platedShell(g,m,shell,count,cols,rows,{hatches=[],dense=1}={}) {
  const at=skinOver(shell,count);
  if(m.plain)return at;
  const [u0,u1]=[cols[0],cols.at(-1)],[v0,v1]=[rows[0],rows.at(-1)],n=Math.ceil(u1-u0),k=Math.ceil(v1-v0);
  const snap=(a,b,i,l)=>i===l?b:Math.min(b,i?Math.floor(a)+i:a);
  surface(g,m.under,n,k,(a,b,i,j)=>at(snap(u0,u1,i,n),snap(v0,v1,j,k),.35),{reverse:at.reverse});
  for(let i=0;i<cols.length-1;i++)for(let j=0;j<rows.length-1;j++) {
    const cell=[cols[i],cols[i+1],rows[j],rows[j+1]],[a,b,c,d]=cell;
    if(hatches.some(h=>h[0]===i&&h[1]===j))hatchPlate(g,m,at,cell,[mix(a,b,.24),mix(a,b,.76),mix(c,d,.24),mix(c,d,.76)]);
    else skinPlate(g,m.skin,at,cell,{dense});
  }
  return at;
}
