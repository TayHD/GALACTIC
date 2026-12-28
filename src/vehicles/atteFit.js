import {group,box,cylinder,ring,tube,sides,mix} from '../model/geometry.js';
import {bar,port,strut} from '../machines/hardware.js';
import {rivet} from './chassis.js';
import {faceOf,louvers,openBay,plate,rail,screws} from './dress.js';
import {outlineOf,shrink,slab} from './slab.js';
import {at,u} from './atteFrame.js';

// Fittings of the AT-TE hull. Each large plate gets one group of parts near
// an edge and stays quiet everywhere else.
// Thin covers cast no baked shade. The far version drops them, and the
// plate below must not keep a dark patch where they were.
export function flat(o) {
  o.traverse(q=>{if(q.isMesh)q.userData.flat=true;});
  return o;
}
const lerp=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t));
// Quad face with u along the hull and v from the lower line to the upper.
const wall=(low0,low1,high1,high0,out,lift)=>faceOf([low0,low1,high1,high0].map(p=>at(...p)),out,u(lift));
function seam(g,m,s,a,b,w=.012) {
  // A dark inlaid joint. It ends short of the plate's own edge.
  const across=a[0]===b[0]?[w/s.wide*117,0]:[0,w/s.tall*117];
  plate(g,m.black,s,[a[0]-across[0],b[0]+across[0],a[1]-across[1],b[1]+across[1]],.5,{gap:.05,n:2,m:2});
}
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
function bolts(g,m,s,a,b,n,r=2.2) {
  for(let i=0;i<n;i++)rivet(g,m,s.at(mix(a[0],b[0],i/(n-1)),mix(a[1],b[1],i/(n-1)),.6),r,'x');
}

