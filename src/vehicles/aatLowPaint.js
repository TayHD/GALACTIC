import {Color,Vector3} from 'three';
import {group,mix,sides,surface,tube} from '../model/geometry.js';
import {metal} from '../machines/hardware.js';
import {plating} from './panels.js';
import {scorchOn} from './weather.js';
import {blend,cloud,paintAll,stain,step,toward} from './vertexPaint.js';

// Field finish of the low AAT hull: one worn mustard yellow, with bare steel
// guns and pods. No second paint and no markings.
const K=1669.05/9.19,m3=p=>p.map(n=>n*K);
// Yellower than it looks: the low sun of the game turns it toward orange.
const paint=0xc89c3f,carbon=0x2b110a,oxide=0x7a2f14,grime=0x43190b;
const as=(mat,matter)=>{mat.userData.matter=matter;return mat;};

export function lowFinish(m) {
  m.skin=as(metal('Hull paint',paint,.86,.05,1.05),'paint');
  m.brace=as(metal('Brace paint',0xe0c284,.84,.05,1),'paint');
  // Shared parts of the cupola draw on the same paint.
  m.plate=m.top=m.trim=m.skin;
  m.edge=as(metal('Worn hull edge',0x81491d,.5,.16,1),'paint');
  m.rust=as(metal('Heat-browned collar',0x5e2f1c,.55,.3,.8),'cast');
  // Openings and undersides are dark. Tagged as steel they would shine.
  m.black=as(metal('Dark opening',0x0a0606,.9,0,.2),'recess');
  m.under=as(metal('Tarred underside',0x2a130a,.86,.05,.5),'recess');
  m.groove=as(metal('Panel grooves',0x26150d,.85,0,.2),'recess');
  m.muzzle=as(metal('Scorched steel',0x2b2726,.5,.6,.5),'steel');
  m.gun=as(metal('Gun steel',0x8f8d95,.34,.8,.7),'steel');
  m.alloy=as(metal('Bright gun steel',0xa09ea5,.3,.8,.5),'steel');
  m.steel=as(metal('Worn fitting',0x8f8d95,.36,.8,.7),'steel');
  // The blocks of the side guns are pale. Bare metal would mirror the ground.
  m.pale=as(metal('Pale steel block',0xaaa8a6,.5,.25,.8),'paint');
  m.bearing=m.gun;
  // Stains are the same paint, darkened in steps toward soot or rust.
  const stain=(name,to,t,rough)=>as(metal(name,new Color(paint).lerp(new Color(to),t).getHex(),rough,.05,.6),'paint');
  m.soot=as(metal('Soot seed',carbon,.9,.05,.3),'paint');
  m.rusty=[.22,.62].map((t,i)=>stain('Rust stain '+(i+1),oxide,t,.6+i*.1));
  m.bare=as(metal('Chipped bright metal',0xb4b1ab,.36,.8,.5),'steel');
}

export const noise=n=>{const x=Math.sin(n*91.7+4.3)*31871.13;return x-Math.floor(x);};
const quad=(g,mat,p,[u,v],[w,l],lift,seed)=>{
  const q=[0,1,2,3].map(i=>noise(seed+i*.37)*.45);
  surface(g,mat,1,1,(x,y)=>p.sample(u+(x?w*(1-q[y]):w*q[2+y]*.6),v+(y?l*(1-q[x+1]):0),lift*K));
};

// Bearing and height on the dish of the point (X, Z), from a nearby guess.
export function locate(deck,x,z,[a,v]) {
  for(let i=0;i<14;i++) {
    // The steps for the slopes stay on the dish.
    const e=a>.99?-1e-3:1e-3,f=v>.99?-1e-3:1e-3;
    const p=deck(a,v),q=deck(a+e,v),r=deck(a,v+f),X=x-p[0],Z=z-p[2];
    const xa=(q[0]-p[0])/e,za=(q[2]-p[2])/e,xv=(r[0]-p[0])/f,zv=(r[2]-p[2])/f,d=xa*zv-xv*za;
    a=Math.min(1,Math.max(0,a+(X*zv-xv*Z)/d));v=Math.min(1,Math.max(.02,v+(xa*Z-X*za)/d));
  }
  const p=deck(a,v);return [a,v,Math.hypot(p[0]-x,p[2]-z)<.004];
}

