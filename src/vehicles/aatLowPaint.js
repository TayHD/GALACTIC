import {mix,sides,surface} from '../model/geometry.js';
import {metal} from '../machines/hardware.js';
import {fittings} from './fittings.js';
import {plating} from './panels.js';

// Field finish of the low AAT hull. Two candidates are kept until one is
// chosen: hull, second course, edge, dome, dust haze and marking color.
const K=1669.05/9.19,m3=p=>p.map(n=>n*K);
const coats={
  umber:{skin:0x45362a,plate:0x514234,edge:0x2f261f,trim:0x5b493a,haze:0x6b4f3a,pale:0xad9f80},
  slate:{skin:0x3c4854,plate:0x485663,edge:0x29313a,trim:0x54636f,haze:0x5d5b54,pale:0xa9aca0}
};
const as=(mat,matter)=>{mat.userData.matter=matter;return mat;};

export function lowFinish(m,name='umber') {
  const c=coats[name]??coats.umber;
  // A low wear value keeps the broad stains faint. Chips are modelled.
  m.skin=metal('Hull paint',c.skin,.6,.12,.62);
  m.plate=metal('Second hull course',c.plate,.66,.12,.5);
  m.edge=metal('Machined shell',c.edge,.56,.16,.7);
  m.trim=metal('Pilot cover',c.trim,.5,.12,.45);
  m.pale=metal('Marking paint',c.pale,.7,.05,.85);
  m.haze=metal('Thin road dust',c.haze,.88,.02,.4);
  m.dust=metal('Settled road dust',0x93704f,.95,0,.3);
  for(const k of ['skin','plate','edge','trim','pale','haze','dust'])as(m[k],'paint');
  // Openings and undersides stay black. Tagged as steel they would shine.
  m.black=as(metal('Dark opening',0x08090b,.9,0,.2),'recess');
  m.under=as(metal('Tarred underside',0x15120f,.86,.05,.5),'recess');
  m.gun=as(metal('Gun steel',0x74787c,.34,.8,.6),'steel');
  m.alloy=as(metal('Bright gun steel',0x8d9194,.3,.8,.5),'steel');
  m.steel=as(metal('Worn fitting',0x82868a,.36,.8,.6),'steel');
  m.bare=as(metal('Chipped alloy',0x75726c,.46,.7,.4),'steel');
}

const noise=n=>{const x=Math.sin(n*91.7+4.3)*31871.13;return x-Math.floor(x);};
const {chips}=fittings(.24);

// A painted bar with an uneven outline. SKEW leans it along U. Hull color
// shows through in small flakes, never in whole blocks that could read as
// letters.
function bar(g,mat,p,[u0,u1,v0,v1],lift,seed,{n=6,skew=0,flakes=0,base=null}={}) {
  let k=seed*37;
  for(let j=0;j<n;j++)for(const i of [0,1]) {
    const q=[0,1].map(()=>noise(k++));
    surface(g,mat,1,1,(x,y)=>{
      const a=(i+x)/2+(x===i?(i?-1:1)*q[y]*.07:0),b=(j+y)/n;
      return p.sample(mix(u0,u1,a)+skew*b,mix(v0,v1,b),lift*K);
    });
  }
  for(let j=0;j<flakes;j++) {
    const b=noise(k++)*.94,side=noise(k++),a=side<.7?(side<.35?0:.8):noise(k++)*.8,[w,l]=[.1+noise(k++)*.24,.04+noise(k++)*.09];
    const cut=noise(k++)*.5;
    surface(g,base,1,1,(x,y)=>p.sample(mix(u0,u1,Math.min(1,a+w*x*(y?1-cut:1)))+skew*(b+l*y),mix(v0,v1,Math.min(1,b+l*y)),(lift+.0012)*K));
  }
}

