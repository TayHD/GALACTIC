import {Color} from 'three';
import {group,mix,sides,surface,tube} from '../model/geometry.js';
import {metal} from '../machines/hardware.js';
import {plating} from './panels.js';

// Field finish of the low AAT hull: one worn mustard yellow, with bare steel
// guns and pods. No second paint and no markings.
const K=1669.05/9.19,m3=p=>p.map(n=>n*K);
const paint=0xd3932f,carbon=0x2b110a,oxide=0x7a2f14,grime=0x4a1b0b;
const as=(mat,matter)=>{mat.userData.matter=matter;return mat;};

export function lowFinish(m) {
  m.skin=as(metal('Hull paint',paint,.32,.12,1.05),'paint');
  // Shared parts of the cupola draw on the same paint.
  m.plate=m.top=m.trim=m.skin;
  m.strut=as(metal('Pale strut plate',0xf6cf86,.36,.12,.95),'paint');
  m.edge=as(metal('Worn hull edge',0x81491d,.5,.16,1),'paint');
  m.rust=as(metal('Heat-browned collar',0x5e2f1c,.55,.3,.8),'cast');
  // Openings and undersides are dark. Tagged as steel they would shine.
  m.black=as(metal('Dark opening',0x0a0606,.9,0,.2),'recess');
  m.under=as(metal('Tarred underside',0x2a130a,.86,.05,.5),'recess');
  m.groove=as(metal('Panel grooves',0x59240f,.85,0,.2),'recess');
  m.muzzle=as(metal('Scorched steel',0x2b2726,.5,.6,.5),'steel');
  m.gun=as(metal('Gun steel',0x8f8d95,.34,.8,.7),'steel');
  m.alloy=as(metal('Bright gun steel',0xa09ea5,.3,.8,.5),'steel');
  m.steel=as(metal('Worn fitting',0x8f8d95,.36,.8,.7),'steel');
  m.bearing=m.gun;
  // Stains are the same paint, darkened in steps toward soot or rust.
  const stain=(name,to,t,rough)=>as(metal(name,new Color(paint).lerp(new Color(to),t).getHex(),rough,.05,.6),'paint');
  m.soot=[.2,.4,.6,.8,.95].map((t,i)=>stain('Soot stain '+(i+1),carbon,t,.6+i*.06));
  m.rusty=[.22,.62].map((t,i)=>stain('Rust stain '+(i+1),oxide,t,.6+i*.1));
  // Road dirt baked onto the leading edge: a red-brown stain, then the crust.
  m.grime=[[.44,.74],[.88,.86]].map(([t,r],i)=>stain('Edge grime '+(i+1),grime,t,r));
  m.bare=as(metal('Chipped bright metal',0xb4b1ab,.36,.8,.5),'steel');
}

export const noise=n=>{const x=Math.sin(n*91.7+4.3)*31871.13;return x-Math.floor(x);};
const quad=(g,mat,p,[u,v],[w,l],lift,seed)=>{
  const q=[0,1,2,3].map(i=>noise(seed+i*.37)*.45);
  surface(g,mat,1,1,(x,y)=>p.sample(u+(x?w*(1-q[y]):w*q[2+y]*.6),v+(y?l*(1-q[x+1]):0),lift*K));
};

