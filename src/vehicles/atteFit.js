import {group,box,cylinder,ring,tube,sides,mix} from '../model/geometry.js';
import {bar,port,strut} from '../machines/hardware.js';
import {rivet} from './chassis.js';
import {faceOf,louvers,plate,screws} from './dress.js';
import {flat,outlineOf,shrink,slab} from './slab.js';
import {cloud,patch} from './weather.js';
import {at,u} from './atteFrame.js';

// Fittings of the AT-TE hull. Each large plate gets one group of parts near
// an edge and stays quiet everywhere else.
const lerp=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t));
// Quad face with u along the hull and v from the lower line to the upper.
export const sideFace=(...p)=>wall(...p,[1,.4,0],0);
export const cellOf=(s,[u0,u1,v0,v1])=>[[u0,v0],[u1,v0],[u1,v1],[u0,v1]].map(([a,b])=>s.at(a,b,0));
// Tall hatches, as parts of the side of each half.
// Corners as [z, y]: rear top, front top, tip.
export const cabWindow=[[5.22,5.97],[6.07,5.97],[6.24,4.5]];
export const frontHatch=[.36,.47,.42,.9],rearHatches=[[.1,.36,.18,.88],[.42,.68,.18,.88]];
const wall=(low0,low1,high1,high0,out,lift)=>faceOf([low0,low1,high1,high0].map(p=>at(...p)),out,u(lift));
// Bolted hatch with a low handle. Baked shade draws the joint around it. A
// dark rim or sheet would spread over the whole hatch in the far version.
function access(g,m,s,cell,mat) {
  const h=group(g,'Access panel'),[u0,u1,v0,v1]=cell;
  plate(h,mat,s,cell,9,{gap:1,n:2,m:2});
  screws(h,m,s,[u0+4/s.wide,u1-4/s.wide,v0+4/s.tall,v1-4/s.tall],9.2);
  const c=mix(u0,u1,.5),k=Math.min(.18,11/s.wide),y=mix(v0,v1,.3);
  tube(h,m.rubbed,[s.at(c-k,y,8),s.at(c-k*.8,y,14),s.at(c+k*.8,y,14),s.at(c+k,y,8)],1.9,false,6);
  flat(h);
}
// Paint patch on a face. Corners are [u, v, rough edge].
const red=(g,m,s,corners,o)=>patch(g,o.thin?m.line:m.band,m.skin,s,corners,{wear:o.thin?.4:1,...o});
// A hand painted frame, thin and broken, around a panel.
function outline(g,m,s,[u0,u1,v0,v1],w,seed) {
  const a=w/s.wide,b=w/s.tall,o={ragged:1.6,step:9,chips:.08,thin:true};
  red(g,m,s,[[u0,v0,1],[u1,v0],[u1,v0+b,1],[u0,v0+b]],{...o,seed});
  red(g,m,s,[[u0,v1-b,1],[u1,v1-b],[u1,v1,1],[u0,v1]],{...o,seed:seed+1});
  red(g,m,s,[[u0,v0+b],[u0+a,v0+b,1],[u0+a,v1-b],[u0,v1-b,1]],{...o,seed:seed+2});
  red(g,m,s,[[u1-a,v0+b],[u1,v0+b,1],[u1,v1-b],[u1-a,v1-b,1]],{...o,seed:seed+3});
}
// Our own round crest: a thin ring and three rising bars, half worn away.
export function crest(g,m,s,u,v,r) {
  const h=group(g,'Unit crest'),lay=(mat,up,points)=>slab(h,mat,outlineOf(points.map(([x,y])=>s.at(u+x*r/s.wide,v+y*r/s.tall,up)),s.at(u,v,-40)),{depth:.4,bevel:.1});
  const disc=(k,x=0,y=0,n=28,e=0)=>Array.from({length:n},(_,i)=>{const a=i/n*Math.PI*2,q=k*(1+e*(cloud(i*1.7,x*9,y*9)-.5));return [x+Math.cos(a)*q,y+Math.sin(a)*q];});
  lay(m.crest,1,disc(1));lay(m.skin,1.5,disc(.925));
  for(const [x,y] of [[-.4,.1],[0,.5],[.4,.1]])lay(m.crest,2,[[x-.1,-.5],[x+.1,-.5],[x+.1,y-.1],[x,y],[x-.1,y-.1]]);
  for(let i=0;i<13;i++) {
    const a=i*2.4,q=i%3?.94:.35+.3*cloud(i,2,5);
    lay(m.skin,2.6,disc(.06+.09*cloud(i*3.1,1,4),Math.cos(a)*q,Math.sin(a)*q,7,1));
  }
  flat(h);
}

