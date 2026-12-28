import {box,cylinder,group,mix,sides,surface,tau,tube,V} from '../model/geometry.js';
import {bar} from '../machines/hardware.js';
import {plating} from './panels.js';
import {noise,rub} from './aatLowPaint.js';
import {stain,toward} from './vertexPaint.js';

// Close detail and wear of the wide MTT. Seams divide the long planes into
// plates of two to three metres. Hatches, vents and rails sit at the height of
// a door. Sizes are in metres. Only the near build carries these parts.
const K=1700/35.94,m3=p=>p.map(n=>n*K);
const T=(g,mat,pts,r,n=5,sub=1)=>tube(g,mat,pts.map(m3),r*K,false,n,sub);

// A flat plane between four corners. U runs aft and V up, so it faces out.
export function plane(g,a,b,c,d) {
  const at=(u,v)=>a.map((n,i)=>mix(mix(n,b[i],u),mix(c[i],d[i],u),v)),p=plating(g,(u,v)=>m3(at(u,v)));
  const far=(q,r)=>Math.hypot(...q.map((n,i)=>n-r[i]));
  return {at,W:u=>far(at(0,u),at(1,u)),H:u=>far(at(u,0),at(u,1)),s:(u,v,l=0)=>p.sample(u,v,l*K).map(n=>n/K),p};
}

// A raised or sunk block of W by H metres around a point of the plane.
const slab=(q,mat,u,v,w,h,lift,depth=lift)=>{
  const x=w/q.W(v)/2,y=h/q.H(u)/2;return q.p.tile(mat,u-x,u+x,v-y,v+y,lift*K,1,1,depth*K);
};
// Low round heads of a few faces each, since hundreds of them line the seams.
function rivets(g,mat,q,pts,r=.032) {
  for(const [u,v] of pts) {
    const c=q.s(u,v,.001),x=V(...q.s(u+.01,v)).sub(V(...q.s(u,v))).normalize(),y=V(...q.s(u,v+.01)).sub(V(...q.s(u,v)));
    y.addScaledVector(x,-x.dot(y)).normalize();const n=x.clone().cross(y);
    surface(g,mat,2,2,(a,b)=>{const e=2*a-1,f=2*b-1,k=e&&f?.75:1,h=e||f?0:r*.6;return m3(c.map((w,i)=>w+(x.getComponent(i)*e+y.getComponent(i)*f)*r*k+n.getComponent(i)*h));});
  }
}
const seam=(g,m,q,[u0,v0],[u1,v1],studs=0)=>{
  T(g,m.groove,[0,.5,1].map(t=>q.s(mix(u0,u1,t),mix(v0,v1,t),.004)),.022);
  if(!studs)return;
  const flat=Math.abs(v1-v0)<Math.abs(u1-u0),L=flat?Math.abs(u1-u0)*q.W(v0):Math.abs(v1-v0)*q.H(u0),n=Math.max(2,Math.round(L/studs));
  const du=flat?0:.13/q.W(v0),dv=flat?.13/q.H(u0):0;
  rivets(g,m.edge,q,[...Array(n)].map((_,i)=>{const t=(i+.5)/n;return [mix(u0,u1,t)+du,mix(v0,v1,t)-dv];}));
};
// Plates laid like masonry. ROWS are heights, COLS the joints of each row.
function plates(g,m,q,rows,cols,studs) {
  for(let i=1;i<rows.length-1;i++)seam(g,m,q,[.006,rows[i]],[.994,rows[i]],studs);
  cols.forEach((list,i)=>list.forEach((u,j)=>seam(g,m,q,[u,rows[i]+.004],[u,rows[i+1]-.004],(i+j)%2?studs:0)));
}

