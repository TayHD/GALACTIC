import {group,sides,tau} from '../../model/geometry.js';
import {hinge} from '../hardware.js';
import {turn} from '../base/kit.js';
import {droidFinish,droidParts,weathered} from './kit.js';

// Control and communications tower, after the Cyber Center of The Clone
// Wars: a wide open bowl with eight armoured petals on a stacked neck, over
// a low braced block with a round vault door. The bowl turns on its neck.
export const bowl={radius:5.4,turnAt:5.05};
export function sepTower(g,m,c) {
  droidFinish(m);
  const {lod,fine,n,box,cyl,turned,casing,sheet,line,beam,horn,bolts,worn}=droidParts(m,c),near=n(72,48,28,16);
  // Block ----------------------------------------------------------------
  casing(g,m.iron,[[0,4.35,4.35,1.75],[.28,4.35,4.35,1.75],[.36,3.95,3.95,1.62]]);
  casing(g,m.steel,[[.3,3.92,3.92,1.6],[1.92,3.7,3.7,1.5]]);
  casing(g,m.brown,[[1.9,3.68,3.68,1.49],[2.05,4.0,4.0,1.65],[2.32,4.0,4.0,1.65],[2.45,3.8,3.8,1.55]]);
  casing(g,m.plate,[[2.44,3.82,3.82,1.56],[2.62,3.3,3.3,1.35],[2.62,.02,.02,.004]]);
  // Eight walls, each with panels, ribs and a slot of light.
  turn(8,(i,a)=>{
    const s=group(g,'Block side',undefined,[0,a,0]),flat=i%2===0,z=flat?3.82:4.3,w=flat?4.2:1.9;
    if(i===0)return;
    for(const e of sides)box(s,m.steel,[e*w*.4,1.1,z+.03],[.34,1.6,.4],.06,[-.13,0,0],[1,.8]);
    fine(2,()=>box(s,m.iron,[0,1.1,z],[w*.55,.95,.16],.03,[-.13,0,0]));
    fine(1,()=>{for(let q=0;q<4;q++)box(s,m.steel,[0,.78+q*.21,z+.08-q*.027],[w*.48,.07,.08],0,[.4,0,0]);box(s,m.glow,[0,1.76,z-.02],[w*.34,.06,.06]);});
  });
  // Man-high detail on seven walls: a kick plate, a cover with bolts, a pipe
  // with clamps, and low lamps, teal and red in turn.
  turn(8,(i,a)=>{
    if(i===0)return;
    const s=group(g,'Wall fittings',undefined,[0,a,0]),flat=i%2===0,z=flat?3.95:4.38,w=flat?4.3:1.9,lean=[-.13,0,0];
    fine(2,()=>{box(s,m.plate,[0,.5,z+.05],[w*.94,.42,.12],.03,lean);for(const e of flat?sides:[0])box(s,i%4===0||!flat?m.ray:m.glow,[e*w*.25,.74,z+.08],[.3,.08,.08],0,lean);});
    bolts(s,[-w*.44,.4,z+.13],[w*.44,.4,z+.13],flat?9:4);worn(s,[-w*.46,.3,z+.135],[w*.46,.3,z+.135],i);
    fine(1,()=>{
      line(s,m.iron,[[-w*.5,.24,z+.2],[0,.24,z+.22],[w*.5,.24,z+.2]],.055,7,2);
      for(const x of flat?[-1.5,-.5,.5,1.5]:[-.45,.45])box(s,m.bare,[x,.24,z+.2],[.09,.18,.2],.015);
      if(flat)for(const e of sides) {
        box(s,m.plate,[e*1.42,1.18,z-.03],[.5,.8,.12],.03,lean);
        for(const y of [.88,1.48])bolts(s,[e*1.42-.19,y,z+.09-y*.04],[e*1.42+.19,y,z+.09-y*.04],2);
        box(s,m.brown,[e*1.42,1.2,z+.02],[.22,.34,.08],.02,lean);
        line(s,m.tyre,[[e*1.42,.82,z+.05],[e*1.36,.55,z+.2],[e*1.0,.36,z+.26],[e*.6,.24,z+.24]],.04,7,4);
      }
      worn(s,[-w*.47,2.06,z+(flat?.055:.02)],[w*.47,2.06,z+(flat?.055:.02)],i+20);
    });
  });
  // Braces: four pairs of slanting beams, each on a ground plate.
  turn(4,(i,a)=>{
    const s=group(g,'Brace',undefined,[0,a+tau/8,0]);
    box(s,m.iron,[0,.13,6.25],[3.1,.26,1.2],.06);
    for(const e of sides) {
      beam(s,m.brown,[e*1.18,.15,6.25],[e*.55,3.55,1.95],.44,.62,.06);
      fine(2,()=>box(s,m.steel,[e*1.18,.42,6.15],[.72,.46,.86],.07));
      fine(1,()=>{beam(s,m.iron,[e*1.18,.62,6.0],[e*.6,3.45,2.25],.16,.2);cyl(s,m.iron,[e*1.18,.5,6.15],.16,.84,'x',.16,24);for(const z of [5.85,6.7])box(s,m.steel,[e*1.35,.28,z],[.16,.08,.16]);});
    }
    for(const e of sides) {
      bolts(s,[e*1.36,.28,5.8],[e*1.36,.28,6.72],4,'y',.045);bolts(s,[e*.98,.28,5.8],[e*.98,.28,6.72],4,'y',.045);
      worn(s,[-1.5,.262,6.82],[1.5,.262,6.82],i*3+e,true);
      fine(1,()=>{
        // A hose follows each beam. A damper sits between shoe and beam.
        line(s,m.tyre,[[e*.82,.3,6.1],[e*.86,.62,5.72],[e*.72,1.5,4.62],[e*.5,2.4,3.6]],.05,7,4);
        beam(s,m.bare,[e*1.52,.4,6.4],[e*1.36,1.2,5.25],.1);beam(s,m.iron,[e*1.46,.75,5.95],[e*1.34,1.35,5.05],.17,.17,.02);
        for(const t of [.2,.42]){const y=.15+3.4*t,z=6.25-4.3*t,x=e*(1.18-.63*t);box(s,m.iron,[x,y,z],[.52,.12,.72],.02,[-.9,0,0]);}
      });
      fine(2,()=>box(s,e>0?m.glow:m.ray,[e*1.18,.5,6.6],[.34,.08,.05]));
    }
    fine(1,()=>{for(let q=0;q<4;q++)box(s,m.plate,[0,.275,5.85+q*.26],[1.3,.03,.12],.01);});
    for(const [y,z,w] of [[1.05,5.12,2.0],[2.15,3.75,1.6]])box(s,m.steel,[0,y,z],[w,.24,.34],.05);
    fine(1,()=>{beam(s,m.iron,[-.95,1.15,5.05],[.72,2.1,3.85],.1);beam(s,m.iron,[.95,1.15,5.05],[-.72,2.1,3.85],.1);});
  });
  // Round vault door at the front, with a frame, a hub and eight spokes.
  const d=group(g,'Vault door',[0,1330,3980]),N=n(64,44,26,14);
  cyl(d,m.brown,[0,0,-.04],1.34,.42,'z',1.28,n(64,100,81,61));
  cyl(d,m.iron,[0,0,.16],1.12,.1,'z',1.12,n(64,100,81,61));
  for(let i=0;i<4;i++)box(group(d,'Spoke',undefined,[0,0,i*tau/8]),m.steel,[0,0,.23],[.24,2.05,.08],.02);
  cyl(d,m.steel,[0,0,.27],.36,.14,'z',.32,n(40,60,50,26));
  fine(2,()=>{cyl(d,m.glow,[0,0,.35],.15,.03,'z',.15,40);for(let i=0;i<12;i++){const a=(i+.5)/12*tau;box(group(d,'Door lamp',undefined,[0,0,a]),m.glow,[0,1.2,.19],[.2,.07,.05]);}});
  // A ring of light round the door. It stays at every level.
  sheet(group(d,'Door light',[0,0,175],[Math.PI/2,0,0]),m.glow,[[.03,1.32],[.045,1.245]],n(64,44,26,14));
  fine(1,()=>{for(let i=0;i<16;i++){const a=(i+.5)/16*tau;cyl(d,m.bare,[Math.cos(a)*1.0,Math.sin(a)*1.0,.22],.04,.05,'z',.035,14);}
    for(const e of sides){box(g,m.iron,[e*1.75,.95,4.4],[.26,.4,.1],.02,[-.1,0,0]);box(g,m.ray,[e*1.75,1.08,4.46],[.14,.05,.04]);line(g,m.tyre,[[e*1.75,.75,4.42],[e*1.8,.4,4.62],[e*2.1,.1,4.7],[e*2.6,.07,4.5]],.045,7,4);}});
  worn(g,[-1.36,.245,5.84],[1.36,.245,5.84],7,true);
  fine(2,()=>{for(const e of sides)box(g,m.glow,[e*1.43,.16,5.0],[.05,.07,1.3]);});
  box(g,m.iron,[0,.12,5.0],[2.8,.24,1.7],.05);
  fine(2,()=>{for(const e of sides){box(g,m.steel,[e*1.75,1.05,4.05],[.4,1.9,.6],.06,[-.1,0,0]);}});
  fine(1,()=>{for(const e of sides)box(g,m.glow,[e*1.75,1.5,4.33],[.1,.5,.05],0,[-.1,0,0]);for(let q=0;q<4;q++)box(g,m.steel,[0,.25,4.4+q*.38],[2.5,.03,.08]);});

  // Skirt and lower neck ---------------------------------------------------
  turned(g,m.steel,[[2.55,3.05],[2.9,3.0],[2.98,2.55],[3.6,2.2],[3.7,1.8],[4.3,1.38]],near);
  turned(g,m.brown,[[2.86,2.9],[2.92,3.08],[3.02,3.08],[3.06,2.6]],near);
  turned(g,m.iron,[[4.2,1.2],[4.4,1.58],[4.72,1.58],[4.8,1.2],[5.05,1.2]],near);
  fine(2,()=>turn(16,(i,a)=>box(group(g,'Skirt rib',undefined,[0,a+tau/32,0]),m.plate,[0,3.32,2.32],[.2,.75,.42],.04,[-.42,0,0])));
  fine(2,()=>turn(12,(i,a)=>box(group(g,'Neck lamp',undefined,[0,a,0]),m.glow,[0,4.56,1.58],[.36,.09,.05])));

  // Bowl -------------------------------------------------------------------
  const b=hinge(g,'Bowl',[0,bowl.turnAt*1000,0],'bowl','y',0,{rest:0,left:60,right:-60}),R=bowl.radius,y=v=>v-bowl.turnAt;
  const rows=list=>list.map(([h,r])=>[y(h),r]),f=r=>6.5+3.6*(r/R)**1.9;
  turned(b,m.steel,rows([[5.05,1.3],[5.08,1.72],[5.42,1.72],[5.5,1.26],[5.7,1.26]]),near);
  turned(b,m.brown,rows([[5.68,1.2],[5.76,1.54],[5.98,1.54],[6.24,1.95],[6.24,1.2]]),near);
  const out=n([2.2,2.9,3.6,4.3,4.9,R],[2.2,3.2,4.3,R],[2.2,3.8,R],[2.2,3.8,R]);
  sheet(b,m.plate,rows([[6.05,1.4],...out.map(r=>[f(r)-.36,r])]),near);
  sheet(b,m.steel,rows([[f(R)-.36,R],[f(R)-.3,R+.1],[f(R)+.12,R+.12],[f(R)+.18,R+.02],[f(R)+.18,R-.24],[f(R)+.02,R-.34]]),near);
  // Inside: an upper ring, a step and a darker floor.
  sheet(b,m.steel,rows([[f(R)+.02,R-.34],...n([4.6,4.2,3.8,3.4],[4.5,3.4],[4.4,3.4],[3.4]).map(r=>[f(r)+.02,r])]),near);
  sheet(b,m.brown,rows([[f(3.4)+.02,3.4],[f(3.4)-.02,3.28],[f(3.4)-.26,3.22]]),near);
  sheet(b,m.plate,rows([[f(3.4)-.26,3.22],[f(2.4)-.22,2.4],[f(1.6)-.2,1.6],[6.32,.5],[6.32,.02]]),near);
  fine(2,()=>turn(n(24,16,6),(i,a)=>{const s=group(b,'Bowl rib',undefined,[0,a+tau/48,0]);line(s,m.iron,[2.1,3.2,4.3,5.2].map(r=>[0,y(f(r)-.42),r]),.1,6,2);}));
  fine(1,()=>{
    turn(16,(i,a)=>{const s=group(b,'Bowl joint',undefined,[0,a+tau/32,0]);line(s,m.iron,[3.5,4.2,4.95].map(r=>[0,y(f(r)+.025),r]),.022,4,2);});
    turn(8,(i,a)=>{const s=group(b,'Receiver',undefined,[0,a+tau/32,0]);box(s,m.iron,[0,y(f(4.2)+.1),4.2],[.7,.16,.9],.03,[-.62,0,0]);box(s,m.glow,[0,y(f(4.2)+.2),4.17],[.4,.04,.1],0,[-.62,0,0]);});
    turn(8,(i,a)=>{const s=group(b,'Floor plate',undefined,[0,a,0]);box(s,m.steel,[0,y(f(2.4)-.17),2.4],[.8,.07,.9],.02,[-.42,0,0]);});
    for(const r of [3.95,4.65])sheet(b,m.iron,rows([[f(r)+.03,r+.03],[f(r)+.045,r],[f(r)+.02,r-.03]]),near);
  });
  // Petals: armour plates that stand off the rim on two struts each.
  turn(8,(i,a)=>{
    const s=group(b,'Petal',undefined,[0,a+tau/16,0]),row=list=>list.map(([h,z,w,t])=>[y(h),z,w,t]);
    horn(s,m.brown,row([[7.6,3.85,1.7,.2],[8.9,5.3,2.6,.3],[10.5,6.24,2.5,.3],[11.5,7.2,1.5,.2]]));
    fine(2,()=>{horn(s,m.steel,row([[8.85,5.36,1.8,.1],[10.4,6.28,1.75,.1]]));horn(s,m.steel,row([[10.62,6.42,1.5,.1],[11.3,7.08,1.0,.1]]));
      for(const e of sides)beam(s,m.iron,[e*.8,y(9.6),5.5],[e*.62,y(9.95),5.15],.2);});
    box(s,m.iron,[0,y(9.72),5.98],[1.35,.95,.4],.08,[-.53,0,0]);
    for(const e of sides)box(s,m.glow,[e*.3,y(9.8),6.18],[.34,.12,.06],0,[-.53,0,0]);
    fine(1,()=>{for(const e of sides)for(const [h,z] of [[9.0,5.45],[10.3,6.22]])box(s,m.iron,[e*1.04,y(h),z],[.14,.14,.1],0,[-.53,0,0]);
      horn(s,m.plate,row([[10.55,5.96,1.7,.08],[11.3,6.75,1.1,.08]]));});
  });
  // Mast: a turned foot, the main post with its head and two side fins.
  turned(b,m.brown,rows([[6.3,1.2],[7.0,1.0],[7.1,1.36],[7.65,1.36],[7.78,.9]]),n(48,32,20,12));
  turned(b,m.steel,rows([[7.7,.86],[8.9,.78],[9.0,1.1],[9.28,1.1],[9.4,.6],[9.6,.55]]),n(48,32,20,12));
  fine(2,()=>turn(10,(i,a)=>box(group(b,'Mast lamp',undefined,[0,a,0]),m.glow,[0,y(7.38),1.36],[.3,.1,.05])));
  box(b,m.steel,[0,y(11.2),0],[.78,4.2,.54],.08,undefined,[.7,.8]);
  box(b,m.brown,[0,y(13.35),0],[1.05,.95,.8],.09);
  for(const e of sides)box(b,m.plate,[e*.76,y(9.7),0],[.28,2.3,.56],.05,[0,0,-e*.2],[.8,.7]);
  cyl(b,m.iron,[.26,y(13.95),0],.04,.5,'y',.02,16);box(b,m.ray,[-.25,y(13.88),0],[.16,.12,.16]);
  fine(1,()=>{for(const h of [10.2,11.1,12.0])box(b,m.iron,[0,y(h),0],[.95,.14,.7],.03);for(const e of sides)box(b,m.glow,[0,y(13.4),e*.41],[.6,.14,.03]);line(b,m.iron,[[.42,y(9.6),.3],[.38,y(11.4),.3],[.3,y(12.9),.3]],.035,6,2);});
  weathered(g,[m.steel,m.plate,m.brown]);
}
