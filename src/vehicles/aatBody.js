import {box,cylinder,ellipsoid,group,loft,mix,panel,sides,surface,tau,V} from '../model/geometry.js';
import {axial,barrel,mast,port} from '../machines/hardware.js';
import {plating} from './panels.js';
import {tankAngles} from './tankJoints.js';

// Low AAT hull. Every size below is in metres, measured up from the lower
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
  pivot:[0,3.02,-3.039],trunnion:[0,.38,1.723],bore:5.746,
  arm:[1.02,2.32,-.42],tip:[2.5,2.18,-.5]
};

// --- Skirt -----------------------------------------------------------------
// One flat shovel. A runs from the bow (0) to the rear corner (1), and V from
// the sharp lip to the foot of the hull. The corners are drawn back.
const lip=a=>{
  const s=Math.sin(a*Math.PI/2),c=Math.cos(a*Math.PI/2);
  return [3.7*s**.94,.36*(1-a**5)-.12*a**5+4.31*c**.84];
};
const foot=a=>{
  const s=Math.sin(a*Math.PI/2),c=Math.cos(a*Math.PI/2);
  return [1.2*s,.5+2.85*c**.9];
};
const deck=(a,v)=>{
  const q=Math.abs(a),[x,z]=lip(q),[u,w]=foot(q);
  return [Math.sign(a)*mix(x,u,v),.27+.65*(1-(1-v)**2.3),mix(z,w,v)];
};
const under=(a,v)=>{
  const q=Math.abs(a),[x,z]=lip(q),[u,w]=foot(q),t=.16*v;
  return [Math.sign(a)*mix(x,u,t),mix(.21,0,v),mix(z,w,t)];
};
const ports=[.27,.41,.56];

function scoop(h,m,a0,s) {
  // A long wedge cut back into the top of the lip. It is widest at the mouth.
  const half=.052,v0=.012,v1=.36,n=40;
  const edge=t=>{
    const q=t*tau,d=(1-Math.cos(q))/2;
    const wide=Math.sign(Math.sin(q))*Math.abs(Math.sin(q))**.55*mix(.86,.2,d**1.3);
    return [wide,mix(.05,.93,d)];
  };
  const at=(x,y)=>deck(s*(a0+x*half),mix(v0,v1,y));
  // The deck around the cut, from the outline to the corners of its cell.
  S(h,m.skin,n,6,(t,f)=>{
    // The cell corners fall on whole steps, so its rim has no open notches.
    const [x,y]=edge(t),q=8*t;
    const [ex,ey]=q<1?[q,0]:q<3?[1,(q-1)/2]:q<5?[4-q,1]:q<7?[-1,(7-q)/2]:[q-8,0];
    return at(mix(x,ex,f),mix(y,ey,f));
  },{wrap:true,reverse:s>0});
  const mid=V(...at(0,.4)),back=V(...at(0,1)).sub(V(...at(0,0))).setY(0).normalize();
  const wall=(t,f)=>{
    const p=V(...at(...edge(t))),q=p.clone().sub(mid).multiplyScalar(.62).add(mid).addScaledVector(back,.16);
    q.y=mid.y-.2+.05*edge(t)[1];
    return p.lerp(q,f).toArray();
  };
  S(h,m.edge,n,1,(t,f)=>wall(t,f*.12),{wrap:true,reverse:s<0});
  S(h,m.black,n,4,(t,f)=>wall(t,mix(.12,1,f)),{wrap:true,reverse:s<0,caps:[false,true]});
  const dir=back.clone().negate();
  const tube=G(h,'Launch chamber',mid.clone().addScaledVector(back,.03).add(V(0,-.09,0)).toArray(),[0,Math.atan2(dir.x,dir.z),0]);
  turned(tube,m.gun,[[-.2,.085,.085],[.02,.085,.085],[.02,.062,.062],[-.06,.058,.058]],20,null,[true,false]);
  turned(tube,m.bearing,[[-.1,.05,.05],[0,.045,.045],[.05,.018,.018]],14);
}

