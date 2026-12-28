import {group,sides} from '../../model/geometry.js';
import {aged,baseFinish,parts} from './kit.js';

// Small pieces along the street and at its two ends.

/** Lamp post: thin, 6 m, with a small cold white head. */
export function baseLamp(g,m,c) {
  baseFinish(m);
  const {fine,n,box,cyl,turned}=parts(m,c),N=n(128,16,10,6);
  turned(g,m.frame,[[0,.02],[0,.42],[.08,.44],[.16,.36],[.2,.2],[.62,.15],[.66,.07]],N);
  turned(g,m.dark,[[.5,.105],[3.1,.085],[5.4,.065],[5.52,.13],[5.56,.02]],n(96,12,8,5));
  // The head glows all round, so it reads from above and from the ground.
  turned(g,m.white,[[5.5,.05],[5.5,.15],[5.9,.17],[5.9,.05]],N);
  turned(g,m.shell,[[5.88,.05],[5.88,.27],[5.95,.3],[6.05,.24],[6.12,.02]],N);
  fine(2,()=>box(g,m.ivory,[0,1.25,.08],[.24,.66,.18],.03));
  fine(1,()=>{
    for(const a of [0,1,2,3])box(group(g,'Head stay',undefined,[0,(a+.5)*Math.PI/2,0]),m.dark,[0,5.7,.17],[.03,.42,.03],n(.008,0));
    for(const y of [2.2,4.3])turned(g,m.frame,[[y,.06],[y,.12],[y+.1,.12],[y+.1,.06]],12);
    box(g,m.teal,[0,1.42,.175],[.1,.05,.02]);box(g,m.dark,[0,1.16,.175],[.14,.26,.02]);
    for(const a of [0,1,2,3])box(group(g,'Anchor',undefined,[0,(a+.5)*Math.PI/2,0]),m.dark,[0,.12,.38],[.09,.1,.09],n(.02,0));
    cyl(g,m.dark,[0,6.15,0],.02,.12,'y',.012,8);
  });
  aged(g,[m.shell,m.ivory],{foot:.4});
}

/** Gate wall: low, heavy and dark, with a white light set in its top. A run
 * is 6 m long and tiles along X. The end piece is a pier that closes a row. */
export const wallRun=6;
export function baseWall(g,m,c) {
  baseFinish(m);
  const {fine,box}=parts(m,c);
  if(c.part==='end') {
    box(g,m.dark,[0,.24,0],[2.3,.48,2.3],.08);
    box(g,m.dark,[0,1.36,0],[1.8,1.84,1.9],.12,undefined,[.84,.8]);
    box(g,m.frame,[0,2.34,0],[1.8,.26,1.8],.07);
    box(g,m.ivory,[0,2.5,0],[.9,.1,.9],.03);box(g,m.white,[0,2.57,0],[.56,.06,.56]);
    fine(2,()=>{for(const e of sides)box(g,m.stripe,[0,1.5,e*.86],[.5,1.1,.12],.03,[-e*.1,0,0]);});
    fine(1,()=>{for(const x of sides)for(const z of sides)box(g,m.frame,[x*.95,.52,z*.95],[.26,.12,.26],.03);for(const e of sides)box(g,m.dark,[e*.4,2.56,0],[.06,.06,.9]);});
  } else {
    const L=wallRun;
    box(g,m.dark,[0,.22,0],[L,.44,1.9],.08);
    box(g,m.dark,[0,1.08,0],[L,1.3,1.4],.06,undefined,[1,.7]);
    box(g,m.frame,[0,1.85,0],[L-.04,.3,1.24],.08);
    // The lamp lies flush in a pale frame, dead center in the coping.
    box(g,m.ivory,[0,2.0,0],[1.1,.1,.62],.03);box(g,m.white,[0,2.04,0],[.72,.05,.3]);
    for(const e of sides) {
      fine(2,()=>{for(const x of [-2.2,0,2.2])box(g,m.dark,[x,.98,e*.68],[.62,1.5,.4],.06,undefined,[.8,.35]);});
      fine(1,()=>{
        for(const x of [-1.1,1.1]){box(g,m.frame,[x,1.1,e*.61],[1.25,.72,.08],.02,[-e*.16,0,0]);box(g,m.dark,[x,1.1,e*.655],[.95,.06,.05],0,[-e*.16,0,0]);}
        for(const x of [-2.94,2.94])box(g,m.frame,[x,1.0,e*.62],[.1,1.3,.2],.02,[-e*.16,0,0]);
        for(const x of [-2.4,-.8,.8,2.4])box(g,m.frame,[x,.46,e*.82],[.2,.08,.16],.02);
      });
    }
    fine(1,()=>{for(const x of [-1.9,1.9])box(g,m.dark,[x,2.01,0],[1.5,.04,.08]);for(const x of [-2.9,2.9])box(g,m.dark,[x,1.95,0],[.08,.16,1.1],.02);});
  }
  aged(g,[m.dark,m.ivory],{foot:.7,lies:.3});
}

