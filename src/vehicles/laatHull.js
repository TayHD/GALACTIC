import {group,box,panel,cylinder,ellipsoid,surface,ring,tube,patch,sides,through,mix,clamp} from '../model/geometry.js';
import {ridge} from './laatCockpit.js';
import {axial} from '../machines/hardware.js';
import {rivet} from './chassis.js';

// Station, keel height, keel width, chine, side belt, upper shoulder,
// spine width, ridge and crown. The rise and tumblehome of both slabs
// continue through the cockpit. The nose terminates in a narrow flat.
const bow=[
  [257,17,138,191,165,353,119,55,439,462],
  [324,17,138,191,165,353,119,54,425,444],
  [400,17,137,191,165,346,120,51,399,411],
  [454,17,136,188,161,331,116,50,373,389],
  [542,18,132,178,151,300,110,48,340,351],
  [628,20,121,162,133,269,99,45,307,315],
  [677,21,104,139,116,241,89,42,287,298],
  [712,23,79,106,97,219,79,41,276,288],
  [746,26,40,64,76,209,51,34,266,277],
  [765,30,20,32,69,208,31,22,257,268],
  [775,40,14,20,67,211,19,15,251,263]
];
const curve=(t,v)=>{
  const [z,b,w,x,h,y,a,q,l,top]=through(bow,t,.53);
  const offset=clamp(1-t*3);
  const apex=z+21*offset;
  const shoulder=54-39*clamp((apex-672)/103)**2;
  const p=through([
    [0,b,z],[w*.77,b,z],[w,b+8,z],[w+12,b+21,z],
    [x-3,h-13,z],[x,h-2,z],[x,h,z],[a+3,y-12,z+107*offset],
    [a,y,z+112*offset],[shoulder+9,ridge(apex)-9,apex+17*offset],[shoulder,ridge(apex),apex],[0,ridge(apex),apex]
  ],v,.21);
  // Recess the two cheek openings into the station contours. Leave a
  // narrow bridge to the splitter and preserve the underside of the keel.
  const radius=Math.hypot(p[0]-84,p[1]-91);
  const cut=clamp((77-radius)/19);
  p[2]-=Math.max(0,p[2]-631)*cut*cut*(3-2*cut);
  return p;
};

// Use non-overlapping station strips. A stroke extends outwards along
// the local station vector to prevent shimmer when the viewer turns.
function contour(t,v,lift=0) {
  const [x,y,z]=curve(t,v/11);
  const a=clamp((v-7)*.315)*Math.PI/2;
  return [x+lift*Math.cos(a),y+lift*Math.sin(a),z+t**6*lift*.4];
}
function strip(g,mat,t1,t2,bottom,top,r=.8) {
  return surface(g,mat,Math.max(3,Math.ceil((t2-t1)*64)),12,(u,v)=>
    contour(mix(t1,t2,u),mix(bottom,top,v),r));
}

function bowHalf(h,m) {
  surface(h,m.skin,112,87,(u,v)=>curve(u,v*10/11));
  for(const [t,mat] of [[0,m.edge],[1,m.skin]]) {
    const rows=Array.from({length:17},(_,i)=>{
      const [x,y,z]=contour(t,mix(.97,10.2,i/16));
      return [[0,y,z],[x,y,z]];
    });
    patch(h,mat,rows,.3,4);
  }
  // Form the central blade below the two flight stations.
  strip(h,m.edge,.012,.995,5.91,6.03,1);
  strip(h,m.trim,.05,.99,6.06,6.29,1.22);
  strip(h,m.panel,.006,.981,9.33,10,1.12);
  for(const t of [.05,.144,.205,.34,.46,.524,.711,.84]) {
    const p=Array.from({length:25},(_,i)=>contour(t,mix(2.25,9.46,i/24),.53));
    tube(h,m.under,p,.74,false,6,1);
  }
  for(const v of [3,7.89,9.33]) {
    tube(h,m.edge,Array.from({length:31},(_,i)=>contour(i/30,v,.58)),1.24,false,7,1);
  }
  for(const t of [.191,.347,.517,.707]) {
    for(const v of [4.22,4.47,6.38,6.62,7.26,7.5,8.36,8.65])rivet(h,m,contour(t,v,1.17),1.49,'x');
  }
  // Service slot under the rear seat, with an arched return following
  // the chamfer. The side is a bearing surface for the door rails.
  const handhold=group(h,'Forward recess',[168,197,361],[0,.12,.276]);
  const cut=[[-25,-132],[-24,67],[-18,86],[-7,94],[6,94],[18,86],[24,66],[26,-133]];
  const scaled=(n,w)=>cut.map(([x,y])=>[x*n,y*w]);
  const lip=group(handhold,'Arch',[0,0,0],[0,Math.PI/2,0]);
  panel(lip,m.edge,scaled(1.2,1.028),9,2);
  panel(lip,m.bearing,cut,3,1.5,[0,0,6]);
  panel(lip,m.stock,scaled(.88,.96),2,1.1,[0,-2,7.9]);
  for(const t of [0,1,2,3])box(lip,m.under,[-.5,10-t*31,10],[41-t*2,2,2],.56);
  panel(lip,m.trim,[[-17,-123],[-14,56],[-7,70],[4,71],[11,64],[13,-123]],3,1,[0,.2,10]);
  for(let j=0;j<3;j++)box(lip,m.gun,[1,49-5*j,12],[15,2.25,1.2],.3);
  const grille=group(h,'Equipment hatch',[157,215,487],[-.1,1.4,.341]);
  box(grille,m.edge,[0,0,0],[76,32,11],2);
  box(grille,m.under,[0,0,5],[65,24,4],1.63);
  for(let j=0;j<9;j++)box(grille,m.skin,[j*6.8-27,0,8],[3.3,19,3],.4);
}

