import {Quaternion,Vector3} from 'three';
import {group} from '../../model/geometry.js';
import {metal} from '../../machines/hardware.js';
import {aged,baseFinish,parts} from '../base/kit.js';

// Buildings of a Separatist base. Same frame, levels and parts as the
// Republic ones in ../base. The metal is their own: blue-grey steel, brown
// edges and bronze, with teal light.
export function droidFinish(m) {
  baseFinish(m);
  const as=(name,color,rough,metalness,wear,matter)=>{const mat=metal(name,color,rough,metalness,wear);mat.userData.matter=matter;return mat;};
  // Bluer than they should look, because the low sun turns them brown.
  m.steel=as('Blue-grey steel',0x86a0bd,.62,.12,.7,'paint');
  m.plate=as('Dark blue plate',0x6683a3,.66,.12,.7,'paint');
  m.brown=as('Brown armour edge',0x6b574b,.68,.12,.8,'paint');
  m.iron=as('Dark iron',0x4d5866,.72,.2,.6,'cast');
  m.green=as('Blue-green shell',0x4b7a7e,.6,.1,.6,'paint');
  m.bronze=as('Aged bronze',0xb07c48,.56,.2,.8,'paint');
  m.umber=as('Brown bronze',0x7f583c,.66,.15,.7,'paint');
  m.glow=metal('Teal lamp',0x9ff0e4,.4,.05,.05,0x5fe0d0);m.glow.emissiveIntensity=.75;
  m.bare=as('Bare worn steel',0xb9c2c9,.42,.55,.5,'steel');
  m.ray=metal('Red ray',0xff3a24,.4,.02,.02,0xff1808);m.ray.emissiveIntensity=1.6;
  return m;
}

export function droidParts(m,c) {
  const p=parts(m,c),{box,plates,cyl,fine}=p;
  // Bolt heads in a row from A to B. AXIS is the way they stick out.
  const bolts=(g,a,b,count,axis='z',r=.035)=>fine(1,()=>{for(let i=0;i<count;i++){const t=count>1?i/(count-1):.5,q=a.map((v,k)=>v+(b[k]-v)*t);cyl(g,m.bare,q,r,.04,axis,r*.8,14);}});
  return {...p,bolts,
    // Flat faces that look the way DIR points, whatever the order of corners.
    face:(g,mat,quads,dir)=>plates(g,mat,quads.map(q=>{
      const [a,b,k]=q,u=b.map((v,i)=>v-a[i]),w=k.map((v,i)=>v-a[i]),N=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]];
      return N[0]*dir[0]+N[1]*dir[1]+N[2]*dir[2]<0?[q[1],q[0],q[3],q[2]]:q;
    })),
    // Paint rubbed off along an edge from A to B, in uneven short pieces.
    // It lies on the face that looks to +Z, or up with UP.
    worn(g,a,b,seed=1,up=false,mat=m.bare) {
      fine(1,()=>{
        const d=b.map((v,k)=>v-a[k]),L=Math.hypot(...d),q=[],hash=i=>{const s=Math.sin(i*12.99+seed*78.23)*43758.5;return s-Math.floor(s);};
        const side=Math.abs(d[1])>Math.abs(d[0])?[1,0,0]:up?[0,0,-1]:[0,1,0];
        for(let i=0,t=hash(0)*.3;t<L-.1;i++) {
          const w=.08+hash(i*3+1)*.34,h=.018+hash(i*3+2)*.04,e=Math.min(L,t+w),at=(s,k)=>a.map((v,n)=>v+d[n]*s/L+side[n]*k);
          q.push(side[0]?[at(t,0),at(t,h),at(e,0),at(e,h*.5)]:[at(t,0),at(e,0),at(t,h),at(e,h*.5)]);t=e+.12+hash(i*3+3)*.7;
        }
        plates(g,mat,q);
      });
    },
    // A beam between two points, in metres.
    beam(g,mat,a,b,w,d=w,bevel=0) {
      const A=new Vector3(...a),B=new Vector3(...b),h=group(g,'Beam',A.clone().add(B).multiplyScalar(500).toArray());
      h.quaternion.copy(new Quaternion().setFromUnitVectors(new Vector3(0,1,0),B.clone().sub(A).normalize()));
      return box(h,mat,[0,0,0],[w,A.distanceTo(B),d],bevel);
    },
    // An armour plate bent along rows of [height, Z, width, thickness].
    // Both ends are closed.
    horn(g,mat,rows) {
      const at=([y,z,w,t])=>[[-w/2,y,z],[w/2,y,z],[-w/2,y,z-t],[w/2,y,z-t]],q=[];
      for(let i=1;i<rows.length;i++){const [a,b,e,f]=at(rows[i-1]),[A,B,E,F]=at(rows[i]);q.push([a,b,A,B],[f,e,F,E],[e,a,E,A],[b,f,B,F]);}
      const [a,b,e,f]=at(rows[0]),[A,B,E,F]=at(rows.at(-1));
      return plates(g,mat,[...q,[e,f,a,b],[A,B,E,F]]);
    }
  };
}

/** Sand, soil and rain marks, with bare brown metal below thin paint. */
export function weathered(g,list,o) {
  aged(g,list,{foot:1.4,lies:.3,runs:.35,...o});
  let top=g;while(top.parent)top=top.parent;
  top.userData.finish={undercoat:'#5a4636',cloud:.25,satin:.12};
}
