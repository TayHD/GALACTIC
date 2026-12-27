import * as T from 'three';
import {group,V,box,ring,cylinder,tube,span,loft,ellipsoid,sides} from '../model/geometry.js';

// Machine assemblies use the same weathering pipeline as the clone armor.
// The stock, bearings and rods have their own wear and roughness responses.
export function metal(name,color,roughness=.37,metalness=.51,wear=.93,emissive=0) {
  const mat=new T.MeshStandardMaterial({name,color,roughness,metalness,side:T.DoubleSide,emissive});
  mat.userData.wear=wear;
  return mat;
}

export function tooling(m,skin=0xd5ba93,edge=0xb6956d,under=0x765539,reflect=.34) {
  m.skin=metal('Cast shell',skin,.418,reflect,1.08);
  m.edge=metal('Machined shell',edge,.365,reflect+.06,1.1);
  m.under=metal('Shell underlayer',under,.43,.47,.96);
  m.pin=metal('Hydraulic rod',0xb9b8b5,.22,.81,.34);
  m.black=metal('Carbon steel',0x222329,.32,.65,.56);
  m.bearing=metal('Oiled bearing',0x59585a,.28,.69,.82);
  m.brass=metal('Oxidized fitting',0xad8150,.295,.67,1.1);
  m.amber=metal('Amber indicator',0xce650e,.24,.37,.1,0xff8706);
  m.hot=metal('Status indicator',0xc92416,.22,.3,0,0xff0801);
  m.hot.emissiveIntensity=2.08;
  return m;
}

// A span with a stable axial frame even when both attachments line up in Z.
export function linkage(g,name,a,b,front=[0,0,1]) {
  const y=V(...b).sub(V(...a)).normalize();
  if(Math.abs(y.dot(V(...front)))>.9999) front=Math.abs(y.x)>.9?[0,1,0]:[1,0,0];
  return span(g,name,a,b,front);
}
export function bar(g,mat,a,b,w,d=w,bevel=1,front) {
  const [mount,length]=linkage(g,'Strut',a,b,front);
  box(mount,mat,[0,length*.5,0],[w,length,d],bevel);
  return mount;
}
export function shaft(g,mat,a,b,r,r2=r,n=18) {
  const [mount,length]=linkage(g,'Shaft',a,b);
  cylinder(mount,mat,[0,length*.5,0],r,length,'y',r2,n);
  return mount;
}
export function strut(g,m,a,b,r,slide=.36,mat=m.edge) {
  const [link,len]=linkage(g,'Hydraulic ram',a,b);
  const h=len*(1-slide);
  cylinder(link,m.pin,[0,len*.5,0],r*.55,len,'y',r*.55,18);
  cylinder(link,mat,[0,h*.5,0],r,h,'y',r,24);
  for(const [y,w,d,f] of [[h-r*.74,r*1.15,r*.66,mat],[h,r*.99,r*.44,m.black],[r,r*1.09,r*.62,m.bearing],[len-r*.6,r*.79,r,m.under]])
    cylinder(link,f,[0,y,0],w,d,'y',w,22);
  return link;
}

// Turned bearings are described along local X, including the inboard face.
export function pivot(g,m,p,r,length,mat=m.skin,mode=1) {
  const h=group(g,'Hinge',p);
  const d=length/2;
  cylinder(h,mat,[0,0,0],r,length,'x',r,36);
  for(const s of sides) {
    const outer=(offset)=>[s*(d+offset),0,0];
    cylinder(h,m.under,outer(.014*r),r*.89,r*.047,'x',r*.89,32);
    cylinder(h,mat,outer(.047*r),r*.80,r*.065,'x',r*.8,32);
    if(mode>0) {
      cylinder(h,m.bearing,outer(.094*r),r*.34,r*.04,'x',r*.34,24);
      cylinder(h,mode===2?m.edge:mat,outer(.124*r),r*.244,r*.056,'x',r*.244,mode===2?6:18);
      if(mode===1) box(h,m.under,outer(.159*r),[r*.022,r*.062,r*.38],0,[.38,0,0]);
    }
    if(mode===2) for(let j=0;j<6;j++) {
      const a=j*Math.PI/3;
      cylinder(h,m.under,[s*(d+.092*r),r*.611*Math.cos(a),r*.611*Math.sin(a)],r*.067,.05*r,'x',r*.067,8);
    }
  }
  return h;
}

export function port(g,m,p,r,lens=m.lens,axis='z',bezel=m.edge) {
  const h=group(g,'Recessed port',p,axis==='x'?[0,Math.PI/2,0]:axis==='-x'?[0,-Math.PI/2,0]:axis==='y'?[-Math.PI/2,0,0]:axis==='-y'?[Math.PI/2,0,0]:axis==='-z'?[0,Math.PI,0]:[0,0,0]);
  cylinder(h,bezel,[0,0,0],r,r*.55,'z',r*.88,28);
  cylinder(h,m.recess,[0,0,r*.28],r*.762,r*.086,'z',r*.762,28);
  cylinder(h,lens,[0,0,r*.334],r*.572,r*.046,'z',r*.572,32);
  ring(h,bezel,[0,0,r*.303],r*.775,r*.054,'z',24);
  return h;
}