function skirt(g,m,fine) {
  const h=G(g,'Armored bow');
  const cell=.052;
  for(const s of sides) {
    // Cells with a scoop leave their hole open. The rest is one clean sheet.
    const cuts=[0,...ports.flatMap(a=>[a-cell,a+cell]),1];
    const patch=(a,b,v0,v1,nu,nv)=>S(h,m.skin,nu,nv,(u,v)=>deck(s*mix(a,b,u),mix(v0,v1,v)),{reverse:s<0});
    for(let i=0;i<cuts.length-1;i++) {
      const [a,b]=[cuts[i],cuts[i+1]],open=i%2===1;
      const nu=Math.max(4,Math.round((b-a)*(fine?70:36)));
      if(open) {patch(a,b,.36,1,nu,12);patch(a,b,0,.012,nu,1);scoop(h,m,ports[(i-1)/2],s);}
      else patch(a,b,0,1,nu,fine?22:12);
    }
    // Knife lip: a narrow flat band, then a face that runs in underneath.
    S(h,m.edge,64,1,(u,v)=>{const a=s*u,p=deck(a,0),q=under(a,0);return p.map((n,i)=>mix(q[i],n,v));},{reverse:s<0});
    S(h,m.under,64,3,(u,v)=>under(s*u,1-v),{reverse:s<0});
    // Rear face, set in behind the overhanging edge of the deck.
    S(h,m.under,14,3,(u,v)=>{
      const p=deck(s,u),y=mix(.21*Math.max(0,1-u/.16),p[1],v);
      return [p[0],y,p[2]+.05];
    },{reverse:s<0});
  }
  // Flat belly between the lower edges.
  S(h,m.under,80,3,(u,v)=>{const a=2*u-1,p=under(a,1),q=[Math.sign(a)*foot(Math.abs(a))[0]*.6,.02,.6];return p.map((n,i)=>mix(n,q[i],v));},{reverse:true});
  // Two rings of thin armor, broken unevenly so that no spokes appear.
  const p=plating(h,(a,v)=>m3(deck(a,v)));
  const tile=(s,mat,a,b,v0,v1,l)=>s>0?p.tile(mat,a,b,v0,v1,l*K,14,8,(l+.012)*K):p.tile(mat,-b,-a,v0,v1,l*K,14,8,(l+.012)*K);
  for(const s of sides) {
    for(const [a,b,l] of [[.012,.2,.016],[.625,.8,.016],[.808,.994,.024]])tile(s,m.skin,a,b,.03,.4,l);
    for(const [a,b,l] of [[.012,.3,.026],[.308,.52,.016],[.528,.79,.026],[.8,.994,.016]])tile(s,m.plate,a,b,.418,.94,l);
  }
  return h;
}

// --- Hull ------------------------------------------------------------------
// Sections from the prow to the tail. Each row holds five corners: keel, waist,
// shoulder, roof edge and crest. Every strip is its own sheet, so the corners
// stay hard while the long lines run smooth.
const frames=[
  [3.28,[.44,.84],[.5,.93],[.38,1.02],[.2,1.05],[0,1.05]],
  [2.75,[.92,.84],[1.02,1.1],[.72,1.64],[.3,1.82],[0,1.84]],
  [2.0,[1.12,.84],[1.22,1.24],[.9,2.04],[.46,2.24],[0,2.27]],
  [1.0,[1.2,.8],[1.29,1.42],[1.0,2.3],[.58,2.49],[0,2.52]],
  [.1,[1.22,.42],[1.31,1.62],[1.05,2.45],[.66,2.62],[0,2.65]],
  [-.9,[1.1,1.02],[1.25,1.84],[1.02,2.52],[.66,2.68],[0,2.7]],
  [-1.75,[.95,1.62],[1.08,2.06],[.9,2.5],[.58,2.64],[0,2.66]],
  [-2.2,[.84,1.86],[.93,2.16],[.78,2.42],[.5,2.52],[0,2.54]]
];
const section=(z,k)=>{
  const j=Math.min(frames.length-1,Math.max(1,frames.findIndex(f=>f[0]<=z)));
  const at=i=>frames[Math.min(frames.length-1,Math.max(0,i))],[a,b]=[at(j-1),at(j)],t=(z-a[0])/(b[0]-a[0]);
  return [0,1].map(i=>{
    const d=(p,q)=>p[0]===q[0]?0:(q[k][i]-p[k][i])/(q[0]-p[0]);
    const s=d(a,b),l=d(at(j-2),a)||s,r=d(b,at(j+1))||s,w=b[0]-a[0];
    const m0=l*s>0?2*l*s/(l+s):0,m1=r*s>0?2*r*s/(r+s):0;
    return (1+2*t)*(1-t)**2*a[k][i]+t*(1-t)**2*w*m0+t*t*(3-2*t)*b[k][i]+t*t*(t-1)*w*m1;
  });
};
const Z0=frames[0][0],Z1=frames.at(-1)[0];
const shellAt=(k,u,z,d=0)=>{const a=section(z,k),b=section(z,k+1);return [mix(a[0],b[0],u)+d*.9,mix(a[1],b[1],u)+d*.3,z];};

