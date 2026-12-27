// Classic Katarn shell. One unit system for the head and its accessories.
// Crown to lower guard is 200 units. The ear axis is at Y 132, Z 5.
import {group,loft,box,panel,patch,cylinder,ring,tube,surface,through,sides,tau,mix,clamp,signedPow} from './geometry.js';
import {cheekLip,cheekRail,cheekBase,faceplate,visor,vocoder} from './katarnFace.js';

// The lower rim of the cap flares over the visor, then wraps around a
// scallop in the temple above the coupler. The crown is broad and low.
const sections=[
  [136.6,68.7,85.85,1.43,.847],[145,68.74,85.19,1.41,.855],
  [154,67.65,83.5,1.33,.879],[163,65.22,80.8,1.25,.906],
  [174,60.18,74.48,1.09,.937],[183.8,53.24,65.8,.65,.957],
  [192,43.98,54.32,.25,.981],[198.4,31.75,39.92,-.2,.996],
  [202.45,17.25,21.2,-.74,1],[203.6,8.6,10.8,-.95,1],[204,.84,1.1,-1,1]
];
function cut(a) {
  const c=Math.cos(a);
  const offset=Math.abs(1.43+85.85*signedPow(c,.847)-5);
  return .206*Math.sqrt(Math.max(0,1-(offset/23.25)**2));
}

function meridian(a,t) {
  const c=Math.cos(a),s=Math.sin(a);
  const [y,w,d,z,p]=through(sections,t,.96);
  const base=c>0?-1.65*c**2:1.7*Math.min(1,-c*2);
  return [w*signedPow(s,p),y+base*(1-t)**4,z+d*signedPow(c,p)];
}

const dome=(a,t)=>meridian(a,mix(cut(a),1,t));

function canopy(g,m) {
  const top=group(g,'Katarn crown');
  surface(top,m.armor,136,31,(u,v)=>dome(u*tau,v),{wrap:true,caps:[false,true]});
  surface(top,m.edging,136,2,(u,v)=>{
    const [x,y,z]=dome(u*tau,0);
    return [x*(.982+.018*v),y-1.09*(1-v),z*(.985+.015*v)];
  },{wrap:true});
  surface(top,m.gasket,136,2,(u,v)=>{
    const [x,y,z]=dome(u*tau,0);
    return [x*(.933+.049*v),y-1.09-.48*(1-v),z*(.919+.066*v)];
  },{wrap:true,caps:[true,false]});

  // Use the same parametric meridians for the cap and the panel seam.
  for(const s of sides) {
    const joint=group(g,'Crown access seam');
    joint.scale.x=s;
    const seam=[];
    for(let i=0;i<=66;i++) {
      const a=mix(.664,Math.PI,i/66);
      const t=.101+.29*Math.sin((a-.664)*1.45);
      const rear=a>1.75?.195+.104*Math.cos((a-1.75)*2.25)+.092*Math.exp(-((a-1.75)**2)/.6):t;
      seam.push(meridian(a,rear));
    }
    tube(joint,m.gasket,seam,.49,false,6,2);
    const p=seam[0];
    tube(joint,m.gasket,[dome(.664,.007),p],.56,false,6);
    const q=dome(.54,.105);
    tube(joint,m.graphite,[q,dome(.51,.206)],.75,false,7);
    for(const a of [.109,.203]) {
      const [x,y,z]=dome(a,.099);
      const latch=group(joint,'Brow latch',[x,y,z],[0,a*.82,0]);
      cylinder(latch,m.inlay,[0,0,0],1.68,1.8,'z',1.4,16);
    }
  }

  const brow=group(g,'Katarn brow');
  // A chamfered reinforcing band sits under the forward part of the dome.
  const band=(t,v,d=0)=>{
    const a=(2*t-1)*(.631+.035*v);
    const [x,y,z]=dome(a,.004+.099*v);
    const lip=clamp((Math.abs(t-.5)-.434)/.06);
    const h=y-(1-v)*(2.29-2.61*lip);
    return [x+(1.21+d)*Math.sin(a),h,z+(1.61+d)*Math.cos(a)];
  };
  surface(brow,m.armor,56,3,(u,v)=>band(u,v));
  surface(brow,m.edging,56,1,(u,v)=>band(u,0,(v-1)*3.2));
  surface(brow,m.edging,56,1,(u,v)=>band(u,1,-v*2.5));
  for(const k of [0,1])surface(brow,m.edging,2,4,(u,v)=>band(k,v,-u*3.1),{reverse:k===0});
  for(const t of [.12,.5,.88]) {
    const seat=group(brow,'Brow fastener',band(t,.488),[0,(t-.5)*1.04,0]);
    cylinder(seat,m.gasket,[0,0,-.28],1.55,.98,'z',1.39,18);
    cylinder(seat,m.gun,[0,0,.19],.98,.35,'z',.85,16);
    box(seat,m.recess,[0,0,.39],[1.32,.42,.14],0,[0,0,.48]);
  }
}