export function mast(g,m,p,h,r=3,mat=m.skin,rot) {
  const a=group(g,'Aerial',p,rot);
  for(const [b,t,r1,r2,finish] of [[0,.06,3,3,mat],[.06,.125,2.92,1.75,mat],[.125,.24,1.24,1.24,m.bearing],[.23,.92,1,.78,m.under],[.89,1,2,2,mat],[.87,.895,1.4,2,m.bearing]]) {
    cylinder(a,finish,[0,h*(t+b)/2,0],r*r1,h*(t-b),'y',r*r2,16);
  }
  return a;
}

// Section positions measured along local Z. Width and height are radii.
export function axial(g,mat,rows,n=32,deform=null,caps=true) {
  return loft(g,mat,rows.map(([z,w,h=w,x=0,y=0,p=1])=>[z,w,h,x,-y,p]),deform,n,caps).rotateX(Math.PI/2);
}

export function vent(g,m,p,w,h,n,rot,mat=m.under) {
  const slot=group(g,'Cooling vanes',p,rot);
  box(slot,m.recess,[0,0,0],[w,h,2],.8);
  for(let j=0;j<n;j++) box(slot,mat,[0,h*((j+.5)/n-.5),1.2],[w*.94,h*.55/n,1.35],.28,[-.18,0,0]);
  return slot;
}

// A turned barrel with a recessed bore. Positive local Z is the firing axis.
export function barrel(g,m,p,len,r,mat=m.gun,f=1) {
  const h=group(g,'Barrel',p);
  const lip=r*f;
  for(const [a,b,r1,r2,finish] of [[0,.14,1.22*r,1.22*r,m.bearing],[.125,.858,r,.83*r,mat],[.776,.821,.96*r,.96*r,m.metal],[.83,.94,lip,lip*1.14,mat],[.94,1,lip*1.14,lip*1.14,m.bearing]]) {
    cylinder(h,finish,[0,0,len*(a+b)/2],r1,len*(b-a),'z',r2,28);
  }
  ring(h,mat,[0,0,len],lip*.982,lip*.13,'z',32);
  cylinder(h,m.recess,[0,0,len+lip*.015],lip*.84,lip*.048,'z',lip*.84,28);
  ring(h,m.black,[0,0,len+lip*.078],lip*.61,lip*.059,'z',28);
  return h;
}

// A turned face with a proud rim and a sunken hub. The large open bearings
// separate the links of the arm and leg on every study.
export function rimmed(h,m,x,r) {
  const s=Math.sign(x);
  cylinder(h,m.under,[x,0,0],r*.93,3,'x',r*.93,36);
  ring(h,m.edge,[x+s*1.4,0,0],r*.83,r*.105,'x',36);
  cylinder(h,m.black,[x+s*1.6,0,0],r*.7,1.4,'x',r*.7,32);
  cylinder(h,m.bearing,[x+s*2.6,0,0],r*.5,3.6,'x',r*.42,28);
  cylinder(h,m.edge,[x+s*4.6,0,0],r*.2,2,'x',r*.17,18);
}

// Fasteners around a turned face on local X, and a joint around a drum.
export function bolts(g,m,x,r,n,size=2.4,center=[0,0]) {
  for(let i=0;i<n;i++) {
    const a=(i+.5)*Math.PI*2/n;
    cylinder(g,m.graphite,[x,center[0]+Math.sin(a)*r,center[1]+Math.cos(a)*r],size,1.8,'x',size,8);
  }
}
export const hoop=(g,m,x,r,n=28)=>tube(g,m.gasket,Array.from({length:n+1},(_,i)=>{
  const a=i*Math.PI*2/n;
  return [x,Math.sin(a)*(r+.2),Math.cos(a)*(r+.2)];
}),.9,false,5,1);

// A flexible lead with a sleeve at both ends. Never a joint in a plate.
export function lead(g,m,points,r=3.2,mat=m.black) {
  const line=tube(g,mat,points,r,false,8,3);
  line.userData.relief=null;
  for(const [a,b] of [[points[0],points[1]],[points.at(-1),points.at(-2)]]) {
    const d=V(...b).sub(V(...a)).setLength(r*3);
    shaft(g,m.edge,a,V(...a).add(d).toArray(),r*1.5,r*1.3,12);
  }
  return line;
}

const plain={bolts(){},hoop(){},lead(){}};
export const fittings=m=>m.fine?{bolts,hoop,lead}:plain;
