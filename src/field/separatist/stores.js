import {group,sides,tau} from '../../model/geometry.js';
import {metal} from '../../machines/hardware.js';
import {hinge} from '../hardware.js';
import {turn} from '../base/kit.js';
import {droidFinish,droidParts,weathered} from './kit.js';

// Small pieces that stand about in a Separatist base.

/** Metal crates with pressed cross ribs, as they stand in the Cyber Center on Anaxes.
 * Sizes are [width, height, depth]. The stack is a ready heap of six. */
export const crateSizes={cube:[1.2,1.2,1.2],long:[2.4,.9,1.1],flat:[2.4,.6,.9]};
export const crateStack=[
  // form, x, y, z, turn, color
  ['long',-1.3,0,0,0,0],['half',-1.6,.9,0,.06,1],['half',-.35,.9,0,-.05,0],
  ['flat',-.95,1.8,0,.03,1],['cube',.75,0,.1,.12,1],['half',-2.45,0,1.45,.4,0]
];
const half=[1.2,.9,1.0];
export function sepCrate(g,m,c) {
  droidFinish(m);
  const as=(name,color,matter='armor')=>{const mat=metal(name,color,.66,.3,.8);mat.userData.matter=matter;return mat;};
  // Clean matter: the game draws long streaks on paint, and they look like
  // wood grain here. A little blue, since the low sun turns grey to brown.
  // Metal only: dull grey or dark grey. Brown shows as rust on edges.
  m.dull=as('Dull grey sheet',0x6d8baa);m.dullFrame=as('Grey frame',0x8ca6c0);
  m.slate=as('Dark grey sheet',0x586b80);m.slateFrame=as('Dark grey frame',0x6e849a);
  m.rusty=as('Rusted edge',0x7a4a30,'paint');
  const {fine,n,box,plates,bolts,worn}=droidParts(m,c);
  // A rib pressed out of the sheet from A to B. OUT is the way it stands up.
  const rib=(s,mat,a,b,w,out,high)=>{
    const d=b.map((v,k)=>v-a[k]),L=Math.hypot(...d),o=[0,1,2].map(k=>out===k?1:0);
    const sgn=high<0?-1:1,sd=[o[1]*d[2]-o[2]*d[1],o[2]*d[0]-o[0]*d[2],o[0]*d[1]-o[1]*d[0]].map(v=>v/L*sgn);
    const at=(p,k,h)=>p.map((v,i)=>v+sd[i]*k*w/2+o[i]*h),q=[[1,0,.55,1],[.55,1,-.55,1],[-.55,1,-1,0]].map(([k,h,k2,h2])=>[at(a,-k,h*high),at(b,-k,h*high),at(a,-k2,h2*high),at(b,-k2,h2*high)]);
    plates(s,mat,q);
  };
  const crate=(form,x,y,z,turnBy,tone)=>{
    const [w,h,d]=crateSizes[form]??half,s=group(g,'Braced crate',[x*1000,y*1000,z*1000],[0,turnBy,0]),t=.1;
    const wall=tone?m.slate:m.dull,frame=tone?m.slateFrame:m.dullFrame,seed=Math.round(Math.abs(x*7+y*13+z*5)*10)+1;
    // Each sheet has corners well clear of frame and ribs. Baked shade sits on
    // corners, and a sheet with none in the open would turn black.
    const W=w/2-.035,D=d/2-.035,lo=.035,hi=h-.035,in0=t+.05;
    const sheet=(u,v,at,open=.35)=>{const o=[[-u,-v],[u,-v],[u,v],[-u,v]],k=o.map(([a,b])=>[Math.sign(a)*(u-in0),Math.sign(b)*(v-in0)*open]);
      plates(s,wall,[[k[0],k[1],k[3],k[2]],...o.map((a,i)=>[a,o[(i+1)%4],k[i],k[(i+1)%4]])].map(q=>q.map(at)));};
    const mid=(lo+hi)/2,V=(hi-lo)/2;
    for(const e of sides){sheet(W,V,([a,b])=>[e*a,mid+b,e*D]);sheet(D,V,([a,b])=>[e*W,mid+b,-e*a]);}
    sheet(W,D,([a,b])=>[a,hi,-b],1);plates(s,wall,[[[-W,lo,-D],[W,lo,-D],[-W,lo,D],[W,lo,D]]]);
    // Twelve frame bars, kept at every level: they are the look of the crate.
    const b=n(.016,.016,0,0);
    for(const a of sides)for(const e of sides) {
      box(s,frame,[a*(w-t)/2,h/2,e*(d-t)/2],[t,h,t],b);
      box(s,frame,[0,h/2+a*(h-t)/2,e*(d-t)/2],[w-2*t+.02,t,t],b);
      box(s,frame,[a*(w-t)/2,h/2+e*(h-t)/2,0],[t,t,d-2*t+.02],b);
    }
    // One cross for about every square metre of the long sides.
    const k=Math.max(1,Math.round(w/h/(form==='flat'?1.35:1.15))),u=(w-2*t)/k,v=h/2-t*.9;
    for(const e of sides) {
      for(let i=0;i<k;i++)for(const q of sides) {
        const x0=-w/2+t+(i+.5)*u,z0=e*(d/2-.036),up=e*(q>0?.03:.026);
        rib(s,wall,[x0-u*.47,h/2-q*v,z0],[x0+u*.47,h/2+q*v,z0],.13,2,up);
      }
      for(const q of sides){const x0=e*(w/2-.036),r=d/2-t;rib(s,wall,[x0,h/2-q*v,-r],[x0,h/2+q*v,r],.13,0,e*(q>0?.03:.026));}
      // Rust creeps along the lower and upper bars.
      for(const y of [.012,h-.045]){const r=group(s,'Rust',undefined,[0,e>0?0:Math.PI,0]);worn(r,[-w/2+.06,y,d/2+.003],[w/2-.06,y,d/2+.003],seed+e+y*3,false,m.rusty);}
    }
    // Lid with two straps, a plate of lamps and corner bolts.
    fine(2,()=>{for(const e of sides)box(s,m.iron,[e*w*.27,h-.02,0],[.1,.05,d-.1],.01);});
    fine(1,()=>{
      box(s,m.iron,[w*.02,h*.5,d/2-.01],[.3,.2,.05],.012);box(s,m.glow,[w*.02-.07,h*.5+.03,d/2+.02],[.08,.05,.02]);box(s,m.ray,[w*.02+.07,h*.5+.03,d/2+.02],[.05,.05,.02]);
      for(const e of sides)box(s,m.iron,[e*(w/2+.005),h*.72,0],[.05,.07,.3],.012);
    });
    for(const e of sides)for(const y of [.05,h-.05])bolts(s,[-w/2+.05,y,e*(d/2)+(e>0?0:0)],[w/2-.05,y,e*(d/2)],2,'z',.022);
  };
  if(c.form&&c.form!=='stack')crate(c.form,0,0,0,0,c.form==='long'?0:1);
  else for(const row of crateStack)crate(...row);
  weathered(g,[m.dull,m.slate,m.dullFrame,m.slateFrame],{foot:.35,runs:.12,lies:.12});
}

