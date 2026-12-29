import {box,cylinder,ellipsoid,group,loft,mix,panel,sides,surface,tau,tube,V} from '../model/geometry.js';
import {axial} from '../machines/hardware.js';
import {deckSeams,flankFittings,keelFittings,liftFittings} from './aatLowDetail.js';
import {darker,deckWear,drip,faded,flowLine,hullWear,lowFinish,plateTone,rub,scatter,weather,worn} from './aatLowPaint.js';
import {tankAngles} from './tankJoints.js';
import {hurt} from './aatDamage.js';

// Low AAT hull: smooth swollen bodies on a wide dish. Every size below is in metres, measured up from the lower
// lip of the skirt and forward from the vehicle origin. The turret pin, the
// trunnion and the muzzle keep their stations along the hull.
const K=1669.05/9.19,hover=.569;
const m3=p=>p.map(n=>n*K);
const S=(g,mat,nu,nv,fn,o)=>surface(g,mat,nu,nv,(u,v,i,j)=>m3(fn(u,v,i,j)),o);
const B=(g,mat,p,d,r=0,rot)=>box(g,mat,m3(p),m3(d),r*K,rot);
const C=(g,mat,p,r,h,axis,r2=r,n)=>cylinder(g,mat,m3(p),r*K,h*K,axis,r2*K,n);
const G=(g,name,p=[0,0,0],rot)=>group(g,name,m3(p),rot);
const plate=(g,mat,path,t,bevel,p,rot,warp)=>panel(g,mat,path.map(m3),t*K,bevel*K,p&&m3(p),rot,
  warp&&((x,y,z)=>m3(warp(x/K,y/K,z/K))));
// Rows of a turned part keep their exponent in the sixth place.
const rows=list=>list.map(r=>r.map((n,i)=>i===5?n:n*K));
const turned=(g,mat,list,n,deform=null,caps=true)=>axial(g,mat,rows(list),n,deform,caps);

export const layout={
  pivot:[0,3.42,-3.039],trunnion:[0,.38,1.723],bore:5.746,
  arm:[1.0,2.66,-.42],tip:[2.5,2.46,-.5]
};

const T=(g,mat,pts,r,n=8,sub=4,closed=false)=>tube(g,mat,closed?[...pts,pts[0]].map(m3):pts.map(m3),r*K,false,n,sub);
const pow=(n,e)=>Math.sign(n)*Math.abs(n)**e;

// Values between rows of a table, without overshoot. Column 0 falls.
function between(list,z) {
  const j=Math.min(list.length-1,Math.max(1,list.findIndex(f=>f[0]<=z))),at=i=>list[Math.min(list.length-1,Math.max(0,i))];
  const [a,b]=[at(j-1),at(j)],w=b[0]-a[0],t=Math.min(1,Math.max(0,(z-a[0])/w));
  return a.map((n,i)=>{
    const d=(p,q)=>p===q?0:(q[i]-p[i])/(q[0]-p[0]),s=d(a,b),l=d(at(j-2),a)||s,r=d(b,at(j+1))||s;
    const m0=l*s>0?2*l*s/(l+s):0,m1=r*s>0?2*r*s/(r+s):0;
    return (1+2*t)*(1-t)**2*n+t*(1-t)**2*w*m0+t*t*(3-2*t)*b[i]+t*t*(t-1)*w*m1;
  });
}
// A rounded body along Z. Rows are [z, half width, bottom, top]. E below one
// swells the section toward a box, HALF keeps only the part above the bottom.
const swell=(list,e,half)=>(u,z)=>{
  const [,w,b,t]=between(list,z);
  if(half){const q=u*Math.PI;return [w*pow(Math.cos(q),e),b+(t-b)*Math.abs(Math.sin(q))**e,z];}
  const q=u*tau;return [w*pow(Math.cos(q),e),(b+t)/2+(t-b)/2*pow(Math.sin(q),e),z];
};
// Stations crowd toward both ends, where the body closes quickly.
const ease=v=>{const q=(1-Math.cos(v*Math.PI))/2;return mix(v,q,.8);};
function body(g,mat,list,{e=.75,half=false,nu=28,nv=24,x=0}={}) {
  const at=swell(list,e,half),[z0,z1]=[list[0][0],list.at(-1)[0]];
  return S(g,mat,nu,nv,(u,v)=>{const p=at(u,mix(z1,z0,ease(v)));p[0]+=x;return p;},{wrap:!half,caps:!half});
}