// Ribbed wall that closes an open end of the hull behind the waist.
export function bulkhead(h,m,edge,end) {
  const g=group(h,'Waist bulkhead');
  const all=[...edge,...edge.map(([x,y,z])=>[-x,y,z]).reverse()].map(p=>at(...p));
  slab(g,m.frame,shrink(outlineOf(all,at(0,5,edge[0][2]+end)),u(.02)),{depth:u(.06),bevel:u(.02)});
  const [top,,low]=edge,z=y=>mix(low[2],top[2],(y-low[1])/(top[1]-low[1]))-end*.09;
  const rise=y=>mix(low[1],top[1],y);
  for(let i=-4;i<=4;i++) {
    const x=i*.3,t=Math.abs(x)>1.05?.62:.94;
    bar(g,m.bearing,at(x,rise(.04),z(rise(.04))),at(x,rise(t),z(rise(t))),u(.1),u(.12),2,[0,0,1]);
  }
  for(const t of [.3,.66])bar(g,m.frame,at(-1.5,rise(t),z(rise(t))-end*.05),at(1.5,rise(t),z(rise(t))-end*.05),u(.09),u(.1),2,[0,0,1]);
  for(const s of sides) {
    cylinder(g,m.edge,at(s*.75,rise(.5),z(rise(.5))-end*.14),u(.2),u(.16),'z',u(.2),24);
    cylinder(g,m.under,at(s*.75,rise(.5),z(rise(.5))-end*.23),u(.14),u(.03),'z',u(.14),20);
    tube(g,m.copper,[at(s*.75,rise(.62),z(rise(.62))-end*.16),at(s*.5,rise(.82),z(rise(.82))-end*.2),at(s*.2,rise(.8),z(rise(.8))-end*.2),at(s*.12,rise(.3),z(rise(.3))-end*.18)],u(.045),false,8);
    tube(g,m.gun,[at(s*1.2,rise(.1),z(rise(.1))-end*.16),at(s*1.3,rise(.5),z(rise(.5))-end*.18),at(s*1.0,rise(.7),z(rise(.7))-end*.18)],u(.05),false,8);
  }
}

// Thin joints drawn on a plate. The first name in a list is where it starts.
function joints(g,m,s,lines) {
  const h=group(g,'Plate joints');
  for(const line of lines)for(let i=1;i<line.length;i++) {
    const n=4,at=t=>s.at(mix(line[i-1][0],line[i][0],t),mix(line[i-1][1],line[i][1],t),1);
    tube(h,m.black,Array.from({length:n+1},(_,k)=>at(k/n)),1.3,false,6,1);
  }
  flat(h);
}

export function bowFittings(w,m,{roof,fold,sill},torn) {
  const g=group(w,'Bow fittings');
  // The side is one plate from the cab to the lower rear corner. It carries
  // a hatch, the crest and three joints, and no fitting stands on it.
  const side=wall(sill[0],sill[2],fold[2],fold[0],[1,.4,0],.022);
  joints(g,m,side,[torn?[[.44,.33],[.02,.1]]:[[.99,.62],[.02,.1]],[[.3,.25],[.27,.98]],...(torn?[]:[[[.68,.45],[.66,.98]]])]);
  red(g,m,side,[[0,.14,1],[.16,.36,1],[.25,.62,1],[.24,1],[0,1]],{seed:2,ragged:18});
  if(!torn)crest(g,m,side,.56,.72,36);
  // Low on the plate, right behind the ball gun: a dark sloped window in a
  // steel frame.
  const pane=(k,mat,lift)=>{
    const mid=[.735,.3],ring=[[.64,.12],[.86,.12],[.8,.47],[.64,.47]].map(([a,b])=>side.at(mix(mid[0],a,k),mix(mid[1],b,k),0));
    slab(g,mat,outlineOf(ring,at(0,4.4,2.6)),{depth:u(.03),bevel:u(.008),lift:u(lift),float:.25});
  };
  pane(1.12,m.under,.012);pane(1,m.window,.03);
  // Short dark slots hang in the apron under the front edge.
  const apron=wall([1.86,3.52,5.62],[2.24,3.52,3.6],[2.36,4.2,3.6],[2.0,4.2,5.72],[1,0,0],.125);
  for(let i=0;i<6;i++)plate(g,m.black,apron,[.06+i*.07,.095+i*.07,.32,.8],3,{gap:.05,n:1,m:1});
  // Four small running lights above the slots.
  if(!torn)for(let i=0;i<4;i++)plate(g,m.light,apron,[.1+i*.09,.125+i*.09,.86,.95],4,{gap:.05,n:1,m:1});
  const upper=wall(fold[0],fold[1],roof[1],roof[0],[.6,1,0],.022);
  red(g,m,upper,[[0,0],[.5,0,1],[.4,1],[0,1]],{seed:3,ragged:15});
  red(g,m,upper,[[.4,.88,1],[1,.86],[1,1],[.4,1]],{seed:4,ragged:6,thin:true});
  const fore=wall(fold[1],fold[2],roof[2],roof[1],[.6,1,.2],.022);
  red(g,m,fore,[[0,.86,1],[1,.8],[1,1],[0,1]],{seed:5,ragged:6,thin:true});
  // Four slots in one brown panel right behind the ball.
  const vents=group(g,'Louver panel');
  plate(vents,m.brown,fore,[.44,.68,.14,.7],1.6,{gap:.1,n:2,m:2});
  for(let i=0;i<4;i++)plate(vents,m.black,fore,[.47+i*.052,.5+i*.052,.22,.62],2.4,{gap:.05,n:1,m:1});
  flat(vents);
  // Roof hatch beside the gun collar.
  const top=wall(roof[0],lerp(roof[0],roof[1],.4),[.3,6.12,.9],[.3,6.26,.12],[0,1,0],.022);
  access(g,m,top,[.14,.86,.14,.86],m.skin);
}