// Smoke blows aft over the dish and leans in toward the hull. The sheet above
// the ports is meshed along these lines, so a thin streak keeps its shape.
// At the bow it runs straight back, so no line crosses the middle.
const lean=a=>Math.min(2.5*a,.05+.3*Math.sin(Math.min(1,a/.9)*Math.PI));
const heading=(a,off=0)=>{const k=lean(a)+off,l=Math.hypot(k,1);return [-k/l,-1/l];};
export function flowLine(deck,a,v,rows) {
  const [x,,z]=deck(a,v),[dx,dz]=heading(a),path=[[a,v]];
  // The line ends where the dish meets the hull or the straight rear edge.
  let near=0,far=4.5;
  for(let i=0;i<22;i++) {
    const d=(near+far)/2;let q=[a,v],ok=true;
    for(let j=1;j<=6&&ok;j++){q=locate(deck,x+dx*d*j/6,z+dz*d*j/6,q);ok=q[2];}
    if(ok)near=d;else far=d;
  }
  for(let j=1;j<=rows;j++)path.push(locate(deck,x+dx*near*j/rows,z+dz*near*j/rows,path.at(-1)).slice(0,2));
  return path;
}

// One soot streak from the bearing A and height V. The seed marks its start.
// Its cause drags a soft stroke over everything on the way when the game bakes
// the model.
function streak(g,m,p,deck,{a,v,s,long,off,width,soot}) {
  const from=deck(a,v),[dx,dz]=heading(a,off),far=Math.min(long,1),q=locate(deck,from[0]+dx*far,from[2]+dz*far,[a,v]),to=deck(...q);
  const drag=to.map((k,i)=>(k-from[i])*(i===0?s:1)),seedling=group(g,'Port soot');
  seedling.userData.cause={soot,drag,reach:long,width};
  surface(seedling,m.soot,1,1,(x,y)=>p.sample(s*(a+(s>0?x-.5:.5-x)*.003),v+(y-.5)*.006,.003*K));
}

// Every streak of one flank. Lengths run from a hand to the whole dish. Some
// leave the side of a rim, some start between the ports, a third are faint.
function streaks(g,m,p,deck,{ports,cell,s,fine}) {
  let k=0;
  const add=(a,v,seed,far)=>{
    const r=noise(seed+1),long=mix(.55,far*.95,fine?r**1.7:.35+.6*r),faint=k%3===1;
    streak(g,m,p,deck,{a,v,s,long,off:.16*(noise(seed+2)-.5),
      width:fine?.13+.13*noise(seed+3)+.03*long:.28+.1*noise(seed+3),
      soot:faint?.42+.16*noise(seed+4):.8+.2*noise(seed+4)});
    k++;
  };
  ports.forEach((a,i)=>{
    const n=fine?9:3;
    for(let j=0;j<n;j++) {
      // Round the mouth from the forward side over the top to the aft side.
      const seed=400*s+i*61+j*7.3,t=.5+(j+.15+.7*noise(seed))/n*.62-.31,[x,y]=cell(t),c=cell.mid;
      add(a+x*1.04,c+(y-c)*1.05,seed,3.5);
    }
  });
  const gaps=[[.02,.36],[.07,.33],[.13,.38],[.33,.4],[.335,.32],[.515,.38],[.52,.3],[.71,.34]];
  gaps.filter((_,i)=>fine||i%3===0).forEach(([a,v],i)=>add(a+.02*(noise(i+s*8)-.5),v,900*s+i*13.1,2.8));
}

// Dirt cakes the whole leading edge and frays out up the dish. Each column
// climbs to its own height and thins on the way.
function edgeGrime(g,m,p,{ports,cell},s,fine) {
  const under=a=>{
    const i=ports.findIndex(q=>Math.abs(q-a)<cell.half);if(i<0)return 1;
    const x=(a-ports[i])/cell.half;return cell.mid-cell.tall*Math.sqrt(Math.max(0,1-x*x));
  };
  const n=fine?84:26,rows=fine?6:4,at=[],clear=q=>Math.min(under(q-.6/n),under(q),under(q+.6/n));
  const reach=[...Array(n+1)].map((_,i)=>{
    const slow=cloud(i*28/n,s*5,1);return Math.min(.4,.1+.2*slow+.22*noise(i*1.7+s*31)**2.2);
  });
  const up=[],sheet=stain(g,m.skin,n,rows,(u,y,i,j)=>{
    const q=i/n*.995,top=Math.max(.008,Math.min(reach[i],clear(q)-.004)),v=mix(.002,top,j/rows);
    at.push([i,v]);
    const a=p.sample(s*q,v,K*.01),b=p.sample(s*q,v,0);up.push(a.map((c,e)=>(c-b[e])/(K*.01)));
    return p.sample(s*q,v,.0045*K);
  },toward(new Color(paint),new Color(grime)),(u,y,i,j)=>{
    const top=reach[i],v=mix(.002,Math.max(.008,Math.min(top,clear(i/n*.995)-.004)),y),t=v/top;
    return .97*(1-step(.12,1,t))**1.15*(j&&j<rows?.72+.5*noise(i*3.1+j*7.7+s):1);
  },{reverse:s<0});
  // The sheet takes its light from the plate below it.
  up.forEach((d,i)=>sheet.geometry.attributes.normal.setXYZ(i,...d));
}