// A long painted band that lies on a plate, and dirt drawn down by rain.
function band(g,m,s,cell) {
  const h=group(g,'Painted band');
  plate(h,m.band,s,cell,1.1,{gap:.1,n:4,m:2});
  flat(h);
}
function streaks(parent,m,s,[u0,u1],v,runs,mat=m.runoff) {
  const g=group(parent,'Rain streaks');
  runs.forEach(([t,w,drop],i)=>{
    const c=mix(u0,u1,t);
    for(let k=0;k<2;k++)plate(g,mat,s,[c-w*(1-k*.5),c+w*(1-k*.5),v-drop*(k?1:.55),v-(k?drop*.5:0)],.8+i*.05+k*.03,{gap:.05,n:1,m:1});
  });
  flat(g);
}
// Our own unit mark: a notched square over two short bars.
function mark(g,m,s,u0,v0,k) {
  const w=k*s.tall/s.wide,at=(a,b,c,d)=>plate(g,m.band,s,[u0+a*w,u0+b*w,v0+c*k,v0+d*k],1.3,{gap:.05,n:1,m:1});
  at(0,1,.82,1);at(0,.2,.42,.82);at(.8,1,.42,.82);at(.4,.6,.5,.7);at(0,.44,.18,.32);at(.56,1,.18,.32);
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

export function bowFittings(w,m,{roof,fold,sill}) {
  const g=group(w,'Bow fittings');
  const side=wall(sill[0],sill[1],fold[1],fold[0],[1,.4,0],.142);
  bolts(g,m,side,[.05,.07],[.95,.07],14);
  // The band runs the whole length of the hull just above the sill.
  band(g,m,side,[.008,.992,.1,.3]);
  streaks(g,m,side,[.16,.8],.1,[[.1,.008,.07],[.5,.012,.085],[.86,.007,.06]]);
  const cheek=wall(sill[1],sill[2],fold[2],fold[1],[1,.4,.2],.142);
  band(g,m,cheek,[.008,.9,.1,.3]);
  louvers(g,m,cheek,[.27,.47,.34,.72],6);
  streaks(g,m,cheek,[.27,.47],.34,[[.2,.012,.16],[.55,.018,.2],[.85,.01,.12]],m.heat);
  bolts(g,m,cheek,[.05,.07],[.95,.07],12);
  access(g,m,cheek,[.55,.72,.34,.72],m.patch);
  const upper=wall(fold[0],fold[1],roof[1],roof[0],[.6,1,0],.112);
  rail(g,{...m,bearing:m.rubbed},upper,[.1,.82],[.42,.82],8);
  access(g,m,upper,[.62,.86,.26,.74],m.skin);
  streaks(g,m,upper,[.62,.86],.26,[[.2,.01,.18],[.7,.014,.22]]);
  const fore=wall(fold[1],fold[2],roof[2],roof[1],[.6,1,.2],.112);
  seam(g,m,fore,[.34,.1],[.34,.9]);
  louvers(g,m,fore,[.42,.62,.24,.72],5,false);
  // Roof hatch beside the gun collar.
  const top=wall(roof[0],lerp(roof[0],roof[1],.4),[.3,6.12,.9],[.3,6.26,.12],[0,1,0],.112);
  access(g,m,top,[.14,.86,.14,.86],m.skin);
}

export function sternFittings(w,m,{roof,fold,sill}) {
  const g=group(w,'Stern fittings');
  // u runs aft on this half.
  const side=wall(sill[0],sill[1],fold[1],fold[0],[1,.4,0],.142);
  bolts(g,m,side,[.05,.07],[.95,.07],14);
  band(g,m,side,[.008,.992,.1,.3]);
  openBay(g,m,side,[.77,.93,.32,.8]);
  streaks(g,m,side,[.77,.93],.32,[[.25,.01,.17],[.7,.014,.2]]);
  const aft=wall(sill[1],sill[2],fold[2],fold[1],[1,.4,-.2],.142);
  band(g,m,aft,[.008,.8,.1,.3]);
  louvers(g,m,aft,[.3,.62,.34,.66],9);
  streaks(g,m,aft,[.3,.62],.34,[[.12,.01,.18],[.4,.016,.22],[.78,.012,.15]],m.heat);
  mark(g,m,aft,.05,.38,.42);
  bolts(g,m,aft,[.05,.07],[.95,.07],12);
  const upper=wall(fold[0],fold[1],roof[1],roof[0],[.6,1,0],.112);
  rail(g,{...m,bearing:m.rubbed},upper,[.14,.8],[.5,.8],8);
  louvers(g,m,upper,[.62,.88,.3,.78],7);
  streaks(g,m,upper,[.62,.88],.3,[[.2,.01,.2],[.6,.015,.26]],m.heat);
  const slope=wall(fold[1],fold[2],roof[2],roof[1],[.6,1,-.4],.112);
  access(g,m,slope,[.14,.36,.24,.76],m.skin);
  // Paired roof hatches on the flat of the block.
  const top=wall([1.3,6.56,-2.3],[1.28,6.53,-3.5],[.16,6.53,-3.5],[.16,6.56,-2.3],[0,1,0],.132);
  access(g,m,top,[.08,.92,.1,.9],m.skin);
  const back=wall([1.26,6.44,-4.85],[1.14,5.5,-6.75],[.12,5.5,-6.75],[.12,6.44,-4.85],[0,1,-.5],.112);
  louvers(g,m,back,[.06,.4,.1,.6],8);
  // One band down the middle of the long sloped back.
  const spine=wall([.44,6.46,-4.82],[.32,5.02,-7.72],[0,5.02,-7.72],[0,6.46,-4.82],[0,1,-.5],.112);
  band(g,m,spine,[.02,.98,.12,1]);
  const stack=group(g,'Exhaust stack',at(1.02,6.68,-4.1));
  for(const z of [-.2,.2]) {
    cylinder(stack,m.heat,at(0,.08,z),u(.13),u(.3),'y',u(.12),20);
    cylinder(stack,m.recess,at(0,.232,z),u(.09),u(.01),'y',u(.09),16);
    ring(stack,m.rubbed,at(0,.22,z),u(.12),u(.02),'y',20);
  }
}

// Troop ramp in the tail. Hinges below, two locking arms and lamps.
export function tailRamp(h,m,tail) {
  const g=group(h,'Troop ramp'),inner=shrink(tail,u(.1));
  slab(g,m.black,inner,{depth:u(.02),bevel:u(.005),lift:u(.1)});
  const leaf=shrink(tail,u(.13));
  slab(g,m.edge,leaf,{depth:u(.09),bevel:u(.02),lift:u(.1)});
  const s=faceOf([[-.9,3.76,-8.16],[.9,3.76,-8.16],[.9,4.76,-8.04],[-.9,4.76,-8.04]].map(p=>at(...p)),[0,0,-1],u(.2));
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
export function cabFittings(h,m,face) {
  const g=group(h,'Cab fittings');
  const s=faceOf([[-.35,4.46,6.51],[.35,4.46,6.51],[.35,6.1,6.32],[-.35,6.1,6.32]].map(p=>at(...p)),[0,0,1],u(.1));
  for(const v of [.32,.66])plate(g,m.under,s,[0,1,v-.012,v+.012],5);
  const step=group(g,'Entry step',at(0,4.12,6.62));
  box(step,m.under,[0,0,0],at(1.06,.08,.4),u(.02));
  for(let i=-3;i<=3;i++)box(step,m.rubbed,at(i*.14,.05,0),at(.05,.03,.34),u(.006));
  for(const x of sides) {
    const post=at(x*.5,.0,.16);
    tube(step,m.rubbed,[post,at(x*.5,.3,.18),at(x*.46,.5,.18),at(x*.2,.42,.2),at(0,.36,.2)],u(.022),false,8);
    bar(step,m.bearing,at(x*.24,.03,.18),at(x*.24,.42,.19),u(.03),u(.03),1);
    const vent=faceOf([[x*.54,4.4,5.2],[x*.54,4.4,6.1],[x*.54,5.2,6.0],[x*.54,5.2,5.0]].map(p=>at(...p)),[x,0,0],u(.05));
    louvers(g,m,vent,[.1,.9,.1,.8],6);
    cylinder(g,m.gun,at(x*.34,6.5,5.4),u(.016),u(.4),'y',u(.01),8);
  }
  cylinder(g,m.bearing,at(0,6.42,5.72),u(.13),u(.16),'y',u(.12),20);
  box(g,m.edge,at(0,6.54,5.74),at(.24,.12,.2),u(.02));
  box(g,m.window,at(0,6.54,5.845),at(.16,.06,.02),u(.004));
}

// Collar of clamps around a ball gun seat, in the seat's own frame.
export function ballCollar(seat,m,r) {
  const g=group(seat,'Clamp collar');
  ring(g,m.edge,[0,0,0],u(r*1.02),u(.045),'z',36);
  for(let i=0;i<8;i++) {
    const a=Math.PI*2*(i+.5)/8,h=group(g,'Clamp',[0,0,0],[0,0,a]);
    box(h,m.under,[0,u(r*1.05),0],at(.12,.12,.12),u(.015));
  }
}
