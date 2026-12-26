// Insulated helmets attach a flexible weather seal under a flared cowl.
// The snow faceplate, marine veil and sand filters use different cuts.
import {veil} from './marineKit.js';
import {box,cylinder,ring,tube,loft,group,sides,tau,surface,patch,through,panel,mix,clamp,signedPow,coons} from './geometry.js';

function bell(g,m,mat,marine,desert) {
  const meridian=[[111,71,87],[112,72,88],[118,71,86],[127,69,83],[141,65.6,78],[155,60,71],
    [166,52.9,63],[176,43,51],[184.6,31,36],[189.8,18.3,21.4],[192,5,5.8],[192.25,.6,.7]];
  surface(g,mat,112,33,(u,v)=>{
    const [y,r,d]=through(meridian,v,.97);
    const c=Math.cos(tau*u),s=Math.sin(tau*u);
    const lift=marine?(9*clamp(-c*3)-3.6)*Math.pow(1-v,3):0;
    return [s*r,y+lift,d*c-2];
  },{wrap:true,caps:true});
  const ridge=(a,t,d)=>{
    const s=Math.sin(a),c=Math.cos(a),flair=desert?t*(10+8*t):t*t*11;
    const y=mix(marine?110.45:114,marine?34-8*c*c:desert?7-4*c:42-4*c*c,t);
    const gap=marine?15*clamp(-c*3):0;
    return [s*(70+t*4+flair+d),y-gap*(1-t),-2+c*(86+t+flair+d)];
  };
  const coord=(u,v,q=0)=>{
    const edge=desert?.976-.071*v:.834-.13*v;
    return ridge(mix(edge,tau-edge,u),v,q);
  };
  surface(g,mat,88,22,(u,v)=>coord(u,v));
  surface(g,m.graphite,88,22,(u,v)=>coord(u,v,-4));
  for(const side of [0,1]){
    surface(g,mat,88,3,(u,v)=>coord(u,side,-4*v));
    surface(g,m.edging,4,23,(u,v)=>coord(side,v,-4*u));
    tube(g,mat,Array.from({length:18},(_,i)=>coord(side,i/17,.1)),1.54);
  }
  if(marine){
    surface(g,m.gasket,52,5,(u,v)=>ridge(1.38+u*3.52,-.31+v*.55,-3));
    tube(g,m.lining,Array.from({length:60},(_,i)=>coord(i/59,1,.1)),1.54);
  }
}

function shroud(g,m) {
  const cover=group(g,'Weather shroud');
  const point=(a,t)=>{
    const s=Math.sin(a),c=Math.cos(a),f=clamp(c);
    const nose=clamp((c-.2)/.8)**4;
    const fold=(.45+.55*t)*(Math.sin(12*a+Math.cos(5*t))*2.15+Math.sin(5*a-t*2)*2.1+Math.sin(22*a-t)*.88);
    const q=t+.017*Math.cos(3*a+7*t)+.049*f*f;
    const roll=(3*Math.sin(29*q)+1.7*Math.cos(42*q))*(1-.76*nose)*clamp((t-.265)/.33);
    const drop=114+15*c+39*f*f+Math.sin(4*a)*4.2;
    const radius=57+t*19+24*t**5+2.1*Math.cos(t*5)+roll+7*f*t**4;
    const z=c*(radius+13+fold)+nose*(14+2.73*Math.sin(t*6.4)-27*t**6);
    return [s*(radius+fold),96-t*drop+fold*t,-1+z];
  };
  surface(cover,m.insulated,97,47,(u,v)=>point(u*tau,v),{wrap:true});
  const path=Array.from({length:90},(_,i)=>point(i/89*tau,1));
  tube(cover,m.insulated,path,2.07,false,7,1);
  surface(cover,m.insulated,97,4,(u,v)=>{
    const [x,y,z]=point(u*tau,1);
    return [x*(1-v*.24),y+v*5,z*(1-v*.24)];
  },{wrap:true});
  tube(cover,m.insulated,Array.from({length:22},(_,i)=>point(Math.PI,i/21)),1.85);
  for(const s of sides)tube(cover,m.insulated,Array.from({length:27},(_,i)=>{
    const t=i/26,[x,y,z]=point(s*(1.07-.287*t),t);
    return [x+s*.9,y,z+.6];
  }),1.05,false,6,1);
}