// PORTS are bearings, MOUTH the outline of one in its cell of the dish.
export function deckWear(h,m,deck,{ports,cell},fine) {
  const p=plating(h,(a,v)=>m3(deck(a,v)));
  for(const s of sides) {
    edgeGrime(h,m,p,{ports,cell},s,fine);
    streaks(h,m,p,deck,{ports,cell,s,fine});
  }
  for(const s of sides)ports.forEach((a,i)=>{
    const seed=11+i*17+(s>0?90:0);
    if(fine) {
      const at=(t,k)=>{const [x,y]=cell(t),c=cell.mid;return [s*(a+x*k),Math.max(.004,c+(y-c)*k)];};
      for(let j=0;j<5;j++) {
        // Paint that still holds on the bright lip.
        const t=(j+.8*noise(seed+j))/5,d=.02+.06*noise(seed+j+40);
        tube(h,m.skin,[0,.5,1].map(q=>p.sample(...at(t+d*q,1),.002*K)),.0245*K,false,6,1);
      }
      rub(h,m,(u,v)=>{const [q,y]=at(s>0?-u+1:u,1.08+v*2);return deck(q,y);},2.2,{clusters:8,seed:seed+5,spread:.09,lift:.012});
    }
  });
  if(!fine)return;
  // Paint is gone along the rolled edge, with fine scratches just above it.
  for(const s of sides) {
    for(let j=0;j<18;j++) {
      const a=noise(j*3+s*9)*.98,b=Math.min(.998,a+.008+.055*noise(j+s*5+60)**2),run=[0,.5,1].map(t=>{const [x,y,z]=deck(mix(a,b,t),0);return m3([s*x,y,z]);});
      tube(h,m.bare,run,.0295*K,false,6,1);
    }
    rub(h,m,(u,v)=>{const q=u*.98+.01;return ports.some(a=>Math.abs(a-q)<.075)?null:deck(s>0?q:-q,.02+v);},6,{clusters:20,seed:s*200,spread:.12,lift:.009,flip:s<0});
    // Pale chips crowd at the lip, below and between the ports.
    rub(h,m,(u,v)=>deck(s*(s>0?u*.97+.01:.98-u*.97),.035+v),6,{clusters:18,seed:s*310+5,spread:.05,size:.085,lift:.01,rust:.04});
    rub(h,m,(u,v)=>deck(s>0?1-v*.35:v*.35-1,u),1.4,{clusters:7,seed:s*230,spread:.1,lift:.005,flip:true});
  }
}

// A dark run of water and dust. PATH(t, d) gives points in modeling
// units, down the plate from the source and D metres to the side. It has no border and thins as it falls.
export function drip(g,m,path,w,seed,amount=.75,n=4) {
  const wide=[...Array(n+1)].map((_,j)=>w*(.7+.6*noise(seed+j*3))*(1-.35*j/n)),off=[...Array(n+1)].map((_,j)=>w*.7*(noise(seed+j*5)-.5)*j/n);
  const at=[],strip=stain(g,m.skin,2,n,(x,y,i,j)=>{at.push([1-y,off[n-j]+(x-.5)*wide[n-j]]);return path(...at.at(-1));},toward(new Color(paint),new Color(0x2c1409)),(x,y,i,j)=>i===1&&j?1.25*amount*(j===n?.45:1)*y**.8*(.75+.45*noise(seed+j*7)):0);
  // The strip is lit like the plate below it, so its rim cannot show.
  const e=.02,normal=strip.geometry.attributes.normal,q=new Vector3(),x=new Vector3(),y=new Vector3(),old=new Vector3();
  at.forEach(([t,d],i)=>{
    x.fromArray(path(t+e,d)).sub(q.fromArray(path(t-e,d)));y.fromArray(path(t,d+e)).sub(q.fromArray(path(t,d-e)));
    x.cross(y).normalize();if(x.dot(old.fromBufferAttribute(normal,i))<0)x.negate();
    if(x.lengthSq()>.5)normal.setXYZ(i,...x);
  });
}