function hatch(g,m,q,u,v,w,h) {
  slab(q,m.edge,u,v,w+.16,h+.16,.035);
  slab(q,m.skin,u,v,w,h,.085,.06);
  slab(q,m.skin,u,v+h*.16/q.H(u),w*.7,h*.42,.105,.03);
  for(const d of [-.32,.32])slab(q,m.steel,u-(w/2+.02)/q.W(v),v+d*h/q.H(u),.1,.2,.13);
  const x=(w/2-.13)/q.W(v),y=.17/q.H(u),v0=v-h*.1/q.H(u);
  T(g,m.steel,[[-1,.08],[-1,.17],[1,.17],[1,.08]].map(([k,l])=>q.s(u+x,v0+k*y,l)),.022);
}
function vent(g,m,q,u,v,w,h,n=5) {
  slab(q,m.edge,u,v,w+.18,h+.18,.05);
  slab(q,m.black,u,v,w,h,.056,.01);
  for(let i=0;i<n;i++) {
    const c=v+((i+.5)/n-.5)*h/q.H(u),x=w/q.W(v)/2,e=h/n*.36/q.H(u);
    // Each blade leans out at its foot.
    surface(g,m.skin,1,1,(a,b)=>m3(q.s(u+(2*a-1)*x,c+(2*b-1)*e,b?.06:.13)));
  }
}
// A solid step of a ladder. A thin rung would not survive the reduction.
const step=(g,m,q,u,v,w=.46)=>slab(q,m.steel,u,v,w,.095,.12);
// A long grab rail on two posts.
function rail(g,m,q,u,v,len) {
  const d=len/q.W(v)/2,at=(i,l)=>m3(q.s(u+d*i,v,l)),t=.05*K,up=[0,1,0];
  for(const i of [-1,1])bar(g,m.steel,at(i*.94,0),at(i*.94,.13),t,t,0,up);
  bar(g,m.steel,at(-1,.13),at(1,.13),t,t,0,up);
}

// Stains and dirt ----------------------------------------------------------
// Rust below U, V. It falls straight down whatever way the plate leans.
function run(g,m,q,u,v,w,len,seed) {
  const o=V(...q.s(u,v)),a=V(...q.s(u+.01,v)).sub(o).multiplyScalar(100),b=V(...q.s(u,v+.01)).sub(o).multiplyScalar(100),n=a.clone().cross(b).normalize();
  const down=V(0,-1,0).addScaledVector(n,n.y).normalize(),side=down.clone().cross(n);
  const uv=d=>{const [aa,ab,bb,ad,bd]=[a.dot(a),a.dot(b),b.dot(b),a.dot(d),b.dot(d)],k=aa*bb-ab*ab;return [(ad*bb-bd*ab)/k,(bd*aa-ad*ab)/k];};
  const [du,dv]=uv(down),[su,sv]=uv(side),rust=toward(m.skin.color,m.rust[Math.floor(noise(seed*3)*2)].color);
  // Two or three thin lines of their own length. Each pales on its way down.
  for(let k=0;k<2+(noise(seed*7)>.6?1:0);k++) {
    const e=(noise(seed+k*11)-.5)*w,wide=.022+.05*noise(seed+k*5)**2,L=len*(.35+.9*noise(seed+k*17)),bend=(noise(seed+k*3)-.5)*.05;
    stain(g,m.skin,1,2,(x,y,i,j)=>{
      const t=1-y,c=e+(x-.5)*wide*(1-.6*t)+bend*t;
      return m3(q.s(u+du*t*L+su*c,v+dv*t*L+sv*c,.008));
    },rust,(x,y,i,j)=>[.12,.5,.85][j]*(.7+.4*noise(seed+k)));
  }
}
// Dirt that climbs from the foot of a surface in an uneven line.
export function drift(g,mat,at,{n,rows,seed,top,lift,rag=.5}) {
  const tops=[...Array(n+1)].map((_,i)=>top(i/n)*(1-rag+rag*(.55+.45*Math.sin(i*.9+seed))*.9+rag*.75*(noise(seed+i*1.7)**1.6-.3)));
  surface(g,mat,n,rows,(u,v,i,j)=>m3(at(i/n,Math.max(.01,tops[i])*j/rows,lift)));
}
// Bare metal along the lower edge of a plane, or the upper one. Small chips
// crowd in clusters beside the bead that covers the edge.
const chips=(g,m,q,top,clusters,seed,spread=.1)=>rub(g,m,(u,v)=>q.s(top?1-u:u,top?1-(v+.07)/q.H(u):(v+.07)/q.H(u)),q.W(top?1:0),{clusters,seed,spread,size:.075,lift:.012,unit:K,flip:top});
function bareRuns(g,m,at,{n,seed,r,long}) {
  for(let j=0;j<n;j++) {
    const a=noise(seed+j*3)*.97,b=Math.min(1,a+long*(.2+1.5*noise(seed+j*5)**2));
    T(g,m.bare,[at(a),at(b)],r*(1.05+.04*noise(seed+j)));
  }
}