// --- Skirt -----------------------------------------------------------------
// One smooth dish. A runs from the bow (0) to the rear corner (1), and V from
// the rolled edge to the foot of the hull. The back is cut straight across.
const back=.3,roll=.62;
const lip=a=>{
  const s=Math.sin(a*Math.PI/2),c=Math.cos(a*Math.PI/2);
  return [3.68*s**.94,back+4.34*c**.86];
};
const foot=a=>{
  const s=Math.sin(a*Math.PI/2),c=Math.cos(a*Math.PI/2);
  return [1.1*s,back+2.95*c**.9];
};
// Between the first two ports the edge is cut away and steps up.
const notch=a=>{const t=Math.min(1,Math.max(0,(.148-Math.abs(a))/.022));return .24*t*t*(3-2*t);};
const deck=(a,v)=>{
  const q=Math.abs(a),lift=notch(a),[x,z]=lip(q),[u,w]=foot(q),D=Math.hypot(x-u,z-w);
  // A quarter round rolls up from the edge, then the dish climbs gently.
  const f=Math.min(1,v/.42)*Math.PI/2,k=Math.max(0,(v-.42)/.58);
  const d=roll*(1-Math.cos(f)**.92)+(D-roll)*k,y=.1+lift+(.4-lift)*Math.sin(f)**.92+.44*(1-(1-d/D)**1.7);
  return [Math.sign(a)*mix(x,u,d/D),y,mix(z,w,d/D)];
};
// The lowest line stays above the 0.43 m of ground error a drive accepts.
const keelRows=[[0,.1],[.012,.07],[.05,-.03],[.2,-.13]];
const under=(a,j)=>{
  const q=Math.abs(a),[x,z]=lip(q),[u,w]=foot(q),[t,y]=keelRows[j];
  return [Math.sign(a)*mix(x,u,t),y+(j<3?notch(a):0),Math.max(back,mix(z,w,t))];
};
// Patches of the dish share the normals of the whole, so no cut shows in the
// light where they meet.
function dish(g,mat,nu,nv,param,o={}) {
  const at=[],mesh=S(g,mat,nu,nv,(u,v)=>{const p=param(u,v);at.push(p);return deck(...p);},o),n=mesh.geometry.attributes.normal;
  const h=.003;
  at.forEach(([a,v],i)=>{
    const a0=Math.max(-1,a-h),a1=Math.min(1,a+h),v0=Math.max(0,v-h),v1=Math.min(1,v+h);
    const q=V(...deck(a1,v)).sub(V(...deck(a0,v))).cross(V(...deck(a,v1)).sub(V(...deck(a,v0)))).normalize();
    n.setXYZ(i,q.x,q.y,q.z);
  });
  return mesh;
}
const ports=[.235,.425,.67],reach=.084,low=.045,high=.42;
const mouth=t=>[Math.sin(t*tau)*.8,.5-Math.cos(t*tau)*.345];

function port(h,m,a0,s) {
  // A large oval mouth in the rolled edge. It is dark a hand inside the rim.
  const n=32,at=([x,y])=>[s*(a0+x*reach),mix(low,high,y)];
  dish(h,m.skin,n,3,(t,f)=>{
    const [x,y]=mouth(t),q=8*t;
    const [ex,ey]=q<1?[q,0]:q<3?[1,(q-1)/2]:q<5?[4-q,1]:q<7?[-1,(7-q)/2]:[q-8,0];
    return at([mix(x,ex,f),mix(y,ey,f)]);
  },{wrap:true,reverse:s>0});
  const rim=[...Array(n)].map((_,i)=>V(...deck(...at(mouth(i/n)))));
  const mid=rim.reduce((p,q)=>p.add(q),V()).divideScalar(n),out=V(...deck(...at([0,.5]))).sub(V(...deck(...at([0,1])))).setY(.12).normalize();
  const wall=(t,d,k)=>rim[Math.round(t*n)%n].clone().sub(mid).multiplyScalar(k).add(mid).addScaledVector(out,-d).toArray();
  T(h,m.bare,rim.filter((_,i)=>i%2===0).map(p=>p.toArray()),.023,6,2,true);
  S(h,m.steel,n,1,(t,f)=>wall(t,f*.05,1),{wrap:true,reverse:s<0});
  S(h,m.black,n,2,(t,f)=>wall(t,mix(.05,.5,f),mix(.97,.8,f)),{wrap:true,reverse:s<0,caps:[false,true]});
  const tubeAt=mid.clone().addScaledVector(out,-.4).add(V(0,-.05,0));
  const tubes=G(h,'Launch chamber',tubeAt.toArray(),[0,Math.atan2(out.x,out.z),0]);
  turned(tubes,m.gun,[[-.08,.1,.1],[.05,.1,.1],[.05,.075,.075],[-.04,.07,.07]],14,null,[true,false]);
}