function rear(g,m) {
  const yoke=group(g,'Crown heel',[0,0,-82.54],[0,Math.PI,0]);
  const back=(x,y,z)=>[x,y,z-.0085*x*x-.00355*(y-137)**2];
  // The open notch exposes the dark seal below the horseshoe.
  // Match the crown at every point across the heel. A triangulated
  // flat cap here cuts through the curved shell above the opening.
  const outside=[ [23,138.6],[21.7,155.6],[19.5,162],[15.96,166.5],[9,169.2],[0,170] ];
  const inside=[ [11.6,138.6],[10.4,149],[8.9,153.8],[6.5,156.7],[3.43,157.58],[0,157.8] ];
  for(const side of sides) {
    const arch=group(yoke,'Heel surround');
    arch.scale.x=side;
    const edge=(u,w,z)=>{
      const [x,y]=through(inside,u,.94),[a,b]=through(outside,u,.94);
      return back(mix(x,a,w),mix(y,b,w),z);
    };
    // A rolled edge and a recessed grille share the same inner arch.
    const roll=[ [0,-1],[0,3.4],[.035,4.25],[.105,4.72],[.895,4.72],[.965,4.25],[1,3.4],[1,-4] ];
    surface(arch,m.armor,35,14,(u,v)=>edge(u,...through(roll,v,.42)),{reverse:true});
    // The inner half of the grille goes behind the surround. Each
    // horizontal row has nonzero width, even at the top of the arch.
    surface(arch,m.gasket,8,10,(u,v)=>back(12*u,138.6+19.8*v,3.1));
  }
  for(let i=0;i<4;i++)box(yoke,m.graphite,[0,141.25+3.12*i,3.44-.22*i],[13.6-i*.63,1.59,1.22],.55);
  const v=group(g,'Spinal exhaust',[0,0,-82],[0,Math.PI,0]);
  for(const s of sides) {
    const rail=group(v,'Rear rail');
    rail.scale.x=s;
    patch(rail,m.armor,[
      [[9.1,49,-13],[10.9,48,-7.7],[20.9,49,-8.8],[22.3,51,-14.3]],
      [[9.1,53,-4],[10.9,52,-2.3],[20.9,53,-3.6],[22.3,54,-13.9]],
      [[9.1,76.7,4.1],[10.9,77,6.87],[20.9,77,5.41],[22.3,77,-4.73]],
      [[9.1,88,4.54],[10.9,88,6.9],[20.9,88,5.52],[22.3,88,-4.5]],
      [[9.1,120.8,.84],[10.9,121.5,3.28],[20.9,121.52,2.33],[22.3,122,-6.6]],
      [[9.1,123.7,.12],[10.9,124,1.26],[20.9,124,.76],[22.3,124,-6.8]],
      [[9.1,124.1,-8.18],[10.9,124.1,-8.18],[20.9,124.1,-8.18],[22.3,124,-8.1]]
    ],.44,4);
  }
  patch(v,m.gasket,[
    [[-11,48,-10.4],[0,48,-9.7],[11,48,-10.4]],
    [[-11,77,2.9],[0,77,3.55],[11,77,2.9]],
    [[-11,90,3.15],[0,90,3.71],[11,90,3.15]],
    [[-11,124,.21],[0,124,.34],[11,124,.21]]
  ],.72,5);
  for(let i=0;i<3;i++) {
    const block=group(v,'Exhaust key',[0,85.5+i*12.78,5.1-1.13*i],[-.092,0,0]);
    box(block,m.recess,[0,0,-.74],[17.9,12.4,4.5],1.1);
    box(block,m.gun,[0,0,.93],[15.5,9.52,3.45],1.08);
    box(block,m.metal,[0,-1.9,2.75],[12.6,2.54,1.44],.56);
  }
}

