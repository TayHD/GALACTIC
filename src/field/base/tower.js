import {group,sides,tau} from '../../model/geometry.js';
import {aged,baseFinish,mm,parts,turn} from './kit.js';

// A round white tower: the sign of a Republic base. A ring of short amber
// lamps glows under a flared cap. The small one has two thirds of the size, but its
// door is still high enough to walk through.
export const towerSizes={full:1,small:2/3};
export const towerRadius=2.5;

export function baseTower(g,m,c) {
  baseFinish(m);
  // Hard enamel. As plain paint a game draws long rain streaks down the tall
  // shaft, which read as raw concrete.
  m.shell.userData.matter='armor';
  // Warmer than the flat roofs, because much of the shaft stands in shade.
  m.shell.color.set(0xfcf4e4);m.ivory.color.set(0xe8e0d0);
  const t=parts(m,c),{lod,fine,n,S,box,cyl,turned,line}=t,s=towerSizes[c.size]??1,z=list=>list.map(r=>r.map(v=>v*s));
  const R=towerRadius,body=group(g,'Tower shaft');
  // Foot: two rings, and eight feet that brace the shaft.
  turned(body,m.frame,z([[0,2.4],[0,3.02],[.2,3.05],[.34,2.95],[.34,2.4]]),n(48,32,20,12));
  turned(body,m.ivory,z([[.3,2.4],[.3,2.82],[.62,2.82],[.8,2.66],[.8,2.4]]),n(48,32,20,12));
  fine(2,()=>turn(8,(i,a)=>{
    const foot=group(body,'Tower foot',undefined,[0,a+tau/16,0]);
    box(foot,m.shell,[0,.86*s,2.72*s],[.62*s,1.5*s,.5*s],.05,[-.1,0,0],[.72,.5]);
    fine(1,()=>box(foot,m.dark,[0,.16*s,3.05*s],[.42*s,.3*s,.24*s],.02));
  }));
  // The shaft has sixteen shallow flutes, too flat to break its round outline.
  const ribs=16,nu=n(96,32,20,12),rows=n([.7,1.5,2.6,4.6,6.6,8.4,8.9],[.7,1.5,2.6,4.6,6.6,8.4,8.9],[.7,.95,8.4,8.9],[.7,.95,8.4,8.9]);
  // The short rows at both ends stay at every level. Without them the baked
  // shade under the cap would run down the whole shaft.
  const skin=(u,y,d=0)=>{const a=u*tau,f=lod<1?.085*Math.abs(Math.sin(a*ribs/2))**.6:lod<2&&Math.round(u*32)%2?.07:0,r=R+f+d-.05*(y-.7)/8.2;return [r*Math.sin(a)*s,y*s,r*Math.cos(a)*s];};
  S(body,m.shell,nu,rows.length-1,(u,v,i,j)=>skin(u,rows[j]),{wrap:true});
  // Two joints between the drums, and slim ribs over every fourth flute.
  fine(1,()=>{for(const y of [3.55,6.2])turned(body,m.dark,z([[y-.04,2.4],[y-.04,2.6],[y+.04,2.6],[y+.04,2.4]]),n(64,32));});
  fine(2,()=>turn(4,(i,a)=>{
    const rib=group(body,'Shaft rib',undefined,[0,a+tau/8,0]);
    box(rib,m.ivory,[0,4.75*s,2.54*s],[.34*s,8.0*s,.16*s],.04);
    fine(1,()=>{for(const y of [1.6,3.55,6.2,8.1])box(rib,m.frame,[0,y*s,2.6*s],[.44*s,.2*s,.14*s],.03);});
  }));
  // At the back a caged ladder climbs to the cap, with two ducts beside it.
  const back=group(body,'Service run',undefined,[0,Math.PI+.12,0]);
  fine(2,()=>{
    for(const e of sides)box(back,m.frame,[e*.3*s,5.4*s,2.78*s],[.07*s,7.6*s,.07*s]);
    for(const [x,w] of [[.85,.2],[1.15,.12]])box(back,m.frame,[x*s,5.0*s,(x<1?2.42:2.3)*s],[w*s,7.6*s,.3*s],.03);
  });
  fine(1,()=>{
    const N=n(24,12);for(let i=0;i<N;i++)box(back,m.dark,[0,(1.8+i*7.2/N)*s,2.78*s],[.6*s,.05*s,.05*s]);
    for(const y of [2.4,4.4,6.4,8.4])box(back,m.dark,[1.0*s,y*s,2.44*s],[.66*s,.1*s,.32*s],.02);
    for(const y of [3.6,5.2,6.8,8.4]){for(const e of sides)box(back,m.dark,[e*.4*s,y*s,2.98*s],[.05*s,.06*s,.5*s]);box(back,m.dark,[0,y*s,3.22*s],[.84*s,.06*s,.05*s]);}
  });
  // A relay cabinet and a pipe stand by the foot on the other side.
  fine(2,()=>{const h=group(body,'Relay cabinet',undefined,[0,-1.18,0]);box(h,m.ivory,[0,.95*s,2.95*s],[1.1*s,1.3*s,.5*s],.05);fine(1,()=>{box(h,m.dark,[-.2*s,1.05*s,3.21*s],[.5*s,.8*s,.03*s]);box(h,m.teal,[.33*s,1.35*s,3.21*s],[.14*s,.1*s,.03*s]);box(h,m.frame,[0,1.63*s,2.93*s],[1.18*s,.08*s,.58*s],.02);});});
  // Slits of light near the top of the shaft, in uneven pairs.
  fine(1,()=>{for(const [a,y,h] of [[.42,7.4,.9],[.57,7.1,1.3],[2.75,7.3,1.1],[4.2,7.5,.8],[4.36,7.2,1.2],[5.25,5.0,.9]]) {
    const slit=group(body,'Shaft slit',undefined,[0,a,0]);
    box(slit,m.void,[0,y*s,2.55*s],[.24*s,(h+.16)*s,.1*s]);box(slit,m.teal,[0,y*s,2.57*s],[.1*s,h*s,.1*s]);
  }});
  // Service door at the front with a sill, a hood and a lamp.
  const door=group(body,'Service door'),face=2.5*s,H=2.15;
  box(door,m.ivory,[0,H/2+.12,face-.06],[1.75,H+.42,.5],.07);
  box(door,m.void,[0,H/2+.1,face+.14],[1.2,H,.14]);
  fine(2,()=>{for(const e of sides)box(door,m.shell,[e*.31,H/2+.1,face+.19],[.56,H-.08,.08],.02);box(door,m.frame,[0,.06,face+.42],[1.7,.12,.9],.03);box(door,m.ivory,[0,H+.42,face+.3],[1.9,.14,.62],.04);});
  fine(1,()=>{for(const e of sides)box(door,m.dark,[e*.31,1.35,face+.235],[.3,.55,.02]);box(door,m.white,[0,H+.33,face+.42],[.7,.05,.16]);box(door,m.stripe,[1.02,1.3,face+.05],[.1,.5,.3]);});

  // Head ------------------------------------------------------------------
  const head=group(g,'Tower head'),N=n(72,36,24,16);
  turned(head,m.void,z([[8.85,2.2],[8.85,2.6],[9.12,2.5],[9.12,2.2]]),N);
  // The ring is a row of short lamps in a dark channel. It reads as one line
  // from afar and as separate bars up close.
  m.amber.emissiveIntensity=.6;
  turned(head,m.void,z([[9.1,2.3],[9.1,2.6],[9.62,2.6],[9.62,2.3]]),n(72,36,16,8));
  turn(20,(i,a)=>box(group(head,'Ring lamp',undefined,[0,a,0]),m.amber,[0,9.36*s,2.63*s],[.6*s,.3*s,.14*s],n(.04,0)));
  turned(head,m.dark,z([[9.6,2.2],[9.6,2.56],[9.74,2.66],[9.74,2.2]]),n(72,36,24,8));
  // The cap flares out by a quarter, with a rim round a sunken walk.
  turned(head,m.shell,z([[9.7,2.3],[9.7,2.62],[10.16,3.1],[10.26,3.14],[10.66,3.14],[10.72,3.08],[10.72,2.86],[10.66,2.8],[10.42,2.8]]),N);
  turned(head,m.dark,z([[10.47,2.82],[10.47,2.15]]),N);
  // Low dome with twelve panels between raised ribs.
  const top=[[10.42,2.2],[10.72,2.18],[10.86,2.1],[11.12,1.82],[11.34,1.35],[11.46,.85],[11.5,.62]];
  turned(head,m.shell,z(lod>2?[top[0],top[2],top[4],top[6],[11.5,0]]:top),N);
  fine(2,()=>{turned(head,m.frame,z([[11.46,.66],[11.62,.64],[11.66,.56],[11.66,0]]),n(32,20,12));});
  fine(2,()=>turn(12,(i,a)=>{
    const rib=group(head,'Roof rib',undefined,[0,a,0]);
    S(rib,m.ivory,2,n(8,5,3),(u,v)=>{const q=v*(top.length-2)+1,j=Math.min(top.length-2,Math.floor(q)),f=q-j,[y,r]=top[j].map((w,e)=>w+(top[j+1][e]-w)*f);return [(1-2*u)*-.075*s,(y+(u===.5?.07:-.01))*s,(r+(u===.5?.05:0))*s];});
  }));
  fine(1,()=>turn(12,(i,a)=>{
    const cell=group(head,'Cap fitting',undefined,[0,a+tau/24,0]);
    // Under the flare a bracket, on the walk a grating, on the rim a post.
    box(cell,m.frame,[0,9.92*s,2.82*s],[.2*s,.34*s,.36*s],.03,[.75,0,0]);
    box(cell,m.frame,[0,10.5*s,2.5*s],[.86*s,.06*s,.46*s],.01);
    if(i%3===0){box(cell,m.ivory,[0,10.8*s,2.97*s],[.5*s,.16*s,.26*s],.03);box(cell,m.amber,[0,10.9*s,2.97*s],[.3*s,.06*s,.12*s]);}
  }));
  // Machinery on the dome: a hatch, two vents and a box of relays.
  const fit=(name,a,r,y,lean)=>{const h=group(head,name,undefined,[0,a,0]);return group(h,name+' seat',mm([0,y*s,r*s]),[lean,0,0]);};
  const hatch=fit('Roof hatch',.26,1.62,11.2,.42);
  box(hatch,m.ivory,[0,.03*s,0],[.78*s,.16*s,.78*s],.05);fine(2,()=>box(hatch,m.shell,[0,.11*s,0],[.6*s,.08*s,.6*s],.03));fine(1,()=>box(hatch,m.dark,[0,.17*s,.2*s],[.24*s,.05*s,.05*s]));
  fine(2,()=>{for(const a of [2.36,4.45]) {
    const vent=fit('Roof vent',a,1.6,11.2,.42);
    box(vent,m.frame,[0,.1*s,0],[.66*s,.3*s,.8*s],.04);box(vent,m.void,[0,.255*s,0],[.5*s,.02*s,.64*s]);
    fine(1,()=>{for(let i=0;i<4;i++)box(vent,m.dark,[0,.27*s,(i-1.5)*.16*s],[.5*s,.05*s,.05*s],0,[.5,0,0]);});
  }});
  // Aerial with two cross bars and a red lamp.
  cyl(head,m.dark,[0,12.25*s,0],.05*s,1.3*s,'y',.03*s,8);
  fine(2,()=>{cyl(head,m.frame,[0,11.74*s,0],.2*s,.18*s,'y',.12*s,12);box(head,m.dark,[0,12.5*s,0],[.7*s,.035*s,.035*s]);box(head,m.dark,[0,12.72*s,0],[.035*s,.035*s,.5*s]);});
  fine(1,()=>line(head,m.dark,[[.4*s,11.66*s,.2*s],[.42*s,12.1*s,.22*s],[.44*s,12.5*s,.2*s]],.02*s));
  // Clean paint. Dirt stays in the lowest metre and right under the clamps.
  const under=p=>{
    const a=Math.atan2(p.x,p.z),off=Math.abs(((a/tau*4)%1+1)%1-.5)*tau/4*Math.hypot(p.x,p.z)/s;
    let k=0;for(const y of [1.6,3.55,6.2,8.1]){const d=y-p.y/s;if(d>0&&d<.8)k=Math.max(k,1-d/.8);}
    return p.y>9*s?0:k*Math.max(0,1-off/.42);
  };
  aged(g,[m.shell,m.ivory],{foot:s,runs:0,under});
}
