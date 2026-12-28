import {box,cylinder,ellipsoid,group,loft,mix,panel,sides,surface,V} from '../model/geometry.js';
import {axial} from '../machines/hardware.js';
import {armFittings,deckFittings,flankFittings,gunFittings,keelFittings,liftFittings,roofFittings,tailFittings,turretFittings} from './aatLowDetail.js';
import {deckPaint,flankPaint,lowFinish,turretPaint} from './aatLowPaint.js';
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
  arm:[1.02,2.32,-.42],tip:[2.5,2.1,-.5]
};

// --- Skirt -----------------------------------------------------------------
// One flat shovel. A runs from the bow (0) to the rear corner (1), and V from
// the thin lip to the foot of the hull. The back is cut straight across.
const back=.3;
const lip=a=>{
  const s=Math.sin(a*Math.PI/2),c=Math.cos(a*Math.PI/2);
  return [3.7*s**.9,back+4.37*c**.84];
};
const foot=a=>{
  const s=Math.sin(a*Math.PI/2),c=Math.cos(a*Math.PI/2);
  return [1.2*s,back+3.05*c**.9];
};
const deck=(a,v)=>{
  const q=Math.abs(a),[x,z]=lip(q),[u,w]=foot(q);
  return [Math.sign(a)*mix(x,u,v),.27+.65*(1-(1-v)**2.3),mix(z,w,v)];
};
// The lowest line stays above the 0.43 m of ground error a drive accepts.
// Below the lip: a short undercut, an upright blade and a sloping belly.
const keelRows=[[0,.215],[.03,.17],[.034,-.05],[.2,-.13]];
const under=(a,j)=>{
  const q=Math.abs(a),[x,z]=lip(q),[u,w]=foot(q),[t,y]=keelRows[j];
  return [Math.sign(a)*mix(x,u,t),y,Math.max(back,mix(z,w,t))];
};
const ports=[.27,.41,.56];

