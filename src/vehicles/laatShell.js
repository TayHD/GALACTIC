import {box,cylinder,group,tube,surface as patchwork,sides,through,mix,clamp} from '../model/geometry.js';
import {rivet} from './chassis.js';
import {lap as plate,lapGrid as plates} from './lapped.js';
import {vent} from '../machines/hardware.js';
import {ridge,apronWidth} from './laatCockpit.js';

// These sections are sampled so that du x dv points into the ship. Wind the
// faces the other way. An inside-out hull hides under two sided studio
// shading, then turns nearly black when its exposure is baked.
const surface=(g,mat,nu,nv,fn,o={})=>patchwork(g,mat,nu,nv,fn,{...o,reverse:!o.reverse});
const lap=(g,mat,fn,cell,o={})=>plate(g,mat,fn,cell,{...o,reverse:true});
const lapGrid=(g,fn,us,vs,pick,o={})=>plates(g,fn,us,vs,pick,{...o,reverse:true});

const path=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n));
const line=(h,m,fn,r=1,n=36)=>tube(h,m,path(n,fn),r,false,6,1);
const turn=.32;
const shoulderZ=524;
const angle=u=>Math.max(0,(u-turn)/(1-turn))*Math.PI/2;
const eased=x=>x*x*(3-2*x);

// Transverse frames through the round lower lobe. Each point describes
// tangent width, height, station at the door jamb and centerline station.
// Continue the tangent into the rounded cheek with an elliptic waterline.
const lower=[
  [96,4,244,628],[116,6,244,645],[138,14,244,664],[152,28,246,676],
  [161,49,247,683],[164,71,248,684],[156,105,249,684],
  [141,146,251,684],[126,192,253,684],[111,232,255,684]
];
function waterline(u,v) {
  const [w,y,start,end]=through(lower,v/9);
  const a=angle(u),c=Math.cos(a),s=Math.sin(a);
  const t=clamp(u/turn);
  const z=u<=turn?mix(start,shoulderZ,t)+t*t*(t-1)*((end-shoulderZ)*turn/(1-turn)*Math.PI/2-shoulderZ+start):
    shoulderZ+(end-shoulderZ)*s;
  const taper=.172+.262*eased(clamp((v-5)/3));
  const bow=c/Math.sqrt(1-.905*s*s*eased(clamp((v-6.58)/1.42)));
  return [w*(1-taper*eased(t))*bow,y-1.8*eased(t),z];
}

// The upper cabin narrows above a distinct lower lobe. The narrow
// forepeak carries the coaming all the way forward to the splitter.
function shoulder(u,t) {
  const p=waterline(u,8);
  const a=angle(u);
  const z=u<=turn?mix(246,shoulderZ,u/turn):shoulderZ+(686-shoulderZ)*Math.sin(a);
  const w=apronWidth(z);
  const top=ridge(z);
  const [x,y,start]=p;
  const d=top-y;
  const curve=[
    waterline(u,7),p,
    [mix(w,x,.872),y+d*.11,mix(start,z,.14)],
    [mix(w,x,.774),y+d*.287,mix(start,z,.38)],
    [mix(w,x,.699),y+d*.523,mix(start,z,.562)],
    [mix(w,x,.627),y+d*.754,mix(start,z,.753)],
    [mix(w,x,.509),y+d*.906,mix(start,z,.886)],
    [mix(w,x,.306),top-3,mix(start,z,.957)],
    [w,top,z],[w*.678,top+.94,z]
  ];
  return through(curve,(1+t*7)/9);
}

// Outward displacement for lap seams. Lift along the real surface normal
// instead of a single world direction, including underneath the keel.
function displaced(fn,u,v,d) {
  const p=fn(u,v);
  const a=fn(clamp(u-.00025),v),b=fn(clamp(u+.00025),v);
  const c=fn(u,v-.00025),e=fn(u,v+.00025);
  const [x,y,z]=b.map((n,i)=>n-a[i]);
  const [i,j,k]=e.map((n,l)=>n-c[l]);
  const n=[j*z-k*y,k*x-i*z,i*y-j*x];
  const r=Math.max(1e-12,Math.hypot(...n));
  return p.map((f,l)=>f+d*n[l]/r);
}
const low=(u,v,d)=>displaced(waterline,u,v,d);
const upper=(u,v,d)=>displaced(shoulder,u,v,d);

