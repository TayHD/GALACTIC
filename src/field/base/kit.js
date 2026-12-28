import {Color} from 'three';
import {surface,tau,tube} from '../../model/geometry.js';
import {metal} from '../../machines/hardware.js';
import {blend,cloud,paintAll,step,toward} from '../../vehicles/vertexPaint.js';
import {kit} from '../fob/kit.js';
import {turned} from '../hardware.js';

// Buildings of a Republic base. They stand on Y = 0 with their front to +Z
// and are drawn from above, so the roofs carry the detail. Sizes in metres.
// Every piece is built four times: studio, near, mid and far. The glow is in
// the material alone. A game adds no light for it.
export const M=1000;
export const mm=p=>p.map(n=>n*M);
export {levels} from '../fob/kit.js';

export function baseFinish(m) {
  const as=(mat,matter)=>{mat.userData.matter=matter;return mat;};
  // The wear is low on purpose: these stand in care, not in ruins.
  // Whiter and cooler than it should look, because the low sun is orange.
  m.shell=as(metal('White shell',0xf1f2f3,.62,.04,.12),'paint');
  m.ivory=as(metal('Pale frame',0xdadad6,.66,.04,.2),'paint');
  m.quilt=as(metal('Padded canvas',0xe0d8c4,.94,0,.1),'cloth');
  m.oxblood=as(metal('Oxblood canvas',0x4c1a20,.92,0,.1),'cloth');
  m.stripe=as(metal('Oxblood stripe',0x5a2024,.6,.06,.3),'paint');
  m.frame=as(metal('Grey steel frame',0xa2a8ae,.6,.4,.5),'cast');
  m.dark=as(metal('Dark steel',0x4b4e51,.66,.2,.5),'cast');
  m.void=as(metal('Dark opening',0x0d0e10,.9,0,.2),'recess');
  m.amber=metal('Amber ring',0xffb04a,.4,.05,.05,0xffa02e);m.amber.emissiveIntensity=2.2;
  m.white=metal('White lamp',0xf2f7ff,.4,.05,.05,0xdcebff);m.white.emissiveIntensity=1.8;
  m.teal=metal('Teal slit',0xb9efe6,.4,.05,.05,0x7fd8cd);m.teal.emissiveIntensity=1.4;
  return m;
}

// Where a surface folds into a line or a point, some vertices touch only flat
// triangles and have no normal. They take the nearest good one.
function heal(o) {
  const {position:p,normal:n}=o.geometry.attributes,good=[],bad=[];
  for(let i=0;i<n.count;i++)(Math.hypot(n.getX(i),n.getY(i),n.getZ(i))>.5?good:bad).push(i);
  for(const i of bad) {
    let best=-1,near=Infinity;
    for(const j of good){const d=(p.getX(i)-p.getX(j))**2+(p.getY(i)-p.getY(j))**2+(p.getZ(i)-p.getZ(j))**2;if(d<near){near=d;best=j;}}
    if(best>=0)n.copyAt(i,n,best);
  }
  return o;
}

/** The parts kit of the forward base, taken in metres. */
export function parts(m,c) {
  const k=kit(m,c),S=(g,mat,nu,nv,fn,o)=>heal(surface(g,mat,nu,nv,(u,v,i,j)=>mm(fn(u,v,i,j)),o));
  return {k,lod:k.lod,fine:k.fine,S,
    // One count for each level, from studio to far.
    n:(...list)=>list[Math.min(k.lod,list.length-1)],
    box:(g,mat,p,d,b=0,rot,taper)=>k.box(g,mat,mm(p),mm(d),b*M,rot,taper),
    cyl:(g,mat,p,r,h,axis='y',r2=r,n=28)=>k.cyl(g,mat,mm(p),r*M,h*M,axis,r2*M,n),
    // N is the final count. The caller picks it for the level. A row on the
    // axis keeps a hair of radius, or its normals would vanish.
    turned:(g,mat,rows,n)=>turned(g,mat,rows.map(([y,r])=>mm([y,Math.max(r,.004)])),n),
    line:(g,mat,pts,r,n=6,steps=2)=>tube(g,mat,pts.map(mm),r*M,false,Math.max(3,n-k.lod),steps)};
}

/** Sand on what faces up, thrown soil at the foot and pale streaks below
 * edges. DEEP(point) adds dust in a hollow, from 0 to 1. */
export function aged(root,list,{foot=1.1,deep=()=>0,lies=.35}={}) {
  // A finish of its own keeps a game from ageing the paint like scrap.
  // It belongs to the whole model.
  let top=root;while(top.parent)top=top.parent;
  top.userData.finish={undercoat:'#dcdad4',cloud:0,satin:.15};
  const dust=new Color(0xc19a6c),soil=new Color(0x7a5636),run=new Color(0x8f8371);
  const tones=new Map(list.map(mat=>[mat,[dust,soil,run].map(c=>toward(mat.color,c))]));
  paintAll(root,list,M,(p,n,o)=>{
    const [d,s,r]=tones.get(o.material),broad=cloud(p.x*.35+4,p.y*.35,p.z*.35),fine=cloud(p.x*1.9,p.y*1.9+3,p.z*1.9);
    const mixed=broad*.6+fine*.4,flat=step(.5,.98,n.y);
    const a=Math.min(.85,flat*lies*(.15+.9*step(.45,.8,mixed))+deep(p)*.7);
    const b=step(foot*(.7+.7*fine),.05,p.y)*(.3+.45*fine);
    // Water draws thin lines down a wall. They follow the bearing only.
    const w=Math.atan2(p.x,p.z),lines=step(.62,.85,cloud(w*9+20,p.y*.22,7))*(1-Math.abs(n.y))*.35;
    return blend(blend(blend([1,1,1],r,lines),s,b*(1-flat)),d,a);
  });
}
export const turn=(n,build)=>{for(let i=0;i<n;i++)build(i,i*tau/n);};
