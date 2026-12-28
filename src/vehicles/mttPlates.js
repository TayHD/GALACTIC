import {mix,surface,tau,tube} from '../model/geometry.js';
import {axial} from '../machines/hardware.js';
import {plating} from './panels.js';
import {tint} from './vertexPaint.js';

// The armour of the wide MTT as separate plates over a dark frame. A joint is
// a real gap, wide enough to read from the play camera, so near and far builds
// both carry it. Sizes are in metres.
const K=1700/35.94,GAP=.1,DEEP=.09;

/** Plates laid over the plane Q. ROWS are heights from 0 to 1, COLS the joints
 * of each row. KINDS names what a field holds, by 'row,column'. */
export function armour(g,m,q,rows,cols,{kinds={},tones={},mat=m.skin,fine=true,twist=1}={}) {
  const n=fine?twist*2:twist,base=(u0,u1,v0,v1)=>q.p.tile(m.groove,u0,u1,v0,v1,-DEEP*K,n,n,0);
  base(0,1,0,1);
  rows.slice(1).forEach((v1,i)=>{
    const v0=rows[i],cuts=[0,...cols[i],1];
    cuts.slice(1).forEach((u1,j)=>{
      const u0=cuts[j],key=i+','+j,mid=(v0+v1)/2,gu=GAP/2/q.W(mid),gv=GAP/2/q.H((u0+u1)/2);
      const f=[u0+(j?gu:0),u1-(u1<1?gu:0),v0+(i?gv:0),v1-(v1<1?gv:0)];
      const paint=typeof tones[key]==='string'?m[tones[key]]:tones[key]?.isMaterial?tones[key]:mat,shade=Array.isArray(tones[key])?tones[key]:null;
      const plate=(a,b,c,d,lift=0,material=paint)=>{
        if(b-a<.004||d-c<.004)return;
        const from=g.children.length;q.p.tile(material,a,b,c,d,lift*K,n,n,(DEEP+lift)*K);
        if(shade&&material===paint)for(const o of g.children.slice(from))tint(o,()=>shade);
      };
      const kind=kinds[key];
      if(!kind)return plate(...f);
      const [name,w,h,at=.5,up=.5]=kind,cu=mix(f[0],f[1],at),cv=mix(f[2],f[3],up),x=w/2/q.W(mid),y=h/2/q.H(cu);
      const o=[Math.max(f[0]+x*.1,cu-x),Math.min(f[1]-x*.1,cu+x),Math.max(f[2]+y*.1,cv-y),Math.min(f[3]-y*.1,cv+y)];
      // The plate goes round the opening in four parts, flush with each other.
      plate(f[0],f[1],f[2],o[2]);plate(f[0],f[1],o[3],f[3]);plate(f[0],o[0],o[2],o[3]);plate(o[1],f[1],o[2],o[3]);
      fill[name](g,m,q,o,{fine,plate,paint:m.edge===paint?m.skin:m.lid});
    });
  });
}
const into=([a,b,c,d],u,v)=>[mix(a,b,u),mix(c,d,v)];
const fill={
  // A cover that lies in its frame, with a sunk handle.
  hatch(g,m,q,o,{plate,paint}) {
    const u=.08/q.W(o[2]),v=.08/q.H(o[0]);
    q.p.tile(m.groove,...o,-.05*K,1,1,0);
    plate(o[0]+u,o[1]-u,o[2]+v,o[3]-v,.01,paint);
    const [a,c]=into(o,.38,.44),[b,d]=into(o,.62,.56);
    q.p.tile(m.black,a,b,c,d,.02*K,1,1,.005*K);
  },
  // Slats over a dark shaft. Each leans, so its upper edge catches the sun.
  grille(g,m,q,o,{fine}) {
    q.p.tile(m.black,...o,-.085*K,1,1,0);
    const n=Math.max(3,Math.round((o[3]-o[2])*q.H(o[0])/(fine?.26:.4)));
    for(let i=0;i<n;i++) {
      const [,a]=into(o,0,(i+.16)/n),[,b]=into(o,0,(i+.74)/n);
      surface(g,m.edge,1,1,(x,y)=>q.p.sample(mix(o[0],o[1],x),mix(a,b,y),mix(.03,-.07,y)*K));
    }
  },
  // Open works: pipes and boxes in a trough.
  works(g,m,q,o,{fine}) {
    q.p.tile(m.black,...o,-.085*K,1,1,0);
    [[.2,.11],[.42,.07],[.6,.07],[.82,.13]].forEach(([v,r],i)=>{
      const pts=[.02,.3+.1*i,.98].map(u=>q.p.sample(...into(o,u,v),-.03*K));
      tube(g,i%3?m.steel:m.edge,pts,r*K,false,fine?8:5,1);
    });
    for(const [u,v,w,h] of [[.2,.35,.7,.55],[.72,.6,.9,.5]]) {
      const [x,y]=into(o,u,v),a=w/2/q.W(y),b=h/2/q.H(x);
      q.p.tile(m.lid,x-a,x+a,y-b,y+b,.05*K,1,1,.12*K);
    }
  }
};

/** Slotted cap with a hub, in place of a blank disc. */
export function roundVent(g,m,rx,ry,fine) {
  const n=fine?40:24,E=(z,k)=>[z*K,rx*k*K,ry*k*K];
  axial(g,m.edge,[E(-.4,1.12),E(.16,1.12),E(.2,1.05),E(.12,.96)],n,null,false);
  axial(g,m.black,[E(.0,.98),E(.02,.98)],n);
  axial(g,m.skin,[E(0,.42),E(.16,.42),E(.22,.36),E(.24,.03)],n);
  const vanes=12;
  for(let i=0;i<vanes;i++) {
    const a=i/vanes*tau;
    surface(g,m.facet,1,1,(u,v)=>{const r=mix(.4,.98,v),b=a+(u-.5)*.3;return [rx*r*Math.cos(b)*K,ry*r*Math.sin(b)*K,mix(.13,.04,u)*K];});
  }
}

/** Plates over a rounded skin MAP(u, v), whose own surface shows in the joints. */
export function shellPlates(g,m,map,cells,fine,mats={}) {
  const p=plating(g,(u,v)=>map(u,v).map(n=>n*K));
  cells.forEach(([a,b,c,d],i)=>{
    const size=(q,r)=>Math.hypot(...map(...q).map((n,k)=>n-map(...r)[k]));
    const nu=Math.max(1,Math.ceil(size([a,c],[b,c])/(fine?.7:.8))),nv=Math.max(1,Math.ceil(size([a,c],[a,d])/(fine?.7:.8)));
    p.tile(mats[i]??m.skin,a,b,c,d,.07*K,nu,nv,.08*K);
  });
  return p;
}
