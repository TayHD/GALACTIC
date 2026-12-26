import {group,box,panel,cylinder,tube,surface,sides,tau,through,mix} from '../model/geometry.js';
import {axial,bar,shaft} from '../machines/hardware.js';
import {rivet} from './chassis.js';
import {beam} from './laatSystems.js';

// The panel is a tapered airfoil with a swept leading edge. Cut the
// outboard well in both surfaces so the couplings go through the wing.
export function foilPoint(u,v,h=0) {
  return [100+u*770,552-320*u+17*Math.sin(Math.PI*u)+h,-88-u*153-v*(509-227*u)];
}
const station=.781;
const chord=.597;
const thickness=(u,v)=>(51-40*u)*(.21+.79*Math.sin((v**.55)*Math.PI));
const skin=(u,v,h,s=1)=>foilPoint(u,v,s*(thickness(u,v)+h));
const path=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n));

function sockets(g,m) {
  const center=foilPoint(station,chord);
  const bore=(t,r)=>{
    const x=station+Math.sin(t*tau)*r/838;
    const z=center[2]+Math.cos(t*tau)*r;
    return [x,(-88-153*x-z)/(509-227*x)];
  };
  // Radial quads connect the circular lip to a rectangle whose four
  // corners coincide exactly with sample indices. No disc covers the ball.
  const rim=(t,v,d=0,s=1)=>{
    const a=t*tau,x=Math.sin(a),z=Math.cos(a);
    const r=1/Math.max(Math.abs(x),Math.abs(z));
    const p=bore(t,78);
    return skin(mix(p[0],station+x*.219*r,v),mix(p[1],chord-z*(z>0?chord-.054:1-chord)*r,v),d,s);
  };
  for(const s of sides) {
    surface(g,m.skin,64,12,(u,v)=>rim(u,v,0,s),{wrap:true});
    surface(g,m.skin,6,3,(u,v)=>skin(mix(.562,1,u),.054*v,0,s));
    surface(g,m.edge,64,3,(u,v)=>skin(...bore(u,78+9*v),1.4,s),{wrap:true});
    tube(g,m.bearing,path(64,t=>skin(...bore(t,79),1.8,s)),2.05,false,6,1);
    for(let j=0;j<12;j++)rivet(g,m,skin(...bore(j/12,84),2,s),1.37,'y');
  }
  surface(g,m.gun,64,3,(u,v)=>{
    const p=bore(u,78);
    return foilPoint(...p,thickness(...p)*(2*v-1));
  },{wrap:true});
  const socket=group(g,'Wing socket',center,[0,0,-.404]);
  cylinder(socket,m.under,[0,0,0],6,168,'x',6,16);
  for(const s of sides) {
    box(socket,m.under,[0,0,s*80],[45,19,14],1.7);
    cylinder(socket,m.bearing,[0,0,s*75],9,17,'z',9,18);
  }
  beam(g,m,center,true);
}

function rocket(g,m,index) {
  const p=group(g,'Wing rocket');
  p.userData.rack=index;
  axial(p,m.edge,[[-76,8.8],[-75,10.3],[-65,10.3],[-63,9.7],[49,9.7],[58,8.3],[72,4],[77,1.5]],16);
  cylinder(p,m.bearing,[0,0,-74],8,6,'z',8,14);
  cylinder(p,m.black,[0,0,-77],6,3,'z',6,14);
  for(const z of [-44,24])cylinder(p,m.under,[0,0,z],10,6,'z',10,16);
  cylinder(p,m.warning,[0,0,43],10,8,'z',10,16);
  for(const s of sides) {
    const tail=group(p,'Stabilizers',[0,0,0],[0,0,s*.786]);
    for(const d of sides)panel(tail,m.gun,[[-71,7*d],[-76,18*d],[-65,18*d],[-42,8*d]],1.7,0,[0,0,0],[0,-Math.PI/2,0]);
  }
}

function wingRack(g,m,loaded) {
  const rack=group(g,'Stores pylon');
  for(const v of [.31,.49]) {
    bar(rack,m.under,skin(.302,v,6,-1),skin(.621,v,6,-1),13,23,1.52);
    bar(rack,m.bearing,skin(.318,v,11,-1),skin(.614,v,11,-1),8,14,1.52);
  }
  for(let k=0;k<4;k++) {
    const u=.363+k*.0714;
    const rail=group(rack,'Release rail',skin(u,.411,32,-1));
    rail.userData.rack=k+1;
    for(const s of sides)box(rail,m.bearing,[0,20,34*s],[12,19,16],1.67);
    box(rail,m.under,[0,13,0],[19,7,97],1.4);
    for(const d of sides)box(rail,m.pin,[d*8,9,0],[2.7,5,82]);
    if(loaded)rocket(rail,m,k+1);
  }
}

