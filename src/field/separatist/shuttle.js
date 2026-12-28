import {group,sides,tau} from '../../model/geometry.js';
import {metal} from '../../machines/hardware.js';
import {cloud,paintAll,step} from '../../vehicles/vertexPaint.js';
import {M,turn} from '../base/kit.js';
import {droidFinish,droidParts,weathered} from './kit.js';

// Sheathipede-class shuttle, 14.4 m long, on a low deck of square tiles.
// The hull is a beetle: a sharp brim, a mantle that sweeps up into the stern
// fin, a glazed head and an open gap between them with pipes and machinery.
// Front is +Z. The bow ramp is down. The origin is on the ground.
export const shuttle={length:14.4,deck:[25,21.65],top:.34,fin:11.6,ramp:[3.3,6.9]};
const {sqrt,abs,max,min,cos,sin,PI,sign}=Math,mix=(a,b,t)=>a+(b-a)*t;
const ease=(a,b,x)=>{const t=max(0,min(1,(x-a)/(b-a)));return t*t*(3-2*t);};
const brim=3.62,under=3.14;
/** Half the width of the brim at Z. */
export const half=z=>z>1?4.4*sqrt(max(0,1-((z-1)/6.2)**2.3)):mix(3.3,4.4,ease(-8.2,-2.6,z));
const crest=z=>z<2.4?5.75:brim+2.13*max(0,cos((z-2.4)/4.8*PI/2))**.8;
const head=(z,u,out=0)=>[half(z)*u,brim+out+(crest(z)-brim)*(1-u*u)**1.7+.14*(1-u*u)*ease(7.18,6.5,z),z];
const floor=z=>z<.6?.72:mix(.72,2.95,((z-.6)/6.5)**1.5);
const flat=z=>1.9*half(z)/4.4;
const belly=(z,t,out=0)=>{const a=half(z)-.12,b=flat(z);return [b+(a-b)*(1-t)**1.55+out,mix(under,floor(z),t**.86)-out*.5,z];};

// Squares inside a hexagon, cut along its edge. Corners run counter-clockwise.
function tiles(R,size,gap) {
  const edge=Array.from({length:6},(_,i)=>{const a=(i+.5)*tau/6;return [sin(a),cos(a),R*cos(PI/6)];}),out=[],N=Math.ceil(R/size);
  for(let i=-N;i<N;i++)for(let j=-N;j<N;j++) {
    let p=[[i,j],[i,j+1],[i+1,j+1],[i+1,j]].map(([x,z])=>[(x+.5)*size,(z+.5)*size]);
    const mx=(i+1)*size,mz=(j+1)*size;p=p.map(([x,z])=>[x+sign(mx-x)*gap/2,z+sign(mz-z)*gap/2]);
    for(const [nx,nz,d] of edge) {
      const q=[];p.forEach((a,k)=>{const b=p[(k+1)%p.length],s=a[0]*nx+a[1]*nz-d,t=b[0]*nx+b[1]*nz-d;if(s<=0)q.push(a);if(s*t<0){const f=s/(s-t);q.push([mix(a[0],b[0],f),mix(a[1],b[1],f)]);}});p=q;
    }
    const area=p.reduce((s,a,k)=>{const b=p[(k+1)%p.length];return s+a[1]*b[0]-a[0]*b[1];},0)/2;
    if(area>.12)out.push({p});
  }
  return out;
}

