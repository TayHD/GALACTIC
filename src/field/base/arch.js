import {group,sides} from '../../model/geometry.js';
import {aged,baseFinish,parts} from './kit.js';

// A free-standing half hoop of rust-red steel on a stepped sill. Several in a
// row, one behind another, make an open hangar.
export const arch={outer:9.3,inner:8.2,rise:.6,deep:1.8};

export function baseArch(g,m,c) {
  baseFinish(m);
  const {lod,fine,n,S,box,line}=parts(m,c),{outer:R,inner:r,rise,deep}=arch,Z=deep/2;
  const N=n(64,40,28,20),hoop=group(g,'Steel hoop',[0,rise*1000,0]);
  // U runs from the right foot over the crown to the left foot.
  const at=(a,q)=>[Math.cos(a)*q,Math.sin(a)*q];
  const band=(mat,q0,z0,q1,z1,a0=0,a1=Math.PI,k=N)=>S(hoop,mat,1,k,(u,v)=>{const a=a0+(a1-a0)*v,[x,y]=at(a,u?q1:q0);return [x,y,u?z1:z0];});
  // Two deep flanges with a sunken web between them, outside and inside.
  const f=.34;
  for(const e of sides) {
    const [a,b]=e>0?[Z,Z-f]:[-Z+f,-Z];
    band(m.rust,R,a,R,b);band(m.rust,r,b,r,a);
    if(e>0)band(m.rust,r,Z,R,Z);else band(m.rust,R,-Z,r,-Z);
    if(e>0)band(m.rust,R,b,R-.2,b);else band(m.rust,R-.2,a,R,a);
  }
  band(m.dark,R-.2,Z-f,R-.2,f-Z);band(m.dark,r,f-Z,r,Z-f);
  // Ribs across the crown, and gussets on both faces. They read from above.
  const K=n(24,24,12,0);
  for(let i=0;i<=K&&K;i++) {
    const a=Math.PI*(.035+.93*i/K),seat=group(hoop,'Hoop rib',[0,0,0],[0,0,a-Math.PI/2]);
    box(seat,m.rust,[0,R-.08,0],[.2,.22,deep-2*f+.04],.03);
    fine(1,()=>{for(const e of sides)box(seat,i%4===0?m.frame:m.dark,[0,(R+r)/2,e*(Z+.03)],[i%4===0?.42:.14,R-r-.24,.1],.02);});
    if(i%4===2){box(seat,m.white,[0,r-.06,0],[.7,.1,.34]);fine(1,()=>box(seat,m.dark,[0,r-.0,0],[.9,.1,.5],.02));}
  }
  // Splice plates where the hoop comes in three pieces.
  for(const a of [Math.PI/3,Math.PI*2/3]) {
    const seat=group(hoop,'Splice',[0,0,0],[0,0,a-Math.PI/2]);
    for(const e of sides)box(seat,m.frame,[0,(R+r)/2,e*(Z+.02)],[1.0,R-r+.14,.14],.04);
    box(seat,m.frame,[0,R+.02,0],[1.0,.12,deep+.1],.03);
    fine(1,()=>{for(const e of sides)for(const x of [-.34,.34])for(const y of [-.36,.36])box(seat,m.dark,[x,(R+r)/2+y,e*(Z+.1)],[.12,.12,.06]);});
  }
  fine(1,()=>{for(const e of sides)line(hoop,m.dark,[...Array(17)].map((_,i)=>[...at(Math.PI*(.06+.88*i/16),R-.1),e*.3]),.06,6,2);});
  // A pale saddle with an amber marker sits on the crown.
  const crown=group(hoop,'Crown');
  box(crown,m.ivory,[0,R+.12,0],[1.5,.3,1.1],.06);box(crown,m.amber,[0,R+.29,0],[.7,.06,.3]);fine(1,()=>{for(const e of sides)box(crown,m.dark,[e*.6,R+.29,0],[.14,.08,.8]);});

  // Stepped sill under both feet.
  for(const e of sides) {
    const foot=group(g,'Stepped sill',[e*(R+r)/2*1000,0,0]);
    box(foot,m.dark,[0,.2,0],[3.6,.4,4.4],.08);
    box(foot,m.frame,[0,.55,0],[2.8,.34,3.5],.07);
    box(foot,m.ivory,[0,.9,0],[2.1,.4,2.7],.07);
    fine(2,()=>{for(const q of sides)box(foot,m.frame,[0,1.6,q*(Z+.16)],[1.0,1.4,.3],.05,undefined,[.6,.6]);});
    fine(1,()=>{
      for(const x of sides)for(const z of sides){box(foot,m.dark,[x*1.15,.77,z*1.5],[.24,.12,.24],.02);box(foot,m.frame,[x*1.55,.44,z*1.95],[.24,.12,.24],.02);}
      for(const q of sides)box(foot,m.white,[0,.44,q*2.0],[1.2,.06,.14]);
      box(foot,m.frame,[-e*1.5,.9,0],[.5,.9,.7],.05);box(foot,m.teal,[-e*1.76,1.1,0],[.03,.14,.3]);
    });
  }
  // A flat threshold ties the feet together. Wheels roll over it.
  box(g,m.dark,[0,.03,0],[2*r-1.7,.06,1.6]);
  fine(1,()=>{for(const z of sides)box(g,m.frame,[0,.045,z*.8],[2*r-1.7,.09,.12]);});
  aged(g,[m.rust,m.ivory],{foot:2.2,lies:.34});
}