function hull(g,m,fine) {
  const h=G(g,'Sloped casemate'),nv=fine?40:22;
  for(const s of sides) {
    const side=G(h,s>0?'Port hull':'Starboard hull');side.scale.x=s;
    for(let k=1;k<5;k++)S(side,m.skin,k===2?6:3,nv,(u,v)=>shellAt(k,u,mix(Z1,Z0,v)));
    S(side,m.under,2,nv,(u,v)=>{const z=mix(Z1,Z0,v),[x,y]=section(z,1);return [x*u,y,z];});
    S(side,m.edge,4,4,(u,v)=>{const k=1+v*3.999,i=Math.floor(k),a=section(Z1,i),b=section(Z1,i+1);const q=k-i;return [mix(a[0],b[0],q)*(1-u),mix(a[1],b[1],q),Z1];});
    // Slab armor on the flank: two thick plates with a raked open joint.
    const slab=(mat,z0,z1,u0,u1,l,rake=0)=>plating(side,(a,b)=>{
      const u=mix(u0,u1,a),z=mix(z0,z1,b)-rake*(u-.5);return m3(shellAt(2,u,z));
    }).tile(mat,0,1,0,1,l*K,8,14,(l+.02)*K);
    slab(m.skin,-.42,2.42,.06,.94,.055,.55);
    slab(m.plate,-1.68,-.5,.1,.92,.04,.35);
    // Nose cheek, in front of the raked joint.
    slab(m.plate,2.62,3.2,.1,.86,.045,.3);
    const gun=G(side,'Hull blaster',[.98,1.02,2.7]);
    turned(gun,m.edge,[[-.5,.12,.1],[-.1,.12,.1],[.02,.09,.08]],12);
    barrel(gun,m,[0,0,0],.36*K,.042*K,m.gun);
  }
  // Raised keel from the foot of the prow to the pilot's dome.
  const ridge=[[3.66,.93,.56,.02],[3.4,1.03,.44,.06],[3.18,1.2,.22,.1],[2.72,1.88,.21,.12],[2.5,2.1,.2,.1]];
  const line=(i,x,up)=>{const [z,y,w,t]=ridge[i];return [x*w,y+(up?t:-.12),z+(up?t*.55:0)];};
  for(let i=1;i<ridge.length;i++) {
    S(h,m.edge,2,1,(u,v)=>{const a=line(i-1,1-2*u,true),b=line(i,1-2*u,true);return a.map((n,j)=>mix(n,b[j],v));},{reverse:true});
    for(const s of sides)S(h,m.edge,1,1,(u,v)=>{const a=line(i-1,s,!!u),b=line(i,s,!!u);return a.map((n,j)=>mix(n,b[j],v));},{reverse:s>0});
  }
  const dome=G(h,'Pilot dome',[0,2.18,2.12],[-.98,0,0]);
  ellipsoid(dome,m.under,[0,0,0],m3([.385,.52,.13]),undefined,36);
  ellipsoid(dome,m.trim,[0,0,.03*K],m3([.35,.485,.2]),undefined,40);
  // Low hood behind the dome, with a wedge front and a clean flat roof.
  const top=[[1.2,2.5,.3],[.72,2.86,.52],[.2,2.93,.62],[-1.5,2.93,.62],[-1.95,2.76,.54],[-2.12,2.5,.46]];
  for(let i=1;i<top.length;i++) {
    const [a,b]=[top[i-1],top[i]],at=(x,q)=>{const r=a.map((n,j)=>mix(n,b[j],q));return [x*r[2],r[1],r[0]];};
    S(h,i%2?m.plate:m.skin,2,2,(u,v)=>at((1-2*u)*.8,v),{reverse:true});
    for(const s of sides)S(h,m.skin,2,2,(u,v)=>{const p=at(s*.8,v),q=at(s,v);return [mix(p[0],q[0]*1.12,u),mix(p[1],2.5,u**1.4),p[2]];},{reverse:s<0});
  }
  B(h,m.plate,[0,2.95,-.35],[.62,.07,1.15],.025);
  return h;
}

