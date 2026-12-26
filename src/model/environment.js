// Insulated helmets attach a flexible weather seal under a flared cowl.
// The snow faceplate, marine veil and sand filters use different cuts.
import {veil} from './marineKit.js';
import {box,cylinder,ring,tube,loft,group,sides,tau,surface,patch,through,panel,mix,clamp,signedPow,coons} from './geometry.js';

function bell(g,m,mat,marine) {
  const meridian=[[111,71,87],[112,72,88],[118,71,86],[127,69,83],[141,65.6,78],[155,60,71],
    [166,52.9,63],[176,43,51],[184.6,31,36],[189.8,18.3,21.4],[192,5,5.8],[192.25,.6,.7]];
  surface(g,mat,112,33,(u,v)=>{
    const [y,r,d]=through(meridian,v,.97);
    const c=Math.cos(tau*u),s=Math.sin(tau*u);
    const lift=marine?(9*clamp(-c*3)-3.6)*Math.pow(1-v,3):0;
    return [s*r,y+lift,d*c-2];
  },{wrap:true,caps:true});
  const ridge=(a,t,d)=>{
    const s=Math.sin(a),c=Math.cos(a),flair=t*t*11;
    const y=mix(marine?110.45:114,marine?34-8*c*c:42-4*c*c,t);
    const gap=marine?15*clamp(-c*3):0;
    return [s*(70+t*4+flair+d),y-gap*(1-t),-2+c*(86+t+flair+d)];
  };
  const coord=(u,v,q=0)=>{
    const edge=.834-.13*v;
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
  const high=[[0,113,85],[16,113,82],[38,113,72],[50,113,55],[57,113,47]];
  const low=[[0,94,89],[17,93,86],[38,96,77],[50,101,59],[56,104,50]];
  for(const s of sides){
    const h=group(g,'Sand mask');h.scale.x=s;
    patch(h,m.tinted,[low,high],.86,6);
    const cheek=[
      [[0,10,103],[16,10,101],[33,14,94],[45,24,81],[56,39,68],[61,45,43],[61,47,26]],
      [[0,49,101],[17,47,100],[28,48,95],[40,50,85],[51,58,76],[58,65,54],[61,70,30]],
      [[0,95,92],[17,94,89],[27,95,85],[38,97,80],[50,100,65],[56,104,55],[61,107,39]]
    ];
    patch(h,m.armor,cheek,.52,6);
    patch(h,m.edging,[low,cheek[2].filter((p,i)=>i!==2&&i!==6)],.74,6);
    patch(h,m.armor,[
      [[0,4,97],[19,9,94],[33,13,91],[43,24,82],[50,36,75]],
      [[0,40,108],[16,40,107],[29,35,103],[42,40,87],[52,49,76]],
      [[0,45,107],[19,44,106],[34,50,98],[44,55,85],[56,69,67]]
    ],.23,5);
    const filter=group(h,'Dust filter',[32,22,100],[.32,.39,0]);
    cylinder(filter,m.armor,[0,0,-7],17.3,18,'z',16.8);
    cylinder(filter,m.moulding,[0,0,4],15.1,8,'z');
    cylinder(filter,m.gasket,[0,0,9],13,3,'z');
    cylinder(filter,m.graphite,[0,0,11],11.61,3,'z');
    cylinder(filter,m.recess,[0,0,12.4],6.53,2.65,'z');
    for(let j=0;j<16;j++) {
      const a=j*tau/16;
      box(filter,m.gun,[9.46*Math.sin(a),9.46*Math.cos(a),12.5],[1.25,5,1.5],.42,[0,0,-a]);
    }
  }
  panel(g,m.gun,[[-6,5],[6,5],[14,10],[18,28],[11,38],[-11,38],[-18,28],[-14,10]],8,1.79,[0,0,106]);
  box(g,m.gasket,[0,24,110],[21,18,3],1.61);
  for(let i=0;i<5;i++) box(g,m.graphite,[0,18+i*3,112],[16.3,1.8,1.88],.51);
}

export function environmentHelmet(g,m,type) {
  const marine=type==='marine',snow=type==='snow';
  const mat=m.armor;
  bell(g,m,mat,marine);
  loft(g,m.gasket,marine||snow?[[7,39,46],[31,45,54],[86,51,65],[110,58,72]]:
    [[3,53,57],[19,58,64],[91,61,74],[113,65,79,0,1,.93]]);
  if(marine) {
    veil(g,m);
  } else if(snow) {
    shroud(g,m);
    snowFront(g,m);
  } else desertFront(g,m);
}
