import {group,mix,sides,surface,tau,tube} from '../model/geometry.js';
import {plating} from './panels.js';
import {noise,scatter} from './aatLowPaint.js';

// Field wear of the smooth HMP: navy panels between the hull seams, bright
// chipped rims, soot aft of the rockets and sand on the belly. METRE is the
// length of a metre in modeling units.
const metre=1500/9.75,down=p=>p.map(n=>n/metre);

// Broken bright runs along a line of points.
function chippedLine(g,m,at,{n,seed,r,long=.05}) {
  for(let j=0;j<n;j++) {
    const a=noise(seed+j*3),b=Math.min(1,a+long*(.25+1.4*noise(seed+j*5)**2));
    if(b-a<.004)continue;
    tube(g,m.bare,[0,.5,1].map(t=>at(mix(a,b,t))),r*(1.05+.04*noise(seed+j)),false,5,1);
  }
}

// The shell of one side. Bearings run from the bow (0) to the stern (PI).
export function dishWear(h,m,{dish,onTop,polar,well,R,corner,gap},s,fine) {
  const seed=s*40;
  const panel=(mat,r0,r1,a0,a1)=>dish(h,mat,Math.ceil((r1-r0)/18),Math.ceil((a1-a0)/.055),(u,v)=>polar(mix(r0,r1,u),mix(a0,a1,v)),{},fine?.9:7);
  panel(m.navy,612,741,.922,1.318);
  panel(m.navy,612,741,1.822,2.198);
  panel(m.navy,547,712,2.452,2.898);
  panel(m.charcoal,346,543,1.062,1.32);
  if(!fine)return;
  const skin=(u,v)=>down(onTop(...polar(v*metre,u)));
  // Chips crowd at the rim, the mouth of the slot and the well.
  const more={unit:metre,lift:.012};
  scatter(h,m,(u,v)=>skin(-u,v),{n:34,seed:seed+3,u:[-Math.PI,-1.82],v:[4.62,4.8],size:.12,bare:.75,...more});
  scatter(h,m,(u,v)=>skin(-u,v),{n:16,seed:seed+4,u:[-1.3,-.68],v:[4.62,4.8],size:.12,bare:.75,...more});
  scatter(h,m,(u,v)=>skin(-u,v),{n:44,seed:seed+5,u:[-3.1,-.35],v:[2.35,4.6],size:.07,bare:.4,...more});
  const edge=Math.sqrt(R*R-(well.half+9)**2)-4,frame=well.half+9,back=well.from-9;
  const path=[[edge,frame],[back,frame],[back,-frame],[edge,-frame]];
  for(let i=1;i<4;i++) {
    const [a,b]=[path[i-1],path[i]],at=t=>onTop(mix(a[0],b[0],t),mix(a[1],b[1],t),1.4);
    chippedLine(h,m,at,{n:9,seed:seed+i*20,r:4.2,long:.24});
  }
  scatter(h,m,(u,v)=>{const [x,,z]=onTop(v*metre,-u*metre);return down(onTop(x,z));},{n:26,seed:seed+90,u:[-1.05,1.05],v:[3.4,3.55],size:.1,bare:.8,...more});
  for(const d of sides)scatter(h,m,(u,v)=>down(onTop(v*metre,-u*metre)),{n:12,seed:seed+100+d,u:d>0?[.87,.98]:[-.98,-.87],v:[3.62,4.55],size:.1,bare:.8,...more});
  // Paint is gone along the rolled rim.
  for(const [a,b,n,q] of [[Math.PI/2+gap(R)+.02,Math.PI-.02,20,1],[corner+.02,Math.PI/2-gap(R)-.02,11,2]])
    chippedLine(h,m,t=>{const [x,z]=polar(R+.2,mix(a,b,t));return [x,7,z];},{n,seed:seed+q*33,r:4.6,long:.05});
}

export function fanWear(g,m,skin,fine) {
  if(!fine)return;
  chippedLine(g,m,t=>[187*Math.sin(t*tau),126,187*Math.cos(t*tau)],{n:30,seed:7,r:11.3,long:.035});
  scatter(g,m,(u,v)=>down(skin(v*metre,-u)),{n:40,seed:19,u:[0,tau],v:[1.31,1.56],size:.085,bare:.75,unit:metre,lift:.012});
}