// Coordinates on the cheek, clockwise from the aft upper corner.
// The wide bottom lip pulls back under the spherical mount. A second
// continuous rim rolls into the dark seat behind the gun.
const mouth=[
  [.515,5.62],[.603,6.24],[.708,6.49],[.784,6.32],[.855,5.78],
  [.883,5.04],[.886,4.17],[.858,3.39],[.802,2.82],
  [.728,2.56],[.646,2.37],[.561,2.29],[.482,2.48],
  [.433,2.98],[.428,3.77],[.463,4.71]
];
const curve=[mouth.at(-1),...mouth,...mouth.slice(0,2)];
const square=[[turn,8],[1,8],[1,0],[turn,0],[turn,8]];
const edge=t=>through(curve,(1+16*t)/18);
const outer=(t,v)=>{
  const [u,w]=edge(t);
  const [x,y]=through(square,t,0);
  return [mix(u,x,v),mix(w,y,v)];
};
const sweep=.617;
export const mount=[68,67,632];
function opening(h,m) {
  surface(h,m.skin,128,20,(u,v)=>waterline(...outer(u,v)),{wrap:true});
  const lip=(u,v)=>{
    const p=low(...outer(u,0),.28);
    const x=(p[0]-mount[0])*Math.cos(sweep)-(p[2]-mount[2])*Math.sin(sweep);
    const y=p[1]-mount[1];
    const a=Math.atan2(y,x);
    const [r,d]=through([[40,-14],[41,-12],[42,-10],[44,-8]],v);
    const b=[mount[0]+r*Math.cos(a)*Math.cos(sweep)+d*Math.sin(sweep),mount[1]+r*Math.sin(a),
      mount[2]-r*Math.cos(a)*Math.sin(sweep)+d*Math.cos(sweep)];
    const roll=4.7*Math.sin(v*Math.PI);
    return p.map((n,i)=>mix(b[i],n,v)+[Math.sin(sweep),0,Math.cos(sweep)][i]*roll);
  };
  surface(h,m.under,128,8,lip,{wrap:true});
  surface(h,m.skin,128,4,(u,v)=>low(...outer(u,v*.128),1.49),{wrap:true});
  surface(h,m.edge,128,6,(u,v)=>lip(u,.89+.11*v),{wrap:true});
  line(h,m.trim,t=>low(...edge(t),1.6),2.2,128);
  line(h,m.bearing,t=>low(...outer(t,.132),1.1),.98,128);
  // A swept green chevron follows the chine and curls down the bow.
  // Both halves turn in under the vertical splitter. Leave an ivory
  // margin above the chin gun instead of painting the gun surround.
  const flash=[[.365,4.43,.441,7.41],[.46,5.48,.495,7.45],[.544,6.32,.588,7.35],
    [.628,6.683,.669,7.259],[.721,6.768,.739,7.211],[.799,6.549,.812,7.18],
    [.86,6.232,.863,7.18],[.901,5.62,.902,7.19],[.927,4.2,.927,7.21]];
  surface(h,m.olive,44,13,(u,v)=>{
    const [a,b,c,d]=through(flash,u);
    return low(mix(a,c,v),mix(b,d,v),1.35);
  });
  surface(h,m.olive,12,24,(u,v)=>low(.927+.073*u,mix(1.93,7.21+.065*u,v),1.35));
  surface(h,m.olive,9,11,(u,v)=>{
    const w=mix(1.93,4.2,v);
    return low(.927-u*(.0005+.0345*Math.sin(Math.PI*v)),w,1.35);
  },{reverse:true});
  for(let j=0;j<20;j++)rivet(h,m,low(...outer(j/20,.071),2.1),1.29);
}

