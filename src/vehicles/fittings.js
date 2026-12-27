import {cylinder,mix,surface,tube,V} from '../model/geometry.js';
import {rivet} from './chassis.js';

// Close-range fittings for armored hulls: hatches, vents, doublers, hoses and
// worn paint. Each part follows the plating it sits on. Sizes are written in
// millimetres and `k` is the number of model units in one of them. `stud` and
// `rim` name the materials of fasteners and frames, `joint` the gap at a door. Use hull paint on a light
// vehicle, where dark ones would read as holes.
const noise=n=>{const x=Math.sin(n*127.1+11.7)*43758.5453;return x-Math.floor(x);};

export function fittings(k=1,{stud='bearing',rim='edge',joint='black'}={}) {
  // Studs along a line on a surface.
  function studs(g,m,p,[u0,v0],[u1,v1],n,lift,{r=8*k,axis='x',mat=m.edge}={}) {
    for(let i=0;i<n;i++){const t=n>1?i/(n-1):.5;rivet(g,m,p.sample(mix(u0,u1,t),mix(v0,v1,t),lift),r,axis,mat);}
  }

  // Service hatch: a raised rim, a dark joint, an inset door, hinges and a pull.
  function hatch(g,m,p,[u0,u1,v0,v1],lift,{axis='x',door=m.skin,pull=true}={}) {
    const du=(u1-u0)*.09,dv=(v1-v0)*.09;
    p.tile(m[rim],u0,u1,v0,v1,lift,5,5,6*k);
    p.tile(m[joint],u0+du,u1-du,v0+dv,v1-dv,lift+1.5*k,5,5,2*k);
    p.tile(door,u0+du*1.5,u1-du*1.5,v0+dv*1.5,v1-dv*1.5,lift+6*k,5,5,5*k);
    for(const a of [.045,.955])for(const b of [.06,.35,.65,.94])rivet(g,m,p.sample(mix(u0,u1,a),mix(v0,v1,b),lift+k),6*k,axis,m[stud]);
    for(const b of [.24,.7])p.tile(m.steel,mix(u0,u1,.02),mix(u0,u1,.2),mix(v0,v1,b),mix(v0,v1,b+.08),lift+10*k,2,2,8*k);
    if(pull)p.line(m.steel,mix(u0,u1,.78),mix(v0,v1,.32),mix(u0,u1,.78),mix(v0,v1,.68),lift+11*k,4.5*k,4);
  }

  // Framed grille with angled slats over a dark bed.
  function grille(g,m,p,[u0,u1,v0,v1],lift,n=5,{axis='x',along='v'}={}) {
    const du=(u1-u0)*.09,dv=(v1-v0)*.09;
    // Four separate rails leave a real opening. A slat laid on a closed frame
    // melts into it when the game simplifies the mesh.
    const rail=(a,b,c,d)=>p.tile(m[rim],a,b,c,d,lift+13*k,2,3,18*k);
    rail(u0,u0+du,v0,v1);rail(u1-du,u1,v0,v1);rail(u0+du,u1-du,v0,v0+dv);rail(u0+du,u1-du,v1-dv,v1);
    p.tile(m.black,u0+du*.6,u1-du*.6,v0+dv*.6,v1-dv*.6,lift-4*k,2,2,k);
    for(let i=0;i<n;i++){
      const a=(i+.24)/n,b=(i+.74)/n;
      if(along==='v')p.tile(m.steel,u0+du*.8,u1-du*.8,mix(v0+dv,v1-dv,a),mix(v0+dv,v1-dv,b),lift+9*k,2,1,11*k);
      else p.tile(m.steel,mix(u0+du,u1-du,a),mix(u0+du,u1-du,b),v0+dv*.8,v1-dv*.8,lift+9*k,1,2,11*k);
    }
    for(const a of [.045,.955])for(const b of [.05,.95])rivet(g,m,p.sample(mix(u0,u1,a),mix(v0,v1,b),lift+13*k),7*k,axis,m.steel);
  }

  // Second armor layer with its own fastener row.
  function doubler(g,m,mat,p,[u0,u1,v0,v1],lift,{axis='x',nu=4,nv=5}={}) {
    p.tile(mat,u0,u1,v0,v1,lift,nu,nv,7*k);
    for(let i=0;i<5;i++)for(const a of [.07,.93])rivet(g,m,p.sample(mix(u0,u1,a),mix(v0,v1,.08+i*.21),lift),6.5*k,axis,m[stud]);
  }

  // Paint knocked off a plate edge down to bare metal. Ragged flat flakes.
  function chips(g,p,mat,edges,lift,seed,{density=7,su=.022,sv=.004}={}) {
    let n=seed*100;
    for(const [u0,v0,u1,v1] of edges)for(let i=0;i<density;i++) {
      const t=noise(n++),u=mix(u0,u1,t),v=mix(v0,v1,t);
      const a=su*(.35+noise(n++)),b=sv*(.35+noise(n++)),q=[noise(n++),noise(n++),noise(n++),noise(n++)];
      const at=(x,y)=>[u+(x-.5)*a*(1.3-.8*q[y>.5?0:1]),v+(y-.5)*b*(1.3-.8*q[x>.5?2:3])];
      surface(g,mat,1,1,(x,y)=>p.sample(...at(x,y),lift));
    }
  }

  // Small stenciled bars, as beside a service point.
  function stencil(p,mat,u,v,lift,[w,h]=[.05,.0035],n=3) {
    for(let i=0;i<n;i++)p.tile(mat,u,u+w*(i===n-1?.55:1),v+i*h*1.9,v+i*h*1.9+h,lift,1,1,k);
  }

  // A hose clamped along a run of surface points.
  function hose(g,m,p,points,lift,r,mat=m.under,clamps=true) {
    const run=points.map(([u,v,d=0])=>p.sample(u,v,lift+d));
    tube(g,mat,run,r,false,6);
    if(!clamps)return;
    for(let i=1;i<run.length-1;i++) {
      const a=V(...run[i-1]),dir=V(...run[i+1]).sub(a).normalize();
      const c=cylinder(g,m.edge,run[i],r*1.5,r*1.7,'y',r*1.5,8);
      c.quaternion.setFromUnitVectors(V(0,1,0),dir);
    }
  }

  // Ram: sleeve, bright rod and two end lugs, along the plate.
  function ram(g,m,p,u,v0,v1,lift,r) {
    const at=t=>p.sample(u,mix(v0,v1,t),lift);
    tube(g,m.bearing,[at(0),at(.3),at(.58)],r,false,10);
    tube(g,m.steel,[at(.55),at(.8),at(1)],r*.52,false,8);
    for(const [t,f] of [[0,1.35],[.3,1.14],[.58,1.3],[1,1.2]]) {
      const dir=V(...at(Math.min(1,t+.05))).sub(V(...at(Math.max(0,t-.05)))).normalize();
      const c=cylinder(g,m.edge,at(t),r*f,r*.8,'y',r*f,12);
      c.quaternion.setFromUnitVectors(V(0,1,0),dir);
    }
  }
  return {studs,hatch,grille,doubler,chips,stencil,hose,ram};
}
