import {group,sides,tau} from '../../model/geometry.js';
import {hinge} from '../hardware.js';
import {aged,baseFinish,parts,turn} from './kit.js';

// Pieces for the landing yard and the gate.

/** Landing pad: low, round and dark, with a stepped rim. A person walks up
 * the two steps of 15 cm. A vehicle takes the ramp at the front. */
export const padSizes={gunship:10.5,fighter:4.5},padDeck=.3,padPost={turn:2.5,out:.75};
export function basePad(g,m,c) {
  baseFinish(m);m.dark=m.slab;
  const {lod,fine,n,S,box,cyl,turned,plates,line}=parts(m,c),big=c.size!=='fighter',R=padSizes[c.size]??padSizes.gunship,Y=padDeck;
  const N=big?n(144,96,48,32):n(144,64,32,24),lamps=big?24:12;
  turned(g,m.dark,[[0,R],[.13,R],[.15,R-.03],[.15,R-.5],[.28,R-.5],[Y,R-.53],[Y,R-1.0],[Y-.03,R-1.02],[Y-.03,0]],N);
  // Plates in two rings, with open joints between them.
  const hub=big?2.3:1.15,mid=big?5.9:2.35,edge=R-1.04;
  const ring=(r0,r1,count,shift)=>{
    const k=Math.max(1,Math.round(N/count));
    for(let i=0;i<count;i++){
      const a0=(i+shift)/count*tau,a1=(i+1+shift)/count*tau;
      S(g,(i+(count>8?Math.floor(i/3):0))%2?m.deck:m.slab,k,n(4,3,1,1),(u,v)=>{const r=r1+(r0-r1)*v,gap=.025/r,a=a0+gap+(a1-a0-2*gap)*u;return [r*Math.sin(a),Y,r*Math.cos(a)];});
    }
  };
  ring(mid+.18,edge,big?24:12,0);ring(hub+.2,mid-.18,big?12:6,.5);
  // Worn yellow marks: a broken circle and four short bearings.
  const mark=(r0,r1,a0,a1,k)=>S(g,m.lane,k,1,(u,v)=>{const r=v?r0:r1,a=a0+(a1-a0)*u;return [r*Math.sin(a),Y+.012,r*Math.cos(a)];});
  const q=big?8.0:2.95,dash=big?16:8;
  for(let i=0;i<dash;i++)mark(q,q+(big?.26:.16),(i+.12)/dash*tau,(i+.88)/dash*tau,n(8,5,3,2));
  for(let i=0;i<4;i++){const a=i/4*tau+tau/8,w=(big?.14:.09)/(mid+edge)*2;mark(mid+.35,q-.25,a-w,a+w,1);}
  // Drain between both rings, with a grating.
  turned(g,m.void,[[Y-.02,mid+.16],[Y-.02,mid-.16]],N);
  fine(1,()=>turn(big?72:36,(i,a)=>box(group(g,'Drain bar',undefined,[0,a,0]),m.frame,[0,Y-.005,mid],[.05,.03,.32])));
  // Lamps stand on the lower step.
  turn(lamps,(i,a)=>{
    const s=group(g,'Rim lamp',undefined,[0,a+tau/lamps/2,0]);
    fine(2,()=>box(s,m.frame,[0,.2,R-.26],[.42,.1,.3],.03));
    box(s,m.yellow,[0,.265,R-.26],[.24,.07,.17]);
  });
  // Hub with a round lid and four service hatches.
  turned(g,m.frame,[[Y-.03,hub+.12],[Y+.03,hub+.08],[Y+.04,hub-.1],[Y+.04,hub-.24],[Y,hub-.26]],n(96,56,32,20));
  turned(g,m.slab,[[Y-.01,hub-.18],[Y+.01,hub-.19],[Y+.01,0]],n(96,56,32,20));
  turned(g,m.ivory,[[Y,hub*.3],[Y+.05,hub*.28],[Y+.06,hub*.22],[Y+.06,0]],n(48,28,16,10));
  turn(4,(i,a)=>{
    const s=group(g,'Service hatch',undefined,[0,a+tau/8,0]),z=hub*.6,w=hub*.34;
    box(s,m.frame,[0,Y+.03,z],[w,.06,w*.8],.02);
    fine(2,()=>box(s,i%2?m.stripe:m.dark,[0,Y+.055,z],[w*.8,.04,w*.6],.01));
    fine(1,()=>{box(s,m.ivory,[0,Y+.08,z],[w*.3,.02,.05]);for(const e of sides)box(s,m.dark,[e*w*.36,Y+.065,z-w*.32],[.09,.03,.07]);});
  });
  fine(1,()=>{
    // Tie-down cups, and bolts along the outer plates.
    turn(big?12:6,(i,a)=>{const s=group(g,'Tie-down',undefined,[0,a,0]),z=(mid+edge)/2;box(s,m.frame,[0,Y+.005,z-.35],[.34,.02,.34]);box(s,m.void,[0,Y+.012,z-.35],[.22,.02,.22]);box(s,m.frame,[0,Y+.02,z-.35],[.24,.03,.05]);});
    turn(big?48:24,(i,a)=>box(group(g,'Plate bolt',undefined,[0,a+tau/96,0]),m.frame,[0,Y+.008,edge-.14],[.07,.02,.07]));
  });
  // Ramp at the front.
  const w=big?2:1.2,z0=R-.52,z1=R+1.15,a=[-w,Y,z0],b=[w,Y,z0],d=[-w,.01,z1],e=[w,.01,z1];
  plates(g,m.deck,[[d,e,a,b],[[-w,0,z0],[-w,0,z1],a,d],[[w,0,z1],[w,0,z0],e,b]]);
  fine(2,()=>{for(const x of sides)plates(g,m.lane,[[[x*w-.12-(x>0?.1:-.1),.022,z1],[x*w+.12-(x>0?.1:-.1),.022,z1],[x*w-.12-(x>0?.1:-.1),Y+.012,z0],[x*w+.12-(x>0?.1:-.1),Y+.012,z0]]]);});
  // Service post outside the rim: fuel, power and a marker lamp.
  const p=group(g,'Service post',[Math.sin(padPost.turn)*(R+padPost.out)*1000,0,Math.cos(padPost.turn)*(R+padPost.out)*1000],[0,padPost.turn+Math.PI,0]);
  box(p,m.dark,[0,.1,0],[1.0,.2,.8],.05);
  box(p,m.ivory,[0,.78,0],[.72,1.2,.5],.07,undefined,[.86,.86]);
  cyl(p,m.dark,[.2,1.7,0],.045,1.1,'y',.04,18);
  box(p,m.yellow,[.2,2.28,0],[.17,.2,.17]);
  fine(2,()=>{box(p,m.stripe,[0,1.18,.225],[.5,.12,.05]);box(p,m.frame,[.2,2.42,0],[.3,.07,.3],.02);});
  fine(1,()=>{
    box(p,m.dark,[0,.8,.24],[.44,.42,.05],.01);box(p,m.teal,[.1,.92,.27],[.14,.06,.02]);
    for(const x of sides)cyl(p,m.frame,[x*.14,.5,.27],.075,.12,'z',.065,24);
    line(p,m.dark,[[-.14,.5,.32],[-.16,.3,.5],[-.3,.23,.42],[-.42,.24,.1]],.04,7,4);
  });
  aged(g,[m.deck,m.slab,m.ivory],{foot:.2,lies:.16});
}