function fairing(g,m) {
  const shroud=group(g,'Chin fairing',[84,91,687],[0,.32,0]);
  // Recess the ball inside its armored lip. The bell flares out at the
  // back and blends into the green lower chine, leaving the center free.
  axial(shroud,m.olive,[[-159,80,70,24,8],[-111,87,77,16,7],[-53,79,80,7,4],[-27,78,78],[7,74,74],[16,73,73]],56,null,false);
  axial(shroud,m.edge,[[12,73],[20,70],[21,66],[15,62],[-2,61]],52,null,false);
  axial(shroud,m.stock,[[-65,68],[-39,64],[-1,62],[17,61]],48,null,false);
  cylinder(shroud,m.under,[0,0,-49],65,11,'z',65,36);
  ring(shroud,m.under,[0,0,19],65,2.16,'z',44);
  for(let j=0;j<10;j++) {
    const a=j*Math.PI*.2;
    rivet(shroud,m,[68*Math.cos(a),68*Math.sin(a),21],1.46,'z');
  }
  const ball=group(shroud,'Chin traverse',[0,0,0],[0,-.197,0]);
  const gun=group(ball,'Chin cannon');
  ellipsoid(gun,m.bearing,[0,0,0],[59,59,59],null,44);
  ring(gun,m.under,[0,0,23],54.53,1.6,'z',36);
  ring(gun,m.black,[0,0,46],37,1.9,'z',36);
  axial(gun,m.edge,[[53,21],[58,21],[64,17],[66,13],[80,10],[84,9]],32);
  cylinder(gun,m.under,[0,0,143],4.51,140,'z');
  for(const z of [85,96,119,124,156,182])cylinder(gun,m.pin,[0,0,z],6.4,4.6,'z');
  axial(gun,m.black,[[187,5],[204,6.5],[217,6],[217,4],[205,4]],18,null,false);
  for(let j=-1;j<=1;j++)box(gun,m.edge,[j*5,12,65],[2,5,13],.46);
}

export function nose(parent,m) {
  const part=group(parent,'Forward pressure hull');
  for(const s of sides) {
    const h=group(part,'Chine');h.scale.x=s;
    bowHalf(h,m);
    fairing(h,m);
  }
  const blade=group(part,'Nose splitter',[0,0,777]);
  panel(blade,m.olive,[[-12,37],[-16,208],[16,208],[12,37]],12,3);
  panel(blade,m.edging,[[-15,193],[-15,257],[-7,267],[7,267],[15,257],[15,193]],14,2.2);
  for(const s of sides)tube(blade,m.under,[[s*13,43,4],[s*17,144,6],[s*16,233,6]],1.54);
  for(const s of sides) {
    const skirt=group(blade,'Chin web');skirt.scale.x=s;
    patch(skirt,m.olive,[
      [[10,39,6],[23,37,-1],[52,34,-18],[72,31,-42],[105,33,-76]],
      [[12,112,5],[19,106,-14],[26,78,-20],[39,49,-31],[82,28,-61]],
      [[14,162,6],[21,151,-5],[25,126,-18],[24,97,-34],[32,66,-57]],
      [[14,208,5],[23,184,-3],[44,159,-22],[61,148,-40],[76,154,-58]]
    ],.265,11);
    tube(skirt,m.bearing,[[15,205,4],[25,180,-4],[39,165,-16],[63,155,-38],[79,154,-58]],1.63);
  }
  box(blade,m.gun,[0,252,8],[26,7,4],1.1);
  box(blade,m.window,[0,252,10],[21,4,2],.5);
  return part;
}
