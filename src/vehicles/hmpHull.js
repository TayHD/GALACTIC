import {group,box,cylinder,loft,ring,tube,surface,sides,tau,mix} from '../model/geometry.js';
import {axial,port} from '../machines/hardware.js';
import {plating} from './panels.js';
import {rivet} from './chassis.js';

const pi=Math.PI;
const hingeArc=.226;
const polar=(r,a,y)=>[r*Math.sin(a),y,r*Math.cos(a)];
const height=r=>{
  const t=(r-330)/420;
  return 132-22*t-55*t*t-46*t**4;
};

// A recessed impeller below a stationary cruciform. Leave the four
// quadrants open so the pitched vanes can be seen through the grille.
function crown(g,m) {
  const deck=group(g,'Dorsal socket');
  loft(deck,m.under,[[-82,240],[-70,327],[-42,335],[79,335],[111,331],[124,322],[100,181],[85,168]],null,96);
  loft(deck,m.edge,[[117,330],[132,329],[138,317],[115,191],[117,179],[112,173],[91,173]],null,112,false);
  ring(deck,m.skin,[0,137,0],321,3,'y',112);
  ring(group(deck,'Duct lip'),m.bearing,[0,117,0],183,4,'y',96);
  // Drop the inner ends of the service plates into the bellmouth.
  const lip=r=>115+(r-191)*23/126;
  for(let i=0;i<4;i++) {
    const quadrant=group(deck,'Crown plate',[0,0,0],[0,i*pi/2,0]);
    const patch=plating(quadrant,(u,v)=>polar(mix(204,304,u),mix(.032,pi/2-.032,v),lip(mix(204,304,u))));
    patch.tile(i%2?m.indigo:m.blue,0,1,0,1,2,4,30);
    for(const a of [.086,pi/2-.086])for(const r of [217,291])rivet(quadrant,m,polar(r,a,lip(r)+2),2.37,'y',m.bearing);
  }
  const duct=group(deck,'Lift duct');
  cylinder(duct,m.black,[0,92,0],172,21,'y',172,88);
  const impeller=group(duct,'Impeller',[0,124,0]);
  // Keep the bank pose pivot on its existing axis above the rotor.
  const rotor=group(impeller,'Rotor',[0,-18,0]);
  cylinder(rotor,m.gun,[0,0,0],46,4,'y',46,48);
  for(let i=0;i<44;i++) {
    const a=tau*i/44;
    surface(rotor,m.bearing,7,3,(u,v)=>polar(40+129*u,a+.38*u+v*.136,2*v-1.1*u));
  }
  for(let i=0;i<4;i++){
    const a=i*pi/2;
    const brace=group(duct,'Radial brace',[0,0,0],[0,a,0]);
    box(brace,m.blue,[0,115,110],[48,10,134],1.6);
    for(const z of [77,157])rivet(brace,m,[0,120,z],2,'y',m.bearing);
  }
  cylinder(duct,m.edge,[0,116,0],68,11,'y',64,72);
  ring(duct,m.under,[0,122,0],51,1.5,'y',56);
  cylinder(duct,m.blue,[0,123,0],47,2,'y',46,60);
  for(let i=0;i<8;i++)rivet(duct,m,polar(58,i*pi/4,121.8),2,'y');
}

// Each shell has a radial section, two cut edges and a rounded lip.
// Removing the actual sectors leaves clearance for the two hinges and
// the prow. No complete disk sits behind the three openings.
function sector(g,m,name,start,end,outer,panels) {
  const shell=group(g,name);
  const radius=(u,v)=>mix(329,outer(mix(start,end,v)),u);
  const radial=(u,v,y)=>polar(radius(u,v),mix(start,end,v),y);
  const top=(u,v)=>radial(u,v,height(radius(u,v)));
  const belly=(u,v)=>radial(u,v,-11-56*(1-u**2.3));
  const n=panels*9;
  surface(shell,m.under,15,n,top);
  surface(shell,m.edge,11,n,belly,{reverse:true});
  for(const s of [0,1]) {
    surface(shell,m.under,16,3,(u,v)=>top(u,s).map((p,i)=>mix(p,belly(u,s)[i],v)),{reverse:!!s});
  }
  surface(shell,m.edge,n,6,(u,v)=>{
    const r=radius(1,u),a=mix(start,end,u);
    return polar(r-3+3*Math.sin(pi*v),a,mix(-11,height(r),v));
  });
  const plate=plating(shell,top);
  for(let i=0;i<panels;i++) {
    const a=(i+.009)/panels,b=(i+.991)/panels;
    plate.tile(m.skin,.009,.997,a,b,4.2,16,9,5.2);
    if(outer(start)>720) {
      plate.line(m.under,.89,a,.89,b,4.35,.97,10);
      for(const f of [.056,.94])rivet(shell,m,plate.sample(.916,mix(a,b,f),4.8),1.72,'y');
      const slot=group(shell,'Belly seam');
      tube(slot,m.under,Array.from({length:16},(_,j)=>{
        const [x,y,z]=belly(j/16,a);
        return [x,y-1,z];
      }),1.52);
    }
  }
  // Raised blue-grey service strips stay on the shaped deck and
  // follow its curvature even around the leading grille cutout.
  return plate;
}