/** Control hut of the gate. The barrier arm swings up about the Z axis. */
export const hutArm={pivot:[2.6,1.0,.6],length:6.4,open:84};
export function baseHut(g,m,c) {
  baseFinish(m);
  const {lod,fine,n,S,box,cyl,turned,casing,line}=parts(m,c),W=1.75;
  box(g,m.dark,[0,.1,0],[4.1,.2,4.1],.06);
  casing(g,m.frame,[[.18,W+.08,W+.08,.36],[.46,W+.08,W+.08,.36],[.52,W,W,.34]]);
  casing(g,m.shell,[[.5,W,W,.34],[1.18,W,W,.34],[1.24,W-.1,W-.1,.3]]);
  casing(g,m.pane,[[1.2,W-.12,W-.12,.3],[2.14,W-.06,W-.06,.32]]);
  casing(g,m.shell,[[2.1,W-.08,W-.08,.3],[2.12,W+.02,W+.02,.34],[2.62,W+.02,W+.02,.34],[2.7,W+.22,W+.22,.4],[2.94,W+.22,W+.22,.4],[3.04,W+.1,W+.1,.36],[3.04,1.32,1.32,.26]]);
  casing(g,m.ivory,[[3.03,1.38,1.38,.27],[3.13,1.38,1.38,.27],[3.16,1.33,1.33,.25],[3.16,1.14,1.14,.2],[3.1,1.12,1.12,.2]]);
  casing(g,m.dark,[[3.1,1.12,1.12,.2],[2.74,1.08,1.08,.2],[2.74,.02,.02,.004]]);
  // One stripe runs round the brow, as on the barracks.
  casing(g,m.stripe,[[2.24,W+.035,W+.035,.345],[2.46,W+.035,W+.035,.345]]);
  // Window posts, with a lit desk behind the front pane.
  turn(4,(i,a)=>{
    const s=group(g,'Hut side',undefined,[0,a,0]);
    for(const x of i?[-.62,.62]:[.1,1.32])box(s,m.shell,[x,1.67,W-.06],[.13,1.0,.12],.02);
    if(i)fine(1,()=>{box(s,m.dark,[0,.84,W+.015],[1.5,.46,.04],.01);for(let q=0;q<3;q++)box(s,m.frame,[0,.7+q*.14,W+.035],[1.3,.04,.04]);});
    fine(2,()=>box(s,m.ivory,[0,2.8,W+.23],[1.7,.12,.05],.01));
  });
  fine(1,()=>box(g,m.teal,[.72,1.3,W-.05],[.9,.05,.05]));
  // Door at the front with a hood, a lamp and a step.
  const D=-.72;
  box(g,m.ivory,[D,1.32,W-.02],[1.24,2.26,.3],.06);
  box(g,m.void,[D,1.26,W+.1],[.96,2.0,.1]);
  box(g,m.shell,[D,1.24,W+.13],[.86,1.9,.08],.03);
  fine(2,()=>{box(g,m.frame,[D,2.5,W+.3],[1.4,.1,.7],.03);box(g,m.frame,[D,.12,W+.55],[1.3,.24,.8],.04);});
  fine(1,()=>{box(g,m.pane,[D,1.68,W+.175],[.5,.5,.03]);box(g,m.stripe,[D,.62,W+.175],[.6,.12,.02]);box(g,m.dark,[D+.32,1.15,W+.18],[.05,.3,.05]);box(g,m.white,[D,2.42,W+.4],[.6,.05,.14]);box(g,m.teal,[D+.75,1.42,W+.02],[.1,.16,.06]);});
  // On the roof: a cooler, a signal box, an aerial and a search lamp.
  turned(g,m.frame,[[2.74,.44],[3.0,.42],[3.04,.34],[2.98,.3],[2.8,.3]].map(r=>r),n(40,22,12,8)).position.set(-440,0,-380);
  S(group(g,'Cooler',[-440,0,-380]),m.void,n(40,22,12,8),1,(u,v)=>[v*.31*Math.sin(u*tau),2.86,v*.31*Math.cos(u*tau)],{wrap:true,reverse:true});
  box(g,m.ivory,[.5,2.9,-.4],[.8,.36,.9],.05);
  fine(1,()=>{turn(6,(i,a)=>box(group(g,'Cooler blade',[-440,0,-380],[0,a,0]),m.ivory,[0,2.93,.17],[.1,.03,.24],0,[0,0,.5]));for(let q=0;q<4;q++)box(g,m.dark,[.5,3.09,-.7+q*.2],[.6,.03,.08]);line(g,m.dark,[[.1,2.8,-.2],[-.1,2.79,.3],[.4,2.8,.6]],.035,6,3);});
  cyl(g,m.dark,[.85,3.5,.8],.03,1.5,'y',.018,18);box(g,m.amber,[.85,4.27,.8],[.09,.1,.09]);
  fine(1,()=>{box(g,m.dark,[.85,3.95,.8],[.5,.03,.03]);box(g,m.dark,[.85,4.08,.8],[.03,.03,.36]);});
  fine(2,()=>{box(g,m.frame,[-1.5,3.16,1.5],[.24,.24,.24],.03);cyl(g,m.dark,[-1.5,3.38,1.55],.17,.32,'z',.2,28);});
  S(group(g,'Search lamp',[-1500,3380,1712]),m.white,n(28,14,8,6),1,(u,v)=>[(1-v)*.17*Math.sin(-u*tau),(1-v)*.17*Math.cos(-u*tau),0],{wrap:true});

  // Barrier: a pedestal, the arm on its pin and a fork at the far end.
  const [px,py,pz]=hutArm.pivot,L=hutArm.length;
  box(g,m.dark,[px,.1,pz],[.95,.2,.95],.05);
  for(const e of sides)box(g,m.shell,[px,.68,pz+e*.2],[.6,1.1,.16],.05);
  box(g,m.frame,[px-.05,.45,pz],[.4,.6,.26],.03);
  fine(1,()=>{for(const e of sides)cyl(g,m.dark,[px,py,pz+e*.29],.13,.06,'z',.11,28);box(g,m.stripe,[px,.5,pz+.285],[.4,.14,.02]);});
  const shut=c.arm==='open'?hutArm.open:0;
  const arm=hinge(g,'Barrier arm',hutArm.pivot.map(v=>v*1000),'arm','z',shut,{closed:0,open:hutArm.open});
  cyl(arm,m.frame,[0,0,0],.12,.24,'z',.12,28);
  box(arm,m.dark,[-.5,0,0],[.62,.36,.22],.05);
  const count=n(8,8,8,4);
  for(let i=0;i<count;i++){const w=(L-.1)/count;box(arm,i%2?m.stripe:m.ivory,[.1+(i+.5)*w,0,0],[w,.2-.06*i/count,.13],lod<2?.02:0);}
  box(arm,m.amber,[L+.03,0,0],[.09,.16,.16]);
  fine(1,()=>{for(const f of [.25,.5,.75])box(arm,m.amber,[L*f,.115,0],[.14,.04,.07]);line(arm,m.dark,[[.1,-.13,0],[L*.5,-.17,0],[L-.2,-.1,0]],.018,5,4);});
  const x=px+L-.15;
  box(g,m.dark,[x,.08,pz],[.6,.16,.6],.04);box(g,m.frame,[x,.47,pz],[.16,.72,.16],.03);
  for(const e of sides)box(g,m.frame,[x,.93,pz+e*.13],[.14,.32,.06],.01);
  aged(g,[m.shell,m.ivory],{foot:.7});
}