// Inclined keel with the two lift cylinders, and the tail box.
function chassis(g,m) {
  const h=G(g,'Repulsorlift chassis');
  plate(h,m.under,[[.75,.09],[.55,.05],[-.35,.62],[-2.35,1.98],[-2.2,2.3],[.6,.95]],1.72,.03,[0,0,0],[0,-Math.PI/2,0],(z,y,x)=>[z,y,x]);
  const dir=V(0,1.78,-2.02).normalize(),tilt=Math.atan2(dir.z,dir.y);
  for(const s of sides) {
    const e=G(h,'Lift cylinder',[s*1.26,.5,.42],[tilt,0,0]);
    const ringOf=(mat,list)=>loft(e,mat,rows(list.map(([y,r])=>[y,r,r])),null,36,[true,true]);
    ringOf(m.skin,[[-.08,.37],[0,.41],[.62,.41],[.68,.37],[.72,.37]]);
    ringOf(m.plate,[[1.66,.37],[1.7,.43],[2.36,.45],[2.42,.4],[2.42,.3],[2.3,.3]]);
    C(e,m.black,[0,2.32,0],.3,.03,'y',.3,28);
    C(e,m.edge,[0,2.42,0],.2,.26,'y',.2,24);
    C(e,m.alloy,[0,1.2,0],.24,1.1,'y',.24,28);
    // The saddle covers the piston on the inboard side and leaves two rails.
    S(e,m.skin,22,2,(u,v)=>{const a=-s*Math.PI/2+mix(-1.95,1.95,u);return [.385*Math.sin(a),mix(.66,1.72,v),.385*Math.cos(a)];});
    S(e,m.under,22,2,(u,v)=>{const a=-s*Math.PI/2+mix(-1.95,1.95,u);return [.335*Math.sin(a),mix(.66,1.72,v),.335*Math.cos(a)];},{reverse:true});
    for(const d of [-1,1]){const a=-s*Math.PI/2+d*1.95;B(e,m.edge,[.36*Math.sin(a),1.19,.36*Math.cos(a)],[.05,1.06,.05],.01,[0,a,0]);}
  }
  const rear=G(h,'Aft plate');
  // Faceted tail: a deep box under the turret with a raked transom.
  const path=[[-1.85,2.44],[-1.85,2.02],[-2.62,1.86],[-2.86,1.62],[-3.86,1.6],[-4.2,1.98],[-4.14,2.4]];
  plate(rear,m.skin,path,1.78,.05,[0,0,0],[0,-Math.PI/2,0]);
  for(const s of sides) {
    plate(rear,m.plate,[[-2.2,2.36],[-2.2,2.1],[-2.72,1.98],[-2.98,1.74],[-3.42,1.74],[-3.42,2.36]],.07,.018,[s*.94,0,0],[0,-Math.PI/2,0]);
    plate(rear,m.plate,[[-3.5,2.36],[-3.5,1.72],[-3.8,1.72],[-4.08,2.02],[-4.05,2.36]],.05,.018,[s*.94,0,0],[0,-Math.PI/2,0]);
  }
  // Narrow neck in shadow. The saucer floats over a real gap.
  C(h,m.black,[0,2.5,-3.12],.66,.3,'y',.62,40);
  C(h,m.under,[0,2.44,-3.12],.8,.06,'y',.78,40);
}