// Functional paint: a bar code of short strokes beside a hatch.
const strokes=(g,m,q,u,v,seed)=>{for(let i=0;i<6;i++)slab(q,m.pale,u+i*.13/q.W(v),v,.05+.04*noise(seed+i),.26,.006,0);};
const chevrons=(g,m,q,u,v,n)=>{
  for(let i=0;i<n;i++) {
    const x=.2/q.W(v),y=.13/q.H(u),c=u+i*x*1.7;
    surface(g,m.pale,1,1,(a,b)=>m3(q.s(c+a*x*.8+b*x*.8,v+(2*b-1)*y,.006)));
  }
};

export function flankDetail(g,m,wing,top,low,s) {
  const seed=s*30,[A,B,C,D]=wing;
  const nose=plane(g,low,A[1],top,A[0]);
  plates(g,m,nose,[0,.27,.52,.78,1],[[.34,.7],[.2,.55,.86],[.36,.72],[.22,.6]],.44);
  hatch(g,m,nose,.56,.142,1.0,1.1);
  vent(g,m,nose,.37,.4,1.3,.8);vent(g,m,nose,.84,.64,1.1,.9,6);
  for(let i=0;i<7;i++)step(g,m,nose,.63,.31+i*.082);
  rail(g,m,nose,.27,.1,.9);
  strokes(g,m,nose,.66,.2,seed);
  for(let i=0;i<5;i++)run(g,m,nose,.3+i*.035,.33,.12+.1*noise(seed+i),.25+.75*noise(seed+i*3)**1.5,seed+i);
  for(let i=0;i<4;i++)run(g,m,nose,.79+i*.03,.56,.12+.1*noise(seed+i+9),.25+.8*noise(seed+i*3+9)**1.5,seed+i+9);
  chips(g,m,nose,false,9,seed+3);

  // The tall outer face of the wing, one plane between each pair of ribs.
  const side=[[A,B],[B,C],[C,D]].map(([p,q])=>plane(g,p[3],q[3],p[2],q[2]));
  plates(g,m,side[0],[0,.5,1],[[.25,.5,.76],[.4,.68]],.44);
  plates(g,m,side[1],[0,.36,.7,1],[[.3,.64],[.5],[.28,.72]],.44);
  plates(g,m,side[2],[0,.36,.7,1],[[.34,.68],[.18,.55],[.4]],.44);
  hatch(g,m,side[0],.63,.33,.95,1.35);
  hatch(g,m,side[1],.47,.19,1.0,1.25);
  vent(g,m,side[1],.82,.2,1.35,.85);vent(g,m,side[2],.17,.2,1.35,.85);
  vent(g,m,side[0],.88,.36,1.15,.8);
  slab(side[2],m.edge,.5,.2,1.2,.8,.05);slab(side[2],m.skin,.5,.2,1.04,.64,.09,.05);
  rail(g,m,side[2],.5,.33,1.1);rail(g,m,side[0],.39,.36,1.3);
  for(let i=0;i<8;i++)step(g,m,side[1],.13,.09+i*.105);
  for(let i=0;i<3;i++)step(g,m,side[0],.93,.68+i*.1);
  strokes(g,m,side[1],.6,.3,seed+7);chevrons(g,m,side[2],.42,.055,5);chevrons(g,m,side[1],.4,.045,4);
  [[side[1],.82,.12],[side[2],.17,.12],[side[0],.88,.24]].forEach(([q,u,v],k)=>{
    for(let i=0;i<5;i++)run(g,m,q,u+(i-2)*.24/q.W(v),v,.1+.12*noise(seed+i+k*7),.15+.5*noise(seed+i*3+k),seed+i+k*7);
  });
  side.forEach((q,k)=>{
    for(let i=0;i<5;i++)run(g,m,q,.08+.84*noise(seed+i*5+k*11),[.98,.7,.7][k],.08+.1*noise(seed+i+k),.15+.6*noise(seed+i*3+k*5)**1.5,seed+i+k*13);
    chips(g,m,q,false,5,seed+30+k);chips(g,m,q,true,6,seed+35+k);
    drift(g,m.sand[0],(u,v,l)=>q.s(u,v/q.H(u),l),{n:18,rows:1,seed:seed+k*5,top:()=>.42,lift:.004});
  });
  // The sloping deck of the wing.
  const deck=[[A,B],[B,C],[C,D]].map(([p,q])=>plane(g,p[2],q[2],p[1],q[1]));
  plates(g,m,deck[0],[0,1],[[.28,.55,.8]],.44);plates(g,m,deck[1],[0,1],[[.36,.72]],.44);plates(g,m,deck[2],[0,1],[[.3,.64]],.44);
  hatch(g,m,deck[1],.54,.5,1.1,1.0);vent(g,m,deck[2],.47,.5,1.2,1.1,6);
  deck.forEach((q,k)=>{chips(g,m,q,false,5,seed+40+k);chips(g,m,q,true,4,seed+45+k);});
  for(let i=0;i<6;i++)step(g,m,deck[1],.13,.12+i*.15);
  const wall=[[A,B],[B,C],[C,D]].map(([p,q])=>plane(g,p[1],q[1],p[0],q[0]));
  plates(g,m,wall[0],[0,.4,.72,1],[[.45,.75],[.3,.62],[.5]],.4);
  // Rust under the two cooling slots.
  for(const [q,o] of [[wall[1],0],[wall[2],5]])for(let i=0;i<6;i++)run(g,m,q,.08+i*.15,.17,.12+.14*noise(seed+i+o),.1+.25*noise(seed+i*3+o),seed+i+o);

  // Skirt: heavy plates, scraped to the metal along the lower edge.
  const skirt=[[A,B],[B,C],[C,D]].map(([p,q])=>plane(g,p[4],q[4],p[3],q[3]));
  skirt.forEach((q,k)=>{
    const n=[5,4,4][k];
    for(let i=1;i<n;i++)seam(g,m,q,[i/n,.02],[i/n,.98]);
    for(let i=0;i<n;i++) {
      const u=(i+.5)/n;
      rivets(g,m.steel,q,[[-.4,.82],[.4,.82],[-.4,.2],[.4,.2]].map(([a,b])=>[u+a/n,b]),.045);
      if((i+k)%3===0){slab(q,m.under,u,.52,.75,.5,.03);slab(q,m.steel,u,.52,.5,.12,.12);}
      else if((i+k)%3===1)vent(g,m,q,u,.52,.8,.42,3);
    }
    drift(g,m.sand[1],(u,v,l)=>q.s(u,v/q.H(u),l),{n:26,rows:1,seed:seed+k*7+2,top:()=>.95,lift:.006,rag:.8});
    chips(g,m,q,false,9,seed+60+k,.16);
    bareRuns(g,m,t=>q.s(t,0,0),{n:9,seed:seed+70+k,r:.06,long:.12});
  });
  return {nose,side};
}