// Bearing and height on the dish of the point (X, Z), from a nearby guess.
function locate(deck,x,z,[a,v]) {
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
// the model. A fine painted line runs inside some of them.
function streak(g,m,p,deck,{a,v,s,long,off,width,soot,line,seed,fine,lift}) {
  const from=deck(a,v),[dx,dz]=heading(a,off),far=Math.min(long,1),q=locate(deck,from[0]+dx*far,from[2]+dz*far,[a,v]),to=deck(...q);
  const drag=to.map((k,i)=>(k-from[i])*(i===0?s:1)),seedling=group(g,'Port soot');
  seedling.userData.cause={soot,drag,reach:long,width};
  surface(seedling,m.soot[fine?3:2],1,1,(x,y)=>p.sample(s*(a+(s>0?x-.5:.5-x)*.003),v+(y-.5)*.006,.003*K));
  if(!line)return;
  const L=Math.min(long*.6,1.1),n=4,mid=[[a,v]];
  for(let j=1;j<=n;j++){const k=locate(deck,from[0]+dx*L*j/n,from[2]+dz*L*j/n,mid.at(-1));if(!k[2]||k[0]<.02)return;mid.push(k);}
  surface(g,m.soot[1],1,n,(x,y,i,j)=>{
    const c=deck(...mid[j]),e=(i*2-1)*(.003+.007*noise(seed+j))*(1-.85*y)*(s>0?1:-1),k=locate(deck,c[0]-dz*e,c[2]+dx*e,mid[j]);
    return p.sample(s*k[0],k[1],(.0035+lift)*K);
  });
}

// Every streak of one flank. Lengths run from a hand to the whole dish. Some
// leave the side of a rim, some start between the ports, a third are faint.
function streaks(g,m,p,deck,{ports,cell,s,fine}) {
  let k=0;
  const add=(a,v,seed,far)=>{
    const r=noise(seed+1),long=mix(.4,far,fine?r**2:.35+.6*r),faint=k%3===1;
    streak(g,m,p,deck,{a,v,s,long,seed,fine,lift:(k%9)*.0003,off:.16*(noise(seed+2)-.5),
      width:fine?.05+.075*noise(seed+3)+.015*long:.26+.1*noise(seed+3),
      soot:faint?.3+.14*noise(seed+4):.7+.3*noise(seed+4),line:fine&&!faint&&k%2===0});
    k++;
  };
  ports.forEach((a,i)=>{
    const n=fine?12:3;
    for(let j=0;j<n;j++) {
      // Round the mouth from the forward side over the top to the aft side.
      const seed=400*s+i*61+j*7.3,t=.5+(j+.15+.7*noise(seed))/n*.62-.31,[x,y]=cell(t),c=cell.mid;
      add(a+x*1.04,c+(y-c)*1.05,seed,3.5);
    }
  });
  const gaps=[[.02,.36],[.07,.33],[.13,.38],[.33,.4],[.335,.32],[.515,.38],[.52,.3],[.71,.34]];
  gaps.filter((_,i)=>fine||i%3===0).forEach(([a,v],i)=>add(a+.02*(noise(i+s*8)-.5),v,900*s+i*13.1,2.8));
}

// The whole leading edge is caked in dirt that climbs in a ragged line. The
// crust breaks off under each mouth.
function edgeGrime(g,m,p,{ports,cell},s,fine) {
  const under=a=>{
    const i=ports.findIndex(q=>Math.abs(q-a)<cell.half);if(i<0)return 1;
    const x=(a-ports[i])/cell.half;return cell.mid-cell.tall*Math.sqrt(Math.max(0,1-x*x));
  };
  const N=fine?100:26,clear=q=>Math.min(under(q-.7/N),under(q),under(q+.7/N));
  (fine?[[0,4,.03,.1,.24],[1,3,.002,.075,.15]]:[[1,4,.002,.085,.15]]).forEach(([k,rows,low,base,more])=>{
    const n=N,tops=[...Array(n+1)].map((_,i)=>{
      const seed=i*1.7+k*70+s*31,slow=.5+.5*Math.sin(i*31/n+k*2+s)*Math.sin(i*13/n+k);
      return base+more*(.4*slow+.95*(noise(seed)**1.7-.12));
    });
    // The thin points take their light from the plate below them.
    const up=[],sheet=surface(g,m.grime[k],n,rows,(u,y,i,j)=>{
      const q=i/n*.995,top=Math.max(low+.004,Math.min(tops[i],clear(q)-.008));
      const at=[s*q,mix(low,top,j/rows)],a=p.sample(...at,K*.01),b=p.sample(...at,0);
      up.push(a.map((c,e)=>(c-b[e])/(K*.01)));
      return p.sample(...at,(.004+k*.0025)*K);
    },{reverse:s<0});
    up.forEach((d,i)=>sheet.geometry.attributes.normal.setXYZ(i,...d));
  });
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
      // Soot and bright chips round the mouth.
      const n=28,at=(t,k)=>{const [x,y]=cell(t),c=cell.mid;return [s*(a+x*k),Math.max(.004,c+(y-c)*k)];};
      for(const [k,out,lift] of [[1,1.12,.0022]])surface(h,m.soot[k],n,1,(t,f)=>p.sample(...at(t,f?out+.16*(noise(seed+Math.round(t*n)%n+k*50)-.5):1.02),lift*K),{wrap:true,reverse:s>0});
      for(let j=0;j<5;j++) {
        // Paint that still holds on the bright lip.
        const t=(j+.8*noise(seed+j))/5,d=.02+.06*noise(seed+j+40);
        tube(h,m.skin,[0,.5,1].map(q=>p.sample(...at(t+d*q,1),.002*K)),.0245*K,false,6,1);
      }
      scatter(h,m,(u,v)=>{const [q,y]=at(s>0?-u+1:u,v);return deck(q,y);},{n:20,seed:seed+5,u:[0,1],v:[1.08,1.24],size:.075,bare:1,lift:.012});
    }
  });
  if(!fine)return;
  // Paint is gone along the rolled edge, with fine scratches just above it.
  for(const s of sides) {
    for(let j=0;j<22;j++) {
      const a=noise(j*3+s*9)*.98,b=Math.min(.998,a+.008+.055*noise(j+s*5+60)**2),run=[0,.5,1].map(t=>{const [x,,z]=deck(mix(a,b,t),0);return m3([s*x,.1,z]);});
      tube(h,m.bare,run,.0295*K,false,6,1);
    }
    for(let j=0;j<46;j++) {
      const a=noise(j*3+s)*.97+.01,v=.015+noise(j*5+s*2)**1.5*.13;
      if(ports.some(q=>Math.abs(q-a)<.08))continue;
      quad(h,m.bare,p,[s*a,v],[.003+.014*noise(j+s*3)**2,.008+.026*noise(j+s*4)**2],.0085,j+s*200);
    }
    // Rust pits on the dish and by the seams.
    for(let j=0;j<34;j++) {
      const a=noise(j*7+s*13)*.97+.01,v=j%2?.6+(noise(j+3)-.5)*.07:.44+noise(j*11+s)*.52;
      quad(h,m.rusty[j%2],p,[s*a,v],[.002+.005*noise(j+8),.005+.011*noise(j+9)],.0035,j+s*300);
    }
    // The dish turns red-brown toward its rear edge.
    m.rusty.slice(0,1).forEach((mat,k)=>surface(h,mat,2,16,(x,y,i,j)=>{
      const from=.93+k*.03+.05*(noise(j*2+s*3+k*40)-.5),a=x===0?from:mix(from,1,x);
      return p.sample(s*a,mix(.12,.97,y),(.0025+k*.003)*K);
    },{reverse:s<0}));
  }
}