function intake(g,m) {
  const h=group(g,'Leading intake');
  const begin=.2,end=.472;
  const z=657;
  const edge=sector(h,m,'Intake hood',begin,end,a=>z/Math.cos(a),2);
  edge.tile(m.blue,.013,.991,.01,.112,6.4,10,3,2.5);
  edge.tile(m.edge,.812,.986,.138,.92,5.4,3,9,1.3);
  const fan=group(h,'Radiator',[0,0,z-4]);
  box(fan,m.recess,[228,10,1],[190,49,13],1.4);
  for(let i=0;i<12;i++) {
    const x=141+15.6*i,top=height(Math.hypot(x,z));
    box(fan,m.bearing,[x,top/2-11,9],[6.7,top+21,42],1.73,[.133,0,0]);
    box(fan,m.edge,[x,top/2-10,30],[4.5,top+16,4],.84,[.133,0,0]);
  }
  const cap=group(g,'Forward sensor',[333,27,652],[.3,.11,0]);
  axial(cap,m.blue,[[-104,16,13],[-41,22,22],[19,20,20],[42,17,17]],32);
  ring(cap,m.gun,[0,0,39],17,2,'z');
  port(cap,m,[0,0,44],15,m.lens,'z',m.indigo);
}

function back(g,m) {
  const rear=sector(g,m,'Aft fan deck',pi/2+hingeArc,pi,()=>750,6);
  rear.tile(m.blue,.01,.645,.008,.178,6,10,9,2);
  rear.tile(m.blue,.012,.102,.18,.81,6.1,3,27,2.13);
  rear.tile(m.blue,.01,.655,.813,.998,6,10,12,2);
  rear.tile(m.blue,.644,.729,.009,.998,6.05,3,48,2.2);
  for(let i=0;i<6;i++) {
    const u=.181+i*.071;
    rear.tile(m.under,u,u+.046,.891,1,7.6,2,12,1.86);
    rear.tile(m.recess,u+.007,u+.038,.899,1,8.2,2,12,1.4);
  }
  for(const v of [.166,.493,.821]) {
    const plug=rear.at('Deck port',.786,v,3);
    cylinder(plug,m.edge,[0,0,0],14,5,'z');
    ring(plug,m.bearing,[0,0,3],12,1.67,'z',24);
    cylinder(plug,m.under,[0,0,3],7.5,2,'z',7.5,8);
  }
  // The tail array is recessed between two guards. Its cells follow
  // the local slope of the aft ring.
  rear.tile(m.under,.917,.989,.48,.936,5.2,4,38,1.27);
  for(let i=0;i<26;i++) {
    const v=.49+i*.0171;
    rear.tile(m.exhaust,.929,.976,v,v+.0118,6.13,2,2,1.4);
  }
}

function outer(g,m) {
  const side=group(g,'Outer annulus');
  const hood=sector(side,m,'Outboard armor',.472,pi/2-hingeArc,()=>750,4);
  hood.tile(m.blue,.01,.087,.009,.993,5.8,3,26,2);
  hood.tile(m.blue,.088,.645,.847,.994,6,10,6,2.2);
  hood.tile(m.blue,.644,.73,.424,.993,5.97,3,20,2.11);
  const curve=(u,v)=>{
    const a=.397+.137*Math.cos(3.8*u)+.14*u;
    return hood.sample(.088+.911*u,a+.108*v,6.07);
  };
  surface(side,m.blue,22,4,curve);
  for(const d of [0,1])surface(side,m.blue,22,1,(u,v)=>{
    const [x,y,z]=curve(u,d);
    return [x,y-2.31*v,z];
  },{reverse:!!d});
  const cell=hood.at('Hull access',.757,.19,4);
  cylinder(cell,m.edge,[0,0,0],12,3,'z');
  ring(cell,m.skin,[0,0,2],11,1.94,'z',24);
}

function underside(g,m) {
  const keel=group(g,'Ventral service bay');
  cylinder(keel,m.bearing,[0,-71,0],318,12,'y',318,88);
  cylinder(keel,m.edge,[0,-78,0],248,13,'y',255,76);
  ring(keel,m.under,[0,-85,0],208,3.2,'y',72);
  for(const s of sides) {
    const panel=group(keel,'Keel fascia',[s*116,-82,-118],[0,-s*.39,0]);
    box(panel,m.under,[0,0,0],[78,23,186],4);
    for(let i=0;i<6;i++)box(panel,m.bearing,[0,-12,63-24*i],[63,5,12],1.63);
    const beacon=group(keel,'Position light',[s*356,-52,-345]);
    cylinder(beacon,m.under,[0,0,0],29,39,'y');
    ring(beacon,m.bearing,[0,-20,0],23,3);
    port(beacon,m,[0,-21,0],16,m.hot,'-y',m.black);
  }
}

export function hmpHull(g,m) {
  const hull=group(g,'Repulsor hull');
  crown(hull,m);
  underside(hull,m);
  for(const s of sides) {
    const half=group(hull,s<0?'Right shell':'Left shell');
    half.scale.x=s;
    intake(half,m);
    outer(half,m);
    back(half,m);
    const well=sector(half,m,'Trunnion recess',pi/2-hingeArc,pi/2+hingeArc,()=>494,2);
    well.tile(m.blue,.021,.99,.009,.99,6,6,9,2);
  }
  return hull;
}