export function sepShuttle(g,m,c) {
  droidFinish(m);
  const as=(name,color,matter='paint',rough=.62)=>{const mat=metal(name,color,rough,.12,.7);mat.userData.matter=matter;return mat;};
  m.hull=as('Pale olive hull',0x9ba394);m.hull2=as('Olive hull plate',0x82897a);m.keel=as('Dark olive belly',0x6a7058);
  m.tile=as('Deck steel',0x848e99,'cast',.76);
  m.glass=metal('Dark cockpit glass',0x0e1418,.18,.15,.05,0x4a6068);m.glass.emissiveIntensity=.12;
  const {fine,n,S,box,cyl,turned,plates,line,beam,horn,bolts,face}=droidParts(m,c),deck=c.deck!=='none';

  if(deck) {
    const G=group(g,'Tiled deck'),R=12.5;
    // A low skirt, then a dark bed, then the tiles.
    turned(G,m.iron,[[0,R],[.2,R-.02],[.27,R-.16],[.27,.02]],6);
    const {top}=shuttle;
    for(const {p} of tiles(R-.75,n(1.9,1.9,1.9,3.8),.045)) {
      const q=[];
      for(let k=1;k<p.length-1;k+=2){const e=p[min(k+2,p.length-1)];q.push([[p[0][0],top,p[0][1]],[p[k][0],top,p[k][1]],[e[0],top,e[1]],[p[k+1][0],top,p[k+1][1]]]);}
      fine(1,()=>p.forEach((a,k)=>{const b=p[(k+1)%p.length];q.push([[a[0],.27,a[1]],[b[0],.27,b[1]],[a[0],top,a[1]],[b[0],top,b[1]]]);}));
      plates(G,m.tile,q);
    }
    turn(6,(i,a)=>{
      const e=group(G,'Deck edge',undefined,[0,a+tau/12,0]),z=R*cos(PI/6);
      box(e,m.steel,[0,.25,z-.36],[R-.5,.18,.42],n(.04,.03,0,0));
      fine(2,()=>{for(let k=-2;k<=2;k++)box(e,m.glow,[k*2.2,.345,z-.36],[.7,.03,.1]);});
      const s=group(G,'Corner post',undefined,[0,a,0]);
      box(s,m.steel,[0,.72,R-.95],[.62,1.1,.62],n(.08,.06,0,0),undefined,[.62,.62]);
      box(s,m.brown,[0,1.32,R-.95],[.5,.14,.5],n(.04,.03,0,0));box(s,m.glow,[0,1.43,R-.95],[.3,.1,.3]);
      fine(2,()=>box(s,m.iron,[0,.38,R-.95],[.8,.16,.8],.03));
    });
  }

  const q=group(g,'Shuttle',[0,deck?(shuttle.top-.02)*1000:0,0]),A=n(40,28,14,8),Z=n(36,22,11,7);
  // Glazed head ------------------------------------------------------------
  const zs=v=>mix(1.35,7.19,1-(1-v)**1.35);
  S(q,m.hull,A,Z,(a,v)=>head(zs(v),1-2*a));
  S(q,m.iron,A,1,(a,v)=>{const p=head(1.35,1-2*a);return v?p:[p[0]*.8,mix(p[1],3.6,.5),1.6];});
  // Glass in rows, each pane by itself, with the frame between them.
  const pane=[[2.75,4.35,.6],[4.5,5.75,.66],[5.88,6.72,.62]],across=n(6,4,3,2);
  for(const [r,[z0,z1,w]] of pane.entries())for(let k=0;k<4;k++) {
    const u0=mix(w,-w,k/4)-.016,u1=mix(w,-w,(k+1)/4)+.016;
    if(r===0&&(k===1||k===2)&&n(1,1,1,0)){S(q,m.hull2,across,n(6,4,2,1),(a,v)=>head(mix(z0,z1-.3,v),mix(u0,u1,a),.045));continue;}
    S(q,m.glass,across,n(6,4,2,1),(a,v)=>head(mix(z0,z1,v),mix(u0,u1,a),n(.03,.03,.05,.08)));
  }
  fine(1,()=>{
    for(const [z0,z1,w] of pane)for(let k=0;k<=4;k++){const u=mix(w,-w,k/4),pts=[0,.33,.67,1].map(v=>head(mix(z0,z1,v),u,.05));line(q,m.hull2,pts,.045,7,5);}
    for(const [z,w] of [[2.72,.6],[4.43,.63],[5.82,.64],[6.76,.6]])line(q,m.hull2,Array.from({length:9},(_,i)=>head(z,mix(w,-w,i/8),.05)),.055,7,10);
  });
  // The dark gap between head and mantle. -------------------------------------
  S(q,m.iron,n(18,12,8,6),1,(a,v)=>{const u=1-2*a,z=v?1.6:-1.9;return [u*4.0,3.55+.75*(1-u*u),z];});
  box(q,m.plate,[0,4.75,-.1],[2.3,1.0,3.6],n(.1,.08,0,0),undefined,[.72,.96]);
  fine(2,()=>{for(let i=0;i<5;i++)box(q,i%2?m.brown:m.steel,[0,4.82,-1.3+i*.62],[2.36,1.02,.2],.03,undefined,[.72,1]);});
  for(const e of sides) {
    cyl(q,m.steel,[e*3.72,3.72,-.2],.34,3.1,'z',.34,n(40,24,14,8));
    cyl(q,m.umber,[e*2.75,4.05,-.2],.3,3.1,'z',.3,n(40,24,14,8));
    fine(2,()=>{for(const z of [-1.1,-.35,.4,1.05])cyl(q,z<0?m.brown:m.bare,[e*3.72,3.72,z],.41,.24,'z',.41,n(44,26,16));for(const z of [-.7,.7])cyl(q,m.iron,[e*2.75,4.05,z],.37,.4,'z',.37,n(44,24,14));});
    fine(1,()=>{line(q,m.tyre,[[e*1.2,4.6,-1.2],[e*1.9,4.45,-.7],[e*2.1,4.3,.3],[e*1.4,4.7,1.1]],.07,7,5);line(q,m.bronze,[[e*1.95,4.15,-1.5],[e*2.05,4.25,0],[e*1.95,4.2,1.5]],.09,8,4);for(let i=0;i<4;i++)box(q,m.iron,[e*2.2,4.35,-1.1+i*.7],[.34,.2,.22],.02);});
  }
  // Mantle with the fin -----------------------------------------------------
  const zm=v=>mix(-7.2,-1.55,v),sweep=(z,u)=>brim+.16*(1-u**6)+1.05*(1-u)**1.7*ease(-9.6,-5.2,z);
  for(const e of sides) {
    S(q,m.hull,n(20,14,7,4),n(20,13,7,4),(a,v)=>{const z=zm(v),u=e>0?1-a:a;return [e*u*half(z),sweep(z,u),z];});
    // Front lip of the mantle and its end over the stern.
    S(q,m.hull2,n(20,14,7,4),1,(a,v)=>{const u=e>0?1-a:a,z=-1.55;return [e*u*half(z),sweep(z,u)-(v?.24:0),z+(v?.02:0)];},{});
    S(q,m.hull2,n(20,14,7,4),1,(a,v)=>{const u=e>0?1-a:a,z=-7.2;return [e*u*half(z),v?sweep(z,u):brim-.02,z];},{});
  }
  const F={base:4.62,top:shuttle.fin,rear:[-7.0,-5.0],front:[-1.75,-2.35]};
  const fin=(s,h,e)=>{
    const z=mix(mix(...F.rear,h),mix(...F.front,h),s),y=mix(F.base,F.top-.75*(1-s),h);
    const t=(mix(.44,.34,h)+1.0*max(0,1-h/.18)**2.6)*mix(.3,1,ease(-.05,.55,s));return [e*t,h<=0?sweep(z,min(1,t/half(z)))-.03:y,z];
  };
  const hs=v=>v**1.5;
  for(const e of sides)S(q,m.hull,n(14,9,5,3),n(24,15,7,5),(s,v)=>fin(s,hs(v),e),{reverse:e>0});
  S(q,m.umber,2,n(24,15,7,5),(a,v)=>{const p=fin(0,hs(v),1);return [p[0]*(1-2*a)*-1,p[1],p[2]-(abs(a-.5)<.1?.06:0)];},{reverse:true});
  S(q,m.hull2,n(14,9,5,3),1,(s,a)=>{const p=fin(s,1,1);return [p[0]*(1-2*a),p[1],p[2]];},{reverse:true});
  // Leading face: a dark ladder of vents between two pale spars.
  S(q,m.iron,1,n(24,15,7,5),(a,v)=>{const p=fin(1,hs(v),1);return [p[0]*(1-2*a)*-1,p[1],p[2]];},{});
  for(const e of sides)beam(q,m.hull2,[e*.38,5.6,F.front[0]+.1],[e*.31,F.top+.02,F.front[1]+.08],.16,.34,n(.03,.03,0,0));
  fine(1,()=>{for(let i=0;i<17;i++){const t=(i+.5)/17;box(q,i%4?m.steel:m.brown,[0,mix(5.8,F.top-.15,t),mix(F.front[0]-.03,F.front[1],t)+.12],[.62,.09,.14],.01);}});
  // Side of the fin: a slot of machinery, a brown band and three plates.
  for(const e of sides) {
    const on=(s,h,out=.02)=>{const p=fin(s,h,e);return [p[0]+e*out,p[1],p[2]];};
    const patch=(mat,s0,s1,h0,h1,out,ns=2,nh=4)=>S(q,mat,ns,nh,(s,h)=>on(mix(s0,s1,s),mix(h0,h1,h),out),{reverse:e>0});
    patch(m.umber,.01,.12,.2,.97,.025,1,n(8,6,4,2));
    fine(2,()=>{patch(m.iron,.74,.84,.26,.93,.03,1,n(8,6,3));patch(m.hull2,.2,.66,.62,.9,.03,2,2);patch(m.hull2,.2,.42,.24,.58,.03,2,2);patch(m.brown,.48,.54,.3,.55,.035,1,2);});
    fine(1,()=>{for(let i=0;i<14;i++){const p=on(.79,.29+i*.047,.05);box(q,i%5===2?m.bare:i%3?m.steel:m.bronze,p,[.1,.2,.2],.02);}for(const [s,h] of [[.62,.78],[.62,.74],[.5,.45],[.5,.42]])box(q,m.iron,on(s,h,.04),[.06,.07,.3],.01);});
  }
  // Brim ---------------------------------------------------------------------
  const rim=n(64,44,22,12),round=v=>{const s=v<.5?1:-1,t=v<.5?v*2:2-v*2;return [s,mix(-7.2,7.19,1-(1-t)**1.6)];};
  S(q,m.iron,rim*2,1,(a,v)=>{const [s,z]=round(a);return [s*max(.001,half(z)-.07),v?brim:under,z];},{reverse:true});
  fine(1,()=>{for(const y of [3.24,3.38,3.52])S(q,m.umber,rim*2,2,(a,v)=>{const [s,z]=round(a);return [s*max(.001,half(z)-(v===.5?.005:.075)),y+(v-.5)*.08,z];},{reverse:true});});
  // The lip over the band goes round its edge, so it is closed from below.
  S(q,m.hull2,rim*2,3,(a,v,i,k)=>{const [s,z]=round(a),r=half(z),[d,y]=[[-.08,-.04],[0,-.03],[0,.012],[-.1,.02]][k];return [s*max(.001,r+d),brim+y,z];},{reverse:true});
  box(q,m.hull2,[0,3.38,7.13],[.74,.42,.2],n(.05,.04,0,0));box(q,m.iron,[0,3.38,7.24],[.4,.14,.04]);
  plates(q,m.iron,[[[half(-7.2)-.07,under,-7.2],[-half(-7.2)+.07,under,-7.2],[half(-7.2)-.07,brim,-7.2],[-half(-7.2)+.07,brim,-7.2]]]);
  for(const e of sides) {
    const lamp=(z,mat,w)=>box(q,mat,[e*(half(z)-.03),3.38,z],[w,.26,.16],n(.05,.04,0,0),[0,Math.atan2(e,(half(z-.05)-half(z+.05))*10),0]);
    lamp(6.5,m.white,.4);lamp(5.7,m.glow,.34);
    box(q,m.amber,[e*2.35,3.42,-7.22],[.9,.26,.12],n(.05,.04,0,0));
  }
  // Belly --------------------------------------------------------------------
  const zb=v=>mix(-6.75,7.0,v),T=n(14,9,5,3),B=n(36,22,11,7);
  for(const e of sides) {
    S(q,m.keel,T,B,(t,v)=>{const p=belly(zb(v),t);return [e*p[0],p[1],p[2]];},{reverse:e>0});
    S(q,m.umber,T,1,(t,v)=>{const p=belly(-1.45-.5*v,t,.1);return [e*p[0],p[1],p[2]];},{reverse:e<0});
    fine(1,()=>{for(const z of [-1.45,-1.95])S(q,m.umber,T,1,(t,v)=>{const p=belly(z,t,v?.1:-.02);return [e*p[0],p[1],p[2]];},{reverse:(z>-1.5)!==(e>0)});});
    fine(2,()=>{for(const [a,b,t0,t1,mat] of [[-6.3,-4.3,.14,.6,m.hull2],[-4.15,-2.2,.14,.42,m.keel],[-1.2,1.4,.2,.5,m.plate],[1.7,4.1,.16,.52,m.hull2]])S(q,mat,n(4,3,2),n(6,4,2),(t,v)=>{const p=belly(mix(a,b,v),mix(t0,t1,t),.035);return [e*p[0],p[1],p[2]];},{reverse:e>0});});
  }
  S(q,m.keel,4,B,(a,v)=>{const z=zb(v),k=1-abs(2*a-1);return [flat(z)*(1-2*a),floor(z)-(k>.4?.16*ease(-6.75,-5.5,z)*ease(7,4.6,z)*(k>.9?1:.35):0),z];},{reverse:true});
  // The underside of the brim, so nothing shows through at the edge.
  for(const e of sides)S(q,m.iron,1,B,(a,v)=>{const z=zb(v);return [e*mix(half(z)-.07,belly(z,0)[0]-.1,a),under+.005,z];},{reverse:e>0});
  // Stern wall with a double door.
  const wall=Array.from({length:T+1},(_,i)=>belly(-6.75,i/T));
  plates(q,m.iron,wall.slice(1).map((p,i)=>{const a=wall[i];return [[p[0],p[1],-6.75],[-p[0],p[1],-6.75],[a[0],a[1],-6.75],[-a[0],a[1],-6.75]];}));
  plates(q,m.iron,[[[half(-7.2)-.07,under,-7.2],[half(-6.75)-.1,under,-6.75],[-half(-7.2)+.07,under,-7.2],[-half(-6.75)+.1,under,-6.75]]]);
  for(const e of sides){box(q,m.hull2,[e*.86,1.95,-6.8],[1.6,2.0,.16],n(.05,.04,0,0),undefined,[1.0,1]);fine(2,()=>{for(let i=0;i<3;i++)box(q,m.plate,[e*.86,1.25+i*.34,-6.9],[1.35,.2,.08],.02);box(q,m.iron,[e*.86,2.55,-6.9],[1.0,.5,.06],.02);});}
  fine(1,()=>{box(q,m.ray,[0,3.02,-6.86],[.5,.08,.06]);bolts(q,[-1.75,3.0,-6.78],[1.75,3.0,-6.78],9,'z',.03);});
  // Bow ramp -----------------------------------------------------------------
  const [r0,r1]=shuttle.ramp,ry=floor(r0)+.12;
  beam(q,m.steel,[0,ry,r0-.2],[0,.07,r1],2.1,.14,n(.03,.03,0,0));
  box(q,m.void,[0,floor(r0)+.02,r0+.55],[1.9,.05,1.5],0,[-.32,0,0]);
  for(const e of sides)fine(2,()=>beam(q,m.brown,[e*.98,ry+.1,r0],[e*.98,.17,r1-.1],.09,.12));
  fine(1,()=>{for(let i=0;i<9;i++){const t=(i+.5)/9;box(q,m.iron,[0,mix(ry,.07,t)+.085,mix(r0-.2,r1,t)],[1.7,.03,.09],0,[Math.atan2(ry-.07,r1-r0+.2),0,0]);}for(const e of sides)beam(q,m.bare,[e*1.15,1.75,r0+1.5],[e*.98,.75,r0+1.7],.07);});
  // Four jointed legs ----------------------------------------------------------
  for(const [e,z,yaw] of [[1,2.9,.42],[-1,2.9,-.42],[1,-5.1,-.3],[-1,-5.1,.3]]) {
    const x=half(z)-.5,s=group(q,'Leg',[e*x*1000,0,z*1000],[0,e*PI/2-yaw,0]);
    cyl(s,m.iron,[0,2.95,0],.36,.7,'x',.36,n(40,24,14,8));
    for(const a of sides)beam(s,m.steel,[a*.2,2.98,.1],[a*.2,3.02,1.35],.14,.32,n(.03,.03,0,0));
    cyl(s,m.brown,[0,3.02,1.4],.3,.72,'x',.3,n(40,24,14,8));fine(1,()=>{for(const a of sides)cyl(s,m.bare,[a*.38,3.02,1.4],.15,.06,'x',.13,20);});
    // The shin is a blade with a spur above the knee.
    horn(s,m.hull2,[[0,2.36,.16,.2],[.35,2.34,.24,.32],[1.5,2.2,.34,.48],[2.55,2.0,.4,.56],[2.95,1.78,.42,.6],[3.2,1.85,.34,.36],[3.42,2.02,.2,.12]]);
    fine(2,()=>horn(s,m.iron,[[.7,2.35,.1,.1],[1.5,2.25,.14,.1],[2.5,2.05,.16,.1]]));
    turned(group(s,'Foot',[0,0,2250]),m.iron,[[-.02,.02],[0,.36],[.05,.36],[.1,.26],[.11,.02]],n(32,18,10,6));
    fine(1,()=>line(s,m.tyre,[[.16,2.7,.4],[.2,2.55,1.1],[.16,2.4,1.6]],.045,7,5));
  }
  // Aerials beside the spine of the head.
  cyl(q,m.steel,[.55,8.6,1.75],.075,6.4,'y',.045,n(24,10,7,4));cyl(q,m.iron,[.3,7.4,1.72],.05,4,'y',.035,n(24,9,6,4));
  fine(2,()=>{box(q,m.iron,[.45,5.65,1.75],[.6,.3,.42],.04);box(q,m.bare,[.55,11.2,1.75],[.24,.12,.24],.02);box(q,m.ray,[.55,11.86,1.75],[.12,.12,.12]);});
  // Panel seams on head, mantle and fin.
  fine(1,()=>{
    // AT(t, s) follows the seam with T. S is the side, -1 or 1.
    const seam=(count,dir,at)=>{const r=Array.from({length:count+1},(_,i)=>[at(i/count,-1),at(i/count,1)]);face(q,m.iron,r.slice(1).map((b,i)=>[...r[i],...b]),dir);};
    const w=.018;
    for(const e of sides) {
      for(const z of [2.35,3.6])seam(4,[e*.4,1,0],(t,s)=>head(z+s*w,e*mix(.72,.97,t),.014));
      seam(6,[e*.4,1,0],(t,s)=>head(mix(1.5,6.3,t),e*(.78+s*w/4),.014));
      for(const z of [-3.1,-4.7,-6.1])seam(5,[0,1,0],(t,s)=>{const u=mix(.34,.985,t);return [e*u*half(z),sweep(z,u)+.014,z+s*w];});
      seam(6,[0,1,0],(t,s)=>{const z=mix(-1.7,-7.1,t),u=.68+s*w/4;return [e*u*half(z),sweep(z,u)+.014,z];});
      const on=(s,h)=>{const p=fin(s,h,e);return [p[0]+e*.014,p[1],p[2]];};
      for(const h of [.22,.6])seam(5,[e,0,0],(t,s)=>on(mix(.14,.72,t),h+s*w/7));
      seam(4,[e,0,0],(t,s)=>on(.45+s*w/3.5,mix(.22,.97,t)));
    }
  });
  weathered(g,[m.hull,m.hull2,m.keel,m.tile,m.iron],{foot:1.5,lies:.24,runs:.2});
  // Soot behind the engine tubes and up the fin, scorch on the deck below the
  // belly and the stern, and a worn way to the ramp.
  const up=deck?shuttle.top-.02:0;
  paintAll(g,[m.hull,m.hull2,m.keel,m.tile],M,(p,normal,o)=>{
    const rough=.55+.9*cloud(p.x*1.3,p.y,p.z*.8);let f=0;
    if(o.material===m.tile) {
      const spot=(x,z,a,b)=>max(0,1-Math.hypot((p.x-x)/a,(p.z-z)/b));
      f=min(.8,(1.9*spot(0,-7.6,4.8,5)+1.1*spot(0,-1,3.6,5.5))*rough);
      const worn=.16*max(0,1-abs(p.x)/2)*step(4,8,p.z);return [1-f+worn,1-f+worn,1-f+worn].map((v,i)=>v-(i===2?f*.04:0));
    }
    const y=p.y-up,back=step(-1.2,-2,p.z)*step(-6.6,-1.9,p.z);
    if(y>3.6&&y<5.6)f=back*step(.9,2.2,abs(p.x))*.75*rough;
    if(y>5&&p.z<-1.5)f=max(f,.35*step(9.5,5,y)*step(-4.6,-2,p.z)*rough);
    if(y<3.2&&p.z<-4.5)f=max(f,.35*step(-4.5,-6.7,p.z)*rough);
    f=min(.8,f);return [1-f,1-f*1.02,1-f*1.03];
  });
}
