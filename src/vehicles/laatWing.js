import {group,box,panel,cylinder,tube,surface,sides,tau,through,mix,clamp} from '../model/geometry.js';
import {axial,bar,shaft} from '../machines/hardware.js';
import {rivet} from './chassis.js';
import {beam} from './laatSystems.js';
import {lap} from './lapped.js';

// Straight leading edge, raked trailing edge and 22.4 degrees of anhedral.
// Use the same stations for the skins, return edges, hardpoints and sockets.
const cant=.412;
const depth=u=>413-149*u-31*Math.max(0,(u-.959)/.041);
const leading=u=>-55-14*Math.max(0,(u-.974)/.026)**2;
const dihedral=x=>211.5+(713.5-x)*cant;
const span=776;
export function foilPoint(u,v,h=0) {
  const x=86+span*u;
  return [x,dihedral(x)+h,leading(u)-depth(u)*v];
}
const station=(713.5-86)/span;
const chord=111/depth(station);
const inner=2*station-1;
const thickness=(u,v)=>(13.8-6.8*u)*(.36+.64*Math.sin((clamp(v)**.58)*Math.PI)**.67);
const skin=(u,v,h,s=1)=>foilPoint(u,v,s*(thickness(u,v)+h));
const path=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n));

function sockets(g,m) {
  const center=foilPoint(station,chord);
  const bore=(t,r)=>{
    const u=station+Math.sin(t*tau)*r/(span*Math.hypot(1,cant));
    const z=center[2]+Math.cos(t*tau)*r;
    return [u,(leading(u)-z)/depth(u)];
  };
  // Radial strips stop at the lip of a true through-hole. Four corners
  // of the patch land exactly on sample indices, including the clipped tip.
  const rim=(t,v,d=0,s=1)=>{
    const a=t*tau,x=Math.sin(a),z=Math.cos(a);
    const r=1/Math.max(Math.abs(x),Math.abs(z));
    const [u,w]=bore(t,66);
    return skin(mix(u,station+x*(1-station)*r,v),mix(w,chord-z*(z>0?chord:1-chord)*r,v),d,s);
  };
  for(const s of sides) {
    surface(g,m.skin,96,16,(u,v)=>rim(u,v,0,s),{wrap:true,reverse:s>0});
    surface(g,m.edge,72,3,(u,v)=>skin(...bore(u,66+8*v),1.35,s),{wrap:true,reverse:s>0});
    tube(g,m.bearing,path(64,t=>skin(...bore(t,67),1.8,s)),1.9,false,6,1);
    for(let j=0;j<12;j++)rivet(g,m,skin(...bore(j/12,71),2,s),1.37,'y');
    for(const k of [.25,.75]) {
      surface(g,m.olive,24,4,(u,v)=>{
        const t=k+.091*(2*u-1);
        return skin(...bore(t,80+12.5*v),1.86,s);
      },{reverse:s>0});
    }
  }
  surface(g,m.gun,72,3,(u,v)=>{
    const p=bore(u,66);
    return foilPoint(...p,thickness(...p)*(2*v-1));
  },{wrap:true,reverse:true});
  const socket=group(g,'Wing socket',center,[0,0,-Math.atan(cant)]);
  // Teardrop gearbox fairing. Its curved root returns into the back
  // of the bearing, clear of the sweep of the framed glass.
  const counterweight=(u,v)=>{
    const a=u*tau;
    const [w,h,z]=through([[49,34,0],[50,35,12],[46,31,34],[32,23,55],[14,14,66],[4,7,69]],v);
    const x=w*Math.sin(a),y=h*Math.cos(a);
    return [x,y,-z-Math.sqrt(68**2-x*x-y*y)];
  };
  surface(socket,m.skin,44,21,(u,v)=>counterweight(u,v),{wrap:true,caps:[false,true]});
  for(const v of [.16,.76])tube(socket,m.edge,path(44,u=>counterweight(u,v)),1.33,false,6,1);
  for(const s of sides) {
    cylinder(socket,m.bearing,[0,0,s*67],7,12,'z',7,18);
    box(socket,m.under,[0,0,s*71],[32,11,12],1.7);
  }
  beam(g,m,center,true);
}

function rocket(g,m,index) {
  const p=group(g,'Wing rocket');
  p.userData.rack=index;
  p.scale.setScalar(.704);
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
  const mount=(x,z,h)=>[x,dihedral(x)-h,z];
  for(const z of [-234,-170]) {
    bar(rack,m.under,mount(497,z,10),mount(606,z,10),8,14,1.3);
    bar(rack,m.bearing,mount(501,z,14),mount(602,z,14),5,9,1);
  }
  for(let k=0;k<4;k++) {
    const rail=group(rack,'Release rail',mount(514+k*25,-202,25));
    rail.userData.rack=k+1;
    for(const s of sides)box(rail,m.bearing,[0,10,32*s],[9,11,14],1.33);
    box(rail,m.under,[0,8,0],[16,5,78],1.25);
    for(const d of sides)box(rail,m.pin,[d*6,5,0],[1.8,3,68]);
    if(loaded)rocket(rail,m,k+1);
  }
}

