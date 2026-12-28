import {group,sides,tau} from '../../model/geometry.js';
import {turn} from '../base/kit.js';
import {droidFinish,droidParts,weathered} from './kit.js';

// Shield generator, after the ray shield generator at Point Rain on Geonosis
// in The Clone Wars: a stepped drum, a jointed spire with four smaller ones,
// a dish on each side and a thin red ray from the tip.
export const spire=8,rayTop=13;
export function sepShield(g,m,c) {
  droidFinish(m);
  const {lod,fine,n,box,cyl,turned,sheet,line,beam}=droidParts(m,c),N=n(80,52,32,18);
  turned(g,m.umber,[[0,3.5],[.22,3.5],[.3,3.42],[.32,3.08],[.56,3.05],[.62,2.98],[.64,2.74],[.9,2.72],[.96,2.4]],N);
  turned(g,m.bronze,[[.92,2.4],[1.1,2.3],[2.25,2.0],[2.32,1.9]],N);
  turned(g,m.umber,[[2.25,1.9],[2.36,2.28],[2.62,2.28],[2.72,2.1],[2.76,1.6],[2.8,.02]],N);
  // Buttresses with vents and slots of red light between them.
  turn(8,(i,a)=>{
    const s=group(g,'Buttress',undefined,[0,a+tau/16,0]);
    box(s,m.umber,[0,1.68,2.2],[.46,1.5,.6],.07,[-.22,0,0]);
    fine(1,()=>{box(s,m.bronze,[0,1.7,2.5],[.2,1.1,.08],.02,[-.22,0,0]);box(s,m.iron,[0,.42,3.25],[.6,.16,.3],.03);});
    const b=group(g,'Drum bay',undefined,[0,a,0]);
    fine(2,()=>box(b,m.iron,[0,1.65,2.17],[.95,.8,.1],.03,[-.26,0,0]));
    fine(1,()=>{for(let q=0;q<4;q++)box(b,m.bronze,[0,1.4+q*.17,2.27-q*.045],[.85,.06,.08],0,[.35,0,0]);box(b,m.ray,[0,2.49,2.27],[.5,.08,.05]);});
  });
  fine(1,()=>{turn(24,(i,a)=>box(group(g,'Step bolt',undefined,[0,a,0]),m.iron,[0,.33,3.26],[.1,.04,.1]));for(const r of [1.15,1.75])turned(g,m.iron,[[2.77,r+.05],[2.81,r+.02],[2.81,r-.02],[2.77,r-.05]],N);});
  // A run of steps and a control door at the front.
  box(g,m.iron,[0,1.32,2.42],[1.0,1.3,.3],.05,[-.16,0,0]);
  fine(2,()=>{for(let q=0;q<3;q++)box(g,m.umber,[0,.16+q*.26,3.42-q*.3],[1.3,.3,.4],.03);});
  fine(1,()=>{box(g,m.bronze,[0,1.34,2.6],[.7,1.0,.06],.02,[-.16,0,0]);box(g,m.ray,[0,2.02,2.48],[.5,.07,.08]);});
  // Spires: the same joint, again and again, always thinner.
  const spine=(s,k,N)=>{
    turned(s,m.bronze,[[0,.32],[.3*k,.3],[.8*k,.17],[.9*k,.25],[1.02*k,.24],[1.12*k,.13],[1.8*k,.09],[1.86*k,.15],[1.94*k,.14],[2.0*k,.06],[2.9*k,.012]],N);
    fine(1,()=>{for(const [y,r] of [[.96,.255],[1.9,.155]])turned(s,m.iron,[[y*k-.02,r-.03],[y*k-.02,r],[y*k+.02,r],[y*k+.02,r-.03]],N);turned(s,m.iron,[[-.02,.4],[.06,.4],[.1,.34]],N);});
  };
  turn(4,(i,a)=>spine(group(g,'Side spire',[1380*Math.sin(a+tau/8),2760,1380*Math.cos(a+tau/8)]),i%2?.8:1.05,n(32,20,12,8)));
  const main=n(48,30,18,12);
  turned(g,m.umber,[[2.74,1.02],[2.86,1.02],[2.94,.93]],main);
  turned(g,m.bronze,[[2.78,.95],[3.3,.7],[3.9,.5],[4.0,.66],[4.2,.63],[4.35,.42],[5.0,.32],[5.08,.45],[5.24,.42],[5.36,.26],[5.95,.19],[6.02,.29],[6.14,.27],[6.24,.14],[6.7,.1],[6.76,.17],[6.84,.15],[6.92,.07],[spire,.03]],main);
  fine(2,()=>{for(const [y,r] of [[4.1,.67],[5.16,.455]])turned(g,m.iron,[[y-.04,r-.05],[y-.04,r+.01],[y+.04,r+.01],[y+.04,r-.05]],main);});
  fine(1,()=>{turn(6,(i,a)=>{const s=group(g,'Spire fin',undefined,[0,a,0]);box(s,m.umber,[0,3.2,.86],[.1,.75,.26],.02,[-.38,0,0]);box(s,m.ray,[0,4.1,.68],[.1,.1,.05]);});for(const [y,r] of [[6.08,.295],[6.8,.175]])turned(g,m.iron,[[y-.025,r-.04],[y-.025,r],[y+.025,r],[y+.025,r-.04]],main);});
  // The ray. A game may carry it on up to its shield.
  cyl(g,m.ray,[0,(spire+rayTop)/2-.05,0],.045,rayTop-spire+.1,'y',.03,n(16,20,20,18));
  // Dishes on arms at both sides.
  for(const e of sides) {
    const s=group(g,'Side dish',[e*2300,2100,0],[0,e*Math.PI/2,0]);
    beam(s,m.umber,[0,-.62,-.35],[0,.42,.72],.32,.34,.05);
    fine(2,()=>{for(const x of sides)beam(s,m.iron,[x*.4,-.7,-.3],[x*.12,.3,.65],.12);});
    const t=group(s,'Dish',[0,500,800],[1.05,0,0]),K=n(64,40,24,14),f=r=>.16*r*r;
    turned(t,m.iron,[[-.3,.1],[-.3,.26],[-.02,.34],[.02,.2]],n(28,18,12,8));
    sheet(t,m.umber,[[-.1,.05],[f(.8)-.08,.8],[f(1.55)-.06,1.55],[f(1.55)+.02,1.6]],K);
    sheet(t,m.bronze,[[f(1.55)+.02,1.6],[f(1.55)+.05,1.55],[f(1.5),1.47],[f(.8),.8],[0,.02]],K);
    fine(1,()=>{turn(8,(i,a)=>{const q=group(t,'Dish joint',undefined,[0,a,0]);line(q,m.iron,[.3,.8,1.45].map(r=>[0,f(r)+.006,r]),.014,4,2);line(q,m.iron,[.35,.9,1.5].map(r=>[0,f(r)-.11,r]),.035,5,2);});sheet(t,m.iron,[[f(.8)+.012,.82],[f(.8)+.022,.8],[f(.8)+.006,.78]],K);});
    cyl(t,m.iron,[0,.6,0],.05,1.2,'y',.03,20);box(t,m.ray,[0,1.22,0],[.1,.1,.1]);
    fine(2,()=>turn(3,(i,a)=>beam(group(t,'Feed leg',undefined,[0,a,0]),m.iron,[0,f(1.1),1.1],[0,1.1,.04],.04)));
  }
  weathered(g,[m.bronze,m.umber],{foot:.8});
}