export function sternFittings(w,m,{roof,fold,sill},torn,open,lid) {
  const g=group(w,'Stern fittings');
  // u runs aft on this half.
  const side=wall(sill[0],sill[1],fold[1],fold[0],[1,.4,0],.022);
  outline(g,m,side,[.08,.38,.13,.93],8,11);
  outline(g,m,side,[.4,.7,.13,.93],8,15);
  if(!torn)joints(g,m,side,[[[.8,.04],[.8,.97]]]);
  const aft=wall(sill[1],sill[2],fold[2],fold[1],[1,.4,-.2],.022);
  joints(g,m,aft,[[[.0,.3],[.97,.55]]]);
  red(g,m,aft,[[.05,.5,1],[.9,.6],[.9,.88,1],[.05,.8]],{seed:7,ragged:3.2,chips:.12,wear:.2});
  const upper=wall(fold[0],fold[1],roof[1],roof[0],[.6,1,0],.022);
  // Red follows the front edge of the block, then runs back along the top.
  red(lid??g,m,upper,[[0,0],[.16,0,1],[.12,.8,1],[.6,.86,1],[.62,1],[0,1]],{seed:6,ragged:9,thin:true});
  // Paired roof hatches on the flat of the block.
  const top=wall([1.3,6.56,-2.3],[1.28,6.53,-3.5],[.16,6.53,-3.5],[.16,6.56,-2.3],[0,1,0],.022);
  if(!open)access(g,m,top,[.08,.92,.1,.9],m.skin);
  const back=wall([1.26,6.44,-4.85],[1.14,5.5,-6.75],[.12,5.5,-6.75],[.12,6.44,-4.85],[0,1,-.5],.022);
  louvers(g,m,back,[.06,.4,.1,.6],8);
  // Red closes the tail on both sides of the grille.
  const rear=wall([1.4,6.52,-4.7],[1.06,4.86,-8.02],[.47,4.86,-8.02],[.62,6.52,-4.7],[0,1,-.5],.022);
  red(g,m,rear,[[.62,0,1],[.97,0],[.97,1],[.7,1,1]],{seed:26,ragged:15,chips:.4});
  const stack=group(g,'Exhaust stack',at(1.02,6.57,-4.1));
  // The stacks blow back over the slope.
  stack.userData.cause={soot:1,drag:[0,-.45,-1],reach:3.1,width:.34};
  for(const z of [-.2,.2]) {
    cylinder(stack,m.heat,at(0,.08,z),u(.13),u(.3),'y',u(.12),20);
    cylinder(stack,m.recess,at(0,.232,z),u(.09),u(.01),'y',u(.09),16);
    ring(stack,m.rubbed,at(0,.22,z),u(.12),u(.02),'y',20);
  }
}