function skirt(g,m,fine) {
  const h=G(g,'Armored bow');
  for(const s of sides) {
    const cuts=[0,...ports.flatMap(a=>[a-reach,a+reach]),1];
    const patch=(a,b,v0,v1,nu,nv)=>dish(h,m.skin,nu,nv,(u,v)=>[s*mix(a,b,u),mix(v0,v1,v)],{reverse:s<0});
    for(let i=0;i<cuts.length-1;i++) {
      const [a,b]=[cuts[i],cuts[i+1]],open=i%2===1,nu=i?Math.max(2,Math.round((b-a)*44)):8;
      if(open){patch(a,b,0,low,nu,1);port(h,m,ports[(i-1)/2],s);}
      else if(i)patch(a,b,0,high,nu,9);
      // Two strips, so that the step of the notch keeps its shape.
      else {patch(0,.126,0,high,3,9);patch(.126,b,0,high,5,9);}
    }
    // The sheet above the ports is one mesh, laid along the drift of the smoke.
    const n=fine?80:26,rows=fine?8:6,lines=[...Array(n+1)].map((_,i)=>flowLine(deck,(i/n)**.94,high,rows));
    dish(h,m.skin,n,rows,(u,v)=>{const [a,w]=lines[Math.round(u*n)][Math.round(v*rows)];return [s*a,w];},{reverse:s<0});
    const N=44,band=(mat,j)=>S(h,mat,N,1,(u,v)=>under(s*u,v?j:j+1),{reverse:s<0});
    band(m.edge,0);band(m.under,1);band(m.under,2);
    // Flat rear face that follows the section of the dish.
    const list=[...Array(15)].map((_,i)=>deck(1,(i/14)**1.3));
    S(h,m.under,14,1,(u,v,i)=>{const [x,y]=list[i];return [s*x,v?y:-.13+Math.max(0,1-i/3)*.2,back];},{reverse:s<0});
    T(h,m.edge,list.map(([x,y])=>[s*x,y-.01,back]),.022,6,1);
  }
  // Thin rolled edge.
  T(h,m.skin,[...Array(61)].map((_,i)=>{const a=(i-30)/30,[x,z]=lip(Math.abs(a));return [Math.sign(a)*x,.1+notch(a),z];}),.026,8,1);
  B(h,m.under,[0,.38,back-.01],[2.3,1.02,.04]);
  S(h,m.under,64,1,(u,v)=>{const p=under(2*u-1,3);return v?[p[0]*.5,-.13,back]:p;},{reverse:true});
  deckSeams(h,m,deck,fine);
  const cell=t=>{const [x,y]=mouth(t);return [x*reach,mix(low,high,y)];};
  if(fine)for(const [s,a0,a1,v0,v1,tone] of [[1,.334,.798,.603,.985,faded],[-1,.525,.798,.445,.597,darker],[-1,.004,.328,.763,.985,faded]])
    plateTone(h,m,(u,v)=>m3(deck(s*mix(a0,a1,u),mix(v0,v1,v))).map((n,i)=>n+(i===1?.0025*K:0)),Math.ceil((a1-a0)*28),5,tone,{reverse:s<0});
  cell.mid=(low+high)/2;cell.half=.8*reach;cell.tall=.345*(high-low);
  deckWear(h,m,deck,{ports,cell},fine);
  return h;
}

// --- Hull ------------------------------------------------------------------
// The nose is one steep slope that leans back to the dome, narrow in front, and
// the hull behind it stands tall. The gun line lies at the height of the study.
const shell=[
  [3.34,.03,.84,.96],[3.26,.36,.8,1.14],[3.08,.56,.8,1.46],[2.82,.72,.8,1.86],[2.48,.88,.8,2.3],[2.08,1.0,.8,2.62],
  [1.55,1.1,.8,2.8],[.9,1.18,.78,2.88],[.2,1.21,.62,2.91],[-.8,1.18,1.05,2.92],[-1.7,1.1,1.62,2.89],[-2.3,1.03,1.88,2.84],[-2.78,.97,2.0,2.79]
];
const cap=[
  [1.62,.03,2.66,2.79],[1.54,.26,2.6,2.9],[1.32,.48,2.55,2.98],[.95,.66,2.55,3.05],[.4,.79,2.55,3.12],[-.4,.85,2.55,3.2],
  [-1.15,.83,2.55,3.22],[-1.65,.74,2.55,3.14],[-1.98,.55,2.55,3.03],[-2.16,.3,2.6,2.92],[-2.26,.03,2.66,2.84]
];
const HE=.62,CE=.68;
const heightOn=(x,z)=>{const [,w,b,t]=between(shell,z);return b+(t-b)*Math.max(0,1-Math.min(1,Math.abs(x)/w)**(2/HE))**(HE/2);};

// Top of the hood over it, or far below where there is none.
const hoodOn=(x,z)=>{
  if(z>cap[0][0]||z<cap.at(-1)[0])return -9;
  const [,w,b,t]=between(cap,z);return Math.abs(x)<w?b+(t-b)*(1-(Math.abs(x)/w)**(2/CE))**(CE/2):-9;
};

