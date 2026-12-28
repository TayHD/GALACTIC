import {group,sides,tau} from '../../model/geometry.js';
import {hinge} from '../hardware.js';
import {aged,baseFinish,parts,turn} from './kit.js';

// What keeps a base running: signals, power and supplies.

/** Comms station: a dish of 5 m on a low block. The dish turns about Y and
 * tilts about X on joints of its own. At rest it looks 40 degrees up. */
export const dish={radius:2.5,pivot:4.95,rest:50,low:68,high:8};
export function baseComms(g,m,c) {
  baseFinish(m);
  // The bowl looks away from the sun, so it is hard enamel in a warm white.
  m.bowl=m.ivory.clone();m.bowl.name='Dish enamel';m.bowl.color.set(0xfcf4e4);m.bowl.userData={...m.ivory.userData,matter:'armor'};
  const {fine,n,box,cyl,turned,casing,line,sheet}=parts(m,c),X=2.6,Z=2.1;
  box(g,m.dark,[0,.12,0],[5.8,.24,4.8],.06);
  casing(g,m.shell,[[.2,X,Z,.4],[2.0,X,Z,.4],[2.2,X-.16,Z-.16,.36],[2.2,X-.5,Z-.5,.3]]);
  casing(g,m.ivory,[[2.18,X-.46,Z-.46,.3],[2.3,X-.5,Z-.5,.28],[2.3,X-.72,Z-.72,.22],[2.22,X-.74,Z-.74,.22]]);
  casing(g,m.dark,[[2.22,X-.74,Z-.74,.22],[2.0,X-.78,Z-.78,.2],[2.0,.02,.02,.004]]);
  casing(g,m.stripe,[[1.62,X+.02,Z+.02,.408],[1.84,X+.02,Z+.02,.408]]);
  // Walls: ribs, a door, racks behind louvres and a run of cable.
  for(const e of sides) {
    for(const x of [-1.9,-.65,.65,1.9])box(g,m.shell,[x,.9,e*Z],[.26,1.3,.2],.05,undefined,[1,.6]);
    fine(2,()=>{for(const x of [-1.28,1.28])box(g,m.frame,[x,.9,e*(Z+.01)],[.9,.95,.08],.02);});
    fine(1,()=>{for(const x of [-1.28,1.28])for(let q=0;q<5;q++)box(g,m.dark,[x,.56+q*.17,e*(Z+.06)],[.76,.07,.05],0,[e*.5,0,0]);for(const z of [-1.1,1.1])box(g,m.shell,[e*X,.9,z],[.2,1.3,.26],.05,undefined,[.6,1]);});
  }
  box(g,m.void,[0,.92,Z+.02],[.86,1.5,.1]);box(g,m.ivory,[0,1.74,Z+.12],[1.14,.12,.42],.03);
  fine(2,()=>{box(g,m.shell,[0,.9,Z+.06],[.74,1.4,.07],.02);box(g,m.frame,[0,.1,Z+.5],[1.1,.2,.6],.03);});
  fine(1,()=>{box(g,m.white,[0,1.66,Z+.2],[.5,.05,.12]);box(g,m.teal,[.62,1.3,Z+.05],[.12,.18,.05]);box(g,m.dark,[.24,.9,Z+.11],[.05,.26,.04]);});
  // Roof units around the mount: a cooler, two relay boxes and an aerial.
  box(g,m.ivory,[-1.35,2.24,-.85],[.7,.5,.8],.05);box(g,m.frame,[1.35,2.2,-.85],[.7,.42,.7],.05);
  fine(2,()=>box(g,m.ivory,[1.4,2.14,.8],[.5,.3,.7],.04));
  fine(1,()=>{for(let q=0;q<4;q++)box(g,m.dark,[-1.35,2.5,-1.12+q*.18],[.52,.03,.08]);box(g,m.amber,[1.35,2.43,-.85],[.3,.04,.1]);line(g,m.dark,[[1.35,2.1,-.5],[1.0,2.05,-.2],[.6,2.06,0]],.05,6,3);line(g,m.dark,[[-1.35,2.1,-.4],[-1.2,2.05,.4],[-.5,2.06,.5]],.05,6,3);});
  // Mount: a drum that stays, and a fork that turns with the dish.
  turned(g,m.frame,[[2.0,.95],[2.35,.92],[2.45,.8],[3.0,.62],[3.1,.6],[3.1,.4]],n(64,30,18,12));
  fine(1,()=>turn(8,(i,a)=>box(group(g,'Mount gusset',undefined,[0,a+.2,0]),m.dark,[0,2.6,.78],[.08,.5,.3],.02)));
  const yaw=hinge(g,'Dish turntable',[0,3100,0],'turn','y',0,{rest:0,left:60,right:-60}),h=dish.pivot-3.1;
  turned(yaw,m.ivory,[[0,.4],[0,.7],[.2,.7],[.28,.58],[.28,0]],n(64,30,18,12));
  for(const e of sides){box(yaw,m.shell,[e*.52,h/2+.1,0],[.2,h+.1,.7],.05,undefined,[1,.6]);cyl(yaw,m.dark,[e*.66,h,0],.2,.12,'x',.18,30);}
  // Dish: its axis is the local Y of the tilting frame.
  const tilt=hinge(yaw,'Dish',[0,h*1000,0],'tilt','x',dish.rest,{rest:dish.rest,low:dish.low,high:dish.high});
  const R=dish.radius,y0=.36,f=r=>y0+.135*r*r,rows=n([.4,.8,1.2,1.6,2,2.3],[.4,1.0,1.6,2.1],[.4,1.4],[.4,1.4]),N=n(96,48,28,18);
  cyl(tilt,m.frame,[0,0,0],.26,.82,'x',.26,30);
  turned(tilt,m.frame,[[-.42,.2],[-.42,.42],[.1,.46],[.34,.4]],n(48,24,14,10));
  const bowl=(mat,list)=>sheet(tilt,mat,list,N);
  bowl(m.shell,[[y0-.1,.02],...rows.map(r=>[f(r)-.1,r]),[f(R)-.07,R],[f(R)+.02,R+.03]]);
  bowl(m.bowl,[[f(R)+.02,R+.03],[f(R)+.05,R-.02],[f(R)-.01,R-.07],...[...rows].reverse().map(r=>[f(r),r]),[y0,.02]]);
  // Ribs hold the back. Rings and joints divide the bowl.
  fine(2,()=>turn(n(16,12,8),(i,a)=>{const s=group(tilt,'Dish rib',undefined,[0,a,0]);line(s,m.frame,[.42,1.1,1.8,2.4].map(r=>[0,f(r)-.15,r]),.045,6,2);}));
  fine(1,()=>{
    turn(12,(i,a)=>{const s=group(tilt,'Bowl joint',undefined,[0,a+tau/24,0]);line(s,m.frame,[.5,1.2,1.8,2.4].map(r=>[0,f(r)+.004,r]),.014,4,2);});
    for(const r of [1.25,2.0])bowl(m.frame,[[f(r)+.012,r+.02],[f(r)+.022,r],[f(r)+.008,r-.02]]);
  });
  // The feed hangs on three legs above the bowl.
  turn(3,(i,a)=>line(group(tilt,'Feed leg',undefined,[0,a,0]),m.dark,[[0,f(1.75),1.75],[0,2.15,.16]],.035,7,1));
  turned(tilt,m.dark,[[1.86,.02],[1.88,.16],[2.1,.24],[2.26,.2],[2.32,.02]],n(40,20,12,8));
  box(tilt,m.amber,[0,2.36,0],[.13,.1,.13]);
  fine(1,()=>turned(tilt,m.frame,[[y0,.3],[y0+.16,.24],[y0+.7,.1],[y0+.72,.02]],n(40,18)));
  aged(g,[m.shell,m.ivory,m.bowl],{foot:.9,runs:.1,lies:.2});
}