function intake(g,m) {
  // A tapered wedge saddles the root of the airfoil. The front opening
  // under the drum broadens at the inboard end and fades into the tip.
  const h=group(g,'Wing root intake');
  const face=(u,v,w=0)=>{
    const x=mix(148,427,u),y=mix(dihedral(x)+5,341+207*(1-u),v);
    const z=mix(mix(-109,-138,u),-138,v);
    return [x,y,z+w];
  };
  const fair=(u,v,d=0)=>{
    const [x,y,z]=face(u,1);
    return [x,y+1.2*Math.sin(Math.PI*v)+d,mix(z,-389+59*u,v)];
  };
  // A white keyline separates the diagonal red leading plate from
  // the heat-stained service cover. Split the surface at the boundary.
  const split=u=>.617-.224*u;
  for(const [mat,l,r] of [[m.panel,()=>0,split],[m.trim,split,u=>split(u)+.038],
    [m.panel,u=>split(u)+.038,u=>split(u)+.076],[m.skin,u=>split(u)+.076,()=>1]]) {
    surface(h,mat,20,8,(u,v)=>fair(u,mix(l(u),r(u),v)));
  }
  surface(h,m.oxide,18,10,(u,v)=>face(u,v));
  surface(h,m.edge,16,5,(u,v)=>{
    const [x,y,z]=fair(u,1);
    return [x,mix(y,dihedral(x)+2,v),z-14*v*(1-u)];
  });
  for(const u of [0,1])surface(h,m.edge,5,10,(a,b)=>{
    const [x,y,z]=fair(u,b);
    return [x,mix(y,dihedral(x)+2,a),z];
  },{reverse:u===0});
  const inlet=(u,v,d=0)=>face(.074+.83*u,.13+.71*v,d);
  surface(h,m.trim,18,4,(u,v)=>inlet(u,v,1.4));
  surface(h,m.under,18,4,(u,v)=>inlet(.018+.96*u,.048+.896*v,2.3));
  for(let i=0;i<17;i++) {
    const u=.039+i*.057;
    bar(h,m.bearing,inlet(u,.055,4),inlet(u,.94,4),4.4,4.7,.92);
  }
  for(const v of [0,1])tube(h,m.edge,path(16,u=>inlet(u,v,2.8)),1.75,false,7,1);
  const edge=t=>.055+.079*Math.min(1,Math.max(0,Math.min((t-.188)*7,(.84-t)*7)));
  surface(h,m.trim,42,4,(u,v)=>fair(u,edge(u)*v,1.24));
  for(const v of [.045,.965])tube(h,m.edge,path(16,u=>fair(u,v,1.17)),1.11,false,6,1);
  // The hot cover is one thick hatch set into the wedge.
  lap(h,m.skin,fair,[.03,.3,.72,.985],{lift:2,gap:1.4});
  lap(h,m.patch,fair,[.32,.8,.67,.965],{lift:3,gap:1.6,rim:m.edge});
  lap(h,m.panel,fair,[.05,.36,.07,.45],{lift:2,gap:1.5});
  lap(h,m.panel,fair,[.38,.93,.15,.34],{lift:2,gap:1.5});
  for(const u of [.351,.777])for(const v of [.722,.902])rivet(h,m,fair(u,v,3.6),2.2,'y');
  for(let i=0;i<5;i++) {
    const v=.727+i*.042;
    tube(h,m.bearing,path(9,t=>fair(.427+.259*t,v,3.3)),2,false,7,1);
  }

  // Ventral housing and three parallel cooling lines seen from below.
  const belly=(u,v,t)=>{
    const x=mix(84,360+3*v,u);
    return [x,mix(347-27*u,dihedral(x),t),mix(-102-8*u,-360+22*u,v)-6*t*(1-2*v)];
  };
  for(const i of [0,1]) {
    surface(h,i?m.edge:m.oxide,12,4,(u,t)=>belly(u,i,t),{reverse:i===1});
    surface(h,m.panel,10,4,(v,t)=>belly(i,v,t));
  }
  surface(h,m.oxide,12,14,(u,v)=>belly(u,v,0),{reverse:true});
  for(const u of [.18,.6,.948])tube(h,m.edge,path(8,v=>belly(u,v,0)),2,false,6,1);
  for(const u of [.695,.778,.861]) {
    const [x,y]=belly(u,.5,0);
    box(h,m.under,[x,y,-219],[21,7,148],1.4);
    cylinder(h,m.bearing,[x,y-5,-219],6.3,133,'z',6.3,14);
    for(const z of [-285,-154])cylinder(h,m.pin,[x,y-5,z],7.4,7,'z',7.4,14);
  }
}