// A plate that was changed or sat longer in the sun. Its seams hide the rim.
export const plateTone=(g,m,at,nu,nv,factor,o)=>stain(g,m.skin,nu,nv,at,factor,()=>1,o);
export const faded=[1.13,1.17,1.25],darker=[.7,.63,.55];

// A line where hands, boots and grit wear the coat. The game chips the paint
// round it from the shared wear map. AT(t, d) runs along the edge.
export const worn=(g,m,at,n,amount=1,o)=>{
  const strip=surface(g,m.skin,n,1,(u,v)=>m3(at(u,(v-.5)*.05)),o);strip.userData.cause={scuff:amount};return strip;
};

// Dust lies on every face that looks up and dirt clings to the lower side. A
// game adds its own chalky patches to all paint, so none are drawn here.
// One panel on each side of the bow is an older red-brown. It ends at the
// seams of the dish. Stains that lie on it take the same tone.
const outer={a:[.52,.8],top:.6};
function oldPanel(deck,p) {
  if(p.y>1.05||p.z<.4||Math.abs(p.x)<1.4)return 0;
  const [a,v,ok]=locate(deck,Math.abs(p.x),p.z,[.65,.4]);
  if(!ok||Math.abs(deck(a,v)[1]-p.y)>.06)return 0;
  const n=(cloud(p.x*5,p.y*5,p.z*5)-.5)*.03;
  return step(outer.a[0]-.008,outer.a[0]+.012,a+n)*step(outer.a[1]+.006,outer.a[1]-.006,a)*step(outer.top+.02,outer.top-.02,v);
}
// Smoke of the ports, dragged aft and up the dish as far as the hull. It is
// the strongest mark on the vehicle, so it lies in the paint itself.
function smoke(deck,{ports,mid,tall}) {
  const spots=[];
  for(const s of sides)ports.forEach((a,i)=>[-.045,.005,.05].forEach((d,j)=>{
    const seed=i*7+j*3+s,q=a+d,[x,y,z]=deck(q,mid+tall*(1.05-.35*Math.abs(d)/.05)),[hx,hz]=heading(q);
    spots.push([s*x,y,z,.2+.07*noise(seed),[s*hx,.3,hz],4.6+4*noise(seed+5)]);
  }));
  return scorchOn(spots,0);
}
export function weather(g,m,deck,mouths) {
  const smoky=mouths&&smoke(deck,mouths);
  const rust=toward(new Color(paint),new Color(0x80451f));
  const from=new Color(paint),dust=toward(from,new Color(0xd6bd86)),dirt=toward(from,new Color(0x4a3420));
  paintAll(g,[m.skin],K,(p,n)=>{
    const broad=cloud(p.x*.8+9,p.y*.8,p.z*.8),mid=cloud(p.x*2.3,p.y*2.3+4,p.z*2.3),fine=cloud(p.x*6,p.y*6,p.z*6+3);
    const lies=step(.42,.96,n.y)*(.3+.7*step(.3,.66,broad*.45+mid*.4+fine*.15));
    const low=step(.42,-.5,n.y)*.62;
    const old=oldPanel(deck,p),worn=.88+.12*mid;
    // The skirt runs darker and redder toward its rear corners.
    const aft=p.y<1.05&&Math.abs(p.x)>1.2?.8*step(1.7,.35,p.z)*(.55+.45*mid):0;
    const f=blend(blend(blend([1,1,1],rust,Math.max(aft,old*worn)),dirt,low*(1-lies)),dust,.42*lies*(1-.82*Math.max(old,aft)));
    const k=smoky&&p.y<1.3?smoky([p.x,p.y,p.z]):1;
    return f.map((v,i)=>v*k*[1,.95,.88][i]**(1-k));
  });
}