// --- Side guns -------------------------------------------------------------
function sideGun(g,m,s) {
  const yoke=G(g,s<0?'Starboard repeater':'Port repeater',[s*layout.arm[0],layout.arm[1],layout.arm[2]]);
  const [ax,ay,az]=layout.arm,[tx,ty,tz]=layout.tip,L=tx-ax;
  const fixed=G(yoke,'Fixed axle');fixed.scale.x=s;
  // A flat swept arm of six hard faces, thick at the hull and thin at the gun.
  const ringAt=t=>{
    const x=mix(-.12,L-.04,t),y=mix(0,ty-ay,t),z=mix(0,tz-az,t)-.1*(1-t);
    const hh=mix(.27,.125,t),c=mix(.48,.16,t);
    return [[c,0],[c*.62,hh],[-c*.6,hh*.9],[-c,0],[-c*.6,-hh],[c*.62,-hh]].map(([dz,dy])=>[x,y+dy,z+dz]);
  };
  for(let i=0;i<6;i++)S(fixed,i===1?m.plate:m.skin,1,6,(u,v)=>{const r=ringAt(v),a=r[i],b=r[(i+1)%6];return a.map((n,j)=>mix(n,b[j],u));},{reverse:true});
  S(fixed,m.edge,3,3,(u,v)=>{const r=ringAt(1),a=r[Math.round(u*3)],b=r[(6-Math.round(u*3))%6];return a.map((n,j)=>mix(n,b[j],v));},{reverse:true});
  C(fixed,m.bearing,[L-.01,ty-ay,tz-az],.1,.12,'x',.1,20);
  const spin=G(yoke,'Sponson',[s*L,ty-ay,tz-az]);
  const box0=G(spin,'Repeater housing',[s*.17,0,0]);
  // Angular gun box in two stacked parts with a step between them.
  plate(box0,m.skin,[[.4,-.02],[.4,.16],[.26,.21],[-.42,.21],[-.5,.13],[-.5,-.02]],.24,.018,[0,0,0],[0,-Math.PI/2,0]);
  plate(box0,m.plate,[[.32,-.05],[-.46,-.05],[-.4,-.23],[.24,-.23]],.2,.018,[0,0,0],[0,-Math.PI/2,0]);
  B(box0,m.black,[0,-.035,-.04],[.2,.05,.7]);
  for(const [x,y,r,len,z] of [[0,.09,.036,1.45,.36],[.06,-.13,.024,.85,.26],[-.06,-.13,.024,.85,.26]]) {
    const gun=G(box0,'Light blaster',[x,y,z]);
    C(gun,m.edge,[0,0,.1],r*1.7,.26,'z',r*1.5,16);
    C(gun,m.bearing,[0,0,.32],r*1.3,.22,'z',r*1.2,16);
    barrel(gun,m,[0,0,0],len*K,r*K,m.alloy,1.05);
  }
}