/** Fuel bowser: a towed tank on four wheels, with its pump at the back. */
export function baseBowser(g,m,c) {
  baseFinish(m);
  const {fine,n,box,cyl,turned,line}=parts(m,c);
  for(const x of sides)box(g,m.dark,[x*.5,.72,-.15],[.16,.22,5.0],.03);
  fine(2,()=>{for(const z of [-2.3,-1,.7,2.1])box(g,m.dark,[0,.72,z],[1.0,.16,.18],.02);});
  // Wheels in two pairs, under one long guard on each side.
  for(const z of [-1.15,.05]) {
    cyl(g,m.dark,[0,.5,z],.08,1.9,'x',.08,18);
    for(const x of sides) {
      const w=group(g,'Wheel',[x*.98*1000,500,z*1000],[0,0,-x*Math.PI/2]);
      turned(w,m.tyre,[[-.17,.2],[-.17,.44],[-.11,.5],[.11,.5],[.17,.44],[.17,.3]],n(56,28,16,12));
      turned(w,m.frame,[[.12,.31],[.1,.26],[.05,.2],[.13,.13],[.17,.1],[.17,0]],n(40,20,12,8));
      turned(w,m.dark,[[-.15,0],[-.17,.21]].reverse(),n(40,20,12,8));
      fine(0,()=>turn(24,(i,a)=>box(group(w,'Tread',undefined,[0,a,0]),m.tyre,[0,0,.5],[.05,.28,.03])));
      fine(1,()=>turn(6,(i,a)=>box(group(w,'Wheel nut',undefined,[0,a,0]),m.dark,[0,.09,.21],[.05,.04,.05])));
    }
  }
  for(const x of sides){box(g,m.ivory,[x*.98,1.08,-.55],[.46,.07,2.3],.02);for(const e of sides)box(g,m.ivory,[x*.98,.94,-.55+e*1.24],[.46,.07,.36],.02,[e*.8,0,0]);}
  // Tank: Y of its lathe lies along Z. Two bands in the color of the base.
  const T=group(g,'Fuel tank',[0,1720,-100],[Math.PI/2,0,0]),N=n(80,40,22,14),L=2.05,Q=.9;
  turned(T,m.shell,[[-L-.22,0],[-L-.2,.38],[-L-.1,.7],[-L,Q],[-1.3,Q],[1.3,Q],[L,Q],[L+.1,.7],[L+.2,.38],[L+.22,0]],N);
  for(const y of [-1.3,1.3])turned(T,m.stripe,[[y-.17,Q-.02],[y-.17,Q+.025],[y+.17,Q+.025],[y+.17,Q-.02]],N);
  for(const y of [-L,0,L])turned(T,m.frame,[[y-.05,Q-.02],[y-.05,Q+.045],[y+.05,Q+.045],[y+.05,Q-.02]],N);
  for(const z of [-1.7,1.3])box(g,m.dark,[0,.95,z],[1.4,.36,.2],.03);
  // Walk along the top, with two filler lids and a folding rail.
  box(g,m.frame,[0,2.66,-.1],[.7,.07,3.7],.02);
  for(const z of [-1.0,.8]) {
    const lid=group(g,'Filler lid',[0,0,z*1000]);
    turned(lid,m.ivory,[[2.68,.27],[2.78,.27],[2.82,.22],[2.83,0]],n(40,22,14,8));
    fine(1,()=>{box(lid,m.dark,[0,2.86,0],[.36,.04,.05]);box(lid,m.frame,[0,2.74,-.29],[.16,.1,.08],.01);});
  }
  fine(1,()=>{
    for(let i=0;i<12;i++)box(g,m.dark,[0,2.7,-1.75+i*.3],[.6,.015,.05]);
    line(g,m.dark,[[-.42,2.74,1.6],[-.42,2.78,0],[-.42,2.74,-1.8]],.025,6,2);
    for(const z of [-1.8,0,1.6])box(g,m.dark,[-.42,2.7,z],[.04,.1,.04]);
  });
  // Pump cabinet at the back: hose reel, gauges and a ladder.
  box(g,m.ivory,[0,1.35,-2.62],[1.9,1.5,.72],.08);
  box(g,m.stripe,[0,1.96,-2.985],[1.6,.14,.03]);
  const reel=group(g,'Hose reel',[-360,1300,-3020]);
  box(reel,m.void,[0,0,.03],[.9,.9,.04]);
  cyl(reel,m.tyre,[0,0,-.07],.38,.16,'z',.38,40);
  cyl(reel,m.frame,[0,0,-.16],.2,.06,'z',.18,32);
  fine(1,()=>{
    for(const r of [.27,.33])line(reel,m.dark,[...Array(17)].map((_,i)=>[Math.cos(i/16*tau)*r,Math.sin(i/16*tau)*r,-.155]),.026,6,1);
    line(g,m.tyre,[[-.02,1.1,-3.1],[.02,.8,-3.2],[.2,.72,-3.16],[.3,.95,-3.05]],.035,7,4);
    box(g,m.dark,[.45,1.45,-2.995],[.6,.5,.04],.01);for(const x of [.3,.55])box(g,m.teal,[x,1.55,-3.02],[.16,.12,.02]);
    for(const x of [.28,.45,.62])cyl(g,m.frame,[x,1.0,-3.02],.06,.1,'z',.05,24);
    for(let i=0;i<6;i++)box(g,m.dark,[1.02,1.0+i*.28,-2.62],[.05,.04,.42]);
    for(const z of sides)box(g,m.dark,[1.02,1.7,-2.62+z*.21],[.05,1.7,.04]);
  });
  fine(2,()=>box(g,m.frame,[0,2.13,-2.62],[1.96,.08,.8],.03));
  box(g,m.amber,[.7,2.25,-2.62],[.2,.16,.2]);
  // Drawbar with an eye and a prop.
  for(const x of sides)line(g,m.dark,[[x*.5,.72,2.3],[x*.05,.66,3.6]],.07,8,1);
  box(g,m.frame,[0,.66,3.68],[.2,.14,.34],.04);
  cyl(g,m.frame,[0,.4,3.1],.05,.7,'y',.05,20);box(g,m.dark,[0,.05,3.1],[.34,.1,.34],.02);
  box(g,m.ivory,[0,.98,2.5],[.9,.42,.5],.05);
  fine(1,()=>{for(const x of sides)box(g,m.white,[x*.36,1.0,2.76],[.14,.1,.03]);box(g,m.dark,[0,1.2,2.5],[.5,.03,.1]);});
  aged(g,[m.shell,m.ivory],{foot:.7,lies:.3});
}