// Common rows meet the edge of the cheek well at Z 22. The heel rises
// behind the ear, leaving the neck flexible all the way to the nape.
function wrapping(h,m) {
  const shell=group(h,'Katarn jaw rail');
  const lip=[cheekLip[5],[75.55,76.9,5],[74.36,78.77,-12],[70.16,82.43,-34.4],
    [63.59,85.8,-52.9],[51.2,90.21,-67.2],[36.47,95,-75.3],[20.24,103.36,-80.91],[0,107,-82.16]];
  const rim=[cheekRail[5],[73.49,47.17,5],[72.8,49.5,-12],[68.4,53.8,-34.45],
    [61.04,58.2,-52.19],[49.2,65.82,-67.5],[35.45,72.3,-77.2],[20.35,77.1,-83.2],[0,79.01,-84.92]];
  const base=[cheekBase[5],[62.89,34.28,5],[62.9,36.3,-12],[59.27,39.94,-33.93],
    [53.7,43.32,-51.1],[42.1,46.03,-62.41],[30.66,47.8,-69.91],[17.5,48.8,-73.83],[0,49.25,-75.46]];
  const flange=base.map(([x,y,z])=>[x*.98,y-2.98,z*.968]);
  const inside=[[43.8,20,18],[46.2,22,4],[45.1,24.83,-10],[40.25,30,-25],
    [32.91,33.02,-38],[26.11,35.22,-43.37],[19.6,37.69,-47.57],[10.54,38.47,-49.5],[0,39,-50.41]];
  const edge=[[35,13.1,32],[38.3,13.9,29],[40.51,15.9,26],[41.24,17.56,23],[42.55,18.9,21],inside[0]];
  const forward=cheekBase.map(([x,y,z],i)=>[x*.98,y-.29-2.69*i/5,z*(1-.032*i/5)]);
  const front=group(h,'Forward jaw facet');
  patch(front,m.armor,[cheekRail,cheekLip],.52,5);
  patch(front,m.edging,[cheekBase,cheekRail],.55,5);
  patch(front,m.armor,[forward,cheekBase],.57,4);
  patch(front,m.edging,[edge,forward],.56,4);
  patch(shell,m.armor,[rim,lip],.72,5);
  patch(shell,m.edging,[base,rim],.67,5);
  patch(shell,m.armor,[flange,base],.72,4);
  patch(shell,m.edging,[inside,flange],.72,4);
  const band=group(h,'Rear cheek step');
  const upper=[[65.01,95.55,22],[65.87,96.1,5],[65.82,96.81,-12],[63.2,98.33,-34],
    [56.68,100.22,-52],[46.35,103,-66.9],[34.5,107.03,-75.2],[19.57,114.23,-79.09],[0,117.57,-80.58]];
  const bevel=lip.map(([x,y,z],i)=>[mix(x,upper[i][0],.7),y+4.3,mix(z,upper[i][2],.75)]);
  const right=[[64.29,129.9,22],[65.57,126.1,5],[65.23,123.24,-12],[62.83,122.85,-34],
    [56.73,122.91,-52],[46.8,123.58,-66.89],[34.69,124.18,-75.16],[19.85,124.4,-78.74],[0,124.43,-80.51]];
  patch(band,m.edging,[lip,bevel],.73,5);
  patch(band,m.armor,[bevel,upper,right],.66,5);
  patch(band,m.graphite,[
    right,right.map(([x,y,z])=>[x*.994,y+2.4,z*.994]),
    right.map(([x,,z])=>[x*.997,145,z*.997])
  ],.45,5);
  const join=group(h,'Jaw panel joints');
  tube(join,m.inlay,lip.slice(2,8),.4,false,6,4);
  tube(join,m.inlay,rim.slice(2,8),.36,false,6,4);
  tube(join,m.inlay,right.slice(1),.39,false,6,4);
  tube(join,m.inlay,[base[4],rim[4],lip[4]],.48,false,6,2);
  tube(join,m.inlay,[cheekRail[2],cheekLip[2]],.47,false,6,1);
}