function intake(g,m) {
  const h=group(g,'Wing root intake',[0,0,-101],[0,0,-.402]);
  // Stations expressed in the rotated wing-root plane.
  h.position.set(112,552,-109);
  const mouth=[[7,-11],[7,39],[15,53],[33,62],[58,66],[161,57],[200,43],[240,22],[267,4],[267,-11]];
  const scales=(n,k)=>mouth.map(([x,y])=>[129+(x-129)*n,20+(y-20)*k]);
  const taper=(x,y,z)=>[x,y,z-.18*x];
  for(const [d,w,a,b,mat] of [[-4,24,1.03,1.14,m.oxide],[5,13,1,1,m.panel],[13,8,.92,.77,m.trim],[16,8,.89,.663,m.under],[18,7,.865,.594,m.gun]]) {
    panel(h,mat,scales(a,b),w,1.12,[0,0,d],null,taper);
  }
  for(let i=0;i<18;i++) {
    const x=24+i*11.9;
    const height=Math.min(37,30+.277*(x-24),41-.159*Math.max(x-128,0))-1;
    box(h,m.bearing,[x,4+height*.5,22-.18*x],[4.6,height,3],.64,[0,.174,-.074]);
  }
  for(const y of [5,9])bar(h,m.edge,[21,y,23],[237,y,-15],1.5,2);
  // The fillet runs aft onto the wing, widening to meet its upper skin
  // and the cylindrical launch pod. Remaining lips overlap the airfoil.
  const fillet=(u,v,h=0)=>{
    const a=.081+u*(.281-.082*v);
    const point=skin(a,.091+.66*v,h);
    const lip=(1-v*v)*(1-u*u);
    return [point[0],point[1]+(47+15*u)*lip,point[2]+v*29*u];
  };
  surface(g,m.panel,28,25,(u,v)=>fillet(u,v));
  for(const s of [0,1]) {
    surface(g,m.oxide,17,7,(u,v)=>{
      const [x,y,z]=fillet(u,s);
      return [x,y-v*(s?7:51),z];
    });
  }
  for(const u of [.066,.364,.711,.794])tube(g,m.oxide,path(24,v=>fillet(u,v,2)),1.56,false,6,1);
  surface(g,m.edge,13,14,(u,v)=>fillet(.13+u*.53,.187+.463*v,1.86));
  for(const u of [.148,.624])for(const v of [.213,.395,.617])rivet(g,m,fillet(u,v,3.6),2.04,'y');
  for(let i=0;i<4;i++) {
    const v=.249+i*.052;
    tube(g,m.bearing,path(13,t=>fillet(.224+.329*t,v,4.6)),2.57,false,7,1);
  }
}

function wingTip(parent,m) {
  const tip=group(parent,'Tip fairing',foilPoint(1,0));
  const shape=[[-1,1],[2,5],[11,10],[32,13],[119,15],[241,13],[274,10],[282,7],[284,3]];
  const profile=(u,v)=>{
    const [d,w]=through(shape,v);
    return [3.5*Math.sin(u*tau),w*Math.cos(u*tau),-d];
  };
  surface(tip,m.panel,20,41,profile,{wrap:true,caps:true});
  for(const s of sides) {
    tube(tip,m.oxide,path(40,v=>profile(s>0?.02:.477,v)),2.54,false,8,1);
    shaft(tip,m.edge,[0,6*s,-1],[-12,7*s,-8],2.7,2.1,12);
  }
  for(const d of [31,137,253])rivet(tip,m,[4,0,-d],1.26,'x');
  box(tip,m.bearing,[4,0,-142],[4,9,77],1.6);
  box(tip,m.hot,[6,0,-142],[2,6,37],.98);
}

export function liftingPlane(g,m,c) {
  const wing=group(g,'Wing skin');
  for(const s of sides) {
    surface(wing,m.skin,22,36,(u,v)=>skin(.562*u,v,0,s));
    surface(wing,m.panel,18,36,(u,v)=>{
      const t=(.291+.094*v)*u;
      return skin(t,v,1.13,s);
    });
    surface(wing,m.panel,4,34,(u,v)=>skin(.953+.045*u,v,1.28,s));
    for(const v of [.103,.832,.889,.95]) {
      tube(wing,v===.889?m.under:m.edge,path(32,u=>skin(u,v,1.13,s)),v===.889?1.43:1,false,6,1);
    }
    for(const u of [.128,.281,.533,.619,.929]) {
      tube(wing,m.under,path(22,v=>skin(u,.03+.956*v,1.15,s)),1.01,false,6,1);
      for(const v of [.056,.126,.29,.514,.66,.818,.909])rivet(wing,m,skin(u+.008,v,1.51,s),1.32,'y');
    }
    // Access hatches and control surfaces.
    for(const [a,b,l,r] of [[.104,.233,.223,.683],[.313,.433,.683,.786],[.635,.878,.114,.168],
      [.38,.597,.899,.988],[.648,.902,.899,.988]]) {
      const points=[[a+.009,l],[b-.009,l],[b,l+.016],[b,r-.016],[b-.009,r],[a+.009,r],[a,r-.016],[a,l+.016],[a+.009,l]];
      tube(wing,m.under,path(40,t=>skin(...through(points,t,.18),1.87,s)),1.32,false,6,1);
      for(const u of [a+.012,b-.012])for(const v of [l+.018,r-.018])rivet(wing,m,skin(u,v,2.13,s),1.63,'y');
    }
  }
  for(const end of [0,1]) {
    surface(wing,end?m.oxide:m.edge,3,36,(u,v)=>foilPoint(end,v,(2*u-1)*thickness(end,v)));
    surface(wing,m.edge,32,5,(u,v)=>foilPoint(u,end,(2*v-1)*thickness(u,end)));
  }
  tube(wing,m.bearing,path(18,u=>foilPoint(u,0)),2.83,false,7,1);
  wingTip(wing,m);
  for(const k of [.09,.882]) {
    const light=group(wing,'Navigation lamp',foilPoint(1,k));
    box(light,m.bearing,[1,0,0],[9,9,34],1.83);
    box(light,m.hot,[6,0,0],[4,5,24],1.52);
  }
  sockets(wing,m);
  intake(wing,m);
  wingRack(wing,m,c.load==='loaded');
}