/** Generator block, 6 x 4 x 3 m, with warm vents and cables to the ground. */
export function baseGenerator(g,m,c) {
  baseFinish(m);
  const {lod,fine,n,S,box,cyl,turned,casing,line}=parts(m,c),X=2.9,Z=1.9;
  box(g,m.dark,[0,.14,0],[6,.28,4],.06);
  casing(g,m.frame,[[.24,X,Z,.3],[2.44,X,Z,.3],[2.6,X-.14,Z-.14,.27],[2.6,.02,.02,.004]]);
  // End blocks in white over a steel body.
  for(const e of sides) {
    const s=group(g,'End block',[e*2.28*1000,0,0]);
    casing(s,m.shell,[[.3,.66,Z+.06,.2],[2.5,.66,Z+.06,.2],[2.68,.54,Z-.08,.18],[2.68,.02,.02,.004]]);
    for(const z of sides)box(s,m.stripe,[0,2.12,z*(Z+.065)],[.9,.2,.04],.01);
    fine(1,()=>{for(const z of sides){box(s,m.dark,[0,1.2,z*(Z+.065)],[.72,1.2,.03],.01);box(s,m.ivory,[0,1.2,z*(Z+.085)],[.62,1.1,.03],.01);box(s,m.dark,[.2,1.2,z*(Z+.11)],[.05,.24,.03]);}
      for(const z of [-.9,0,.9])box(s,m.frame,[e*.68,1.35,z],[.05,1.5,.6],.01);for(const z of [-1.2,1.2])box(s,m.dark,[0,2.72,z],[.5,.08,.12],.02);});
  }
  // Warm vents: glowing slots behind steel blades on both long sides.
  for(const z of sides)for(const x of [-.88,.88]) {
    const s=group(g,'Warm vent',[x*1000,0,z*Z*1000],[0,z>0?0:Math.PI,0]);
    box(s,m.dark,[0,1.35,.03],[1.5,1.7,.16],.04);
    const count=n(6,6,4,2);
    for(let q=0;q<count;q++)box(s,m.heat,[0,.68+(q+.5)*1.36/count,.115],[1.24,.09,.03]);
    // The blades stay until far, or the vents would flare up at a swap.
    for(let q=0;q<=count;q++)box(s,m.frame,[0,.68+q*1.36/count,.15],[1.34,n(.07,.07,.12,.24),.12],lod<2?.01:0,[.5,0,0]);
  }
  // Roof: two extractor fans, a pair of stacks and a duct between them.
  for(const x of [-.86,.86]) {
    const w=group(g,'Extractor',[x*1000,2600,0]),N=n(56,28,16,10);
    turned(w,m.ivory,[[0,.84],[.14,.8],[.3,.8],[.36,.74],[.36,.66],[.06,.64]],N);
    S(w,m.heat,N,1,(u,v)=>[v*.65*Math.sin(u*tau),.08,v*.65*Math.cos(u*tau)],{wrap:true,reverse:true});
    turned(w,m.dark,[[.08,.2],[.3,.18],[.34,.02]],n(32,16,10,6));
    turn(n(8,8,6,4),(i,a)=>box(group(w,'Fan blade',undefined,[0,a,0]),m.dark,[0,.2,.42],[.26,.04,.46],0,[0,0,.5]));
    fine(1,()=>{for(const a of [0,tau/4])box(group(w,'Fan guard',undefined,[0,a+.4,0]),m.frame,[0,.35,0],[.05,.04,1.4]);});
  }
  for(const x of [-.4,.4]) {
    cyl(g,m.dark,[x,2.95,-1.35],.17,.8,'y',.17,28);
    fine(2,()=>{cyl(g,m.frame,[x,2.75,-1.35],.22,.12,'y',.22,28);cyl(g,m.void,[x,3.35,-1.35],.13,.02,'y',.13,28);});
  }
  fine(2,()=>{box(g,m.ivory,[0,2.72,1.35],[1.7,.26,.5],.04);box(g,m.amber,[0,2.88,1.35],[.5,.06,.16]);});
  // Thick cables leave a socket plate and run over the ground to a coupling.
  for(const e of sides) {
    const s=group(g,'Cable run',[0,0,0]);
    box(s,m.dark,[e*2.28,.62,Z+.12],[1.0,.5,.2],.04);
    for(const [i,d] of [-.28,0,.28].entries()) {
      const x=e*2.28+d;
      cyl(s,m.frame,[x,.62,Z+.26],.115,.14,'z',.105,24);
      line(s,m.tyre,[[x,.62,Z+.3],[x+e*.03*i,.48,Z+.62],[x+e*.1*i,.13,Z+.92],[x+e*.16,.09,Z+1.35],[e*2.36+d*.6,.12,Z+1.8]],.085,n(10,8,7,7),n(5,3,2,1));
    }
    box(s,m.dark,[e*2.36,.17,Z+1.95],[.8,.34,.5],.05);
    fine(2,()=>box(s,m.stripe,[e*2.36,.35,Z+1.95],[.5,.03,.3],.01));
    fine(1,()=>box(s,m.amber,[e*2.36+.3,.36,Z+1.95],[.07,.04,.07]));
  }
  aged(g,[m.shell,m.ivory,m.frame],{foot:.9,runs:.15});
}