// A through opening behind each observation ball. The two jambs and
// the arched lintel meet the shell at its true waterlines. Return them
// into the cross passage beneath the gunner's seat.
const hatch=[.052,.139];
const divide=4.54;
const lintel=u=>.117+.187*Math.sqrt(Math.max(0,1-(2*u-1)**2));
function passage(h,m) {
  const [a,b]=hatch;
  surface(h,m.skin,14,22,(u,v)=>waterline(mix(a,b,u),divide*v));
  surface(h,m.skin,44,28,(u,v)=>shoulder(mix(a,b,u),mix(lintel(u),1,v)));
  // The passage is transverse. Both halves meet at the center line.
  const jamb=(edge,side)=>{
    const lining=(u,v)=>{
      const [x,y,z]=edge(u);
      return [x*(1-v),y,z];
    };
    surface(h,m.under,32,4,lining,{reverse:side<0});
    surface(h,m.edge,32,4,(u,v)=>lining(u,v*.068),{reverse:side<0});
    line(h,m.trim,t=>edge(t),2.08,32);
    line(h,m.bearing,t=>lining(t,.078),1.47,32);
    for(const t of [.18,.5,.82])rivet(h,m,edge(t),1.96,'x',m.bearing);
  };
  for(const [u,s] of [[a,-1],[b,1]]) {
    jamb(t=>t<.8?waterline(u,mix(divide,8,t/.8)):shoulder(u,lintel(0)*(t-.8)/.2),s);
  }
  jamb(t=>shoulder(mix(a,b,t),lintel(t)),-1);
  jamb(t=>waterline(mix(a,b,t),divide),-1);
  for(const z of [306,323,340,357,374])box(h,m.deck,[65,59,z],[130,4,15],1.21);
  // Recessed side consoles and the hydraulic return on the forward
  // bulkhead. Tilt the fittings with the inboard face of the jamb.
  for(const side of sides) {
    const service=group(h,'Access console',[75,142,side>0?299:386],[side>0?.037:.021,side>0?0:Math.PI,0]);
    box(service,m.bearing,[0,0,1],[49,127,5],1.56);
    box(service,m.gun,[0,0,4],[42,116,4],1.25);
    vent(service,m,[0,29,7],34,41,6);
    box(service,m.under,[0,-22,7],[33,49,3],1.35);
    for(const x of [-9,9]) {
      cylinder(service,m.pin,[x,-21,11],4,42,'y',4,12);
      for(const y of [-41,-2])cylinder(service,m.bearing,[x,y,11],6,6,'y',6,12);
      tube(service,m.black,[[x,-44,11],[x,-51,12],[x,-57,9],[x,-63,1]],1.68,false,6,2);
    }
    for(const y of [-41,42])rivet(service,m,[20,y,7],1.55,'z');
    tube(service,m.edge,[[side*31,-22,0],[side*31,-21,9],[side*31,19,9],[side*31,20,0]],2.12,false,7,2);
  }
  // Caution bars bracket the observer's passage above the ball yoke.
  for(const [u,count] of [[.019,2],[.146,3]]) {
    for(let i=0;i<count;i++) {
      surface(h,m.warning,5,5,(t,v)=>upper(u+i*.012+.008*t+.004*v,.061+.064*v,1.59));
    }
    line(h,m.under,t=>upper(u+.012*count*t,.049,1.33),.88,8);
  }
}