// Markings are our own: a broad bar and a narrow one that run down the front
// plates together, repeated across the turret roof and on the nose cheeks.
export function deckPaint(h,m,deck,fine) {
  const p=plating(h,(a,v)=>m3(deck(a,v)));
  for(const s of sides) {
    const at=(a,b,c,d)=>s>0?[a,b,c,d]:[-b,-a,c,d];
    const list=[[.085,.15,.505,.795,.0435,3],[.168,.186,.505,.795,.0435,5],[.068,.112,.125,.315,.0315,7],[.126,.138,.125,.315,.0315,9]];
    for(const [a,b,c,d,l,seed] of list)bar(h,m.pale,p,at(a,b,c,d),l,seed+(s>0?40:0),{n:fine?6:2,skew:s*.014,flakes:fine?14:0,base:c>.4?m.skin:m.plate});
    if(!fine)continue;
    const u=a=>s*a,w=s>0?11:23;
    for(const [v,l,seed,d] of [[.032,.0175,1,26],[.395,.0175,2,18],[.425,.0275,3,24],[.93,.0275,4,14]])
      chips(h,p,m.bare,[[u(.02),v,u(.98),v]],l*K,seed+w,{density:d,su:.011,sv:.012});
    for(const [a,l,seed] of [[.195,.0175,5],[.298,.0275,6],[.525,.0275,7],[.787,.0275,8],[.812,.0255,9],[.988,.0255,10]])
      chips(h,p,m.bare,[[u(a),.06,u(a),.38],[u(a),.45,u(a),.92]],l*K,seed+w,{density:6,su:.006,sv:.028});
    chips(h,p,m.bare,[[u(.02),.004,u(.98),.004]],.002*K,w+31,{density:52,su:.013,sv:.007});
  }
  // Dust lies thick on the blade and thins out in two torn steps.
  const blade=plating(h,(a,v)=>{const q=deck(a,.034);return m3([q[0],mix(-.05,.17,v),Math.max(.3,q[2])]);});
  const N=fine?84:40;
  for(const [mat,l,base,span,seed] of [[m.haze,.0165,.55,.42,71],[m.dust,.0195,.2,.42,83]])
    surface(h,mat,N,1,(u,v,i)=>blade.sample(2*u-1,v*(base+span*noise(i*(84/N)+seed)),l*K));
}

export function flankPaint(side,m,shell,[z0,z1],fine) {
  const v=z=>(z-z0)/(z1-z0),p=plating(side,(u,t)=>m3(shell(u,mix(z0,z1,t))));
  bar(side,m.pale,p,[.2,.8,v(2.72),v(2.86)],.0465,13,{n:fine?4:1,flakes:fine?12:0,base:m.plate});
  if(!fine)return;
  chips(side,p,m.bare,[[.08,v(-.36),.08,v(2.4)],[.92,v(-.4),.92,v(2.1)]],.0565*K,41,{density:18,su:.035,sv:.009});
  chips(side,p,m.bare,[[.1,v(2.5),.9,v(2.08)],[.1,v(-.2),.9,v(-.62)]],.0565*K,43,{density:7,su:.1,sv:.007});
}

export function turretPaint(h,m,w,fine) {
  const roof=plating(h,(u,v)=>m3([u,.555,-v]));
  for(const s of sides) {
    const at=(a,b)=>s>0?[a,b]:[-b,-a];
    for(const [x0,x1,seed] of [[.02,.4,17],[.7,.94,19]]) {
      const [a,b]=at(x0,x1);
      bar(h,m.pale,roof,[a,b,-.52,-.38],.0015,seed+(s>0?50:0),{n:2,flakes:fine?8:0,base:m.plate});
      bar(h,m.pale,roof,[a,b,-.33,-.3],.0015,seed+(s>0?60:9),{n:1,flakes:fine?3:0,base:m.plate});
    }
    if(!fine)continue;
    const flank=plating(h,(u,v)=>m3([s*w,s*u,v]));
    chips(h,flank,m.bare,[[s*.405,-.18,s*.405,.66],[s*.035,-.18,s*.035,.66]],.0015*K,51+s,{density:11,su:.035,sv:.09});
    chips(h,roof,m.bare,[[s*.97,.1,s*.8,.85],[s*.93,-.5,s*.97,.1]],.0015*K,57+s,{density:9,su:.05,sv:.08});
  }
}