/** Hologram post: a six-sided floor projector. It shows nothing itself. The
 * empty joint `hologram_emblem` marks the middle of the picture, which a game
 * puts in: upright, facing +Z, up to 1.9 m wide. */
export const emblemAt=[0,1.75,0];
export function sepHologram(g,m,c) {
  droidFinish(m);
  const {fine,n,box,cyl,k,turned,sheet,line}=droidParts(m,c),six=(mat,rows)=>k.facet(g,mat,rows.map(r=>r.map(v=>v*1000)),6,0);
  six(m.iron,[[0,0],[0,.68],[.07,.68],[.1,.64],[.1,0]]);
  six(m.steel,[[.09,.6],[.2,.56],[.3,.4],[.36,.38]]);
  six(m.brown,[[.34,.36],[.36,.43],[.44,.43],[.47,.39],[.47,.31]]);
  six(m.iron,[[.47,.32],[.4,.29],[.4,0]]);
  // Lens with three rings. The light is in the material.
  const N=n(280,30,16,8);
  sheet(g,m.plate,[[.39,.27],[.43,.26],[.44,.22],[.41,.185]],N);
  turned(g,m.blue,[[.4,.19],[.425,.17],[.43,.02]],N);
  fine(1,()=>{for(const r of [.15,.08])sheet(g,m.iron,[[.43,r+.012],[.446,r],[.43,r-.012]],N);});
  // Six projector fins on the edges, with a slot of light in each.
  turn(6,(i,a)=>{
    const s=group(g,'Projector fin',undefined,[0,a+tau/12,0]);
    box(s,m.brown,[0,.26,.5],[.13,.34,.2],.025,[-.42,0,0],[.8,.7]);
    box(s,m.blue,[0,.3,.6],[.05,.16,.03],0,[-.42,0,0]);
    fine(2,()=>box(s,m.steel,[0,.08,.61],[.24,.1,.16],.02));
    fine(1,()=>{for(const e of sides)cyl(s,m.bare,[e*.085,.135,.64],.018,.02,'y',.016,14);});
  });
  // A small control plate and its cable, on the front.
  fine(2,()=>box(g,m.iron,[0,.23,.53],[.2,.13,.05],.012,[-.55,0,0]));
  fine(1,()=>{box(g,m.glow,[-.04,.24,.56],[.06,.04,.02],0,[-.55,0,0]);box(g,m.ray,[.05,.24,.56],[.03,.03,.02],0,[-.55,0,0]);line(g,m.tyre,[[.3,.06,-.55],[.45,.03,-.8],[.8,.025,-.9],[1.1,.025,-.8]],.025,7,4);});
  hinge(g,'Emblem frame',emblemAt.map(v=>v*1000),'emblem','y',0,{rest:0});
  weathered(g,[m.steel,m.brown],{foot:.2,runs:.1});
}