function skins(h,m) {
  for(const [a,b,w] of [[0,hatch[0],8],[hatch[1],turn,28]]) {
    surface(h,m.skin,w,48,(u,v)=>waterline(mix(a,b,u),8*v));
  }
  passage(h,m);
  opening(h,m);
  for(const [a,b,w] of [[0,hatch[0],9],[hatch[1],1,82]]) {
    surface(h,m.skin,w,42,(u,v)=>shoulder(mix(a,b,u),v));
    line(h,m.edge,t=>upper(mix(a,b,t),.011,1),2.3,w);
  }
  // Keep the keel center flat and round into the beam at the two bilges.
  surface(h,m.skin,63,9,(u,v)=>{
    const p=waterline(u*.9997,0);
    return [p[0]*v,p[1]-.7*(1-v),p[2]];
  });
  // Lapped plates above and below the belt, broken by the passage. Each
  // one has its own edge. The narrow filler strips follow the door posts.
  const cheek=[.143,.246,.433,.571,.749,.861,.985];
  lapGrid(h,upper,cheek,[.05,.42,.775],(i,j)=>j===0&&(i===1||i===4)?m.patch:i===5?m.edge:m.skin,{lift:2.3,gap:1.4,n:12,m:12});
  lap(h,m.skin,upper,[.001,.049,.05,.775],{lift:2.3,gap:1.2,n:5,m:16});
  lap(h,m.edge,upper,[.056,.136,.33,.775],{lift:2.3,gap:1.2,n:7,m:12});
  lapGrid(h,low,[.143,.232,.318],[.5,2.3,4.9,7.9],(i,j)=>j===0?m.edge:m.skin,{lift:2.1,gap:1.3,n:7,m:12});
  lap(h,m.skin,low,[.001,.049,.5,7.9],{lift:2.1,gap:1.2,n:5,m:24});
  for(const u of cheek.slice(0,-1))for(const v of [.1,.37,.47,.72])rivet(h,m,upper(u+.011,v,2.6),2,'x');
  const sill=u=>.795+.125*(1-eased(clamp(u/.124)))+.069*eased(clamp((u-.74)/.19));
  surface(h,m.panel,98,13,(u,v)=>upper(u,mix(sill(u),1,v),1.34));
  line(h,m.oxide,t=>upper(t,sill(t),1.76),1.32,98);
  // Raised catches hold the two service panels below the cockpit seals.
  for(const u of [.187,.409]) {
    const port=(a,b,d)=>upper(u+.145*a,.209+.572*b,d);
    const corner=[[0,.11],[.057,0],[.925,0],[1,.107],[1,.938],
      [.823,.938],[.731,.822],[.408,.822],[.298,.938],[0,.938],[0,.11]];
    line(h,m.edge,t=>port(...through(corner,t,.1),2.9),1.5,62);
    for(const [mat,w,d] of [[m.under,1,1.6],[m.edge,.896,2.87]]) {
      surface(h,mat,10,5,(x,y)=>port(.45+(x-.5)*.36*w,.081+(y-.5)*.156*w,d+1.6));
    }
    for(const a of [.061,.937])rivet(h,m,port(a,.746,1.73),1.74,'x');
  }
}

// Equipment follows the rolled flank. The front door jamb descends
// past the belt, curling under the forward deck at its lower end.
function service(h,m) {
  const pos=(a,t,d)=>{
    if(t<.64)return low(a,.81+t*7.19/.64,d);
    return upper(a,(t-.64)*1.43,d);
  };
  const panelPoint=(a,t,d)=>pos(.201+.082*a,.503+t*.094,d);
  for(const [mat,w,d] of [[m.edge,1.16,2.9],[m.under,1,3.9],[m.gun,.867,4.9]]) {
    surface(h,mat,13,8,(u,v)=>panelPoint(.5+(u-.5)*w,.5+(v-.5)*w,d));
  }
  for(let j=0;j<9;j++)line(h,m.trim,v=>panelPoint(.09+j*.103,v,6),2,9);
  for(const s of sides)line(h,m.edge,u=>panelPoint(u,s*.55+.5,4.37),1.8,12);
  for(const i of [0,1,2,3]) {
    const u=.318+i*.012;
    line(h,m.under,t=>upper(u+t*.006,.088+.091*t,1.22),1.8,11);
  }
}

export function bowHalf(h,m) {
  skins(h,m);
  service(h,m);
}

export const roofJoint=(v,u=0)=>{
  if(v<=.772)return shoulder(u,(3+4*v/.772)/7);
  const [x,y,z]=shoulder(u,1);
  return [x*(1-v)/.228,y,z];
};
