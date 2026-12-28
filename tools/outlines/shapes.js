// Plain shapes for pieces that are planned but not built, in metres.
// A shape goes out of this file once the piece stands in src.
import * as T from 'three'
import {group,sides,tau} from '../../src/model/geometry.js'
import {baseFinish,parts,turn} from '../../src/field/base/kit.js'
const start=()=>{const g=new T.Group(),m={};baseFinish(m);return [g,m,parts(m,{detail:'near'})]}
const bar=(p,g,m,a,b,w,d=w)=>{const A=new T.Vector3(...a),B=new T.Vector3(...b),L=A.distanceTo(B),h=group(g,'bar',A.clone().add(B).multiplyScalar(500).toArray());h.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),B.clone().sub(A).normalize());p.box(h,m,[0,0,0],[w,L,d],.05);return h}
export const shapes={
 // A ball for scale: {shape:'ball',r:200,y:0}.
 ball({r=1,y=0}) {
  const [g,m]=start(),b=new T.Mesh(new T.SphereGeometry(r*1000,64,40),m.shell);
  b.position.y=y*1000;g.add(b);return g;
 },
 // Sheathipede-class shuttle on a tiled deck, 14.4 m long.
 shuttle(){const [g,m,p]=start(),{S,box,turned,cyl,casing,plates}=p,M=m.frame
  // deck after the Felucia and Maridun outposts
  const hex=(R,y0,y1,b)=>turned(g,M,[[y0,R],[y1-.05,R-b],[y1,R-b-.05],[y1,.02]],6)
  hex(12.5,0,.18,.05);hex(11.9,.15,.34,.05);for(let i=-4;i<=4;i++){const w=Math.sqrt(3)/2*11.3,x=i*2.3,l=Math.min(w*2,2*(11.3-Math.abs(x))*Math.sqrt(3));box(g,m.dark,[x,.35,0],[.07,.02,l]);}for(let j=-4;j<=4;j++){const z=j*2.3,l=2*(11.3-Math.abs(z)/Math.sqrt(3));box(g,m.dark,[0,.35,z],[l,.02,.07])}
  turn(6,(i,a)=>{const s=group(g,'post',undefined,[0,a,0]);box(s,M,[0,.75,11.6],[.5,1.2,.5],.08,undefined,[.7,.7]);box(s,M,[0,1.4,11.6],[.5,.14,.5],.04)})
  const q=group(g,'sh',[0,340,0]),L=7.2
  // beetle hull: plan outline, a sharp brim and a round belly
  const plan=v=>{const t=v;return 4.5*Math.min(1,Math.sin(Math.PI*Math.min(1,.12+t*.62))**.55)*(t<.5?1:Math.sqrt(Math.max(0,1-((t-.5)/.5)**2.6)))},zAt=v=>-L+v*2*L
  const top=(v,u)=>{const c=1-u*u;return 3.3+(1.15*c**.6)*(.45+.55*Math.sin(Math.PI*Math.min(1,v*1.02)))},bot=(v,u)=>3.0-2.3*Math.max(0,1-Math.abs(u)**2.4)*Math.sin(Math.PI*Math.min(1,.1+v*.86))**.8
  S(q,m.shell,24,36,(a,v)=>{const u=a*2-1;return [u*plan(v),top(v,u),zAt(v)]},{});S(q,m.shell,24,36,(a,v)=>{const u=a*2-1;return [u*plan(v),bot(v,u),zAt(v)]},{reverse:true})
  S(q,M,72,1,(a,v)=>{const s=a<.5?1:-1,t=a<.5?a*2:2-a*2;return [s*(plan(t)+.02),v?3.42:2.95,zAt(t)]},{})
  // canopy, fin with its forward spar, aerial
  const c=group(q,'canopy',[0,4150,3300]);turned(c,m.dark,[[0,1.7],[.45,1.6],[.85,1.2],[1.1,.6],[1.15,.02]],32);c.scale.set(.95,1,1.5)
  const fin=(x0,x1,t,b)=>plates(q,m.shell,[[[x0,4.1,-6.9],[x0,4.1,b],[t,11.6,-6.0],[t,11.6,-3.6]],[[x1,4.1,b],[x1,4.1,-6.9],[-t,11.6,-3.6],[-t,11.6,-6.0]],[[x0,4.1,b],[x1,4.1,b],[t,11.6,-3.6],[-t,11.6,-3.6]],[[x1,4.1,-6.9],[x0,4.1,-6.9],[-t,11.6,-6.0],[t,11.6,-6.0]],[[-t,11.6,-6],[t,11.6,-6],[-t,11.6,-3.6],[t,11.6,-3.6]]])
  fin(-1.0,1.0,-.35,-1.2);box(q,M,[0,8.0,-1.7],[.3,8.2,.35],.05,[-.32,0,0]);cyl(q,M,[1.0,6.6,.6],.05,5.4)
  for(const e of sides)box(q,m.white,[e*2.0,3.2,6.0],[.8,.3,.3],.08,[0,e*.5,0])
  // clawed legs
  for(const [x,z,y] of [[4.3,2.6,.5],[-4.3,2.6,-.5],[4.1,-3.4,2.5],[-4.1,-3.4,-2.5]]){const e=Math.sign(x);cyl(q,M,[x*.86,3.0,z],.42,.5,'z',.42,24);bar(p,q,M,[x*.86,3.0,z],[x*1.32,2.75,z+(z>0?.5:-.5)],.4,.5);bar(p,q,M,[x*1.32,2.85,z+(z>0?.5:-.5)],[x*1.45,.1,z+(z>0?.7:-.7)],.32,.42);box(q,M,[x*1.45,.08,z+(z>0?.7:-.7)],[.7,.16,.9],.04)}
  // bow ramp
  box(q,M,[0,1.1,4.7],[2.2,.16,3.8],.03,[.46,0,0])
  return g},
}
