import {tube,surface,through,mix,signedPow,tau,sides} from '../model/geometry.js';
import {rivet} from './chassis.js';

export const path=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n));
export const seam=(g,mat,curve,r=1.1,n=24)=>tube(g,mat,path(n,curve),r,false,6,1);

// Sample a deck or pressure hull at a station. The profile is a sequence
// of [Z, half beam, keel Y, crown Y, roundness]. Optional offset h follows
// the skin, so an inspection plate can roll around the shoulder.
export function hullPoint(rows) {
  return (angle,v,h=0)=>{
    const [z,x,b,t,p]=through(rows,v,.77);
    return [(x+h)*signedPow(Math.sin(angle),p),(t+b)*.5+((t-b)*.5+h)*signedPow(Math.cos(angle),p),z];
  };
}
export function shell(g,mat,rows,around=56) {
  const point=hullPoint(rows);
  surface(g,mat,around,(rows.length-1)*4,(u,v)=>point(tau*u,v),{wrap:true,caps:true,reverse:true});
  return point;
}

// A sheet with raised corners and an attached rim. p is parameterized
// over one face, u and v in [0,1]. A negative normal flips the front face.
export function skin(g,mat,p,nx=8,ny=8,flip=false){
  const map=(u,v,h)=>p(u,v,h);
  surface(g,mat,nx,ny,(u,v)=>map(u,v,1),{reverse:flip});
  for(const [a,b,c,d,n] of [[0,0,0,1,ny],[0,1,1,1,nx],[1,1,1,0,ny],[1,0,0,0,nx]]){
    surface(g,mat,n,1,(u,v)=>map(mix(a,c,u),mix(b,d,u),v),{reverse:!flip});
  }
}
export function panelLine(g,m,p,u0,u1,v0,v1,h=1.1,r=.92,bolt=0,axis='y'){
  const q=(u,v)=>p(mix(u0,u1,u),mix(v0,v1,v),h);
  const corners=[[.04,0],[.96,0],[1,.05],[1,.95],[.96,1],[.04,1],[0,.95],[0,.05],[.04,0]];
  seam(g,m.under,t=>q(...through(corners,t,.075)),r,32);
  if(bolt)for(const s of sides)for(const d of sides)rivet(g,m,q(.5+s*.413,.5+d*.418),bolt,axis);
}
