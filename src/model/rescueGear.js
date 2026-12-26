// Disposal and medical gear share the rails and the lower cell. The
// carrier width, shell taper, latch, cover cut and rigging are different.
import {group,box,loft,panel,cylinder,ring,tube,surface,sides,through,insetScrew,mix,clamp} from './geometry.js';

function harness(root,m) {
  // The clips wrap the outer edge of the breastplate. Under-arm webbing
  // meets the bottom of the pack, leaving the front of the plate bare.
  for(const side of sides) {
    const web=group(root,'Field harness');
    web.scale.x=side;
    const path=[
      [64,881,-126],[62,914,-84],[62,929,-39],[62,932,1],[64,922,39],
      [69,901,67],[76,871,77],[81,846,82],[87,811,83],[94,779,73],
      [99,759,44],[106,749,4],[99,736,-44],[92,727,-88],[82,719,-128]
    ];
    function strip(u,v,h) {
      const [x,y,z]=through(path,v,.95);
      const w=(2*u-1)*11.5,turn=clamp((v-.61)*7),down=clamp((v-.31)*7);
      const sign=Math.sin(Math.PI*(v-.19)*2.1);
      return [x+w*(1-turn)+h*(turn+.5*down),y+w*turn+h*clamp(1-Math.abs(v-.2)*8),
        z-w*(1-turn)*.67*down+h*sign];
    }
    for(const h of [-2,2])surface(web,m.lining,6,60,(u,v)=>strip(u,v,h));
    for(const u of [0,1]) {
      surface(web,m.duck,60,2,(v,t)=>strip(u,v,4*t-2));
      tube(web,m.graphite,Array.from({length:35},(_,i)=>strip(u,i/34,2)),.9);
    }
    for(const [x,y,z,a] of [[71,890,75,-.38],[79,855,85,-.24],[87,819,86,-.12]]) {
      const clip=group(web,'Harness clip',[x,y,z],[a,.58,.15]);
      box(clip,m.gun,[0,0,0],[27,34,9],2.2);
      box(clip,m.inlay,[0,1,4],[26,31,8],2);
      box(clip,m.stock,[0,3,8],[21,21,2],1.2);
      box(clip,m.bolt,[0,-3,9],[19,8,2],.84);
    }
    const buckle=group(web,'Lower buckle',[102,735,-65],[.14,1.47,-.2]);
    box(buckle,m.stock,[0,0,0],[36,31,7],2.7);
    for(const x of [-8,8])box(buckle,m.lining,[x,0,3.4],[10,21,2.4],1.1);
    box(buckle,m.bolt,[0,0,4],[3,21,3],.87);
  }
}

// A pulse trace is also readable on the small shoulder puck.
export function medallion(parent,m,point,r) {
  const badge=group(parent,'Pulse marker',point);
  badge.scale.setScalar(r/32);
  cylinder(badge,m.shell,[0,0,0],33.5,2.5,'z');
  ring(badge,m.red,[0,0,1],31,1.65,'z');
  const trace=[[-23,0],[-13,0],[-8,7],[-2,-13],[5,16],[12,0],[23,0]];
  for(let i=1;i<trace.length;i++) {
    const [x,y]=trace[i-1],[p,q]=trace[i];
    box(badge,m.red,[(x+p)/2,(y+q)/2,2],[Math.hypot(x-p,y-q)+2,4.8,1.75],.7,[0,0,Math.atan2(q-y,p-x)]);
  }
  return badge;
}