// Lines and boxes behind the round drive, and smoke that settles round it.
export function driveDetail(g,m,{nose,side},s,fine) {
  if(fine) {
    for(const [y,r] of [[3.5,.07],[3.72,.05],[1.35,.09]])T(g,m.steel,[[2.62,y,8.4],[2.62,y,6.7],[2.62,y-.18,6.4],[2.62,y-.18,2.3]],r,6);
    for(const z of [7.9,5.6,3.4])box(g,m.edge,m3([2.62,2.55,z]),m3([.2,2.5,.16]),1);
    for(const [y,z,h] of [[2.2,6.9,.9],[3.1,4.6,.55]]) {
      box(g,m.skin,m3([2.66,y,z]),m3([.34,h,.8]),2);
      cylinder(g,m.steel,m3([2.9,y,z]),.14*K,.16*K,'x',.12*K,10);
    }
    // Two hoses from the wall to the casing of the drive.
    for(const z of [7.3,5.4])T(g,m.under,[[2.7,3.3,z],[3.05,3.62,z-.1],[3.45,3.5,z-.2],[3.6,3.12,z-.25]],.075,6,4);
    for(let i=0;i<12;i++){const a=i/12*tau;cylinder(g,m.steel,m3([3.75+.74*Math.cos(a),2.35+.74*Math.sin(a),8.5]),.045*K,.1*K,'z',.045*K,6);}
  }
  // Smoke drags aft over the foot of the wing and up the plate above the bay.
  const stroke=(p,drag,soot,reach,width)=>{
    const h=group(g,'Drive soot',m3(p));h.userData.cause={soot,drag:[drag[0]*s,drag[1],drag[2]],reach,width};
    return h;
  };
  const mark=(q,u,v,to,soot,reach,width)=>{
    const p=q.s(u,v,.008),e=q.s(...to,.008),h=stroke([0,0,0],e.map((n,i)=>n-p[i]),soot,reach,width);
    surface(h,m.soot,1,1,(a,b)=>m3(q.s(u+(a-.5)*.012,v+(b-.5)*.012,.008)));
  };
  for(const [z,k] of [[2.7,.85],[4.0,.6]]) {
    const h=group(g,'Drive soot',m3([3.75,2.35,z]));h.userData.cause={soot:k};
    box(h,m.soot,[0,0,0],m3([.3,.3,.3]));
  }
  const n=fine?8:3;
  for(let i=0;i<n;i++) {
    const t=(i+.5)/n,k=noise(s*9+i*3);
    mark(side[0],.012,.06+.86*t,[.5,.1+.86*t],.55+.4*k,1.4+2.2*noise(s*9+i*5),fine?.75:1.1);
    mark(nose,.3+.62*t,.012,[.38+.62*t,.3],.45+.45*k,.8+1.7*noise(s*5+i*7),fine?.8:1.1);
  }
}