/** Cargo dock: its back goes against a wall, its front faces +Z. The floor
 * lies as high as a landing pad. The roof leaves the front row open. */
export const dockSize=[10,6];
export function baseDock(g,m,c) {
  baseFinish(m);
  const {lod,fine,n,S,box,cyl,plates,line}=parts(m,c),[W,D]=dockSize,Y=.3;
  // Floor of plates on a stepped edge, with a ramp in the middle.
  box(g,m.slab,[0,.075,0],[W,.15,D]);
  box(g,m.slab,[0,.2,-.2],[W-.8,.18,D-.4]);
  const nx=n(6,6,6,3),nz=n(3,3,3,2),w=(W-1)/nx,d=(D-.6)/nz;
  for(let i=0;i<nx;i++)for(let j=0;j<nz;j++)box(g,(i+j)%2?m.deck:m.slab,[(i+.5-nx/2)*w,Y-.02,-.22+(j+.5-nz/2)*d],[w-.04,.05,d-.04],lod<1?.01:0);
  const z0=D/2-.42,z1=D/2+1.1,r=1.6;
  plates(g,m.deck,[[[-r,.01,z1],[r,.01,z1],[-r,Y,z0],[r,Y,z0]],[[-r,0,z0],[-r,0,z1],[-r,Y,z0],[-r,.01,z1]],[[r,0,z1],[r,0,z0],[r,.01,z1],[r,Y,z0]]]);
  for(const e of sides)box(g,m.lane,[e*(W/4+.55),Y+.012,D/2-.62],[W/2-2.6,.02,.16]);
  fine(1,()=>{for(const e of sides)for(const z of [-1.9,-.2])box(g,m.lane,[e*2.2,Y+.012,z],[.1,.02,1.3]);for(const e of sides)box(g,m.yellow,[e*4.7,.18,D/2-.12],[.24,.06,.1]);});
  // Four posts with braces carry the roof.
  const H=4.05,back=-D/2+.35,front=D/2-1.55;
  for(const x of sides)for(const z of [back,front]) {
    box(g,m.shell,[x*(W/2-.5),H/2+.1,z],[.42,H-.2,.42],.06);
    fine(2,()=>box(g,m.frame,[x*(W/2-.5),.48,z],[.62,.4,.62],.05));
    if(z===front)fine(2,()=>line(g,m.frame,[[x*(W/2-.5),2.9,z],[x*(W/2-1.5),H,z]],.08,8,1));
    fine(1,()=>box(g,m.stripe,[x*(W/2-.5),1.6,z],[.44,.24,.44]));
  }
  // Roof: a white frame with three bays. Two are ribbed sheet, and the
  // middle one is a lit skylight, so the roof reads from above.
  const zm=(back+front)/2-.02,L=front-back+.9;
  for(const e of sides){box(g,m.shell,[0,H+.14,zm+e*(L/2-.17)],[W,.42,.34],.07);box(g,m.shell,[e*(W/2-.2),H+.14,zm],[.4,.42,L-.6],.07);box(g,m.ivory,[e*1.62,H+.14,zm],[.3,.36,L-.6],.05);}
  box(g,m.stripe,[0,H+.14,zm+L/2],[W-.9,.18,.05],.01);
  for(const e of sides) {
    const x=e*(W/2-.4+1.77)/2,k=W/2-.4-1.77;
    box(g,m.frame,[x,H+.02,zm],[k,.08,L-.66]);
    const count=n(9,9,6,3);
    for(let q=0;q<count;q++)box(g,m.ivory,[x+(q+.5-count/2)*k/count,H+.1,zm],[k/count*.52,.12,L-.7],.03);
    fine(1,()=>{box(g,m.frame,[x,H+.24,zm-.9],[1.0,.3,.9],.05);for(let q=0;q<4;q++)box(g,m.dark,[x,H+.4,zm-1.2+q*.2],[.8,.03,.09]);});
  }
  box(g,m.pane,[0,H+.03,zm],[2.94,.06,L-.66]);
  fine(2,()=>{for(const z of [-1,0,1])box(g,m.shell,[0,H+.1,zm+z*(L-.66)/4],[2.94,.12,.12],.02);});
  box(g,m.white,[0,H-.1,front+.1],[3.0,.08,.16]);
  fine(2,()=>{for(const x of sides)box(g,m.white,[x*3.1,H-.08,zm],[.16,.06,2.6]);});
  // Stores along the back wall and in the open front corners.
  const crate=(x,z,y,[a,b,e],mat,turnBy=0)=>{
    const s=group(g,'Stored crate',[x*1000,y*1000,z*1000],[0,turnBy,0]);
    box(s,mat,[0,b/2,0],[a,b,e],.05);
    fine(2,()=>{for(const q of sides)box(s,m.dark,[q*a*.32,b/2,0],[.09,b+.03,e+.03],.01);});
    fine(1,()=>{box(s,m.frame,[0,b*.62,e/2+.015],[a*.3,.12,.04],.01);box(s,m.ivory,[0,b+.01,0],[a*.4,.03,e*.5],.01);});
  };
  crate(-3.7,-2.0,Y,[1.5,1.1,1.1],m.ivory);crate(-3.6,-2.0,Y+1.1,[1.1,.7,.9],m.frame,.12);crate(-2.05,-2.05,Y,[1.2,.9,1.0],m.frame);
  crate(3.55,-2.0,Y,[1.7,1.2,1.1],m.frame);crate(3.9,-.6,Y,[1.0,.8,1.0],m.ivory,.2);
  crate(-3.75,1.85,Y,[1.3,.9,1.0],m.ivory,-.15);crate(3.7,1.9,Y,[1.1,.7,.8],m.stripe,.3);
  // Control post for the crane-less loading: a panel by the right post.
  fine(2,()=>{box(g,m.shell,[2.35,Y+.6,1.9],[.4,1.2,.3],.05,undefined,[.8,.8]);});
  fine(1,()=>{box(g,m.dark,[2.35,Y+1.0,2.03],[.26,.3,.03]);box(g,m.teal,[2.35,Y+1.06,2.05],[.18,.1,.02]);});
  aged(g,[m.shell,m.ivory,m.deck,m.slab],{foot:.6,lies:.2,runs:.15});
}