function cover(root,m,medic) {
  const top=medic?m.medCover:m.canvas;
  // A folded, trapezoidal canvas flap with the seam following the lower
  // cut. Side points return behind the metal rim and close with snaps.
  const path=[[98,-5],[102,15],[98,42],[89,62],[72,78],[51,87],[28,91],[1,93]];
  function flap(u,v,h=0) {
    const x=2*u-1,k=Math.abs(x);
    const cut=(medic?.73:.99)-.284*clamp((k-.56)*2.9)+.071*clamp((k-.9)*10);
    const t=v*cut,[y,z]=through(path,t,.87);
    const fold=(1.6*Math.sin(12*x+v*2)+1.21*Math.cos(7*x-v)+h);
    const edge=clamp((k-.83)/.17);
    return [(76+5*(1-v)+edge*(4+h*.57))*x,y+fold*(1-t)-edge*41*v,
      z+fold*t+4*v-3*k*k-28*edge*v];
  }
  for(const h of [0,-4])surface(root,top,56,28,(u,v)=>flap(u,v,h));
  for(const edge of [0,1]) {
    surface(root,top,56,2,(u,h)=>flap(u,edge,-4*h));
    surface(root,top,2,28,(h,v)=>flap(edge,v,-4*h));
    tube(root,top,Array.from({length:49},(_,i)=>flap(i/48,edge)),1.9);
    tube(root,top,Array.from({length:17},(_,i)=>flap(edge,i/16)),1.8);
    const [x,y,z]=flap(edge,.84);
    const snap=group(root,'Cover snap',[x,y,z]);
    snap.scale.x=edge?1:-1;
    insetScrew(snap,m,[1,0,0],'x',4);
  }
  tube(root,m.duck,Array.from({length:49},(_,i)=>flap(i/48,.965,.6)),.63);
  if(!medic)insetScrew(root,m,flap(.5,.913,.93),'z',4.4);
}

export function rescuePack(pack,m,type,equipment) {
  const medic=type==='medic';
  pack.position.set(0,823,-116);
  if(medic)pack.scale.set(.864,1.105,.88);
  else {
    pack.scale.set(1.23,1.112,1);
    harness(equipment,m);
  }
  const carrier=group(pack,'Tapered carrier');
  box(carrier,m.gasket,[0,4,-5],[124,159,24],6);
  loft(carrier,m.shell,[
    [-87,medic?57:62,32,0,30,.22],[-83,medic?58:65,34,0,32,.24],
    [-65,medic?61:68,39,0,37,.23],[-30,medic?66:72,46,0,42,.24],
    [0,73,47,0,42,.25],[29,74,45,0,40,.25],[61,74,39,0,34,.25],
    [83,73,29,0,24,.24],[91,69,21,0,16,.24]
  ],null,80);
  for(const s of sides) {
    const half=group(carrier,'Split side rail');
    half.scale.x=s;
    const upper=[[0,65],[23,66],[54,48],[63,31],[67,4],[62,1],[11,2],[2,7]];
    const lower=[[0,-10],[62,-9],[57,-40],[50,-70],[0,-71]];
    for(const block of [upper,lower]){
      panel(half,m.armor,block,15,2,[77,0,0],[0,-Math.PI/2,0],
        (x,y,z)=>[x,y,z+.002*y*y]);
    }
    box(half,m.inlay,[74,-4,35],[7,10,45],1);
    box(half,m.gasket,[62,7,84],[13,9,6],1.3);
    box(half,m.edging,[62,8,87],[11,5,3],.84);
    if(!medic)box(half,m.armor,[79,-62,-3],[19,24,31],2.1);
    box(half,m.edging,[52,-90,11],[9,37,42],2.3);
    cylinder(half,m.edging,[54,-98,21],14.5,9,'x');
    cylinder(half,m.inlay,[59,-98,21],11.4,3,'x');
    insetScrew(half,m,[61,-98,21],'x',4.8);
  }
  cylinder(carrier,m.inlay,[0,-98,21],13.8,106,'x');
  cylinder(carrier,m.shell,[0,-98,21],14,75,'x');
  cover(carrier,m,medic);
  if(medic) {
    const marker=medallion(carrier,m,[0,-19,88.8],34);
    marker.scale.x/=pack.scale.x;
    marker.rotation.x=.038;
  } else {
    const warning=group(carrier,'Caution insert',[0,-35,87.8],[.18,0,0]);
    panel(warning,m.gasket,[[-26,-18],[0,25],[26,-18]],2,1.5);
    panel(warning,m.stripe,[[-22,-16],[0,21],[22,-16]],1.7,.94,[0,0,1.85]);
    box(warning,m.gasket,[0,3,3.94],[4,15,1.2],.5);
    cylinder(warning,m.gasket,[0,-10,3.94],2.33,1.2,'z');
  }
}