function ear(h,m,lit) {
  // In this frame X is aft, Y is up, Z points out of the helmet.
  const e=group(h,'Katarn ear column',[66,132,5],[0,Math.PI/2,0]);
  panel(e,m.armor,[[-17,-64.25],[-19,.3],[-17.52,6],[-13.84,11.7],[-7.93,15.89],
    [0,17.68],[8,15.78],[13.91,11.58],[17.52,5.75],[18.3,-1.36],[16.2,-59.78]],8.42,1.12);
  const cup=group(e,'Temple coupling');
  cylinder(cup,m.gasket,[0,0,2.15],17.37,6.45,'z',17.08,56);
  cylinder(cup,m.edging,[0,0,5.31],16.24,2.52,'z',15.87,56);
  cylinder(cup,m.graphite,[0,0,6.58],15.13,1.27,'z',14.65,56);
  cylinder(cup,m.armor,[0,0,7.23],14.33,1.98,'z',13.85,56);
  ring(cup,m.edging,[0,0,7.91],13.22,.48,'z',48);
  // Stagger the return of the ear column and frame each recessed vane.
  panel(e,m.edging,[[-17.1,-64.15],[-17.9,-40.9],[16.26,-38.2],[16.25,-59.72]],3.52,.71,[0,0,6.19]);
  tube(e,m.inlay,[[-16.78,-40.75,8.56],[15.65,-38.27,8.56]],.37,false,6);
  const grille=group(e,'Temple vent',[0,-73.6,8.93],[.094,0,.137]);
  box(grille,m.edging,[0,0,-2.42],[35.5,27.51,6.84],1.47);
  box(grille,m.gasket,[0,0,.83],[32.25,24.72,1.72],.77);
  for(const i of [-1.5,-.5,.5,1.5]) {
    const blade=group(grille,'Heat exchanger',[7.67*i,0,1.52]);
    box(blade,m.edging,[0,0,0],[6.86,23.25,1.28],.53);
    box(blade,m.armor,[0,1.76,.44],[5.2,17.82,.86],.41);
    box(blade,m.gun,[0,8.56,.95],[3.8,1.45,.4],.19);
    for(let j=0;j<3;j++)box(blade,m.graphite,[0,-9.5+1.14*j,.72],[4.48,.52,.49],0);
  }
  if(lit) {
    const lamp=group(e,'Spotlight',[-.7,-.2,10.5],[0,-Math.PI/2,0]);
    box(lamp,m.edging,[-1.3,0,0],[6.92,12.22,25.3],2.36);
    box(lamp,m.inlay,[1.58,0,-.21],[3.8,8.97,22.52],1.34);
    box(lamp,m.gasket,[3.55,-2.7,1],[.35,1.21,17.76],.15);
    cylinder(lamp,m.metal,[0,0,12.12],4.63,3.79,'z',4.32,28);
    cylinder(lamp,m.recess,[0,0,13.76],3.88,1.81,'z',3.79,24);
    ring(lamp,m.alloy,[0,0,14.7],3.11,.38,'z',24);
    cylinder(lamp,m.opticGlow,[0,0,14.76],2.69,.51,'z',2.5,24);
  }
}

export function commando(g,m) {
  canopy(g,m);
  // Recessed liner follows the rake of the lower edge instead of filling
  // the space under the heel of the shell.
  const lining=group(g,'Helmet liner');
  loft(lining,m.gasket,[[20,40,46],[24,46,50],[33,50,55],[66,54,65],
    [99,57,69],[122,62,76],[146,64,78]],([x,y,z],{c})=>[x,y+clamp((50-y)/27)*(7-16*c),z],68);
  visor(g,m);
  for(const s of sides) {
    const h=group(g,s<0?'Right cheek':'Left cheek');
    h.scale.x=s;
    faceplate(h,m);
    wrapping(h,m);
    ear(h,m,s<0&&m.katarnLens.userData.katarn);
  }
  vocoder(g,m);
  rear(g,m);
}