// --- Turret ----------------------------------------------------------------
function turret(g,m,c,station) {
  const {yaw,pitch}=tankAngles(c);
  const h=G(g,'Rotating gun platform',layout.pivot,[0,yaw,0]);
  // A flat saucer with a hard rim. The bow side is cut straight between the
  // two cheeks, and the stern is drawn out.
  const plan=(w,cut)=>([x,y,z])=>[x,y,Math.min(z,cut*K)];
  const cone=(mat,list,cut)=>loft(h,mat,rows(list.map(([y,w,d,z,p=.94])=>[y,w,d,0,z,p])),plan(0,cut),72,[true,true]);
  cone(m.under,[[-.3,.72,.8,-.16],[-.02,1.3,1.32,-.2]],.78);
  cone(m.skin,[[-.02,1.34,1.36,-.2],[.12,1.36,1.38,-.2]],.8);
  cone(m.edge,[[.12,1.33,1.35,-.2],[.15,1.33,1.35,-.2]],.79);
  cone(m.skin,[[.15,1.36,1.38,-.2],[.2,1.34,1.36,-.2],[.4,.98,1.02,-.24],[.46,.86,.9,-.26]],.8);
  cone(m.plate,[[.44,.8,.84,-.26],[.49,.77,.81,-.26]],.7);
  for(const s of sides) {
    // Cheeks reach forward to the trunnion as two flat bevelled plates.
    plate(h,m.skin,[[.5,-.2],[.5,.42],[1.05,.5],[1.72,.54],[1.92,.42],[1.86,.22],[1.2,-.06]],.13,.025,[s*.52,0,0],[0,-Math.PI/2,0]);
    C(h,m.edge,[s*.62,layout.trunnion[1],layout.trunnion[2]],.13,.08,'x',.13,24);
    for(const [a,r] of [[1.25,.09],[2.2,.09]]) {
      const lens=G(h,'Hull port',[s*1.32*Math.sin(a),.05,-.2+1.34*Math.cos(a)],[0,s*a,0]);
      port(lens,m,[0,0,0],r*K,m.under,'z',m.edge);
    }
    mast(h,m,m3([-.7,.38,s*.09-.85]),(s<0?.62:.76)*K,2.6,m.edge,[-.07,0,0]);
  }
  port(G(h,'Aft port',[0,.05,-1.57],[0,Math.PI,0]),m,[0,0,0],.1*K,m.under,'z',m.edge);
  station(group(h,'Command hatch',m3([0,.5,-.24])),m,c);
  const gun=G(h,'Main cannon',layout.trunnion,[pitch,0,0]);
  // Breech housing: a long flat wedge with a raised armored hood.
  const wedge=[[-.8,.34,-.2,.17],[.1,.36,-.24,.2],[.55,.31,-.2,.17],[1.05,.15,-.13,.12],[1.2,.12,-.1,.1]];
  for(let i=1;i<wedge.length;i++) {
    const [a,b]=[wedge[i-1],wedge[i]],r=v=>a.map((n,j)=>mix(n,b[j],v));
    const corner=(v,k)=>{const [z,w,lo,hi]=r(v),q=.62;return [[w,lo*q],[w,hi*q],[w*q,hi],[-w*q,hi],[-w,hi*q],[-w,lo*q],[-w*q,lo],[w*q,lo]][k%8].concat(z);};
    for(let k=0;k<8;k++)S(gun,k===2?m.plate:m.skin,1,2,(u,v)=>{const p=corner(v,k),q=corner(v,k+1);return p.map((n,j)=>mix(n,q[j],u));});
  }
  for(const e of [0,1]) {
    const [z,w,lo,hi]=wedge.at(-e);
    B(gun,m.edge,[0,(lo+hi)/2,z+(e?-.02:.02)],[w*1.3,(hi-lo)*.7,.03]);
  }
  plate(gun,m.plate,[[-.62,.18],[-.5,.27],[.34,.27],[.62,.17],[.42,.02],[-.1,.06],[-.3,.16]],.62,.03,[0,0,0],[0,-Math.PI/2,0]);
  C(gun,m.bearing,[0,0,0],.12,1.0,'x',.12,24);
  const tube=G(gun,'Long cannon'),end=layout.bore;
  turned(tube,m.gun,[[1.15,.1,.1],[1.5,.085,.085],[1.52,.1,.1],[1.66,.1,.1],[1.68,.075,.075],[3.3,.072,.072],[3.32,.085,.085],[3.42,.085,.085],[3.44,.06,.06],
    [4.62,.056,.056],[4.64,.08,.08],[4.96,.08,.08],[4.98,.062,.062],[5.12,.062,.062],[5.2,.085,.085],[end-.05,.072,.072],[end,.068,.068],[end,.05,.05],[end-.25,.045,.045]],28);
  C(tube,m.black,[0,0,end-.24],.047,.02,'z',.047,20);
  return {head:h,weapon:gun};
}

export function lowAat(g,m,c,station) {
  const first=g.children.length,fine=c.detail!=='light';
  skirt(g,m,fine);
  hull(g,m,fine);
  chassis(g,m);
  for(const s of sides)sideGun(g,m,s);
  const parts=turret(g,m,c,station);
  // The joints hang directly from the vehicle, so each part carries the hover.
  for(const part of g.children.slice(first))part.position.y+=hover*K;
  return parts;
}