function wingTip(parent,m) {
  const tip=group(parent,'Tip fairing',foilPoint(1,0));
  const shape=[[-1,1],[3,4],[11,6],[32,8],[119,9],[189,8],[211,7],[225,6],[233,3]];
  const profile=(u,v)=>{
    const [d,w]=through(shape,v);
    return [3.5*Math.sin(u*tau),w*Math.cos(u*tau),-d];
  };
  surface(tip,m.panel,20,41,profile,{wrap:true,caps:true});
  for(const s of sides) {
    tube(tip,m.oxide,path(40,v=>profile(s>0?.02:.477,v)),2.54,false,8,1);
    shaft(tip,m.edge,[0,6*s,-1],[-12,7*s,-8],2.7,2.1,12);
  }
  for(const d of [28,123,201])rivet(tip,m,[4,0,-d],1.26,'x');
  box(tip,m.bearing,[4,0,-118],[4,9,77],1.6);
  box(tip,m.hot,[6,0,-118],[2,6,37],.98);
}

export function liftingPlane(g,m,c) {
  const wing=group(g,'Wing skin');
  for(const s of sides) {
    // Red flashes on the leading shoulders taper to a point just
    // inboard of the stores, aligned with the diagonal intake stripes.
    const tip=.54;
    const flash=u=>.038+.75*(1-(u/tip)**1.39);
    for(const [mat,l,r] of [[m.trim,()=>0,()=>.028],[m.panel,()=>.028,flash],[m.skin,flash,()=>1]]) {
      surface(wing,mat,28,24,(u,v)=>{
        const x=tip*u;
        return skin(x,mix(l(x),r(x),v),0,s);
      },{reverse:s<0});
    }
    surface(wing,m.skin,5,36,(u,v)=>skin(mix(tip,inner,u),v,0,s),{reverse:s<0});
    surface(wing,m.panel,6,34,(u,v)=>skin(.953+.045*u,v,1.28,s),{reverse:s<0});
    // Structural plates, grey service bays and separate trailing flaps.
    // The bay outboard of the root sits lower and carries its own ribs.
    const face=(u,v,d)=>skin(u,v,d,s),flip={reverse:s<0};
    for(const [mat,cell,lift] of [
      [m.skin,[.555,.617,.035,.27],2.2],[m.patch,[.47,.617,.29,.55],2.6],[m.skin,[.45,.617,.56,.735],2.2],
      [m.edge,[.45,.617,.745,.875],2.2],[m.skin,[.62,.683,.035,.68],2.2],[m.edge,[.69,.947,.012,.062],1.6],
      [m.skin,[.62,.785,.7,.875],2.2],[m.patch,[.79,.947,.7,.875],2.6],[m.skin,[.934,.95,.1,.68],1.8],
      [m.edge,[.3,.455,.893,.985],3],[m.edge,[.462,.617,.893,.985],3],[m.skin,[.622,.785,.893,.985],3],[m.skin,[.79,.948,.893,.985],3]
    ])lap(wing,mat,face,cell,{lift,gap:1.5,n:7,m:7,...flip});
    // Hinge line between the flaps and the fixed wing.
    surface(wing,m.under,26,2,(u,v)=>face(mix(.3,.948,u),.879+.01*v,.5),flip);
    for(const u of [.34,.42,.5,.58,.66,.75,.83,.91]) {
      const [x,y,z]=face(u,.884,1);
      const pin=group(wing,'Flap hinge',[x,y,z],[0,0,-Math.atan(cant)]);
      box(pin,m.bearing,[0,s*1.5,0],[9,4,17],1);
    }
    for(let i=0;i<5;i++)lap(wing,m.under,face,[.49+i*.024,.503+i*.024,.33,.51],{lift:4,gap:.4,n:2,m:5,...flip});
    lap(wing,m.edge,face,[.81,.86,.735,.835],{lift:4.2,gap:.6,n:4,m:4,...flip});
    for(const [u,v] of [[.632,.1],[.632,.6],[.675,.1],[.675,.6],[.462,.6],[.605,.6],[.462,.71],[.605,.71],[.64,.73],[.77,.73],[.64,.85],[.77,.85]])
      rivet(wing,m,face(u,v,2.6),2.3,'y');
  }
  for(const end of [0,1]) {
    surface(wing,end?m.oxide:m.edge,3,36,(u,v)=>foilPoint(end,v,(2*u-1)*thickness(end,v)));
    surface(wing,m.edge,72,5,(u,v)=>foilPoint(u,end,(2*v-1)*thickness(u,end)),{reverse:end===1});
  }
  tube(wing,m.bearing,path(64,u=>foilPoint(u,0)),2.83,false,7,1);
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
