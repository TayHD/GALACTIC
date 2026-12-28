import {group,mix,sides,tau} from '../../model/geometry.js';
import {aged,baseFinish,parts,turn} from './kit.js';

// Low padded shells that press against each other like quilting. Each one is
// a rounded square, cut where the next begins, so two neighbours share the
// seam between them. A round air shaft opens in the middle of every roof.
export const domePitch=8,domeHeight=3.7;
const reach=5.1,hole=1.05,half=domePitch/2;
export const domeSets={ten:[5,2],three:[3,1]};

const rho=(x,z)=>(Math.abs(x)**2.7+Math.abs(z)**2.7)**(1/2.7);
/** Height of the canvas at X, Z from the middle of its own shell. */
export function domeY(x,z,quilted=1) {
  const r=rho(x,z),q=Math.min(1,r/reach),body=domeHeight*Math.max(0,1-q**2.5)**.5;
  if(!quilted)return body;
  // Twelve gathers and two stitched rings draw the padding in.
  const a=Math.atan2(x,z),puff=.13*Math.abs(Math.sin(a*6))**.7*Math.min(1,Math.max(0,(r-hole)/1.2))*(1-q**6);
  const ring=e=>Math.exp(-(((r-e)/.13)**2));
  return body+puff-.11*(ring(2.15)+ring(3.5))*(1-q**8)-.06;
}