function hull(g,m,fine) {
  const h=G(g,'Sloped casemate'),at=swell(shell,HE,true),capAt=swell(cap,CE,true);
  body(h,m.skin,shell,{e:HE,half:true,nu:32,nv:28});
  // Underside behind the skirt, and the closed stern.
  const z1=shell.at(-1)[0];
  S(h,m.under,2,16,(u,v)=>{const z=mix(z1,2,v),[,w,b]=between(shell,z);return [w*(1-2*u),b,z];},{reverse:true});
  S(h,m.under,18,1,(u,v)=>{const p=at(u,z1);return v?p:[p[0],2.0,z1];},{reverse:true});
  // The hood is its own rounded cap with a pressed seam and a bead at its foot.
  body(h,m.skin,cap,{e:CE,half:true,nu:32,nv:24});
  const bead=s=>[...Array(23)].map((_,i)=>{
    const z=mix(1.58,-2.22,ease(i/22));let lo=0,hi=.5;
    for(let j=0;j<14;j++){const u=(lo+hi)/2,[x,y]=capAt(u,z);if(y<heightOn(x,z))lo=u;else hi=u;}
    const [x,y]=capAt((lo+hi)/2,z);return [s*x,y+.004,z];
  });
  T(h,m.skin,[...bead(1),...bead(-1).reverse()],.022,6,1,true).userData.cause={scuff:1};
  for(const z of [.28,-1.42])T(h,m.groove,[...Array(17)].map((_,i)=>capAt(mix(.14,.86,i/16),z)),.009,6,1);
  // Pilot's dome, let into the nose.
  const dome=G(h,'Pilot dome',[0,2.36,2.24],[-.86,0,0]);
  turned(dome,m.edge,[[-.1,.47,.7],[.13,.47,.7],[.15,.44,.67],[.1,.42,.65]],32,null,false);
  ellipsoid(dome,m.skin,[0,0,.08*K],m3([.43,.66,.3]),undefined,28);
  // The mark of the tank from the front: a flat pale brace drops from the dome
  // to the skirt. It is straight and stands clear of the nose behind it.
  const strut=[...Array(6)].map((_,i)=>[mix(2.62,3.5,i/5),mix(2.27,1.06,i/5),mix(.25,.3,(i/5)**2)]);
  const slab=(rows,mat,t=.3)=>{
    const n=rows.length-1,p=(i,x,d)=>{const [z,y,w,c=0]=rows[i];return [c+x*w,y-d,z-d*.45];};
    S(h,mat,1,n,(u,v,i,j)=>p(j,1-2*u,0));
    for(const s of sides)S(h,mat,1,n,(u,v,i,j)=>p(j,s,u?0:t),{reverse:s<0});
    S(h,mat,1,1,(u,v)=>p(n,1-2*u,v?t:0));
    // A raised rim follows both long edges.
    for(const s of sides)T(h,mat,rows.map((r,i)=>p(i,s*.9,-.006)),.02,6,2);
  };
  slab(strut,m.brace);
  // Dark joints let the strut into the hull along its edges and across it.
  const joint=(rows,j,ends)=>T(h,m.groove,ends.map(x=>{const [z,y,w,c=0]=rows[j];return [c+x*w,y+.006,z+.003];}),.011,5,1);
  if(fine)for(const j of [2,4])joint(strut,j,[-.86,.86]);
  if(fine)for(const s of sides)T(h,m.groove,strut.map(([z,y,w])=>[s*w*.8,y+.004,z+.002]),.011,5,1);
  const floor=(x,z)=>deck(x/3.2,1-Math.min(1,Math.max(0,(z-3.25)/1.42))*.58)[1];
  // One plate spreads over the dish like an anchor: a shank, two swept flukes
  // and a blunt point between them.
  const half=[.3,.31,.42,.62,.78,.7],from=[3.42,3.52,3.66,3.78,3.88,4.08];
  const anchor=(u,j)=>{const x=u*half[j],z=from[j]-(j>2?.2*u*u*(j-2)/3:0);return [x,j?floor(x,z)+[0,.2,.17,.15,.135,.11][j]:1.1,z];};
  const nu=fine?10:6,drop=([x,y,z])=>[x,y-.22,z-.03];
  S(h,m.brace,nu,5,(u,v,i,j)=>anchor(1-2*u,j));
  for(const s of sides)S(h,m.brace,1,5,(u,v,i,j)=>{const q=anchor(s,j);return u?q:drop(q);},{reverse:s<0});
  S(h,m.brace,nu,1,(u,v)=>{const q=anchor(1-2*u,5);return v?drop(q):q;});
  if(fine)for(const s of sides)T(h,m.groove,[1,2,3,4,5].map(j=>{const [x,y,z]=anchor(s*.8,j);return [x,y+.004,z];}),.011,5,1);
  if(fine)T(h,m.groove,[-.8,-.4,0,.4,.8].map(u=>{const [x,y,z]=anchor(u,2);return [x,y+.005,z];}),.011,5,1);
  for(const s of sides)for(const [u,j] of [[.62,4],[.9,4],[.5,2]]){const [x,y,z]=anchor(s*u,j);C(h,m.gun,[x,y+.006,z],.026,.024,'y',.026,8);}
  for(const s of sides) {
    // Short guns in teardrop fairings low on the nose.
    const gun=G(h,'Hull blaster',[s*.8,1.1,2.86],[0,s*.06,0]);
    turned(gun,m.skin,[[-.75,.01,.01],[-.6,.05,.05],[-.35,.11,.11],[-.08,.145,.145],[.08,.135,.135],[.16,.1,.1],[.17,.07,.07]],16);
    lightBarrel(gun,m,m.gun,.5,.045);
  }
  flankFittings(h,m,at,strut,fine);
  // Broad open joints divide the shell into cast plates. A thinner line is
  // lost at the distance of play and leaves one smooth balloon.
  if(fine) {
    const cut=(fn,n)=>T(h,m.groove,[...Array(n+1)].map((_,i)=>{const [x,y,z]=fn(i/n);return [x*.996,y-.008,z];}),.021,4,1);
    for(const s of [0,1]) {
      const side=u=>s?1-u:u;
      for(const z of [2.32,1.42,.1,-1.3])cut(t=>at(side(mix(.01,z>1.2?.47:.33,t)),z),8);
      cut(t=>at(side(.155),mix(2.32,-2.7,t)),12);
    }
  }
  if(fine) {
    hullWear(h,m,at);
    // Paint worn off along the foot of the hood, its crown and round the dome.
    for(const s of [0,1])rub(h,m,(u,v)=>capAt(s?.885-v*.5:.115+v*.5,s?mix(-1.95,.95,u):mix(.95,-1.95,u)),3,{clusters:10,seed:51+s*30,spread:.12});
    for(const [z,k] of [[.28,90],[-1.42,120]])rub(h,m,(u,v)=>capAt(mix(.84,.16,u),z-.02-v),1.9,{clusters:4,seed:k,spread:.05,flip:true});
    rub(dome,m,(u,v)=>{const a=u*tau;return [(.45-v)*Math.sin(a),(.62-v)*Math.cos(a),.152-v*.3];},3.4,{clusters:12,seed:151,spread:.03,size:.06,flip:true});
    // One panel of the hood and one of the flank were painted at another time.
    plateTone(h,m,(u,v)=>m3(capAt(mix(.14,.86,u),mix(.275,-1.415,1-v)).map((n,i)=>n*(i===2?1:1.0018))),12,6,darker);
    T(h,m.groove,[...Array(9)].map((_,i)=>at(mix(.02,.3,i/8),.12)),.0065,5,1);
    plateTone(h,m,(u,v)=>m3(at(mix(.02,.297,u),mix(1.545,.125,1-v)).map((n,i)=>n*(i===2?1:1.0018))),9,8,faded);
    // Dark runs below the seam round the hood and down the nose.
    for(const s of sides)for(let i=0;i<3;i++) {
      const z=mix(-1.7,.85,(i+.6*Math.abs(Math.sin(i*7+s)))/3),L=.03+.05*Math.abs(Math.sin(i*3.7+s));
      drip(h,m,(t,d)=>{const u=mix(.345,.29-L*.6,t);const [x,y,q]=at(s>0?u:1-u,z+d*(s>0?-1:1));return m3([x*1.006,y+.008,q]);},.08+.05*Math.abs(Math.sin(i*5)),300+i*7+s*3,.35);
    }
  }
  return h;
}