// Thin runs below the grab handles and wear on the nose strut.
export function hullWear(h,m,shell,strut) {
  for(const s of sides) {
    const p=plating(h,(u,v)=>m3(shell(s>0?.3-u:.7+u,v))),q=s>0?1:-1;
    [.62,.3,-.02].forEach((z,j)=>[-.018,.012].forEach((d,i)=>{
      const L=.08+.07*noise(j*3+i+s),w=.03+.016*noise(j+i*5);
      const u0=.13,top=.015;
      surface(h,m.rusty[1],1,5,(x,y)=>p.sample(u0+L*y+top,z+d*q+(q>0?x-.5:.5-x)*w*(1-y*.8),.003*K));
    }));
    for(let j=0;j<22;j++) {
      const u=.03+noise(j*3+s*4)*.24,z=mix(-1.4,2.3,noise(j*5+s));
      quad(h,j%3?m.rusty[1]:m.bare,p,[u,z],[.003+.006*noise(j),.012+.025*noise(j+2)],.003,j+s*50);
    }
    for(let i=1;i<strut.length;i++)for(let j=0;j<6;j++) {
      const t=(j+noise(i*5+j+s))/6,[a,b]=[strut[i-1],strut[i]],at=(e,d)=>{const [z,y,w]=a.map((n,k)=>mix(n,b[k],Math.min(1,t+e)));return m3([s*(w-d),y+.0035,z+.0015]);};
      const e=.06+.12*noise(i+j*7+s),d=.008+.018*noise(i*3+j);
      surface(h,m.bare,1,1,(x,y)=>at(y*e,(s>0?1-x:x)*d),{reverse:s<0});
    }
  }
}

// Chips and rust on the round bodies. AT gives a point and an outward normal
// for a pair of parameters, in metres. UNIT is the length of a metre. EDGE keeps U near one line, for a seam or a rim.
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