// Slats over the engine, sunk into the middle of the sloping back.
export function engineGrille(h,m,roof) {
  const g=group(h,'Engine grille'),[,top,low]=roof,p=(x,t,d)=>{
    const [,y,z]=lerp(top,low,t),n=[0,.894,-.447];return at(x,y+n[1]*d,z+n[2]*d);
  };
  const field=(a,b,w,v,lift,mat,depth)=>slab(g,mat,outlineOf([p(w,a,0),p(v,b,0),p(-v,b,0),p(-w,a,0)],at(0,4,-6)),{depth:u(depth),bevel:u(.01),lift:u(lift)});
  field(.1,.74,.5,.42,.034,m.black,.012);
  for(let i=0;i<15;i++) {
    const t=.125+i*.0415,w=mix(.49,.42,t);
    bar(g,m.bearing,p(-w,t,.06),p(w,t,.06),u(.075),u(.05),2,[0,.6,-.8]);
  }
  for(const s of sides)bar(g,m.edge,p(s*.5,.09,.07),p(s*.43,.75,.07),u(.07),u(.09),2,[0,.9,-.45]);
  for(const [t,w] of [[.09,.5],[.75,.43]])bar(g,m.edge,p(-w,t,.07),p(w,t,.07),u(.07),u(.09),2,[0,.9,-.45]);
}

// Troop ramp in the tail. Hinges below, two locking arms and lamps.
export function tailRamp(h,m,tail) {
  const g=group(h,'Troop ramp'),inner=shrink(tail,u(.1));
  slab(g,m.black,inner,{depth:u(.02),bevel:u(.005),lift:u(.02)});
  const leaf=shrink(tail,u(.13));
  slab(g,m.edge,leaf,{depth:u(.09),bevel:u(.02),lift:u(.02)});
  const s=faceOf([[-.9,3.76,-8.16],[.9,3.76,-8.16],[.9,4.76,-8.04],[-.9,4.76,-8.04]].map(p=>at(...p)),[0,0,-1],u(.12));
  for(const x of [.14,.86])plate(g,m.under,s,[x-.05,x+.05,.12,.9],5);
  for(let i=0;i<4;i++)plate(g,m.under,s,[.27,.73,.16+i*.09,.2+i*.09],3);
  louvers(g,m,s,[.3,.7,.6,.86],4,false);
  for(const x of sides) {
    port(g,m,at(x*.78,3.5,-8.1),u(.07),x>0?m.amber:m.hot,'-z',m.edge);
    cylinder(g,m.bearing,at(x*.6,3.64,-8.2),u(.09),u(.34),'x',u(.09),18);
  }
}

// Machinery under the belly: tanks, pipes and a grille. All of it is dark.
export function keelFittings(h,m,end) {
  const g=group(h,'Keel machinery'),z=v=>end>0?v:-2.7-v;
  for(const s of sides) {
    cylinder(g,m.bearing,at(s*.98,3.16,z(1.4)),u(.17),u(1.5),'z',u(.17),20);
    for(const k of [.8,1.4,2.0])cylinder(g,m.under,at(s*.98,3.16,z(k)),u(.2),u(.12),'z',u(.2),20);
    tube(g,m.gun,[at(s*.7,2.7,z(.5)),at(s*.72,2.6,z(1.0)),at(s*.7,2.6,z(1.8)),at(s*.5,2.72,z(2.2))],u(.05),false,8);
  }
  for(let i=0;i<6;i++)box(g,m.bearing,at(0,2.69,z(.7+i*.24)),at(.86,.07,.1),u(.015));
}

export function sleeveFittings(h,m,y) {
  const g=group(h,'Drive machinery');
  for(const s of sides) {
    for(let i=0;i<16;i++) {
      const a=Math.PI*2*i/16;
      box(g,m.edge,at(s*1.36,y+.79*Math.cos(a),.79*Math.sin(a)),at(.34,.07,.12),u(.012),[a,0,0]);
    }
    for(const d of sides) {
      const x=s*1.02;
      strut(g,m,at(x,y-.62,d*.3),at(s*1.18,-.86,d*1.36),u(.1),.4,m.bearing);
      tube(g,m.gun,[at(x,y+.5,d*.5),at(s*1.2,y+.72,d*.95),at(s*1.18,y+.5,d*1.3),at(s*1.0,y+.34,d*1.6)],u(.065),false,10);
      tube(g,m.gun,[at(x,y-.2,d*.7),at(s*1.25,y-.36,d*1.0),at(s*1.22,y-.7,d*1.35),at(s*1.0,y-.8,d*1.6)],u(.05),false,8);
      tube(g,m.copper??m.bearing,[at(s*.7,y+.86,d*.35),at(s*.86,y+.98,d*.75),at(s*.84,y+.92,d*1.2)],u(.04),false,8);
    }
  }
}

