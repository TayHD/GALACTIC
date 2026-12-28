import {group,sides,tau} from '../../model/geometry.js';
import {turn} from '../base/kit.js';
import {droidFinish,droidParts,weathered} from './kit.js';

// Perch for two Vultures, after the automated deployment station of The Clone
// Wars: a ribbed drum that holds each droid under an armoured shell on a
// jointed arm. This one stands on a foot and has two arms. The shells are
// short and tipped up, so that the droids show from above.
export const stands=[[7.6,0,0],[-7.6,0,0]];
export function sepPerch(g,m,c) {
  droidFinish(m);
  const {lod,fine,n,S,box,cyl,turned,line,beam}=droidParts(m,c),N=n(80,52,30,18);
  turned(g,m.iron,[[0,2.2],[.3,2.2],[.45,2.0],[.6,1.62],[1.4,1.32],[2.2,1.25]],N);
  fine(2,()=>turn(6,(i,a)=>{const s=group(g,'Foot claw',undefined,[0,a+tau/12,0]);box(s,m.brown,[0,.42,2.0],[.5,.6,1.1],.07,[.45,0,0]);fine(1,()=>box(s,m.steel,[0,.12,2.55],[.7,.24,.6],.05));}));
  // Drum in stacked rings, widest at the shoulder.
  turned(g,m.green,[[2.0,1.2],[2.4,1.75],[3.0,1.95],[3.2,1.7]],N);
  turned(g,m.iron,[[3.15,1.65],[3.3,1.72],[5.3,2.2],[5.4,2.1]],N);
  turned(g,m.green,[[5.3,2.1],[5.55,2.75],[5.95,2.62],[6.15,3.1],[6.85,3.2],[7.25,2.85],[7.42,2.3]],N);
  turned(g,m.steel,[[7.36,2.34],[7.5,2.3],[7.72,1.9],[7.9,1.2],[7.95,.02]],N);
  fine(2,()=>turned(g,m.brown,[[6.36,3.1],[6.4,3.22],[6.6,3.24],[6.64,3.12]],N));
  turn(n(18,14,14,8),(i,a,k=n(18,14,14,8))=>{const s=group(g,'Drum rib',undefined,[0,i/k*tau,0]);box(s,m.steel,[0,4.3,2.08],[.24,2.1,.5],.05,[.23,0,0]);fine(1,()=>box(s,m.brown,[0,2.72,1.92],[.34,.5,.16],.03,[.35,0,0]));});
  // White slots of light round the shoulder, as on the station.
  fine(2,()=>{for(const e of [0,Math.PI])for(let i=-2;i<=2;i++){const s=group(g,'Shoulder lamp',undefined,[0,e+i*.13,0]);box(s,m.white,[0,6.76,3.2],[.24,.13,.06]);}});
  // Top: panels, a hatch and the twin aerials with red tips.
  fine(1,()=>turn(10,(i,a)=>{const s=group(g,'Top panel',undefined,[0,a,0]);box(s,i%2?m.iron:m.green,[0,7.66,1.94],[.8,.1,.6],.03,[.45,0,0]);}));
  turned(g,m.brown,[[7.9,.9],[8.08,.85],[8.14,.7],[8.14,.02]],n(40,26,16,10));
  for(const x of [-.3,.1]){cyl(g,m.iron,[x,9.6,-.2],.05,3.1,'y',.03,18);box(g,m.ray,[x,11.2,-.2],[.09,.24,.09]);}
  fine(1,()=>{box(g,m.iron,[-.1,8.25,-.2],[.8,.26,.4],.05);box(g,m.steel,[.45,8.2,.35],[.4,.16,.4],.03);});
  // Six short horns stand round the shoulder.
  fine(2,()=>turn(6,(i,a)=>{if(i%3===1)return;const s=group(g,'Shoulder horn',undefined,[0,a,0]);box(s,m.steel,[0,7.35,2.75],[.36,1.1,.4],.05,[-.1,0,0],[.4,.4]);}));

  for(const [i,e] of sides.entries()) {
    // Local +Z points away from the drum, over the droid.
    const s=group(g,'Holding arm',[e*2700,6500,0],[0,e*Math.PI/2,0]);
    box(s,m.iron,[0,.05,.1],[1.7,.8,.9],.1);
    for(const x of sides){beam(s,m.steel,[x*.5,.1,.2],[x*.5,1.35,1.45],.42,.5,.06);fine(1,()=>beam(s,m.iron,[x*.2,.1,.4],[x*.2,1.15,1.6],.14));}
    cyl(s,m.brown,[0,1.38,1.5],.44,1.75,'x',.44,n(40,60,52,36));
    const t=group(s,'Shell seat',[0,1380,1500],[-.3,0,0]);
    // Shell: a long pod, open below, with a lip and a spine.
    const L=5.1,V=n(12,9,6,4),U=n(22,14,8,6),pt=(v,a,d=0)=>{
      const w=(1.62-d)*Math.max(.02,Math.sin(Math.PI*(.2+.68*v)))**.6,y=.55-1.5*(v-.3)**2*.6;
      return [Math.sin(a)*w,y-d+(1.05-d)*(Math.cos(a)-1)*.95,.1+v*L];
    },arc=1.75,deep=n(.12,.12,.2,.34);
    S(t,m.green,U,V,(u,v)=>pt(v,(u-.5)*2*arc),{reverse:true});
    S(t,m.iron,U,V,(u,v)=>pt(v,(u-.5)*2*arc,deep));
    // The lip joins both skins along the long sides and at the far end.
    for(const q of sides)S(t,m.brown,1,V,(u,v)=>pt(v,q*arc,(q>0?1-u:u)*deep));
    S(t,m.brown,U,1,(u,v)=>pt(1,(u-.5)*2*arc,(1-v)*deep));S(t,m.brown,U,1,(u,v)=>pt(0,(u-.5)*2*arc,v*deep));
    fine(2,()=>{for(const v of [.2,.5,.8])for(let q=0;q<4;q++){const a=pt(v,(q-2)/2*1.2),b=pt(v,(q-1)/2*1.2);beam(t,m.brown,[a[0],a[1]+.03,a[2]],[b[0],b[1]+.03,b[2]],.2,.07);}});
    fine(1,()=>{for(const v of [.35,.65])for(const q of sides){const [x,y,z]=pt(v,q*.62);box(t,m.steel,[x,y+.03,z],[.55,.08,.9],.02,[0,0,-q*.5]);}for(const v of [.12,.38,.64,.9]){const [x,y,z]=pt(v,0);box(t,m.iron,[x,y+.05,z],[.3,.1,.5],.03);}});
    // Two claws reach down and hold the droid at its back.
    const reach=group(s,'Claw frame',[0,0,0]);
    box(reach,m.iron,[0,1.15,3.3],[.5,.4,2.4],.06,[-.24,0,0]);
    for(const x of sides){beam(reach,m.steel,[x*.25,1.35,4.3],[x*.62,.62,4.7],.24,.24,.04);beam(reach,m.steel,[x*.62,.62,4.7],[x*.3,.12,4.85],.18,.2,.03);fine(1,()=>{cyl(reach,m.brown,[x*.62,.62,4.7],.17,.3,'x',.17,28);box(reach,m.glow,[x*.25,1.38,3.7],[.12,.1,.5]);});}
    // Ground plate under the droid with four marks for its feet.
    const pad=group(g,'Standing plate',[e*7.6*1000,0,0]);
    turned(pad,m.iron,[[0,3.0],[.05,3.0],[.09,2.92],[.09,.02]],n(48,32,20,12));
    fine(2,()=>turned(pad,m.brown,[[.085,2.75],[.11,2.7],[.11,2.5],[.085,2.45]],n(48,32,20)));
    fine(1,()=>turn(8,(q,a)=>box(group(pad,'Plate lamp',undefined,[0,a+tau/16,0]),m.glow,[0,.1,2.86],[.3,.04,.08])));
  }
  // Fuel lines run down the drum to both plates.
  fine(1,()=>{for(const e of sides)for(const z of [-.35,.35])line(g,m.iron,[[e*1.2,2.0,z],[e*1.7,.9,z],[e*2.9,.12,z],[e*4.7,.1,z]],.09,7,4);});
  weathered(g,[m.green,m.steel,m.brown],{lies:.25});
}
