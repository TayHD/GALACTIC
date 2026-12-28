import {box,cylinder,group,loft,mix,sides,tube,V} from '../model/geometry.js';
import {plating} from './panels.js';

// Close fittings of the low AAT hull. The skin stays clean: a few long seams
// with small rivets, grab handles, bolts and the machinery in its openings.
// Sizes are in metres.
const K=1669.05/9.19,m3=p=>p.map(n=>n*K);
const C=(g,mat,p,r,h,axis,n=10)=>cylinder(g,mat,m3(p),r*K,h*K,axis,r*K,n);
const T=(g,mat,pts,r,n=6,sub=4)=>tube(g,mat,pts.map(m3),r*K,false,n,sub);
const B=(g,mat,p,d,r=0,rot)=>box(g,mat,m3(p),m3(d),r*K,rot);

// Small round heads along a line. The hidden foot has no cap.
export function bolts(g,mat,p,[u0,v0],[u1,v1],n,lift,r=.011) {
  for(let i=0;i<n;i++) {
    const t=n>1?i/(n-1):.5,a=V(...p.sample(mix(u0,u1,t),mix(v0,v1,t),lift*K));
    const up=V(...p.sample(mix(u0,u1,t),mix(v0,v1,t),(lift+.02)*K)).sub(a).normalize();
    const h=group(g,'Rivet',a.toArray());h.quaternion.setFromUnitVectors(V(0,1,0),up);
    loft(h,mat,[[-.002*K,r*K],[r*.7*K,r*.8*K]],null,6,[false,true]);
  }
}

// Long seams on the dish. The ring steps outward once on each side.
export function deckSeams(h,m,deck,fine) {
  const p=plating(h,(a,v)=>m3(deck(a,v)));
  for(const s of sides) {
    const runs=[[[0,.76],[.33,.76]],[[.33,.76],[.33,.6]],[[.33,.6],[1,.6]],[[.12,.44],[.12,.76]],[[.52,.44],[.52,.6]],[[.8,.6],[.8,.99]],[[.8,.05],[.8,.6]]];
    for(const [[a,b],[c,d]] of runs) {
      const long=Math.max(Math.abs(c-a)*5,Math.abs(d-b)*2.6),n=Math.max(3,Math.round(long*3.2));
      T(h,m.groove,[...Array(n+1)].map((_,i)=>p.sample(s*mix(a,c,i/n),mix(b,d,i/n),.001*K).map(x=>x/K)),.0062,5,1);
      if(!fine)continue;
      const flat=b===d,off=flat?[0,.022]:[.011,0],k=Math.round(long*6.2),e=.035;
      for(const q of flat?[1]:[1,-1])bolts(h,m.skin,p,[s*(mix(a,c,e)+off[0]*q),mix(b,d,e)+off[1]*q],[s*(mix(a,c,1-e)+off[0]*q),mix(b,d,1-e)+off[1]*q],k,0,.0095);
    }
  }
}

// SHELL maps U, half a turn from port to starboard, and the station Z.
export function flankFittings(h,m,shell,strut,fine) {
  for(const s of sides) {
    const u=t=>s>0?t:1-t;
    // Three upright grab handles.
    for(const z of [.62,.3,-.02]) {
      const a=shell(u(.17),z),b=shell(u(.27),z),o=[s*.075,.015,0],lift=q=>q.map((n,i)=>n+o[i]);
      T(h,m.gun,[a,lift(a),lift(b),b],.014,6,3);
      for(const q of [a,b])C(h,m.gun,q,.026,.03,'x',8);
    }
    if(!fine)continue;
    // One seam behind the nose and one along the shoulder.
    for(const run of [[...Array(15)].map((_,i)=>shell(u(mix(.02,.4,i/14)),1.55)),[...Array(15)].map((_,i)=>shell(u(.3),mix(1.55,-1.2,i/14)))])
      T(h,m.groove,run,.0065,5,1);
    for(let i=0;i<16;i++) {
      const p=shell(u(mix(.03,.39,i/15)),1.5),q=shell(u(mix(.03,.39,i/15)),1.5).map((n,j)=>n+(j===0?s*.006:.006));
      C(h,m.skin,q,.0105,.012,Math.abs(p[0])>1?'x':'y',6);
    }
    // Bolts along both edges of the nose strut.
    for(let i=1;i<strut.length;i++)for(const t of [.2,.6]) {
      const [a,b]=[strut[i-1],strut[i]].map(([z,y,w])=>[s*(w-.035),y,z]);
      C(h,m.gun,a.map((n,j)=>mix(n,b[j],t)+(j===0?0:.004)),.013,.02,'z',6);
    }
  }
}

// Rings, bolts and hoses in the open side of a duct. Y runs up the slant.
export function liftFittings(e,m,s) {
  for(const y of [.74,.9,1.32,1.5])cylinder(e,m.gun,[0,y*K,0],.27*K,.045*K,'y',.27*K,20);
  for(let i=0;i<9;i++) {
    const a=s*Math.PI/2+(i-4)*.38;
    for(const [y,r] of [[.52,.458],[1.76,.466]])C(e,m.gun,[r*Math.sin(a),y,r*Math.cos(a)],.017,.03,Math.abs(Math.sin(a))>.7?'x':'z',6);
  }
  for(const d of sides)T(e,m.muzzle,[[s*.24,.6,d*.2],[s*.3,.95,d*.23],[s*.3,1.3,d*.23],[s*.24,1.66,d*.2]],.026,7,4);
  B(e,m.steel,[s*.27,1.1,0],[.1,.24,.16],.02);
}

// Pipes and ribs on the slope between the skirt and the tail.
export function keelFittings(h,m) {
  const dz=-2.0,dy=1.36,l=Math.hypot(dz,dy);
  const p=plating(h,(u,v)=>m3([-u,.66+v*dy/l,-.41+v*dz/l]));
  for(const s of sides) {
    for(const [x,r] of [[.5,.05],[.34,.035],[.22,.025]])T(h,m.gun,[0,.7,1.4,2.2].map(v=>p.sample(s*x,v,.05*K).map(n=>n/K)),r,8,1);
    for(const v of [.35,1.05,1.75])p.tile(m.steel,Math.min(s*.16,s*.6),Math.max(s*.16,s*.6),v,v+.07,.11*K,1,1,.11*K);
  }
}
