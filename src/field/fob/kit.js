import {BufferGeometry,Float32BufferAttribute,Matrix4,Vector3} from 'three';
import {box,cylinder,group,mesh,panel,tau,tube} from '../../model/geometry.js';
import {metal} from '../../machines/hardware.js';
import {screw,turned} from '../hardware.js';

// Forward base equipment is built four times from one set of dimensions.
// Studio is the bake source. Near, mid and far are the three game levels.
// All four share joints, pivots and outline, so a swap moves nothing.
export const levels=['studio','near','mid','far'];
export const detailRows=[['studio','Studio'],['near','Near'],['mid','Mid'],['far','Far']];
export const stateRows=[['work','Working'],['build','Being built'],['hurt','Damaged'],['wreck','Destroyed']];

// A box with one flat chamfer. The broad faces keep their own normals and
// the chamfer blends between them. 24 vertices and 44 triangles.
// The optional taper gives the scale of X and Z at the top of the part.
function chamfered([w,h,d],b,[tx,tz]=[1,1]) {
  const half=[w/2,h/2,d/2],p=[],n=[],index=[];
  const id=(a,s,u,v)=>a*8+(s+1)*2+(u+1)+(v+1)/2;
  const place=(x,y,z)=>{
    const t=y/h+.5;
    return new Vector3(x*(1+(tx-1)*t),y,z*(1+(tz-1)*t));
  };
  const q=[-1,1];
  for(let a=0;a<3;a++)for(const s of q){
    const corners=[];
    for(const u of q)for(const v of q){
      const c=[0,0,0];
      c[a]=s*half[a];
      c[(a+1)%3]=u*(half[(a+1)%3]-b);
      c[(a+2)%3]=v*(half[(a+2)%3]-b);
      corners.push(place(...c));
    }
    const normal=corners[2].clone().sub(corners[0]).cross(corners[1].clone().sub(corners[0])).normalize();
    if(normal.getComponent(a)*s<0)normal.negate();
    for(const c of corners){p.push(...c);n.push(...normal);}
  }
  const at=i=>new Vector3().fromArray(p,3*i);
  const tri=(i,j,k)=>{
    const A=at(i),B=at(j),C=at(k);
    const out=B.clone().sub(A).cross(C.clone().sub(A)).dot(A.clone().add(B).add(C));
    index.push(...(out<0?[i,k,j]:[i,j,k]));
  };
  const quad=(i,j,k,l)=>{tri(i,j,k);tri(j,k,l);};
  for(let a=0;a<3;a++)for(const s of q)quad(id(a,s,-1,-1),id(a,s,1,-1),id(a,s,-1,1),id(a,s,1,1));
  // The edge between axes a and b runs along the third axis.
  for(let a=0;a<3;a++){
    const e=(a+1)%3;
    for(const s of q)for(const t of q)
      quad(id(a,s,t,-1),id(a,s,t,1),id(e,t,-1,s),id(e,t,1,s));
  }
  for(const x of q)for(const y of q)for(const z of q)tri(id(0,x,y,z),id(1,y,z,x),id(2,z,x,y));
  const g=new BufferGeometry();
  g.setAttribute('position',new Float32BufferAttribute(p,3));
  g.setAttribute('normal',new Float32BufferAttribute(n,3));
  g.setIndex(index);
  g.userData.box=half;
  return g;
}

// Emission and paint follow the state. A wreck has no live lamps.
export function fobFinish(m,state) {
  const live=state==='work'||state==='hurt';
  m.brass=metal('Contact brass',0xb09462,.293,.689,.54);
  m.char=metal('Burnt enamel',0x35322f,.83,.14,1.4);
  m.ash=metal('Scorched alloy',0x57514b,.71,.42,1.4);
  m.primer=metal('Bare primer',0x8d8f88,.62,.2,.7);
  m.dead=metal('Dark emitter',0x1b2731,.34,.3,.4);
  m.beam=live?metal('Ray emitter',0x3f9fe0,.24,.12,.06,0x1583e6):m.dead;
  m.lamp=state==='work'?metal('Ready lamp',0x57b4ee,.25,.2,.1,0x1b8be4):
    state==='wreck'?m.dead:metal('Service lamp',0xe09a3a,.27,.2,.1,0xe07a12);
  if(live)m.beam.emissiveIntensity=1.9;
  if(state==='wreck'){
    // Heat has taken the enamel off. Some panels keep a trace of white.
    m.paint=metal('Soot over enamel',0x6d6a62,.76,.16,1.5);
    m.cover=m.ash;m.brick=m.char;m.caution=m.char;m.edge=m.ash;
  }
  return m;
}