// Thin runs below the grab handles, the seams and the dome of the pilot.
export function hullWear(h,m,shell) {
  for(const s of sides) {
    // U runs down the flank from the shoulder and Z along it.
    const p=plating(h,(u,z)=>m3(shell(s>0?.3-u:.7+u,z)));
    const run=(u,z,L,w,seed,amount)=>drip(h,m,(t,d)=>p.sample(Math.min(.297,u+t*L),z+d*(s>0?-1:1),(s>0?-.008:.008)*K),w,seed,amount);
    [.62,.3,-.02].forEach((z,j)=>[-.02,.015].forEach((d,i)=>run(.135,z+d,.1+.06*noise(j*3+i+s),.075,j*7+i*3+s*5,.4)));
    // Below the shoulder seam and the joint behind the nose.
    for(let j=0;j<3;j++)run(.006,mix(-1.1,1.5,(j+.8*noise(j*3+s))/3),.05+.13*noise(j*5+s)**1.4,.05+.07*noise(j+s*2),j*9+s*11,.4);
    for(let j=0;j<5;j++)run(.02+.05*j,1.75+.18*noise(j+s*3),.05+.06*noise(j*3+s),.06+.05*noise(j*2),j*5+s*17,.5);
    // The shoulder itself is rubbed to the metal.
    rub(h,m,(u,v)=>shell(s>0?.315+v*.3:.685-v*.3,mix(2.3,-1.2,u)),3.6,{clusters:13,seed:s*60,spread:.13,flip:s<0});
    worn(h,m,(t,d)=>{const q=shell(s>0?.3+d*.4:.7-d*.4,mix(2.3,-1.2,t));return [q[0]*1.003,q[1]+.004,q[2]];},18,.9,{reverse:s<0});
  }
}

const chip=(g,mat,at,u,v,w,h,seed,lift,unit,cut=.4)=>{
  const p=at(u,v),q=at(u+.004,v),r=at(u,v+.004);if(!p||!q||!r)return;
  const du=q.map((n,k)=>n-p[k]),dv=r.map((n,k)=>n-p[k]),l=Math.hypot(...du)||1,k=Math.hypot(...dv)||1,x=du.map(n=>n/l),y=dv.map(n=>n/k);
  const z=[x[1]*y[2]-x[2]*y[1],x[2]*y[0]-x[0]*y[2],x[0]*y[1]-x[1]*y[0]],c=[0,1,2,3].map(i=>noise(seed*5+i)*cut);
  surface(g,mat,1,1,(a,b)=>{
    const e=(a?1-c[b?0:1]:c[b?2:3])*w-w/2,f=(b?1-c[a?0:2]:c[a?1:3])*h-h/2;
    return p.map((n,i)=>(n+x[i]*e+y[i]*f+z[i]*lift)*unit);
  });
};
// Paint worn off along an edge. AT(t, d) runs along it over LENGTH metres and
// D across. Small chips crowd in clusters. None of them stands alone.
export function rub(g,m,at,length,{clusters,seed,spread=.08,size=.09,lift=.006,flip=false,rust=.18,unit=K}) {
  const on=flip?(u,v)=>at(1-u,v):at;
  for(let j=0;j<clusters;j++) {
    const t=(j+noise(seed+j*3))/clusters,n=5+Math.floor(7*noise(seed+j*5));
    for(let i=0;i<n;i++) {
      const a=seed+j*13+i*1.9,u=t+(noise(a)-.5)*.42/length,d=spread*noise(a+.7)**2,k=size*(.22+.9*noise(a+1.3)**2)*(1-.5*d/spread);
      if(u<.002||u>.995)continue;
      const old=noise(a+4)<rust;
      chip(g,old?m.rusty[1]:m.bare,on,u,d,(old?.6:1)*k*(1.1+1.3*noise(a+2.1)),k*(.5+.5*noise(a+2.7)),a,lift,unit,.55);
    }
  }
}

export function scatter(g,m,at,{n,seed,u:[u0,u1],v:[v0,v1],size=.05,bare=.5,lift=.004,unit=K}) {
  for(let j=0;j<n;j++) {
    const u=mix(u0,u1,noise(seed+j*3)),v=mix(v0,v1,noise(seed+j*7)),big=size*(.3+noise(seed+j*11)**2);
    const p=at(u,v),q=at(u+.004,v),r=at(u,v+.004),du=q.map((n,k)=>n-p[k]),dv=r.map((n,k)=>n-p[k]);
    const l=Math.hypot(...du)||1,k=Math.hypot(...dv)||1,x=du.map(n=>n/l),y=dv.map(n=>n/k);
    const z=[x[1]*y[2]-x[2]*y[1],x[2]*y[0]-x[0]*y[2],x[0]*y[1]-x[1]*y[0]],w=big*(.6+noise(seed+j)),h=big*(.35+.5*noise(seed+j*2));
    const cut=[0,1,2,3].map(i=>noise(seed+j*5+i)*.4);
    surface(g,noise(seed+j*13)<bare?m.bare:m.rusty[1],1,1,(a,b)=>{
      const e=(a?1-cut[b?0:1]:cut[b?2:3])*w-w/2,f=(b?1-cut[a?0:2]:cut[a?1:3])*h-h/2;
      return p.map((n,i)=>(n+x[i]*e+y[i]*f+z[i]*lift)*unit);
    });
  }
}