// Everything below hangs on the flat belly at height zero and faces down.
export function bellyWear(g,m,{polar,well,R,gap,front},c,fine) {
  const flat=(mat,pts,y)=>surface(g,mat,pts.length-1,1,(u,v,i,j)=>{const [x,z]=pts[i][j];return [x,fine?y:y*3,z];});
  for(const s of sides) {
    // Sand settles from the rim inward in an uneven border.
    for(const [a0,a1,n] of [[Math.PI/2+gap(R)+.03,Math.PI,fine?46:12],[Math.acos(front/R)+.03,Math.PI/2-gap(R)-.03,fine?18:5]]) {
      const pts=[...Array(n+1)].map((_,i)=>{
        const a=mix(a0,a1,i/n),deep=18+34*(.5+.5*Math.sin(i*24/n+s))+46*noise(i*1.9+a0+s*7)**2;
        return [R*.984,R*.984-deep].map(r=>{const [x,z]=polar(r,a);return [s*x,z];});
      });
      flat(m.sand,s<0?pts:pts.reverse(),-.9);
    }
    if(c.payload==='empty')continue;
    // Each rocket leaves a stroke of soot on the plate behind it.
    [-132,-66,0,66,132,-35,35].filter((_,i)=>fine||i%2===0).forEach((x,j)=>{
      const seed=j*7+s*50,px=s*466+x+10*(noise(seed)-.5),pz=267+20-s*x*.42-(j>4?96:118);
      const long=1.1+1.5*noise(seed+1),mark=group(g,'Rocket soot');
      mark.userData.cause={soot:.72+.28*noise(seed+2),drag:[.12*(noise(seed+3)-.5),0,-1],reach:long,width:(fine?.3:.5)+.16*noise(seed+4)};
      surface(mark,m.soot,1,1,(u,v)=>[px+(.5-u)*7,-.8,pz-(v-.5)*7]);
    });
  }
}

export function noseWear(g,m) {
  // Rubbed edges of the spine and a few bare spots on its crown.
  const line=[[330,70,133],[430,62,128],[540,34,110],[660,-14,72],[770,-68,20],[850,-112,-34]];
  const at=(t,x)=>{const k=Math.min(line.length-1.001,t*(line.length-1)),i=Math.floor(k),[a,b]=[line[i],line[i+1]];return [x,mix(a[2],b[2],k-i),mix(a[0],b[0],k-i)];};
  for(const s of sides)chippedLine(g,m,t=>{const p=at(t,s*18.5);p[1]-=1.2;return p;},{n:12,seed:60+s*9,r:2.2,long:.09});
  for(const s of sides) {
    // The outer rim of each cheek plate.
    const rim=[[132,52,606],[158,40,606],[172,-10,684],[116,-64,802],[46,-108,868]];
    chippedLine(g,m,t=>{const k=Math.min(3.999,1+t*3),i=Math.floor(k);return rim[i].map((n,e)=>mix(n,rim[i+1][e],k-i)*(e?1:s));},{n:9,seed:80+s*7,r:2.3,long:.1});
  }
}

export function ballWear(g,m,s) {
  const ball=(u,v)=>down([88*Math.sin(u)*Math.cos(v),88*Math.sin(v),88*Math.cos(u)*Math.cos(v)]);
  scatter(g,m,ball,{n:26,seed:200+s*11,u:[-1.2,1.2],v:[-.9,1.05],size:.07,bare:.6,unit:metre,lift:.008});
}

export function shieldWear(blade,m,point,fine) {
  const p=plating(blade,(u,v)=>point(u,1-v));
  // One broad navy band across the plate, inside its rim.
  surface(blade,m.navy,fine?9:5,fine?10:6,(u,v)=>p.sample(mix(.3,.66,u),mix(.05,.95,v),fine?.9:7));
  if(!fine)return;
  scatter(blade,m,(u,v)=>down(p.sample(u,v)),{n:26,seed:310,u:[.05,.97],v:[.05,.95],size:.075,bare:.6,unit:metre,lift:.012});
  for(const d of [.02,.98])chippedLine(blade,m,t=>point(t,d,-1.4),{n:8,seed:330+d*9,r:4.25,long:.16});
}
