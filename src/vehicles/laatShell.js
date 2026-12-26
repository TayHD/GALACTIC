import {tube,surface,sides,through,mix,clamp} from '../model/geometry.js';
import {rivet} from './chassis.js';
import {ridge,apronWidth} from './laatCockpit.js';

const path=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n));
const line=(h,m,fn,r=1,n=36)=>tube(h,m,path(n,fn),r,false,6,1);
const turn=.32;
const shoulderZ=554;
const angle=u=>Math.max(0,(u-turn)/(1-turn))*Math.PI/2;
const eased=x=>x*x*(3-2*x);

// Transverse frames through the round lower lobe. Each point describes
// tangent width, height, station at the door jamb and centerline station.
// Continue the tangent into the rounded cheek with an elliptic waterline.
const lower=[
  [106,15,245,716],[134,18,245,755],[162,30,246,776],[179,48,250,785],
  [192,74,260,788],[198,106,270,790],[197,141,280,790],
  [187,178,294,791],[173,224,310,793],[160,265,326,794]
];
function waterline(u,v) {
  const [w,y,start,end]=through(lower,v/9);
  const a=angle(u),c=Math.cos(a),s=Math.sin(a);
  const t=clamp(u/turn);
  const z=u<=turn?mix(start,shoulderZ,t)+t*t*(t-1)*((end-shoulderZ)*turn/(1-turn)*Math.PI/2-shoulderZ+start):
    shoulderZ+(end-shoulderZ)*s;
  const x=w*(1-.049*eased(t))*c*(1+.13*s*s);
  return [x,y-(1.5+v*.16)*eased(t)-.18*v*v*s*s,z];
}

