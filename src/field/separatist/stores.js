import {group,sides,tau} from '../../model/geometry.js';
import {hinge} from '../hardware.js';
import {turn} from '../base/kit.js';
import {droidFinish,droidParts,weathered} from './kit.js';

// Small pieces that stand about in a Separatist base.

/** Crates with crossed braces, as they stand in the Cyber Center on Anaxes.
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
  const {lod,fine,n,box,beam,bolts}=droidParts(m,c);
  const crate=(form,x,y,z,turnBy,tone)=>{
    const [w,h,d]=crateSizes[form]??half,s=group(g,'Braced crate',[x*1000,y*1000,z*1000],[0,turnBy,0]),t=.1;
    const wall=tone?m.umber:m.plate,frame=tone?m.brown:m.steel;
    box(s,wall,[0,h/2,0],[w-.07,h-.07,d-.07]);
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
        const x0=-w/2+t+(i+.5)*u,z0=e*(d/2-.03);
        beam(s,frame,[x0-u*.47,h/2-q*v,z0-e*(q>0?.012:0)],[x0+u*.47,h/2+q*v,z0-e*(q>0?.012:0)],.075,.04);
      }
      for(const q of sides){const x0=e*(w/2-.03),r=d/2-t;beam(s,frame,[x0-e*(q>0?.012:0),h/2-q*v,-r],[x0-e*(q>0?.012:0),h/2+q*v,r],.04,.075);}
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
  weathered(g,[m.plate,m.umber,m.steel,m.brown],{foot:.35,runs:.1});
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