// Inclined keel with the two ducts, and the tail.
function chassis(g,m,fine) {
  const h=G(g,'Repulsorlift chassis');
  plate(h,m.under,[[.75,.09],[.55,.05],[-.35,.7],[-2.35,2.26],[-2.2,2.44],[.6,1.1]],1.72,.03,[0,0,0],[0,-Math.PI/2,0],(z,y,x)=>[z,y,x]);
  const dir=V(0,2.02,-1.98).normalize(),tilt=Math.atan2(dir.z,dir.y);
  for(const s of sides) {
    // A fat round duct leans back. Its open side shows the machinery.
    const e=G(h,'Lift cylinder',[s*1.24,.5,.42],[tilt,0,0]);
    const ringOf=(mat,list,caps=[true,true])=>loft(e,mat,rows(list.map(([y,r])=>[y,r,r])),null,24,caps);
    ringOf(m.skin,[[-.1,.36],[-.04,.42],[.06,.45],[.5,.46],[.6,.45],[.66,.42],[.67,.37]]);
    ringOf(m.skin,[[1.6,.37],[1.61,.42],[1.67,.455],[1.8,.47],[2.2,.48],[2.36,.47],[2.44,.44],[2.46,.4],[2.44,.36],[2.28,.33]],[true,false]);
    C(e,m.black,[0,2.29,0],.34,.03,'y',.34,20);
    C(e,m.gun,[0,2.38,0],.2,.26,'y',.18,18);
    C(e,m.alloy,[0,1.14,0],.24,1.1,'y',.24,20);
    S(e,m.skin,16,1,(u,v)=>{const a=-s*Math.PI/2+mix(-1.95,1.95,u);return [.43*Math.sin(a),mix(.62,1.66,v),.43*Math.cos(a)];});
    S(e,m.under,12,1,(u,v)=>{const a=-s*Math.PI/2+mix(-1.95,1.95,u);return [.37*Math.sin(a),mix(.62,1.66,v),.37*Math.cos(a)];},{reverse:true});
    for(const d of [-1,1]){const a=-s*Math.PI/2+d*1.95;B(e,m.edge,[.4*Math.sin(a),1.14,.4*Math.cos(a)],[.07,1.04,.06],0,[0,a,0]);}
    if(fine)liftFittings(e,m,s);
  }
  const rear=G(h,'Aft plate');
  body(rear,m.skin,[[-2.45,.9,2.06,2.8],[-2.62,.97,1.94,2.88],[-3.0,1.0,1.86,2.91],[-3.7,.98,1.92,2.91],[-4.05,.9,2.1,2.86],[-4.22,.76,2.26,2.79],[-4.27,.6,2.36,2.72]],{e:.46,nu:40,nv:14});
  body(rear,m.under,[[-2.75,.55,1.84,2.05],[-2.9,.62,1.74,2.05],[-3.5,.62,1.74,2.05],[-3.75,.5,1.84,2.05]],{e:.4,nu:24,nv:6});
  // A broad dark ring fills the gap up to the turret, so no light shows there.
  C(h,m.black,[0,2.9,-3.12],.97,.1,'y',.97,32);
  C(h,m.under,[0,2.86,-3.12],1.02,.08,'y',1.0,32);
  if(fine)keelFittings(h,m);
}