/** Hover pallet. It rests on four short feet. A game lifts it 0.3 m. */
export function basePallet(g,m,c) {
  baseFinish(m);
  const {lod,fine,n,box,casing,line,plates}=parts(m,c),full=c.load!=='empty';
  casing(g,m.dark,[[.16,1.2,.7,.2],[.3,1.34,.84,.24],[.4,1.34,.84,.24],[.42,1.26,.76,.22],[.42,.02,.02,.004]]);
  casing(g,m.ivory,[[.28,1.36,.86,.245],[.38,1.36,.86,.245]]);
  for(const x of sides)for(const z of sides){box(g,m.frame,[x*.95,.08,z*.5],[.2,.18,.2],.02);box(g,m.blue,[x*.45,.15,z*.42],[.5,.04,.2]);}
  // Pale slats, one flat plate each. They hold the deck together from afar.
  for(let i=0;i<7;i++)if(full&&lod>1)break;else plates(g,m.frame,[[[-1.12+i*.34,.446,.68],[-.92+i*.34,.446,.68],[-1.12+i*.34,.446,-.68],[-.92+i*.34,.446,-.68]]]);
  fine(1,()=>{for(const x of sides)for(const z of sides)box(g,m.amber,[x*1.16,.43,z*.68],[.1,.04,.1]);});
  // Handle bar with a control box at the back, -X.
  for(const z of sides)line(g,m.dark,[[-1.28,.36,z*.45],[-1.5,.8,z*.45],[-1.6,1.12,z*.4]],.03,7,3);
  line(g,m.dark,[[-1.6,1.12,-.42],[-1.6,1.12,.42]],.035,8,1);
  box(g,m.shell,[-1.53,1.0,0],[.12,.26,.36],.03);
  fine(1,()=>box(g,m.teal,[-1.595,1.05,0],[.02,.1,.2]));
  if(full) {
    const crate=(p,d,mat)=>{box(g,mat,p,d,.05);fine(3,()=>{for(const q of lod>2?[1]:sides)box(g,m.dark,[p[0]+q*d[0]*.3,p[1],p[2]],[.08,d[1]+.03,d[2]+.03],.01);});fine(1,()=>{for(const e of sides)box(g,m.frame,[p[0],p[1]+d[1]*.12,p[2]+e*(d[2]/2+.015)],[d[0]*.3,.1,.04],.01);box(g,m.stripe,[p[0],p[1]+d[1]/2+.01,p[2]],[d[0]*.36,.02,d[2]*.4]);});};
    crate([-.5,.81,0],[1.25,.76,1.2],m.ivory);crate([.66,.71,-.28],[.9,.56,.66],m.frame);crate([.66,.67,.4],[.8,.48,.56],m.shell);
    crate([-.55,1.42,.05],[.9,.44,.8],m.frame);
    fine(1,()=>{for(const x of [-.85,-.2])line(g,m.stripe,[[x,.45,.72],[x,1.2,.66],[x,1.67,.42],[x,1.67,-.36],[x,1.2,-.64],[x,.45,-.72]],.02,5,2);});
  }
  aged(g,[m.shell,m.ivory],{foot:.3,runs:.1});
}