function snowFront(g,m) {
  for(const s of sides) {
    const h=group(g,'Frost seal');h.scale.x=s;
    const high=[[0,114,85],[9,114,84],[17,114,82],[25,114,79],[34,114,74],[42,114,68],[49,114,60],[56,114,48],[58,114,45]];
    const low=[[0,31,110],[13,29,109],[20,29,108],[10,38,109],[11,55,104],[13,77,98],[15,91,93],[39,97,75],[55,107,51]];
    const rim=low.map(([x,y,z],i)=>[x,y,z+(i<4?2.3:4.31)]);
    const left=[[0,31,110],[0,38,109],[0,55,104],[0,77,98],[0,91,93]];
    patch(h,m.tinted,[left.slice(1),low.slice(3,7)],.61,6);
    patch(h,m.tinted,[low.slice(0,4),[[0,40,108.3],[5,40,108.3],[8,40,108.3],[9.7,40,108.3]]],.69,5);
    patch(h,m.tinted,[
      [[0,91,93],[7,91,93],[15,91,93],[26,94,86],[39,97,75],[49,102.3,62],[55,107,51]],
      [high[0],high[1],high[2],high[3],high[5],high[6],high[7]]
    ],.74,6);
    patch(h,m.edging,[low,rim],.61,5);
    const edge=[[20,29,110],[31,39,104],[26,62,99],[32,72,91],[45,81,76],[55,86,60],[58,93,46]];
    patch(h,m.armor,[rim.slice(2),edge],.25,6);
    const shell=[[36,31,96],[42,39,89],[36,61,88],[45,68,76],[54,76,64],[59,84,49],[61,96,36]];
    patch(h,m.inlay,[edge,shell],.32,5);
    patch(h,m.armor,[shell,shell.map(([x,y,z])=>[x+8,y,z-24])],.25,4);
    tube(h,m.edging,edge,1.97,true);
    const f=group(h,'Cold breather',[39,28,101],[.21,.44,0]);
    cylinder(f,m.shell,[0,0,-8],11.5,22,'z',11.3);
    cylinder(f,m.moulding,[0,0,1],9.91,6.45,'z',8.96);
    cylinder(f,m.gun,[0,0,4],7.6,2,'z');
    cylinder(f,m.alloy,[0,0,5],6.89,2,'z');
    cylinder(f,m.graphite,[0,0,6],4.42,1,'z');
    ring(f,m.metal,[0,0,6.2],3.15,.52,'z');
  }
  panel(g,m.shell,[[-38,29],[-22,31],[0,33],[22,31],[38,29],[39,20],[26,6],[12,1],[-12,1],[-26,6],[-39,20]],
    11,2.47,[0,0,108],null,(x,y,z)=>[x,y,z-.0064*x*x-.28*(22-y)]);
  for(const j of [-1,0,1])box(g,m.moulding,[14*j,15,113-1.4*Math.abs(j)],[4.4,j?15:21,4],1.9,[.19,0,0]);
}

function desertFront(g,m) {
  // The dome shades two shallow lenses. A raised keystone divides
  // them and carries the ridge down to the two separate respirators.
  for(const s of sides) {
    const h=group(g,'Sand mask');h.scale.x=s;
    const brow=[[0,113,85],[9,113,85],[26,113,80],[44,113,68],[54,113,53],[62,113,39]];
    const eye=[[0,98,93],[10,98,91],[27,99,86],[45,100,73],[55,101,56],[61,103,40]];
    patch(h,m.tinted,[eye,brow],.8,5);
    const ridge=[[0,70,111],[9,70,108],[24,55,101],[36,43,94],[56,61,55],[58,66,37]];
    const cheek=[[0,87,101],[9,86,99],[24,79,92],[40,71,80],[56,89,56],[61,91,39]];
    patch(h,m.armor,[ridge,cheek,eye],.094,6);
    patch(h,m.edging,[eye,eye.map(([x,y,z])=>[x,y-2.43,z+2])],.63,5);
    const nose=[[0,75,114],[8,74,112],[11,72,108],[20,63,103]];
    patch(h,m.armor,[nose,[[0,94,102],[7,94,100],[11,94,92],[22,85,94]],
      [[0,111,86],[6,111,86],[9,102,89],[13,99,90]]],.23,5);
    const lower=[[0,2,105],[17,2,102],[33,4,97],[49,7,86],[54,12,53],[54,18,34]];
    const relief=ridge.map(([x,y,z],i)=>[x,y-(i<4?4.5:1.1),z+1]);
    patch(h,m.moulding,[ridge,relief],.14,5);
    patch(h,m.armor,[lower,[[0,31,117],[15,32,112],[29,27,105],[47,34,90],[55,43,58],[60,48,39]],relief],.21,7);
    patch(h,m.edging,[lower,lower.map(([x,y,z])=>[x*.89,y+3.17,z*.7])],.26,4);
    patch(h,m.moulding,[
      [[39,60,82],[48,66,73],[55,76,59]],
      [[39,66,82.5],[48,72,73],[55,82,59]]
    ],.68,5);
    const filter=group(h,'Dust filter',[37,28,99],[.122,.714,0]);
    filter.scale.set(.968,1.295,1);
    cylinder(filter,m.armor,[0,0,-4],14,23,'z',16.4);
    cylinder(filter,m.gasket,[0,0,7],12.47,4,'z');
    cylinder(filter,m.moulding,[0,0,9],11,4,'z');
    cylinder(filter,m.graphite,[0,0,11],9.58,2,'z');
    ring(filter,m.gun,[0,0,12],8.42,.86,'z',24);
    for(let j=-2;j<=2;j++)box(filter,m.recess,[j*2.73,0,12],[1.24,13-j*j*.94,1.6],.32);
    const slot=[[48,131,65],[48,122,68],[50,122,65],[50,131,62],[47,143,57],[45,143,60],[48,131,65]];
    tube(h,m.inlay,slot,.72,false,5,2);
  }
  panel(g,m.gasket,[[-15,0],[15,0],[10,30],[-10,30]],9,1.09,[0,0,107],null,
    (x,y,z)=>[x,y,z+y*.276-.017*x*x]);
  for(const j of [-2,-1,0,1,2])box(g,m.graphite,[j*3.95,15,117-j*j*.243],[2.2,22,2],.52,[.28,0,0]);
}

export function environmentHelmet(g,m,type) {
  const marine=type==='marine',snow=type==='snow';
  const mat=m.armor;
  bell(g,m,mat,marine,!marine&&!snow);
  loft(g,m.gasket,marine||snow?[[7,39,46],[31,45,54],[86,51,65],[110,58,72]]:
    [[3,53,57],[19,58,64],[91,61,74],[113,65,79,0,1,.93]]);
  if(marine) {
    veil(g,m);
  } else if(snow) {
    shroud(g,m);
    snowFront(g,m);
  } else desertFront(g,m);
}