// A slim barrel with an open bore, a collar and a muzzle sleeve.
function lightBarrel(g,m,mat,len,r,n=12,tip=mat) {
  turned(g,mat,[[0,r*1.25,r*1.25],[len*.16,r*1.25,r*1.25],[len*.17,r,r],[len*.8,r*.8,r*.8]],n);
  turned(g,tip,[[len*.79,r*.8,r*.8],[len*.8,r*1.1,r*1.1],[len,r*1.1,r*1.1],[len,r*.7,r*.7],[len*.95,r*.65,r*.65]],n);
  C(g,m.black,[0,0,len*.957],r*.66,len*.012,'z',r*.66,n);
}

// --- Side guns -------------------------------------------------------------
function sideGun(g,m,s,fine) {
  const yoke=G(g,s<0?'Starboard repeater':'Port repeater',[s*layout.arm[0],layout.arm[1],layout.arm[2]]);
  const [ax,ay,az]=layout.arm,[tx,ty,tz]=layout.tip,L=tx-ax;
  const fixed=G(yoke,'Fixed axle');fixed.scale.x=s;
  // A thick round tube that tapers to the pod.
  const reachOf=[[0,.36,.54],[.25,.35,.48],[.55,.27,.33],[.82,.2,.22],[.96,.18,.19],[1,.15,.16]];
  const arm=(u,v)=>{
    const [,hy,hz]=between(reachOf.map(([t,...q])=>[-t,...q]),-v),q=u*tau;
    return [mix(-.55,L-.05,v),mix(-.02,ty-ay,v)+hy*Math.sin(q),mix(-.08,tz-az,v)+hz*Math.cos(q)];
  };
  const skin=(u,v)=>arm(-u,v);
  S(fixed,m.skin,24,10,arm,{wrap:true,caps:[false,true],reverse:true}).userData.cause={scuff:.9};
  if(fine) {
    // Worn along the top and the leading side, and most of all at both ends.
    for(const [u0,k] of [[.75,0],[.5,1],[.62,2]])rub(fixed,m,(t,d)=>skin(u0+d*.5,mix(.36,.96,t)),1.15,{clusters:5,seed:171+k*30+s,spread:.1,size:.09});
    for(const [v,k] of [[.93,0],[.4,1]])rub(fixed,m,(t,d)=>skin(mix(.35,1.05,t),v-d*.4),1.1,{clusters:5,seed:261+k*30+s,spread:.12,size:.09,flip:true});
  }
  C(fixed,m.gun,[L-.02,ty-ay,tz-az],.11,.1,'x',.11,18);
  const spin=G(yoke,'Sponson',[s*L,ty-ay,tz-az]),pod=G(spin,'Repeater housing',[s*.17,0,0]);
  // A square block of pale steel, with riveted end frames.
  body(pod,m.pale,[[.42,.09,-.15,.13],[.4,.13,-.18,.16],[-.4,.13,-.18,.16],[-.42,.09,-.15,.13]],{e:.24,nu:20,nv:4});
  for(const z of [.34,-.34])body(pod,m.pale,[[z+.045,.11,-.16,.14],[z+.04,.143,-.194,.174],[z-.04,.143,-.194,.174],[z-.045,.11,-.16,.14]],{e:.2,nu:20,nv:3});
  if(fine)for(const z of [.34,-.34])for(const d of sides)for(const y of [-.13,-.01,.11])C(pod,m.gun,[d*.143,y,z],.015,.014,'x',.015,5);
  for(const [x,y,r,len,z] of [[0,.06,.036,1.4,.41],[.06,-.1,.026,.86,.36],[-.06,-.1,.026,.72,.36]]) {
    const gun=G(pod,'Light blaster',[x,y,z]);
    C(gun,m.gun,[0,0,.1],r*1.7,.24,'z',r*1.45,12);
    lightBarrel(gun,m,m.alloy,len,r,12,m.muzzle);
  }
}