function scoop(h,m,a0,s) {
  // A long wedge cut back into the top of the lip. It is widest at the mouth.
  const half=.052,v0=.012,v1=.36,n=24;
  const edge=t=>{
    const q=t*2*Math.PI,d=(1-Math.cos(q))/2;
    const wide=Math.sign(Math.sin(q))*Math.abs(Math.sin(q))**.55*mix(.86,.2,d**1.3);
    return [wide,mix(.05,.93,d)];
  };
  const at=(x,y)=>deck(s*(a0+x*half),mix(v0,v1,y));
  // The deck around the cut, from the outline to the corners of its cell.
  S(h,m.skin,n,3,(t,f)=>{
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
  S(h,m.black,n,2,(t,f)=>wall(t,mix(.12,1,f)),{wrap:true,reverse:s<0,caps:[false,true]});
  const dir=back.clone().negate();
  const tube=G(h,'Launch chamber',mid.clone().addScaledVector(back,.03).add(V(0,-.09,0)).toArray(),[0,Math.atan2(dir.x,dir.z),0]);
  turned(tube,m.gun,[[-.2,.085,.085],[.02,.085,.085],[.02,.062,.062],[-.06,.058,.058]],12,null,[true,false]);
  turned(tube,m.bearing,[[-.1,.05,.05],[0,.045,.045],[.05,.018,.018]],10);
}

function skirt(g,m,fine) {
  const h=G(g,'Armored bow');
  const cell=.052;
  for(const s of sides) {
    // Cells with a scoop leave their hole open. The rest is one clean sheet.
    const cuts=[0,...ports.flatMap(a=>[a-cell,a+cell]),1];
    const patch=(a,b,v0,v1,nu,nv)=>S(h,m.skin,nu,nv,(u,v)=>deck(s*mix(a,b,u),mix(v0,v1,v)),{reverse:s<0});
    for(let i=0;i<cuts.length-1;i++) {
      const [a,b]=[cuts[i],cuts[i+1]],open=i%2===1,nu=Math.max(2,Math.round((b-a)*24));
      if(open) {patch(a,b,.36,1,nu,4);patch(a,b,0,.012,nu,1);scoop(h,m,ports[(i-1)/2],s);}
      else patch(a,b,0,1,nu,7);
    }
    const N=32,band=(mat,f)=>S(h,mat,N,1,f,{reverse:s<0});
    band(m.edge,(u,v)=>{const a=s*u,p=deck(a,0),q=under(a,0);return p.map((n,i)=>mix(q[i],n,v));});
    band(m.black,(u,v)=>under(s*u,v?0:1));
    band(m.under,(u,v)=>under(s*u,v?1:2));
    band(m.under,(u,v)=>under(s*u,v?2:3));
    // Flat rear face, cut square at the corner.
    const [x,w]=[lip(1)[0],foot(1)[0]],at=t=>mix(x,w,t);
    S(h,m.under,8,1,(u,v)=>[s*at(u),v?deck(1,u)[1]:-.13+Math.max(0,1-u/.2)*.08,back],{reverse:s<0});
    S(h,m.edge,1,1,(u,v)=>[s*mix(x,at(.034),1-v),mix(.215,-.05,u),back],{reverse:s<0});
  }
  // Bulkhead behind the hull's foot, between the two rear faces.
  B(h,m.under,[0,.33,back-.01],[2.42,.92,.04]);
  // Flat belly between the lower edges.
  S(h,m.under,64,1,(u,v)=>{const p=under(2*u-1,3);return v?[p[0]*.5,-.13,back]:p;},{reverse:true});
  // Two rings of thin armor, broken unevenly so that no spokes appear.
  const p=plating(h,(a,v)=>m3(deck(a,v)));
  const tile=(s,mat,a,b,v0,v1,l)=>{
    const [u0,u1]=s>0?[a,b]:[-b,-a];
    return p.tile(mat,u0,u1,v0,v1,l*K,Math.max(3,Math.round((b-a)*28)),4,(l+.012)*K);
  };
  for(const s of sides)for(const [ring,v0,v1] of [[outer,.03,.4],[inner,.418,.94]])
    for(const [a,b,l,mat] of ring)tile(s,m[mat],a,b,v0,v1,l);
  if(fine)deckFittings(h,m,deck);
  deckPaint(h,m,deck,fine);
  return h;
}
// Bearing from, bearing to, lift and finish of each plate.
const outer=[[.012,.2,.016,'skin'],[.625,.8,.016,'skin'],[.808,.994,.024,'skin']];
const inner=[[.012,.3,.026,'plate'],[.308,.52,.016,'plate'],[.528,.79,.026,'plate'],[.8,.994,.016,'plate']];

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
  [-1.75,[1.0,1.56],[1.14,2.0],[.98,2.46],[.62,2.58],[0,2.6]],
  [-2.2,[.97,1.72],[1.08,2.06],[.95,2.4],[.6,2.46],[0,2.47]],
  [-2.75,[.92,1.78],[1.0,2.08],[.9,2.36],[.6,2.42],[0,2.43]]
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
  const h=G(g,'Sloped casemate'),nv=16;
  for(const s of sides) {
    const side=G(h,s>0?'Port hull':'Starboard hull');side.scale.x=s;
    for(let k=1;k<5;k++)S(side,m.skin,k===2?2:1,nv,(u,v)=>shellAt(k,u,mix(Z1,Z0,v)));
    S(side,m.under,1,nv,(u,v)=>{const z=mix(Z1,Z0,v),[x,y]=section(z,1);return [x*u,y,z];});
    S(side,m.edge,4,4,(u,v)=>{const k=1+v*3.999,i=Math.floor(k),a=section(Z1,i),b=section(Z1,i+1);const q=k-i;return [mix(a[0],b[0],q)*(1-u),mix(a[1],b[1],q),Z1];});
    // Slab armor on the flank: two thick plates with a raked open joint.
    const slab=(mat,z0,z1,u0,u1,l,rake=0)=>plating(side,(a,b)=>{
      const u=mix(u0,u1,a),z=mix(z0,z1,b)-rake*(u-.5);return m3(shellAt(2,u,z));
    }).tile(mat,0,1,0,1,l*K,3,Math.max(3,Math.round((z1-z0)*5)),(l+.02)*K);
    slab(m.skin,-.42,2.42,.06,.94,.055,.55);
    slab(m.plate,-1.68,-.5,.1,.92,.04,.35);
    slab(m.skin,-2.5,-1.76,.1,.9,.03,.2);
    // Nose cheek, in front of the raked joint.
    slab(m.plate,2.62,3.2,.1,.86,.045,.3);
    flankPaint(side,m,(u,z)=>shellAt(2,u,z),[Z1,Z0],fine);
    if(fine)flankFittings(side,m,(u,z)=>shellAt(2,u,z),[Z1,Z0]);
    const gun=G(side,'Hull blaster',[.98,1.02,2.7]);
    turned(gun,m.edge,[[-.5,.12,.1],[-.1,.12,.1],[.02,.09,.08]],10);
    lightBarrel(gun,m,m.gun,.36,.042);
  }
  // Raised keel from the foot of the prow to the pilot's dome.
  const ridge=[[3.66,.93,.56,.02],[3.4,1.03,.44,.06],[3.18,1.2,.22,.1],[2.72,1.88,.21,.12],[2.5,2.1,.2,.1]];
  const line=(i,x,up)=>{const [z,y,w,t]=ridge[i];return [x*w,y+(up?t:-.12),z+(up?t*.55:0)];};
  for(let i=1;i<ridge.length;i++) {
    S(h,m.edge,2,1,(u,v)=>{const a=line(i-1,1-2*u,true),b=line(i,1-2*u,true);return a.map((n,j)=>mix(n,b[j],v));},{reverse:true});
    for(const s of sides)S(h,m.edge,1,1,(u,v)=>{const a=line(i-1,s,!!u),b=line(i,s,!!u);return a.map((n,j)=>mix(n,b[j],v));},{reverse:s>0});
  }
  const dome=G(h,'Pilot dome',[0,2.18,2.12],[-.98,0,0]);
  ellipsoid(dome,m.under,[0,0,0],m3([.385,.52,.13]),undefined,20);
  ellipsoid(dome,m.trim,[0,0,.03*K],m3([.35,.485,.2]),undefined,28);
  // A long hood grows out of the slope behind the dome. Its nose and its flanks
  // run down to the hull itself, so no box edge stands on the roof.
  const rest=(x,z)=>{
    for(let k=2;k<5;k++){const a=section(z,k),b=section(z,k+1);if(x<=a[0]&&x>=b[0])return mix(a[1],b[1],(a[0]-x)/(a[0]-b[0]||1));}
    return section(z,2)[1];
  };
  const top=[[1.62,null,.06,.12],[.5,2.84,.4,.86],[.12,2.93,.46,.94],[-1.35,2.93,.46,.94],[-1.95,2.7,.44,.9],[-2.5,null,.36,.8]];
  for(let i=1;i<top.length;i++) {
    const [a,b]=[top[i-1],top[i]].map(([z,y,q,o])=>[z,y??rest(q,z)-.004,q,o]);
    const row=v=>a.map((n,j)=>mix(n,b[j],v)),n=Math.max(1,Math.round((a[0]-b[0])*3));
    S(h,i===3?m.plate:m.skin,2,n,(u,v)=>{const [z,y,q]=row(v);return [(1-2*u)*q,y,z];},{reverse:true});
    for(const s of sides)S(h,i%2?m.skin:m.plate,1,n,(u,v)=>{const [z,y,q,o]=row(v);return u?[s*o,rest(o,z)-.012,z]:[s*q,y,z];},{reverse:s<0});
  }
  if(fine)roofFittings(h,m,dome);
  return h;
}

// Inclined keel with the two lift cylinders, and the tail box.
function chassis(g,m,fine) {
  const h=G(g,'Repulsorlift chassis');
  plate(h,m.under,[[.75,.09],[.55,.05],[-.35,.62],[-2.35,1.98],[-2.2,2.3],[.6,.95]],1.72,.03,[0,0,0],[0,-Math.PI/2,0],(z,y,x)=>[z,y,x]);
  const dir=V(0,1.78,-2.02).normalize(),tilt=Math.atan2(dir.z,dir.y);
  for(const s of sides) {
    const e=G(h,'Lift cylinder',[s*1.26,.5,.42],[tilt,0,0]);
    const ringOf=(mat,list)=>loft(e,mat,rows(list.map(([y,r])=>[y,r,r])),null,20,[true,true]);
    ringOf(m.skin,[[-.08,.37],[0,.41],[.62,.41],[.68,.37],[.72,.37]]);
    ringOf(m.plate,[[1.66,.37],[1.7,.43],[2.36,.45],[2.42,.4],[2.42,.3],[2.3,.3]]);
    C(e,m.black,[0,2.32,0],.3,.03,'y',.3,16);
    C(e,m.edge,[0,2.42,0],.2,.26,'y',.2,16);
    C(e,m.alloy,[0,1.2,0],.24,1.1,'y',.24,16);
    // The saddle covers the piston on the inboard side and leaves two rails.
    S(e,m.skin,12,1,(u,v)=>{const a=-s*Math.PI/2+mix(-1.95,1.95,u);return [.385*Math.sin(a),mix(.66,1.72,v),.385*Math.cos(a)];});
    S(e,m.under,12,1,(u,v)=>{const a=-s*Math.PI/2+mix(-1.95,1.95,u);return [.335*Math.sin(a),mix(.66,1.72,v),.335*Math.cos(a)];},{reverse:true});
    if(fine)liftFittings(e,m,s);
    for(const d of [-1,1]){const a=-s*Math.PI/2+d*1.95;B(e,m.edge,[.36*Math.sin(a),1.19,.36*Math.cos(a)],[.05,1.06,.05],.01,[0,a,0]);}
  }
  const rear=G(h,'Aft plate');
  // The spine of the hull runs into a block with a chamfered stern. A smaller
  // tray hangs below it, and a proud sill runs along the top.
  const side=[0,-Math.PI/2,0],mid=[0,0,0];
  plate(rear,m.skin,[[-2.56,2.44],[-2.56,2.04],[-2.86,1.76],[-3.7,1.76],[-4.24,2.12],[-4.24,2.36],[-4.16,2.44]],1.9,.035,mid,side);
  plate(rear,m.under,[[-2.8,1.8],[-2.94,1.56],[-3.5,1.56],[-3.78,1.8]],1.26,.03,mid,side);
  plate(rear,m.plate,[[-2.72,2.41],[-2.72,2.5],[-4.0,2.5],[-4.1,2.41]],1.66,.015,mid,side);
  B(rear,m.black,[0,2.24,-4.275],[1.3,.13,.03]);
  for(const s of sides) {
    plate(rear,m.plate,[[-2.68,2.34],[-2.68,2.12],[-2.94,1.88],[-3.3,1.88],[-3.3,2.34]],.06,.016,[s*.985,0,0],side);
    plate(rear,m.plate,[[-3.38,2.34],[-3.38,1.88],[-3.66,1.88],[-4.06,2.14],[-4.06,2.34]],.06,.016,[s*.985,0,0],side);
  }
  // Narrow neck in shadow. The turret floats over a real gap.
  C(h,m.black,[0,2.5,-3.12],.66,.36,'y',.62,24);
  C(h,m.under,[0,2.5,-3.12],.78,.05,'y',.76,28);
  if(fine){tailFittings(rear,m);keelFittings(h,m);}
}

// A slim barrel with an open bore, a collar and a muzzle sleeve.
function lightBarrel(g,m,mat,len,r,n=10) {
  turned(g,mat,[[0,r*1.25,r*1.25],[len*.16,r*1.25,r*1.25],[len*.16,r,r],[len*.8,r*.8,r*.8],[len*.8,r*1.1,r*1.1],[len,r*1.1,r*1.1],[len,r*.7,r*.7],[len*.95,r*.65,r*.65]],n);
  C(g,m.black,[0,0,len*.957],r*.66,len*.012,'z',r*.66,n);
}

// --- Side guns -------------------------------------------------------------
function sideGun(g,m,s,fine) {
  const yoke=G(g,s<0?'Starboard repeater':'Port repeater',[s*layout.arm[0],layout.arm[1],layout.arm[2]]);
  const [ax,ay,az]=layout.arm,[tx,ty,tz]=layout.tip,L=tx-ax;
  const fixed=G(yoke,'Fixed axle');fixed.scale.x=s;
  // A flat swept arm of six hard faces, thick at the hull and thin at the gun.
  const ringAt=t=>{
    const x=mix(-.12,L-.04,t),y=mix(0,ty-ay,t),z=mix(0,tz-az,t)-.1*(1-t);
    const hh=mix(.27,.125,t),c=mix(.48,.16,t);
    return [[c,0],[c*.62,hh],[-c*.6,hh*.9],[-c,0],[-c*.6,-hh],[c*.62,-hh]].map(([dz,dy])=>[x,y+dy,z+dz]);
  };
  for(let i=0;i<6;i++)S(fixed,i===1?m.plate:m.skin,1,1,(u,v)=>{const r=ringAt(v),a=r[i],b=r[(i+1)%6];return a.map((n,j)=>mix(n,b[j],u));},{reverse:true});
  S(fixed,m.edge,3,3,(u,v)=>{const r=ringAt(1),a=r[Math.round(u*3)],b=r[(6-Math.round(u*3))%6];return a.map((n,j)=>mix(n,b[j],v));},{reverse:true});
  C(fixed,m.bearing,[L-.01,ty-ay,tz-az],.1,.12,'x',.1,14);
  const spin=G(yoke,'Sponson',[s*L,ty-ay,tz-az]);
  const box0=G(spin,'Repeater housing',[s*.17,0,0]);
  // Angular gun box in two stacked parts with a step between them.
  plate(box0,m.skin,[[.4,-.02],[.4,.16],[.26,.21],[-.42,.21],[-.5,.13],[-.5,-.02]],.24,.018,[0,0,0],[0,-Math.PI/2,0]);
  plate(box0,m.plate,[[.32,-.05],[-.46,-.05],[-.4,-.23],[.24,-.23]],.2,.018,[0,0,0],[0,-Math.PI/2,0]);
  B(box0,m.black,[0,-.035,-.04],[.2,.05,.7]);
  if(fine)armFittings(fixed,box0,m,ringAt);
  for(const [x,y,r,len,z] of [[0,.09,.036,1.45,.36],[.06,-.13,.024,.85,.26],[-.06,-.13,.024,.85,.26]]) {
    const gun=G(box0,'Light blaster',[x,y,z]);
    C(gun,m.edge,[0,0,.1],r*1.7,.26,'z',r*1.5,10);
    C(gun,m.bearing,[0,0,.32],r*1.3,.22,'z',r*1.2,10);
    lightBarrel(gun,m,m.alloy,len,r);
  }
}

// A shallow sight in a proud bezel.
function lens(g,m,p,rot,r) {
  const h=G(g,'Hull port',p,rot);
  turned(h,m.edge,[[-.03,r,r],[.025,r,r],[.035,r*.9,r*.9],[.035,r*.68,r*.68],[.005,r*.62,r*.62]],14);
  C(h,m.black,[0,0,.012],r*.6,.01,'z',r*.6,14);
}
function whip(g,m,p,len) {
  const h=G(g,'Aerial',p,[-.07,0,0]);
  loft(h,m.edge,rows([[0,.032,.032],[.09,.028,.028],[.12,.014,.014],[.2,.012,.012],[len,.006,.006]]),null,6,[true,true]);
  C(h,m.edge,[0,len,0],.012,.05,'y',.012,6);
}

// --- Turret ----------------------------------------------------------------
function turret(g,m,c,station) {
  const fine=c.detail!=='light';
  const {yaw,pitch}=tankAngles(c);
  const h=G(g,'Rotating gun platform',layout.pivot,[0,yaw,0]);
  // The plan is longer than wide: a flat cut front, straight flanks and a drawn
  // out stern. Each run is a separate sheet, so its corners stay hard.
  const w=1.2,front=.92,flank=.3,tail=1.58,runs=[];
  for(const s of sides) {
    const arc=[...Array(9)].map((_,i)=>{const a=i*Math.PI/16;return [s*w*Math.cos(a)**.86,flank-.5-(tail-.2)*Math.sin(a)**1.08];});
    runs.push(...[[[0,front],[s*w*.8,front]],[[s*w*.8,front],[s*w,front-.24]],[[s*w,front-.24],[s*w,flank-.5]],arc].map(q=>s>0?q:q.reverse()));
  }
  const center=-.3;
  const wall=(mat,y0,k0,y1,k1)=>{
    for(const run of runs)S(h,mat,run.length-1,1,(u,v,i,j)=>{const [x,z]=run[i],k=j?k1:k0;return [x*k,j?y1:y0,center+(z-center)*k];});
  };
  const lid=(mat,y,k,up)=>{
    for(const run of runs)S(h,mat,run.length-1,1,(u,v,i)=>{const [x,z]=run[i],q=v?0:k;return [x*q,y,center+(z-center)*q];},{reverse:!up});
  };
  lid(m.black,-.28,.6,false);
  wall(m.under,-.28,.6,-.02,.97);
  wall(m.edge,-.02,.97,.02,.975);
  wall(m.skin,.02,1,.42,1);
  lid(m.under,.02,1,false);
  wall(m.skin,.42,1,.53,.87);
  wall(m.edge,.53,.84,.555,.84);
  lid(m.skin,.53,.87,true);
  lid(m.plate,.555,.84,true);
  for(const s of sides) {
    // Heavy cheeks reach forward to the trunnion on both sides of the gun.
    plate(h,m.skin,[[.3,-.14],[.3,.53],[1.05,.58],[1.74,.55],[1.95,.43],[1.88,.2],[1.3,-.03],[.9,-.14]],.25,.03,[s*.555,0,0],[0,-Math.PI/2,0]);
    plate(h,m.plate,[[.98,.08],[.98,.42],[1.4,.46],[1.52,.24],[1.3,.08]],.03,.012,[s*.72,0,0],[0,-Math.PI/2,0]);
    C(h,m.edge,[s*.735,layout.trunnion[1],layout.trunnion[2]],.13,.08,'x',.13,20);
    for(const z of [.12,-.36,-.82]) {
      const q=z>flank-.5?0:Math.asin(Math.min(1,((flank-.5-z)/(tail-.2))**(1/1.08)));
      lens(h,m,[s*(w*Math.cos(q)**.86+.005),.22,z],[0,s*(Math.PI/2+q*.42),0],.085);
    }
    whip(h,m,[-.745,.54,-.84+s*.08],s<0?.56:.7);
  }
  lens(h,m,[0,.22,flank-.5-(tail-.2)-.005],[0,Math.PI,0],.1);
  if(fine)turretFittings(h,m,w);
  turretPaint(h,m,w,fine);
  station(group(h,'Command hatch',m3([0,.63,-.58])),m,c,28);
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
  C(gun,m.bearing,[0,0,0],.12,1.0,'x',.12,16);
  if(fine)gunFittings(gun,m);
  const tube=G(gun,'Long cannon'),end=layout.bore;
  turned(tube,m.gun,[[1.15,.1,.1],[1.5,.085,.085],[1.52,.1,.1],[1.66,.1,.1],[1.68,.075,.075],[3.3,.072,.072],[3.32,.085,.085],[3.42,.085,.085],[3.44,.06,.06],
    [4.62,.056,.056],[4.64,.08,.08],[4.96,.08,.08],[4.98,.062,.062],[5.12,.062,.062],[5.2,.085,.085],[end-.05,.072,.072],[end,.068,.068],[end,.05,.05],[end-.25,.045,.045]],16);
  C(tube,m.black,[0,0,end-.24],.047,.02,'z',.047,14);
  return {head:h,weapon:gun};
}

export function lowAat(g,m,c,station) {
  const first=g.children.length,fine=c.detail!=='light';
  lowFinish(m,c.coat);
  skirt(g,m,fine);
  hull(g,m,fine);
  chassis(g,m,fine);
  for(const s of sides)sideGun(g,m,s,fine);
  const parts=turret(g,m,c,station);
  // The joints hang directly from the vehicle, so each part carries the hover.
  for(const part of g.children.slice(first))part.position.y+=hover*K;
  return parts;
}
