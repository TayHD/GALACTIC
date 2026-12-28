import {Color} from 'three';
import {group,mix,sides,surface,tube} from '../model/geometry.js';
import {metal} from '../machines/hardware.js';
import {plating} from './panels.js';

// Field finish of the low AAT hull: one worn mustard yellow, with bare steel
// guns and pods. No second paint and no markings.
const K=1669.05/9.19,m3=p=>p.map(n=>n*K);
const paint=0xd3932f,carbon=0x2b110a,oxide=0x7a2f14;
const as=(mat,matter)=>{mat.userData.matter=matter;return mat;};

export function lowFinish(m) {
  m.skin=as(metal('Hull paint',paint,.32,.12,1.05),'paint');
  // Shared parts of the cupola draw on the same paint.
  m.plate=m.top=m.trim=m.skin;
  m.strut=as(metal('Pale strut plate',0xf3d796,.36,.12,.95),'paint');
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
  m.bare=as(metal('Chipped bright metal',0xb4b1ab,.36,.8,.5),'steel');
}

const noise=n=>{const x=Math.sin(n*91.7+4.3)*31871.13;return x-Math.floor(x);};
const quad=(g,mat,p,[u,v],[w,l],lift,seed)=>{
  const q=[0,1,2,3].map(i=>noise(seed+i*.37)*.45);
  surface(g,mat,1,1,(x,y)=>p.sample(u+(x?w*(1-q[y]):w*q[2+y]*.6),v+(y?l*(1-q[x+1]):0),lift*K));
};

// Soot blown back from one port: many thin streaks of uneven length. Each has
// a small dark seed at the rim. Its cause drags a soft stroke up the dish when
// the game bakes the model. Up close a fine painted line runs inside it.
function streaks(g,m,p,deck,{a,v,half,seed,s,fine}) {
  const n=fine?17:4;
  for(let j=0;j<n;j++) {
    const t=(j+.15+.7*noise(seed+j*3))/n,off=(2*t-1)*half,mid=1-Math.abs(2*t-1);
    const a0=a+off,v0=v+.012-.05*(1-mid)**2,long=.35+1.65*noise(seed+j*5)**1.4*(.45+.55*mid);
    const lean=.03+off*.25+.03*(noise(seed+j*7)-.5),end=[Math.min(.995,a0+lean*long),Math.min(.97,v0+long*.33)];
    const from=deck(a0,v0),to=deck(...end),drag=to.map((n,k)=>(n-from[k])*(k===0?s:1));
    const w=fine?.045+.085*noise(seed+j*11):.24,seedling=group(g,'Port soot');
    seedling.userData.cause={soot:.62+.38*noise(seed+j*13),drag,reach:fine?long:1.7,width:w};
    surface(seedling,m.soot[fine?3:2],1,1,(x,y)=>p.sample(s*(a0+(s>0?x-.5:.5-x)*.006),v0+(y-.5)*.012,.003*K));
    if(!fine)continue;
    const L=long*(.55+.45*noise(seed+j*17)),half0=.0011+.0028*noise(seed+j*19);
    surface(g,m.soot[j%3?1:2],1,5,(x,y)=>{
      const q=y*L/long,wide=half0*(1-.85*y)*(.75+.5*noise(seed+j+Math.round(y*5)));
      return p.sample(s*(mix(a0,end[0],q)+(s>0?2*x-1:1-2*x)*wide),mix(v0,end[1],q),.0035*K);
    });
  }
}

// PORTS are bearings, MOUTH the outline of one in its cell of the dish.
export function deckWear(h,m,deck,{ports,cell},fine) {
  const p=plating(h,(a,v)=>m3(deck(a,v)));
  for(const s of sides)ports.forEach((a,i)=>{
    const seed=11+i*17+(s>0?90:0),top=cell(.5)[1];
    streaks(h,m,p,deck,{a,v:top,half:.058,seed,s,fine});
    if(fine) {
      // Soot and bright chips round the mouth.
      const n=28,at=(t,k)=>{const [x,y]=cell(t),c=cell.mid;return [s*(a+x*k),Math.max(.004,c+(y-c)*k)];};
      for(const [k,out,lift] of [[1,1.12,.0022]])surface(h,m.soot[k],n,1,(t,f)=>p.sample(...at(t,f?out+.16*(noise(seed+Math.round(t*n)%n+k*50)-.5):1.02),lift*K),{wrap:true,reverse:s>0});
      for(let j=0;j<5;j++) {
        // Paint that still holds on the bright lip.
        const t=(j+.8*noise(seed+j))/5,d=.02+.06*noise(seed+j+40);
        tube(h,m.skin,[0,.5,1].map(q=>p.sample(...at(t+d*q,1),.002*K)),.0245*K,false,6,2);
      }
      for(let j=0;j<16;j++) {
        const t=noise(seed+j*3),k=1.09+.2*noise(seed+j*5)**2,d=.004+.012*noise(seed+j+80);
        surface(h,m.bare,1,1,(x,y)=>p.sample(...at(t+(x?d:-d)*(y?.5:1),k+y*(.02+.04*noise(seed+j))),.021*K),{reverse:s>0});
      }
    }
  });
  if(!fine)return;
  // Paint is gone along the rolled edge, with fine scratches just above it.
  for(const s of sides) {
    for(let j=0;j<19;j++) {
      const a=noise(j*3+s*9)*.98,b=Math.min(.998,a+.004+.04*noise(j+s*5+60)**2),run=[0,.5,1].map(t=>{const [x,,z]=deck(mix(a,b,t),0);return m3([s*x,.1,z]);});
      tube(h,m.bare,run,.0285*K,false,6,1);
    }
    for(let j=0;j<46;j++) {
      const a=noise(j*3+s)*.97+.01,v=.035+noise(j*5+s*2)*.1;
      if(ports.some(q=>Math.abs(q-a)<.08))continue;
      quad(h,m.bare,p,[s*a,v],[.002+.012*noise(j+s*3),.004+.012*noise(j+s*4)],.003,j+s*200);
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
// for a pair of parameters. EDGE keeps U near one line, for a seam or a rim.
export function scatter(g,m,at,{n,seed,u:[u0,u1],v:[v0,v1],size=.05,bare=.5}) {
  for(let j=0;j<n;j++) {
    const u=mix(u0,u1,noise(seed+j*3)),v=mix(v0,v1,noise(seed+j*7)),big=size*(.3+noise(seed+j*11)**2);
    const p=at(u,v),q=at(u+.004,v),r=at(u,v+.004),du=q.map((n,k)=>n-p[k]),dv=r.map((n,k)=>n-p[k]);
    const l=Math.hypot(...du)||1,k=Math.hypot(...dv)||1,x=du.map(n=>n/l),y=dv.map(n=>n/k);
    const z=[x[1]*y[2]-x[2]*y[1],x[2]*y[0]-x[0]*y[2],x[0]*y[1]-x[1]*y[0]],w=big*(.6+noise(seed+j)),h=big*(.35+.5*noise(seed+j*2));
    const cut=[0,1,2,3].map(i=>noise(seed+j*5+i)*.4);
    surface(g,noise(seed+j*13)<bare?m.bare:m.rusty[1],1,1,(a,b)=>{
      const e=(a?1-cut[b?0:1]:cut[b?2:3])*w-w/2,f=(b?1-cut[a?0:2]:cut[a?1:3])*h-h/2;
      return m3(p.map((n,i)=>n+x[i]*e+y[i]*f+z[i]*.004));
    });
  }
}