// --- Turret ----------------------------------------------------------------
// Points of a ball by bearing and height, for the wear on it.
const ball=([x,y,z],[a,b,c])=>(u,v)=>[x+a*Math.sin(u)*Math.cos(v),y+b*Math.sin(v),z+c*Math.cos(u)*Math.cos(v)];
// A long lens: blunt under the gun housing, drawn out to a narrow tail.
const egg=q=>{const c=Math.cos(q),n=Math.sin(q);return [1.2*Math.sign(n)*Math.abs(n)**(c>0?.8:1.5),-.3+(c>0?1.75*c**.7:-1.22*(-c)**.85)];};
// Thin at the rim and flat on top, level with the housing.
const rise=[[-.4,.4],[-.33,.55],[-.24,.72],[-.16,.86],[-.08,.95],[0,.99],[.1,1],[.22,.985],[.34,.945],[.43,.885],[.5,.8],[.55,.69],[.575,.45],[.58,.03]];

function turret(g,m,c,station) {
  const fine=c.detail!=='light';
  const {yaw,pitch}=tankAngles(c);
  const h=G(g,'Rotating gun platform',layout.pivot,[0,yaw,0]);
  // A flat rounded egg, longer than wide, over a dark belly.
  const ringAt=(u,[y,k])=>{const [x,z]=egg(u*tau);return [x*k,y,-.3+(z+.3)*k];};
  S(h,m.skin,56,rise.length-3,(u,v,i,j)=>ringAt(u,rise[j+2]),{wrap:true,caps:[false,true]});
  S(h,m.under,56,2,(u,v,i,j)=>ringAt(u,rise[j]),{wrap:true,caps:[true,false]});
  // The roof runs flat from the lens to the back of the housing.
  body(h,m.skin,[[1.78,.34,.1,.555],[1.72,.4,.05,.59],[1.2,.43,0,.605],[.4,.46,0,.605],[-.1,.4,.1,.59],[-.4,.25,.3,.57]],{e:.36,half:true,nu:22,nv:8});
  for(const s of sides) {
    // Two cheek plates run on from the roof and end in a point beside the gun.
    // Each carries a ball at the trunnion.
    body(h,m.skin,[[3.24,.015,.36,.42],[3.1,.045,.28,.5],[2.7,.09,.16,.57],[2.1,.125,.06,.6],[1.5,.15,-.04,.6],[.9,.155,-.1,.59],[.3,.14,-.1,.5]],{e:.4,nu:20,nv:9,x:s*.52});
    ellipsoid(h,m.gun,m3([s*.69,layout.trunnion[1],layout.trunnion[2]]),m3([.15,.24,.21]),undefined,20);
    if(fine)scatter(h,m,ball([s*.69,layout.trunnion[1],layout.trunnion[2]],[.15,.24,.21]),{n:9,seed:151+s*4,u:[s*1.57-.8,s*1.57+.8],v:[-.7,.9],size:.05,bare:0});
    whip(h,m,[s*.16,.5,-1.22],s<0?.62:.78);
  }
  // Two upright pods stand at the tail.
  for(const s of sides)turned(G(h,'Tail pod',[s*.34,.12,-1.36],[-Math.PI/2,0,0]),m.skin,[[-.04,.09,.09],[0,.125,.125],[.36,.125,.125],[.44,.1,.1],[.47,.05,.05]],12);
  // Five blisters around the stern.
  for(const d of [-2,-1,0,1,2]) {
    const q=Math.PI+d*.5,[x,z]=egg(q);
    ellipsoid(h,m.skin,m3([x*.985,.16,-.3+(z+.3)*.985]),m3([.1,.1,.1]),undefined,16);
    if(fine)scatter(h,m,ball([x*.985,.16,-.3+(z+.3)*.985],[.1,.1,.1]),{n:5,seed:171+d*8,u:d?[q-1,q+1]:[q+.4,q+1.2],v:[0,1],size:.035,bare:.4});
  }
  if(fine) {
    // One joint runs round the lens and five more divide its roof.
    T(h,m.groove,[...Array(29)].map((_,i)=>{const [x,,z]=ringAt(mix(.12,.88,i/28),rise[8]);return [x*.997,rise[8][0]-.004,z];}),.02,5,1).userData.cause={scuff:.9};
    for(const t of [.2,.35,.5,.65,.8])T(h,m.groove,[8,9,11].map(j=>{const [x,,z]=ringAt(t,rise[j]);return [x,rise[j][0]-.004,z];}),.018,5,1);
  }
  // The cupola stands on a wider ring.
  turned(G(h,'Cupola ring',[0,.56,-.56],[-Math.PI/2,0,0]),m.skin,[[-.03,.8,.8],[.035,.8,.8],[.06,.77,.77],[.06,.6,.6]],fine?40:24,null,[false,false]);
  station(group(h,'Command hatch',m3([0,.66,-.56])),m,c,fine?40:24);
  if(fine) {
    // Wear round the shoulder of the egg, its lower edge and the hatch.
    const skin=(u,y)=>ringAt(-u,[y,between(rise.map(([a,b])=>[-a,b]),-y)[1]]);
    rub(h,m,(u,v)=>skin(u,.44+v),5.6,{clusters:18,seed:3,spread:.1,size:.085});
    rub(h,m,(u,v)=>skin(u,-.12+v),6.2,{clusters:16,seed:401,spread:.12,size:.085});
    worn(h,m,(t,d)=>{const p=skin(t,-.1+d);return [p[0]*1.004,p[1],-.3+(p[2]+.3)*1.004];},28,.9,{reverse:true});
    // Dark runs down the flank from the seam below the hatch.
    for(let i=0;i<14;i++) {
      const u=(i+.7*Math.abs(Math.sin(i*5.3)))/14,L=.14+.3*Math.abs(Math.sin(i*2.9));
      drip(h,m,(t,d)=>{const y=.44-t*L,p=skin(u-d*.16,y);return m3([p[0]*1.006,p[1]+.004,-.3+(p[2]+.3)*1.006]);},.07+.06*Math.abs(Math.sin(i*4.1)),500+i*9,.6);
    }
  }
  const gun=G(h,'Main cannon',layout.trunnion,[pitch,0,0]);
  // Rounded shroud, yellow sleeve, bare tube, brown collar and dark muzzle.
  body(gun,m.skin,[[1.5,.11,-.1,.1],[1.44,.17,-.14,.14],[1.2,.23,-.18,.18],[.6,.3,-.21,.21],[.05,.33,-.23,.215],[-.12,.32,-.2,.18],[-.2,.24,-.12,.1]],{e:.62,nu:28,nv:12});
  C(gun,m.gun,[0,0,0],.13,1.0,'x',.13,20);
  const barrel=G(gun,'Long cannon'),end=layout.bore;
  turned(barrel,m.skin,[[1.4,.1,.1],[1.5,.118,.118],[1.6,.108,.108],[2.2,.09,.09],[3.72,.084,.084],[3.8,.078,.078],[3.8,.06,.06]],20,null,[true,false]);
  turned(barrel,m.gun,[[3.7,.072,.072],[4.86,.062,.062]],18);
  turned(barrel,m.rust,[[4.82,.066,.066],[4.84,.086,.086],[5.16,.086,.086],[5.18,.066,.066]],18);
  turned(barrel,m.muzzle,[[5.16,.064,.064],[5.3,.064,.064],[5.34,.086,.086],[end-.05,.076,.076],[end,.07,.07],[end,.05,.05],[end-.25,.045,.045]],18);
  C(barrel,m.black,[0,0,end-.24],.047,.02,'z',.047,14);
  return {head:h,weapon:gun};
}