/** Frame of the light wall. The field itself is a sheet of the game: it fills
 * the opening from the sill to the beam, in the plane Z = 0. */
export const frameSets={wide:26,narrow:14},frameHigh=8;
export function baseLightFrame(g,m,c) {
  baseFinish(m);
  const {fine,n,box,line}=parts(m,c),w=frameSets[c.set]??frameSets.wide,H=frameHigh;
  for(const e of sides) {
    // Local -X looks into the opening on the right side, +X on the left.
    const p=group(g,'Field pylon',[e*(w/2+1.1)*1000,0,0]);
    box(p,m.dark,[0,.3,0],[3.0,.6,3.6],.1);
    box(p,m.frame,[0,.74,0],[2.6,.32,3.0],.08);
    for(const z of sides)box(p,m.shell,[0,H/2+.8,z*.78],[2.2,H-.1,.92],.12,undefined,[.82,.8]);
    box(p,m.dark,[.06*e,H/2+.8,0],[1.86,H-.2,.8],0,undefined,[.86,1]);
    // The emitter stands in the slot between both halves.
    box(p,m.blue,[-e*.96,H/2+.55,0],[.14,H-1.1,.2]);
    fine(2,()=>{for(const y of [2.6,4.8,7.0])box(p,m.frame,[-e*.02,y,0],[2.2-(y-.8)*.045,.34,2.1-(y-.8)*.03],.05);});
    fine(1,()=>{
      for(let i=0;i<9;i++)box(p,m.dark,[-e*1.0,1.5+i*.8,0],[.2,.09,.5],.02);
      for(const z of sides){box(p,m.teal,[0,6.0,z*1.17],[.1,.9,.06],0,[-z*.02,0,0]);box(p,m.stripe,[0,3.7,z*1.2],[1.2,.5,.06],0,[-z*.02,0,0]);line(p,m.frame,[[e*1.02,1,z*.5],[e*.96,4.5,z*.5],[e*.9,8.2,z*.45]],.09,7,1);}
      for(const x of sides)for(const z of sides)box(p,m.frame,[x*1.2,.64,z*1.5],[.3,.12,.3],.03);
    });
    box(p,m.ivory,[0,H+.95,0],[2.2,.4,2.3],.09);
    box(p,m.frame,[0,H+1.25,0],[1.3,.26,1.4],.05);box(p,m.amber,[0,H+1.41,0],[.5,.07,.5]);
    fine(1,()=>{for(const z of sides)box(p,m.dark,[0,H+1.17,z*.95],[1.6,.06,.12]);});
  }
  // A slim beam holds the upper edge. A flat sill holds the lower one.
  const beam=group(g,'Field beam');
  // Short lengths, because the baked shade of the pylons sits on corners.
  const lengths=n(w/2,w/2,4,3);
  for(let i=0;i<lengths;i++)box(beam,m.shell,[(i+.5-lengths/2)*w/lengths,H+.55,0],[w/lengths,.62,.9],.09);
  box(beam,m.dark,[0,H+.2,0],[w+.2,.14,.6]);
  box(beam,m.blue,[0,H+.1,0],[w,.1,.2]);
  const K=Math.round(w/2);
  fine(1,()=>{for(let i=1;i<K;i++)box(beam,i%3?m.frame:m.ivory,[(i-K/2)*w/K,H+.6,0],[i%3?.16:.5,.72,1.04],.04);for(const z of sides)line(beam,m.dark,[[-w/2,H+.92,z*.22],[0,H+.92,z*.22],[w/2,H+.92,z*.22]],.06,6,1);});
  box(g,m.dark,[0,.03,0],[w+.2,.06,1.5]);
  box(g,m.blue,[0,.055,0],[w,.05,.16]);
  fine(2,()=>{for(const z of sides)box(g,m.frame,[0,.05,z*.72],[w,.1,.14]);});
  aged(g,[m.shell,m.ivory],{foot:1.2});
}
