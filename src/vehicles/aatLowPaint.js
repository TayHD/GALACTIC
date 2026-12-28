import {Color} from 'three';
import {mix,sides,surface,tube} from '../model/geometry.js';
import {metal} from '../machines/hardware.js';
import {plating} from './panels.js';

// Field finish of the low AAT hull: one worn mustard yellow, with bare steel
// guns and pods. No second paint and no markings.
const K=1669.05/9.19,m3=p=>p.map(n=>n*K);
const paint=0xe2952b,carbon=0x1d120c,oxide=0x6d3517;
const as=(mat,matter)=>{mat.userData.matter=matter;return mat;};

export function lowFinish(m) {
  m.skin=as(metal('Hull paint',paint,.32,.12,1.05),'paint');
  // Shared parts of the cupola draw on the same paint.
  m.plate=m.top=m.trim=m.skin;
  m.strut=as(metal('Pale strut plate',0xf0b866,.36,.12,.95),'paint');
  m.edge=as(metal('Worn hull edge',0x7e5325,.5,.16,1),'paint');
  m.rust=as(metal('Heat-browned collar',0x5a3a26,.55,.3,.8),'cast');
  // Openings and undersides are dark. Tagged as steel they would shine.
  m.black=as(metal('Dark opening',0x0a0606,.9,0,.2),'recess');
  m.under=as(metal('Tarred underside',0x1c140e,.86,.05,.5),'recess');
  m.groove=as(metal('Panel grooves',0x4a2f17,.85,0,.2),'recess');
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

// One stroke along V. It leaves the port wide and dark, thins out and leans
// aft. Nested steps of tone give it a soft border.
function stroke(g,p,tones,{a,v,width,length,lean,seed,s,fine}) {
  const rows=fine?8:5,used=fine?tones:[tones[1],tones[3]];
  used.forEach((mat,k)=>{
    const t=k/used.length,L=length*(1-t*.5),W=width*(1-t*.62);
    surface(g,mat,2,rows,(x,y,i,j)=>{
      const body=(1-y**1.5)*.9+.1*(1-y),rag=1+.3*(noise(seed+k*7+j*3+i)-.5),side=(2*x-1)*W*body*rag;
      return p.sample(s*(a+lean*y*L)+side,Math.min(.99,v+L*y*(1+.05*noise(seed+i+k)*Math.abs(2*x-1))),(.004+k*(fine?.0036:.009)+(fine?0:.008))*K);
    });
  });
}

// PORTS are bearings, MOUTH the outline of one in its cell of the dish.
export function deckWear(h,m,deck,{ports,cell},fine) {
  const p=plating(h,(a,v)=>m3(deck(a,v)));
  for(const s of sides)ports.forEach((a,i)=>{
    const seed=11+i*17+(s>0?90:0),top=cell(.5)[1];
    // A broad stroke with thinner ones beside it.
    stroke(h,p,m.soot,{a:a+.004,v:top+.005,width:.066,length:.61-.04*i,lean:.1,seed,s,fine});
    if(fine) {
      for(const [da,w,l,q] of [[-.05,.013,.36,1],[.048,.016,.47,2],[-.016,.01,.5,4],[.016,.011,.62-.03*i,3]])
        stroke(h,p,m.soot.slice(0,3),{a:a+da,v:top-.005,width:w,length:l,lean:.11,seed:seed+q*31,s,fine});
      // Soot and bright chips round the mouth.
      const n=28,at=(t,k)=>{const [x,y]=cell(t),c=cell.mid;return [s*(a+x*k),Math.max(.004,c+(y-c)*k)];};
      for(const [k,out,lift] of [[0,1.3,.0022],[1,1.16,.0034]])surface(h,m.soot[k],n,1,(t,f)=>p.sample(...at(t,f?out+.16*(noise(seed+Math.round(t*n)%n+k*50)-.5):1.02),lift*K),{wrap:true,reverse:s>0});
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
    for(let i=1;i<strut.length;i++)for(let j=0;j<3;j++) {
      const t=(j+noise(i*5+j+s))/3,[a,b]=[strut[i-1],strut[i]],at=(e,d)=>{const [z,y,w]=a.map((n,k)=>mix(n,b[k],Math.min(1,t+e)));return m3([s*(w-d),y+.0035,z+.0015]);};
      const e=.06+.12*noise(i+j*7+s),d=.008+.018*noise(i*3+j);
      surface(h,m.bare,1,1,(x,y)=>at(y*e,(s>0?1-x:x)*d),{reverse:s<0});
    }
  }
}