// Shoulder section rolls from the door belt into the tandem coaming.
// The fore-aft panels follow the same compound curve as the hull.
function shoulder(u,t) {
  const p=waterline(u,8);
  const a=angle(u);
  const z=u<=turn?mix(278,shoulderZ,u/turn):shoulderZ+(796-shoulderZ)*Math.sin(a);
  const w=apronWidth(z);
  const top=ridge(z);
  const [x,y,start]=p;
  const d=top-y;
  const bend=(u<=turn?1:Math.cos(a));
  const curve=[
    waterline(u,7),p,
    [x-11*bend,y+d*.166,mix(start,z,.19)+16*bend*(1-u)],
    [x-23*bend,y+d*.367,mix(start,z,.29)+34*bend*(1-u)],
    [mix(w,x,.701),y+d*.555,mix(start,z,.43)+54*bend*(1-u)],
    [mix(w,x,.566),y+d*.738,mix(start,z,.49)+59*bend*(1-u)],
    [mix(w,x,.407),y+d*.889,mix(start,z,.71)+45*bend*(1-u)],
    [mix(w,x,.226),top-4,mix(start,z,.91)+26*bend*(1-u)],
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
  [.496,5.37],[.576,6.53],[.686,7.16],[.797,7.04],[.89,6.22],
  [.93,5.06],[.94,3.95],[.918,2.86],[.853,2.05],
  [.765,1.71],[.68,1.53],[.59,1.49],[.493,1.79],
  [.428,2.42],[.416,3.32],[.444,4.37]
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
export const mount=[86,89,686];
function opening(h,m) {
  surface(h,m.skin,128,20,(u,v)=>waterline(...outer(u,v)),{wrap:true});
  const lip=(u,v)=>{
    const p=low(...outer(u,0),.28);
    const x=(p[0]-mount[0])*Math.cos(sweep)-(p[2]-mount[2])*Math.sin(sweep);
    const y=p[1]-mount[1];
    const a=Math.atan2(y,x);
    const [r,d]=through([[64,-21],[66,-19],[68,-17],[70,-13]],v);
    const b=[mount[0]+r*Math.cos(a)*Math.cos(sweep)+d*Math.sin(sweep),mount[1]+r*Math.sin(a),
      mount[2]-r*Math.cos(a)*Math.sin(sweep)+d*Math.cos(sweep)];
    const roll=6.8*Math.sin(v*Math.PI);
    return p.map((n,i)=>mix(b[i],n,v)+[Math.sin(sweep),0,Math.cos(sweep)][i]*roll);
  };
  surface(h,m.under,128,8,lip,{wrap:true});
  surface(h,m.olive,128,4,(u,v)=>low(...outer(u,v*.128),1.49),{wrap:true});
  surface(h,m.edge,128,6,(u,v)=>lip(u,.89+.11*v),{wrap:true});
  line(h,m.trim,t=>low(...edge(t),1.6),2.2,128);
  line(h,m.bearing,t=>low(...outer(t,.132),1.1),.98,128);
  // The upper face of the trim fans into a narrow olive eyebrow.
  surface(h,m.olive,56,9,(u,v)=>{
    const t=mix(.017,.377,u);
    return low(...outer(t,.119+v*(.004+.736*Math.sin(u*Math.PI)**.41)),1.23);
  });
  for(let j=0;j<20;j++)rivet(h,m,low(...outer(j/20,.071),2.1),1.29);
}

function skins(h,m) {
  surface(h,m.skin,40,48,(u,v)=>waterline(turn*u,8*v));
  opening(h,m);
  surface(h,m.skin,88,42,shoulder);
  line(h,m.edge,t=>upper(t,.011,1),2.3,82);
  line(h,m.trim,t=>upper(t,.032,1.3),1.5,82);
  line(h,m.under,t=>upper(t,.039,.64),.65,82);
  line(h,m.under,t=>upper(t,.541,.45),.91,82);
  // Keep the keel center flat and round into the beam at the two bilges.
  surface(h,m.skin,63,9,(u,v)=>{
    const p=waterline(u*.9997,0);
    return [p[0]*v,p[1]-.7*(1-v),p[2]];
  });
  for(const u of [.016,.159,.181,.246,.32,.433,.571,.749,.861]) {
    line(h,m.under,t=>upper(u,t,.56),.79,38);
    if(u<turn)line(h,m.under,t=>low(u,mix(.48,8,t),.56),.79,40);
    for(const v of [.058,.49,.594,.791])rivet(h,m,upper(u+.007,v,1),1.35,'x');
  }
  for(const v of [2.1,2.34])line(h,m.edge,t=>low(turn*t,v,.6),1.2);
  surface(h,m.panel,82,9,(u,v)=>upper(u,.885+.115*v,1.04));
  line(h,m.oxide,t=>upper(t,.884,1.45),1.32,82);
  for(const u of [.108,.245,.464,.679,.779,.902]) {
    const p=(x,y,d)=>upper(u+.018*x,.112+.217*y,d);
    surface(h,m.edge,5,8,(x,y)=>p(x,y,1.23));
    line(h,m.under,v=>p(.99,v,1.33),.82,9);
  }
  // Raised catches hold the two service panels below the cockpit seals.
  for(const u of [.187,.409]) {
    const port=(a,b,d)=>upper(u+.145*a,.209+.572*b,d);
    const corner=[[0,.11],[.057,0],[.925,0],[1,.107],[1,.938],
      [.823,.938],[.731,.822],[.408,.822],[.298,.938],[0,.938],[0,.11]];
    line(h,m.under,t=>port(...through(corner,t,.1),1.24),1.17,62);
    for(const [mat,w,d] of [[m.under,1,1.6],[m.edge,.896,2.87]]) {
      surface(h,mat,10,5,(x,y)=>port(.45+(x-.5)*.36*w,.081+(y-.5)*.156*w,d));
    }
    for(const a of [.061,.937])rivet(h,m,port(a,.746,1.73),1.74,'x');
  }
  // Arched casing rings down the two upper rows of panels.
  for(const u of [.04,.182,.44,.72]) {
    const point=(t,d)=>upper(u+.052*t,.408+.056*Math.sin(t*Math.PI),d);
    line(h,m.edge,t=>point(t,1.09),1.28,26);
    for(const t of [.01,.2,.8,.99])rivet(h,m,point(t,1.82),1.46,'x');
  }
}

// Equipment follows the rolled flank. The front door jamb descends
// past the belt, curling under the forward deck at its lower end.
function service(h,m) {
  const pos=(a,t,d)=>{
    if(t<.64)return low(a,.81+t*7.19/.64,d);
    return upper(a,(t-.64)*1.43,d);
  };
  const slot=(u,v,d)=>{
    const w=.0285*(.11+.89*Math.sqrt(1-clamp((v-.79)/.21)**2));
    return pos(.088+(2*u-1)*w,.1+.845*v,d);
  };
  for(const [mat,w,d] of [[m.edge,1.3,1.52],[m.under,1.1,2.4],[m.stock,1,3.1],[m.trim,.361,3.75]]) {
    surface(h,mat,9,44,(u,v)=>slot(.5+(u-.5)*w,v,d));
  }
  for(const s of sides) {
    line(h,m.bearing,t=>slot(.5+.57*s,t,3.56),2.6,48);
    line(h,m.skin,t=>slot(.5+.71*s,t,2.85),2.89,48);
    for(const v of [.15,.425,.53,.83])rivet(h,m,slot(.5+.725*s,v,3),1.94,'x');
  }
  for(const v of [.193,.324,.557])line(h,m.black,t=>slot(.086+.836*t,v,4.4),1.49);
  const panelPoint=(a,t,d)=>pos(.201+.082*a,.503+t*.094,d);
  for(const [mat,w,d] of [[m.edge,1.16,1.43],[m.under,1,2.81],[m.gun,.867,4.07]]) {
    surface(h,mat,13,8,(u,v)=>panelPoint(.5+(u-.5)*w,.5+(v-.5)*w,d));
  }
  for(let j=0;j<9;j++)line(h,m.trim,v=>panelPoint(.09+j*.103,v,5.3),1.66,9);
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
  if(v<=.772)return shoulder(u,.349+.651*v/.772);
  const [x,y,z]=shoulder(u,1);
  return [x*(1-v)/.228,y,z];
};