// Nose, housings and the frame round the door.
export function prowDetail(g,m,{skin,pod},s) {
  const p=plating(g,(u,v)=>m3(skin(u,v))),q={s:(u,v,l=0)=>p.sample(u,v,l*K).map(n=>n/K)},seed=s*17+400;
  const line=(pts)=>T(g,m.groove,pts.map(([u,v])=>q.s(u,v,.004)),.022);
  // One joint round the shoulder of the nose, and five that run back from it.
  line([...Array(25)].map((_,i)=>[.62,mix(.02,.98,i/24)]));
  for(const v of [.2,.38,.55,.72,.87])line([...Array(9)].map((_,i)=>[mix(.42,.985,i/8),v]));
  // Bolts and bare paint on the ring round the door.
  rivets(g,m.steel,q,[...Array(26)].map((_,i)=>[.3,mix(.03,.97,i/25)]),.05);
  // Worn at the lip of the door and along the crease of its ring.
  rub(g,m,(t,d)=>q.s(.05+d*.5,mix(.03,.97,t)),9,{clusters:20,seed,spread:.14,size:.075,lift:.012,unit:K,flip:true});
  rub(g,m,(t,d)=>q.s(.4-d*.3,mix(.03,.97,t)),9,{clusters:12,seed:seed+50,spread:.12,size:.07,lift:.012,unit:K});
  for(let i=0;i<5;i++) {
    // Rungs from the housing up to the hinge of the door.
    const v=.46+i*.055;p.tile(m.steel,.45,.53,v-.0045,v+.0045,.12*K,1,1);
  }
  // Housings: joints, a service cover, sand below and scrapes on the outside.
  const o=plating(g,(u,v)=>m3(pod(u,v))),w=(u,v,l=0)=>o.sample(u,v,l*K).map(n=>n/K);
  for(const v of [.3,.62])T(g,m.groove,[...Array(25)].map((_,i)=>w(i/24,v,.004)),.022);
  for(const u of [.08,.42])T(g,m.groove,[...Array(9)].map((_,i)=>w(u,mix(.3,.94,i/8),.004)),.022);
  o.tile(m.edge,.02,.13,.68,.84,.05*K,4,4);o.tile(m.skin,.03,.12,.695,.825,.09*K,4,4,.05*K);
  for(const [v,k] of [[.985,0],[.6,1]])rub(g,m,(t,d)=>w(t*.5-.15,v-d*.1),3.6,{clusters:8,seed:seed+90+k*40,spread:.2,size:.08,lift:.012,unit:K,flip:true});
  drift(g,m.sand[1],(u,v,l)=>w(mix(-.4,.12,v),mix(.985,.16,u),l),{n:26,rows:6,seed:seed+2,top:()=>.62,lift:.012,rag:.5});
}

// The ramp is walked on. Its paint is scuffed and carries sand at the foot.
export function rampWear(g,m,map) {
  const p=plating(g,map),at=(u,v,l=0)=>p.sample(u,v,l*K).map(n=>n/K);
  rub(g,m,(t,d)=>at(t,.97-d*.2),3.8,{clusters:9,seed:620,spread:.16,size:.075,lift:.012,unit:K,flip:true});
  drift(g,m.sand[1],at,{n:22,rows:3,seed:630,top:()=>.26,lift:.01,rag:.8});
}