// Window bars, sill step with a low rail, roof periscope and side vents.
export function cabFittings(h,m,torn=false) {
  const g=group(h,'Cab fittings');
  for(const x of torn?[-1]:sides) {
    const s=faceOf([[x*.54,3.62,3.4],[x*.54,3.62,6.5],[x*.54,6.3,6.5],[x*.54,6.3,3.4]].map(p=>at(...p)),[x,0,0],u(.004));
    const on=([z,y],rough)=>[(z-3.4)/3.1,(y-3.62)/2.68,rough];
    // A broad worn band follows all three sides of the window. Then comes
    // bare bone, and a second patch that fades toward the back of the roof.
    const [A,B,C]=cabWindow,[a,b,c]=[[4.8,6.13],[6.25,6.2],[6.45,4.2]];
    for(const [p,q,r,t,seed] of [[a,b,B,A,40],[b,c,C,B,43],[c,a,A,C,46]])
      patch(g,m.worn,m.skin,s,[on(p,1),on(q),on(r),on(t)],{seed:seed+x,ragged:5,step:6,chips:.5,wear:.5,lift:1.2});
    red(g,m,s,[on([4.62,6.06]),on([4.5,5.62],1),on([3.85,5.5],1),on([3.7,5.78])],{seed:8+x,ragged:7,wear:.8,thin:true});
    if(torn)continue;
    // Red corners on the front, and a roof that is red only at the front.
    const f=faceOf([[x*.49,4.3,6.52],[x*.02,4.3,6.52],[x*.02,6.26,6.3],[x*.49,6.26,6.3]].map(p=>at(...p)),[0,0,1],u(.092));
    red(g,m,f,[[0,.45],[.13,.55,1],[.25,.985],[0,.985]],{seed:21+x,ragged:2.5,step:6,chips:.5,thin:true});
    const r=faceOf([[x*.5,6.3,5.3],[x*.5,6.26,6.3],[x*0,6.26,6.3],[x*0,6.3,5.3]].map(p=>at(...p)),[0,1,0],u(.082));
    red(g,m,r,[[.14,0],[.99,0],[.99,1],[.24,1,1]],{seed:31+x,ragged:9,step:6,chips:.6});
  }
  if(torn)return;
  // Two pairs of work lamps flank the foot of the cab, as on the studies.
  for(const x of sides) {
    const lamp=group(g,'Work lamp',at(x*.72,4.62,6.3));
    box(lamp,m.under,at(0,0,-.02),at(.36,.24,.3),u(.03));
    for(const d of sides) {
      cylinder(lamp,m.bearing,at(d*.085,0,.12),u(.082),u(.1),'z',u(.082),20);
      cylinder(lamp,m.light,at(d*.085,0,.175),u(.066),u(.02),'z',u(.06),18);
    }
    box(lamp,m.edge,at(0,.14,.04),at(.4,.035,.36),u(.01));
  }
  const step=group(g,'Entry step',at(0,4.12,6.62));
  box(step,m.under,[0,0,0],at(1.06,.08,.4),u(.02));
  for(let i=-3;i<=3;i++)box(step,m.rubbed,at(i*.14,.05,0),at(.05,.03,.34),u(.006));
  for(const x of sides) {
    const post=at(x*.5,.0,.16);
    tube(step,m.rubbed,[post,at(x*.5,.3,.18),at(x*.46,.5,.18),at(x*.2,.42,.2),at(0,.36,.2)],u(.022),false,8);
    bar(step,m.bearing,at(x*.24,.03,.18),at(x*.24,.42,.19),u(.03),u(.03),1);
    cylinder(g,m.gun,at(x*.34,6.5,5.4),u(.016),u(.4),'y',u(.01),8);
  }
  cylinder(g,m.bearing,at(0,6.42,5.72),u(.13),u(.16),'y',u(.12),20);
  box(g,m.edge,at(0,6.54,5.74),at(.24,.12,.2),u(.02));
  box(g,m.window,at(0,6.54,5.845),at(.16,.06,.02),u(.004));
}

// Dark collar and one bright ring around a ball gun, in the seat's own frame.
export function ballCollar(seat,m,r) {
  const g=group(seat,'Ball collar');
  ring(g,m.edge,[0,0,-u(.03)],u(r*1.07),u(.07),'z',40);
  ring(g,m.black,[0,0,u(.03)],u(r*1.005),u(.02),'z',40);
}