export function kit(m,c) {
  const lod=Math.max(0,levels.indexOf(c.detail??'studio'));
  const seg=n=>Math.max(lod===3?5:lod===2?6:8,Math.round(n*[1,.44,.32,.23][lod]));
  const k={
    lod,m,seg,state:c.state??'work',
    // Parts worth keeping at this level: 0 studio only, 1 near, 2 mid.
    fine:(level,build)=>{if(lod<=level)build();},
    box(g,mat,p,d,b=0,rot,taper){
      if(!taper&&(!b||lod===3||(lod===2&&Math.min(...d)<60)))return box(g,mat,p,d,0,rot);
      if(taper&&(lod===3||(lod===2&&Math.min(...d)<200))){
        // Small tapered parts drop their chamfer at a distance.
        const o=box(g,mat,p,d,0,rot),v=o.geometry.attributes.position;
        for(let i=0;i<v.count;i++){
          const t=v.getY(i)/d[1]+.5;
          v.setX(i,v.getX(i)*(1+(taper[0]-1)*t));v.setZ(i,v.getZ(i)*(1+(taper[1]-1)*t));
        }
        o.geometry.computeVertexNormals();
        return o;
      }
      const edge=Math.min(b||.01,Math.min(...d)*.36);
      return mesh(g,chamfered(d,edge,taper),mat,p,rot);
    },
    cyl:(g,mat,p,r,h,axis='y',r2=r,n=28)=>cylinder(g,mat,p,r,h,axis,r2,seg(n)),
    turned:(g,mat,profile,n=40,loop=false)=>turned(g,mat,profile,seg(n),loop),
    // A cast shell with flat sides. Rows are [height, radius to a corner].
    facet(g,mat,profile,n=10,offset=.5){
      const p=[];
      const at=([y,r],i)=>[r*Math.sin((i+offset)*tau/n),y,r*Math.cos((i+offset)*tau/n)];
      for(let j=1;j<profile.length;j++)for(let i=0;i<n;i++){
        const a=at(profile[j-1],i),b=at(profile[j-1],i+1),c=at(profile[j],i),d=at(profile[j],i+1);
        // A row on the axis closes to a point and needs one triangle.
        if(profile[j-1][1])p.push(...a,...b,...c);
        if(profile[j][1])p.push(...c,...b,...d);
      }
      const geo=new BufferGeometry().setAttribute('position',new Float32BufferAttribute(p,3));
      geo.computeVertexNormals();
      // Report the distance to the cast corner for edge abrasion.
      const {position}=geo.attributes,cut=new Float32Array(position.count*2).fill(32);
      geo.setAttribute('cut',new Float32BufferAttribute(cut,2));
      return mesh(g,geo,mat);
    },
    // A rectangular band around Y, in place of a torus.
    hoop(g,mat,y,r,w,h=w,n=36,sides){
      const count=sides??seg(n);
      return turned(g,mat,[[y-h/2,r],[y-h/2,r+w],[y+h/2,r+w],[y+h/2,r]],count,true);
    },
    slab:(g,mat,points,t,b,p,rot)=>panel(g,mat,points,t,lod===0?b:0,p,rot),
    tube:(g,mat,points,r,n=12,steps=6)=>
      tube(g,mat,points,r,false,Math.max(4,seg(n)-(lod>1?3:0)),Math.max(1,Math.round(steps*[1,.67,.4,.3][lod]))),
    screw(g,p,r,a=0){if(lod===0)screw(g,m,p,r,a);}
  };
  return k;
}

// The same assembly markers surround every unfinished piece: four pegs with
// a caution cap, a run of tape and an open tool tray. From the play camera
// the corners read before the missing panels do.
export function buildSite(g,k,x,z) {
  const {m}=k,site=group(g,'Assembly site');
  const corners=[[x,z],[-x,z],[-x,-z],[x,-z]];
  for(const [i,[px,pz]] of corners.entries()){
    const peg=group(site,'Marker peg',[px,0,pz]);
    k.box(peg,m.frame,[0,9,0],[150,18,150],5);
    k.cyl(peg,m.dark,[0,230,0],15,440,'y',13,10);
    k.cyl(peg,m.caution,[0,470,0],34,100,'y',27,12);
    k.cyl(peg,m.lamp,[0,531,0],24,22,'y',18,12);
    k.fine(1,()=>k.hoop(peg,m.cover,360,14,9,26,12));
    const [qx,qz]=corners[(i+1)%4];
    const span=Math.hypot(qx-px,qz-pz);
    k.box(site,m.caution,[(px+qx)/2,392,(pz+qz)/2],[qx===px?7:span,34,qx===px?span:7]);
  }
  const tray=group(site,'Tool tray',[x*.62,0,z-230],[0,.35,0]);
  k.box(tray,m.frame,[0,45,0],[430,90,250],8);
  k.box(tray,m.dark,[0,91,0],[386,6,206]);
  k.fine(2,()=>{
    k.cyl(tray,m.edge,[-90,104,20],16,250,'z',16,10);
    k.cyl(tray,m.brick,[30,110,-20],24,150,'z',20,10);
    k.box(tray,m.cover,[120,106,10],[52,30,150],4);
  });
}

// Seat a loose part of a wreck on the ground, or on a deck above it. The
// lowest vertex decides, so a tilted casting neither floats nor sinks.
export function rest(part,level=0) {
  part.parent.updateWorldMatrix(true,true);
  const inverse=part.parent.matrixWorld.clone().invert(),m=new Matrix4(),v=new Vector3();
  let low=Infinity;
  part.traverse(o=>{
    if(!o.isMesh)return;
    m.multiplyMatrices(inverse,o.matrixWorld);
    const p=o.geometry.attributes.position;
    for(let i=0;i<p.count;i++)low=Math.min(low,v.fromBufferAttribute(p,i).applyMatrix4(m).y);
  });
  part.position.y+=level-low;
  return part;
}

// Small torn plates, seeded by position so each build is identical.
export function debris(g,k,list) {
  const field=group(g,'Loose debris');
  for(const [i,[x,z,w,d,turn]] of list.entries()){
    k.box(field,i%3===0?k.m.paint:i%3===1?k.m.char:k.m.ash,[x,w*.09+9,z],[w,16,d],4,[.12+.05*(i%3),turn,.11*(i%2?1:-1)]);
  }
}

export const around=(n,build,offset=0)=>{for(let i=0;i<n;i++)build(i,(i+offset)*tau/n);};