function whip(g,m,p,len) {
  const h=G(g,'Aerial',p,[-.09,0,0]);
  loft(h,m.gun,rows([[0,.03,.03],[.09,.026,.026],[.12,.013,.013],[.2,.011,.011],[len,.006,.006]]),null,8,[true,true]);
  C(h,m.gun,[0,len,0],.012,.05,'y',.012,8);
}

export function lowAat(g,m,c,station) {
  const first=g.children.length,fine=c.detail!=='light';
  lowFinish(m);
  g.userData.finish={undercoat:'#8f8d95',cloud:.3,satin:.3};
  skirt(g,m,fine);
  hull(g,m,fine);
  chassis(g,m,fine);
  for(const s of sides)sideGun(g,m,s,fine);
  const parts=turret(g,m,c,station);
  weather(g,m,deck,{ports,mid:(low+high)/2,tall:.345*(high-low)});
  if(c.condition&&c.condition!=='ready')return hurt(g,m,c,g.children.slice(first),parts,{K,hover,deck,roofOn:(x,z)=>Math.max(heightOn(x,z),hoodOn(x,z)),rise:rise.map(q=>[...q]),egg});
  // The joints hang directly from the vehicle, so each part carries the hover.
  for(const part of g.children.slice(first))part.position.y+=hover*K;
  return parts;
}