export function baseDomes(g,m,c) {
  baseFinish(m);
  const {lod,fine,n,S,box,turned,line}=parts(m,c),[nx,nz]=domeSets[c.set]??domeSets.ten;
  const at=(i,j)=>[(i-(nx-1)/2)*domePitch,(j-(nz-1)/2)*domePitch];
  const near=lod<2,h=(x,z)=>domeY(x,z,near?1:0);
  const nu=n(96,48,24,16),rings=n([1.05,1.35,1.75,2.02,2.15,2.28,2.75,3.2,3.37,3.5,3.63,4,4.35,4.65,4.88,5.02,5.1],[1.05,1.6,2.15,2.8,3.5,4.1,4.65,4.95,5.1],[1.05,2.4,3.7,4.6,5.1],[.05,3.2,4.6,5.1]);
  for(let i=0;i<nx;i++)for(let j=0;j<nz;j++) {
    const [cx,cz]=at(i,j),shell=group(g,'Padded shell',[cx*1000,0,cz*1000]);
    const edge=(dx,dz)=>i+dx>=0&&i+dx<nx&&j+dz>=0&&j+dz<nz;
    // Reach of the shell on each bearing: its own rim, or the shared seam.
    const limit=a=>{
      const s=Math.sin(a),k=Math.cos(a);let r=1/rho(s,k)*reach;
      if(s>1e-6&&edge(1,0))r=Math.min(r,half/s);if(s<-1e-6&&edge(-1,0))r=Math.min(r,-half/s);
      if(k>1e-6&&edge(0,1))r=Math.min(r,half/k);if(k<-1e-6&&edge(0,-1))r=Math.min(r,-half/k);
      return r;
    };
    const point=(u,q)=>{const a=u*tau,l=limit(a),r=Math.min(l,q/rho(Math.sin(a),Math.cos(a)));return [r*Math.sin(a),r*Math.cos(a)];};
    const put=(u,q,d=0)=>{const [x,z]=point(u,q);return [x,Math.max(0,h(x,z))+d,z];};
    S(shell,m.quilt,nu,rings.length-1,(u,v,a,b)=>{const p=put(u,rings[rings.length-1-b]);if(b===0&&Math.abs(rho(p[0],p[2])-reach)<1e-6)p[1]=0;return p;},{wrap:true});
    // Air shaft: a steel collar, a dark well and a cowl of blades inside.
    const y=h(0,hole);
    turned(shell,m.frame,[[y-.3,1.02],[y+.02,1.3],[y+.2,1.3],[y+.26,1.2],[y+.26,1.0],[y+.16,.94],[y-.5,.94]],n(48,28,16,10));
    S(shell,m.void,n(24,16,10,8),1,(u,v)=>{const a=u*tau,r=v?.95:0;return [r*Math.sin(a),y+(lod>2?.12:-.42),r*Math.cos(a)];},{reverse:true,wrap:true});
    fine(1,()=>{
      turn(n(10,6),(e,a)=>box(group(shell,'Shaft blade',undefined,[0,a,0]),m.dark,[0,y-.2,.5],[.1,.06,.84],0,[0,0,.5]));
      turned(shell,m.frame,[[y-.24,0],[y-.24,.16],[y-.08,.13],[y-.04,0]].reverse(),n(12,8));
      turn(6,(e,a)=>box(group(shell,'Collar clamp',undefined,[0,a+.3,0]),m.ivory,[0,y+.12,1.33],[.22,.2,.14],.02));
    });
    // Cords lie in the stitched seams and over the shared joints.
    fine(0,()=>{for(const q of [2.15,3.5])line(shell,m.ivory,[...Array(49)].map((_,e)=>put(e/48,q,.03)).filter(([x,,z])=>rho(x,z)>q-.05),.028,6,1);});
    for(const [dx,dz] of [[1,0],[0,1]])if(edge(dx,dz))fine(2,()=>{
      const L=n(24,14,8),line2=[...Array(L+1)].map((_,e)=>{const w=mix(-1,1,e/L)*(half+(edge(dz,dx)&&edge(-dz,-dx)?0:reach-half-.02));return dx?[half,Math.max(.05,h(half,w))+.03,w]:[w,Math.max(.05,h(w,half))+.03,half];});
      line(shell,m.frame,line2.filter(p=>rho(p[0],p[2])<reach),.07,7,1);
    });
    // The open side facing the street has a steel sill with a pair of lamps.
    if(!edge(0,1)) {
      const z=reach-.02;
      box(shell,m.frame,[0,.2,z],[4.6,.4,.5],.05);
      for(const e of sides) {
        const door=i%2===0?.75:0;
        box(shell,m.ivory,[e*(1.15+door),.72,z+.02],[.5,.7,.34],.05);
        box(shell,m.amber,[e*(1.15+door),.8,z+.21],[.3,.34,.06]);
        fine(1,()=>box(shell,m.dark,[e*(1.15+door),1.12,z+.1],[.62,.08,.46],.02));
      }
      if(i%2===0) {
        // Every other shell has an entrance: a padded arch round a dark door.
        const arch=(v,r)=>{const a=v*Math.PI,w=r*.98;return a<.001||a>Math.PI-.001?[Math.cos(a)*w,0]:[Math.cos(a)**1*w,Math.min(1,Math.sin(a)*1.35)*r*1.62];};
        const A=n(20,12,8,6),ring=(mat,r0,z0,r1,z1)=>S(shell,mat,A,1,(u,v)=>{const [x,y]=arch(u,v?r1:r0);return [x,y,v?z1:z0];});
        ring(m.quilt,1.5,3.6,1.5,z+.75);ring(m.ivory,1.5,z+.75,1.16,z+.85);ring(m.void,1.16,z+.85,1.1,z+.2);
        S(shell,m.void,A,1,(u,v)=>{const [x,y]=arch(u,1.12);return [x,v?y:0,z+.2];},{reverse:true});
        fine(2,()=>box(shell,m.frame,[0,.06,z+.95],[2.5,.12,.9],.03));
        fine(1,()=>{box(shell,m.white,[0,2.02,z+.8],[.7,.07,.1]);for(const q of [.3,.55])ring(m.frame,1.53,z+q,1.53,z+q+.08);});
      }
      fine(1,()=>{for(const x of i%2?[-2,0,2]:[-2.15,2.15])box(shell,m.dark,[x,.42,z],[.3,.1,.34],.02);});
    }
    // Straps hold the free sides down to ground anchors.
    fine(1,()=>{for(const [dx,dz] of [[1,0],[-1,0],[0,-1]])if(!edge(dx,dz))for(const w of [-1.7,1.7]) {
      const pts=[3.6,4.3,4.8,5.04].map(q=>dx?[dx*q,h(q,w)+.04,w]:[w,h(w,q)+.04,dz*q]);
      pts.push(dx?[dx*5.45,.08,w]:[w,.08,dz*5.45]);
      line(shell,m.dark,pts,.045,5,2);
      box(shell,m.frame,dx?[dx*5.5,.1,w]:[w,.1,dz*5.5],[.36,.2,.36],.03);
    }});
  }
  // Two broad bands run across the whole group. They lie on the canvas and
  // stop short of the air shafts.
  const bands=nz>1?[-half,half]:[-1.95,1.95],wide=nz>1?1.9:1.25;
  for(const [b,z0] of bands.entries())for(let i=0;i<nx;i++) {
    const [cx]=at(i,0),j=nz>1?b:0,cz=at(0,j)[1],band=group(g,'Oxblood band',[cx*1000,0,cz*1000]);
    const x0=i?-half:-reach+.02,x1=i<nx-1?half:reach-.02,L=n(28,16,8,4),W=n(6,4,2,1);
    const strip=(a,e)=>S(band,m.oxblood,W,L,(u,v)=>{
      const x=mix(a,e,v),z=z0-cz+(u-.5)*wide;return [x,Math.max(.02,h(x,z))+(near?.035:.09),z];
    });
    if(nz>1){strip(x0,-1.36);strip(1.36,x1);}else strip(x0,x1);
  }
  const deep=p=>{
    // Sand gathers in the valleys between two shells.
    const e=(v,k)=>Math.abs(((v/domePitch+(k%2?.5:0))%1+1)%1-.5)*domePitch,near=(v,k)=>{const d=half-e(v,k);return Math.max(0,1-(half-d)/.9);};
    return Math.max(near(p.x,nx%2?0:1),nz>1?near(p.z,1):0)*Math.min(1,p.y/1.2);
  };
  aged(g,[m.quilt,m.ivory],{foot:.9,lies:.3,deep:p=>deep(p)*.6});
  aged(g,[m.oxblood],{foot:.3,lies:.07,deep:p=>deep(p)*.1});
}
