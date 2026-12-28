import {Box3,Euler,Quaternion,Vector3} from 'three';
import {group,box,tube,mix} from '../model/geometry.js';
import {bar} from '../machines/hardware.js';
import {facets} from '../machines/sheet.js';
import {outlineOf,slab} from './slab.js';
import {at,u} from './atteFrame.js';
import {cloud} from './weather.js';
import {bite,cavity,curl,hit as wound,innards} from './bite.js';

// Hits on the AT-TE. `damaged` still walks. `wreck` lies burnt on its belly
// with the cab torn open and one leg sheared off. Both keep every joint.
const rnd=(i,k)=>cloud(i*7.31+k*3.7,k*5.13+.4,i*.77+.2);

// Holes as [u, v, radius in metres, seed, way, stretch] on the side of each
// half. `way` turns the long axis from straight aft toward straight up.
export function hits(c,end,s) {
  const wreck=c.condition==='wreck';
  if(c.condition==='damaged')return end==='front'?(s>0?[[.64,.43,.4,3,.3,1.6]]:[]):s<0?[[.86,.48,.44,5,.5,1.6]]:[];
  if(!wreck)return [];
  return end==='front'?[s>0?[.66,.47,.46,8,.8,1.3]:[.62,.44,.4,9,.6,1.4]]:s>0?[[.88,.42,.42,11,.95,1.5]]:[[.87,.46,.33,13,.3,1.5]];
}
// Soot around the hits, as [x, y, z, reach, drag, length] in metres in the
// hull's space. Smoke leaves a walking tank aft and a still wreck upward.
export function burns(c) {
  const walk=[0,.5,-1],still=[-.1,1,-.45];
  if(c.condition==='damaged')return [[1.9,5.1,3.0,1.25,walk,2.4],[-2.0,5.9,-3.3,.9,walk,2.2],[-2.3,4.8,-4.95,1.05,[0,.5,-1],3],[-2.2,3.6,4.5,.7,walk,2.6],[0,6.4,-5.4,1.0]];
  if(c.condition==='wreck')return [[.4,5.2,5.8,2.6],[2.1,4.6,3.75,1.3,still,2.4],[-2.1,4.5,3.6,1.1,[.1,1,-.7],2.4],[2.3,4.8,-4.9,1.4,[-.1,1,-.6],2.4],[0,6.5,-3.4,2.3],[-2.3,4.8,-4.95,1.0,[.1,.8,-1],2.4]];
  return [];
}

// Aft and up on a face, as steps of one metre in its own u and v.
function lay(s,a,b) {
  const o=new Vector3(...s.at(a,b,0)),ex=new Vector3(...s.at(a+.01,b,0)).sub(o);
  const k=u(1)/s.wide*(ex.z<0?1:-1);
  return (aft,up,z=0)=>s.at(a+aft*k,b+up*u(1)/s.tall,z);
}
// Ragged outline on a face. A dragged hit is a long gash with a blunt lip
// where the shot came in.
export function tornRing(s,[a,b,r,seed,way,stretch]) {
  if(way===undefined)return Array.from({length:13},(_,i)=>{
    const t=i/13*Math.PI*2,q=u(r)*mix(.62,1.12,rnd(i,seed));
    return s.at(a+Math.cos(t)*q/s.wide,b+Math.sin(t)*q/s.tall,0);
  });
  const on=lay(s,a,b),[c,d]=[Math.cos(way),Math.sin(way)];
  return Array.from({length:15},(_,i)=>{
    const t=(i+.6*(rnd(i,seed+2)-.5))/15*Math.PI*2,q=r*mix(.6,1.1,rnd(i,seed));
    const x=Math.cos(t)*q*(Math.cos(t)>0?stretch:.75),y=Math.sin(t)*q*.72;
    return on(x*c-y*d,x*d+y*c);
  });
}

// One strip of skin still hangs on the lower lip, rolled outward. The rest
// of the rim has only short bent splinters.
function peel(h,m,ring,mid,out,r,seed) {
  const n=ring.length,behind=mid.clone().addScaledVector(out,-40).toArray(),low=ring.reduce((k,p,i)=>p.y<ring[k].y?i:k,0);
  const root=[-2,-1,0,1,2].map(i=>ring[(low+i+n)%n]);
  const down=root[2].clone().sub(mid).normalize(),across=root[4].clone().sub(root[0]).normalize();
  const row=(fall,lift,k)=>root.map((p,i)=>p.clone().addScaledVector(across,(i-2)*k*u(r)*.1)
    .addScaledVector(down,u(r)*fall*(1+.5*(rnd(i,seed+31)-.5))).addScaledVector(out,u(r)*lift*(1+.35*(rnd(i,seed+37)-.5))));
  const rows=[root,row(.2,.2,-.3),row(.6,.27,-1),row(1.02,.12,-1.7)];
  for(let j=0;j<3;j++)for(let i=0;i<4;i++) {
    // The far end is torn away on one side.
    if(j===2&&i===(seed%2?0:3))continue;
    slab(h,j?m.edge:m.scorch,outlineOf([rows[j][i],rows[j][i+1],rows[j+1][i+1],rows[j+1][i]].map(p=>p.toArray()),behind),{depth:3,bevel:.5,back:true});
  }
  for(let i=0;i<n;i++) {
    const away=Math.min((i-low+n)%n,(low-i+n)%n);
    if(away<4||rnd(i,seed+20)<.55)continue;
    const p=ring[i],q=ring[(i+1)%n],c=p.clone().lerp(q,.2+.6*rnd(i,seed+4)),reach=u(r)*mix(.12,.34,rnd(i,seed+8));
    const tip=c.clone().sub(mid).normalize().multiplyScalar(reach*.3).add(c).addScaledVector(out,reach);
    slab(h,m.char,outlineOf([p.toArray(),q.toArray(),tip.toArray()],behind),{depth:2.4,bevel:.5,back:true});
  }
}

// Skin peeled out along the rim, a bent frame and loose cables inside.
export function tear(g,m,s,hit) {
  const h=group(g,'Torn opening'),[a,b,r,seed,way,stretch=1]=hit,ring=tornRing(s,hit).map(p=>new Vector3(...p));
  const mid=new Vector3(...s.at(a,b,0)),out=new Vector3(...s.at(a,b,10)).sub(mid).normalize();
  if(way===undefined)ring.forEach((p,i)=>{
    if(rnd(i,seed+20)<.36)return;
    const q=ring[(i+1)%ring.length],c=p.clone().lerp(q,.35+.3*rnd(i,seed+4));
    const reach=u(r)*mix(.35,.75,rnd(i,seed+8));
    const tip=c.clone().sub(mid).normalize().multiplyScalar(reach*.55).add(c).addScaledVector(out,reach*.7);
    slab(h,i%3?m.char:m.scorch,outlineOf([p.toArray(),q.toArray(),tip.toArray()],mid.clone().addScaledVector(out,-40).toArray()),{depth:2.4,bevel:.5,back:true});
  });
  else peel(h,m,ring,mid,out,r,seed);
  const flatOn=(x,y,z)=>s.at(a+x*u(r)/s.wide,b+y*u(r)/s.tall,z),lie=way===undefined?null:lay(s,a,b);
  const [c,d]=[Math.cos(way??0),Math.sin(way??0)];
  // Inside a gash everything follows its long axis.
  const on=lie?(x,y,z)=>{const p=x*r*(x>0?stretch:.75),q=y*r*.72;return lie(p*c-q*d,p*d+q*c,z);}:flatOn;
  bar(h,m.char,on(-1.1,-.4,-9),on(1.05,.35,-6),u(.07),u(.06),1);
  bar(h,m.char,on(.3,-1,-11),on(.1,1,-10),u(.06),u(.05),1);
  for(let i=0;i<3;i++)tube(h,i?m.gun:m.copper,[on(-.6+i*.5,.8,-12),on(-.5+i*.45,.2,-3),on(-.35+i*.4,-.4,lie?-1:4+i*2),on(-.3+i*.35,-.8-.2*i,lie?-8:1)],u(.022),false,6);
  return h;
}

// Swing whatever goes into the returned group about the line from A to B.
export function lifted(g,a,b,angle) {
  const p=new Vector3(...at(...a)),axis=new Vector3(...at(...b)).sub(p).normalize(),h=group(g,'Lifted plate',p.toArray());
  // It has also slipped a little on its torn hinge.
  h.quaternion.setFromAxisAngle(axis,angle).premultiply(new Quaternion().setFromAxisAngle(new Vector3(0,1,0),.07));
  return group(h,'Loose plate',p.clone().negate().toArray());
}
// The hit at the port bow has torn the shoulder open from the flank to the
// roof, so the outline is broken from above too. LINES gives the roof, fold
// and sill points at a station.
export function shoulderBite(h,m,lines) {
  const k=wound({at:[1.72,5.1,3.05],r:[.62,.66,1.05],turn:[.12,0,.25],seed:19,rough:.3}),metre=u(1),s=group(h,'Torn shoulder');
  const depth=([x,y,z])=>{
    const [r,f,q]=lines(z);
    const top=x<r[0]?r[1]:x<f[0]?mix(r[1],f[1],(x-r[0])/(f[0]-r[0])):x<q[0]?mix(f[1],q[1],(x-f[0])/(q[0]-f[0])):-9;
    return Math.min(top-y-.03,z-.6,5.2-z,x);
  };
  const edges=bite(h,[...h.children].filter(o=>o!==s),k,{metre,lips:[m.skin,m.edge,m.band,m.line]});
  cavity(s,m.char,k,depth,{metre});
  curl(s,m,k,edges,{metre,peel:[.5,1,-.6],size:.36});
  innards(s,m,k,{metre,out:[.7,1,0],along:[0,0,1],n:4,depth});
}

// Frames under a roof plate that has gone. Points run across the opening.
export function bareRibs(g,m,[a,b,c,d],n) {
  const h=group(g,'Bare frames'),l=(p,q,t)=>p.map((v,i)=>mix(v,q[i],t)-(i===1?.07:0));
  for(let i=0;i<=n;i++)bar(h,i%2?m.char:m.frame,at(...l(a,b,i/n)),at(...l(d,c,i/n)),u(.09),u(.12),1.5,[0,1,0]);
  for(const t of [.22,.78])bar(h,m.char,at(...l(a,d,t)),at(...l(b,c,t)),u(.07),u(.09),1.5,[0,1,0]);
}

// What is left of the cab. The port wall, the glass and half the front are
// gone. Its roof plate is folded back on one hinge.
export function tornCab(h,m,side) {
  const P=(x,z,y)=>at(x,y,z),back=at(0,5,5.2);
  const plate=(mat,points,depth=.09)=>slab(h,mat,outlineOf(points,back),{depth:u(depth),bevel:u(.015),back:true});
  facets(h,m.char,[-.44,.44].map(x=>[[3.4,5.72],[4.6,6.08],[4.6,3.62],[4.3,3.62]].map(([z,y])=>P(x,z,y))));
  plate(m.skin,side.map(([z,y])=>P(-.44,z,y)));
  plate(m.skin,[[3.4,5.72],[4.75,6.12],[4.88,5.72],[5.2,5.5],[5.16,5.06],[5.55,4.92],[5.72,4.5],[6.08,4.56],[6.44,4.22],[6.3,3.62],[4.3,3.62]].map(([z,y])=>P(.44,z,y)));
  const rake=(x,y)=>P(x,6.3+(6.26-y)*.1122,y);
  plate(m.skin,[[-.48,6.2],[-.22,6.12],[-.3,5.4],[-.06,4.94],[.1,5.06],[.28,4.62],[.48,4.5],[.48,4.3],[-.48,4.3]].map(p=>rake(...p)));
  box(h,m.char,at(0,3.72,5.5),at(.86,.12,1.7),u(.02));
  for(const [z,y] of [[5.1,6.14],[5.75,6.18]]) {
    bar(h,m.frame,P(-.4,z,3.8),P(-.4,z,y),u(.07),u(.09),1.5);
    bar(h,m.char,P(-.4,z,y),P(.42,z+.12,y-.1),u(.07),u(.09),1.5);
    bar(h,m.char,P(.4,z,3.8),P(.52,z+.1,z>5.5?4.5:5.1),u(.07),u(.09),1.5);
  }
  // Burnt seat, a console off its feet and cables that hang out.
  box(h,m.char,at(-.04,4.15,5.0),at(.46,.12,.46),u(.03));
  box(h,m.char,at(-.04,4.52,4.8),at(.46,.72,.12),u(.03),[-.2,0,0]);
  box(h,m.scorch,at(.06,4.25,5.95),at(.6,.34,.3),u(.03),[.3,.2,.25]);
  for(let i=0;i<4;i++)tube(h,i%2?m.copper:m.gun,[at(-.2+i*.15,5.9,4.65),at(.1+i*.12,5.3,4.95+i*.1),at(.5+i*.05,4.7,5.2+i*.16),at(.62,4.0-i*.1,5.3+i*.2)],u(.025),false,6);
  const lid=group(h,'Folded roof',at(0,6.32,5.28),[-1.02,.1,.24]);
  slab(lid,m.skin,outlineOf([at(-.5,0,0),at(.5,0,0),at(.5,-.02,.62),at(.2,-.03,.9),at(-.1,-.02,.78),at(-.5,-.04,1.0)],at(0,-1,.5)),{depth:u(.08),bevel:u(.015),back:true});
}

// A knee between two fixed points, bent toward +Y. Lengths stay as built.
export function bend(hip,ankle,a,b) {
  const h=new Vector3(...hip),d=new Vector3(...ankle).sub(h),l=Math.min(d.length(),(a+b)*.995);
  d.normalize();
  const x=(a*a-b*b+l*l)/(2*l),y=Math.sqrt(Math.max(0,a*a-x*x));
  const up=new Vector3(0,1,0).addScaledVector(d,-d.y).normalize();
  return h.addScaledVector(d,x).addScaledVector(up,y).toArray();
}
// Lower a part until it touches the floor of `root`.
export function settle(root,part,sink=0) {
  root.updateWorldMatrix(true,true);
  const scale=new Vector3().setFromMatrixScale(root.matrixWorld).y;
  const floor=new Vector3().setFromMatrixPosition(root.matrixWorld).y;
  part.position.y-=(new Box3().setFromObject(part,true).min.y-floor)/scale+sink;
}
// Turn a loose part until its weight lies as low as it can, as it would fall.
function tumble(part,yaw) {
  part.rotation.set(0,0,0);part.updateMatrixWorld(true);
  const inverse=part.matrixWorld.clone().invert(),points=[],v=new Vector3();
  part.traverse(o=>{
    const p=o.isMesh&&o.geometry.attributes.position;
    if(p)for(let i=0;i<p.count;i+=5)points.push(v.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld).applyMatrix4(inverse).clone());
  });
  const mid=points.reduce((a,p)=>a.add(p),new Vector3()).divideScalar(points.length);
  let best=Infinity;
  const turn=new Euler(),keep=[0,0];
  for(let i=0;i<48;i++)for(let j=0;j<48;j++) {
    turn.set(i/48*Math.PI*2,0,j/48*Math.PI*2);
    const y=new Vector3(0,1,0).applyQuaternion(new Quaternion().setFromEuler(turn).invert());
    let low=Infinity;
    for(const p of points)low=Math.min(low,p.dot(y));
    if(mid.dot(y)-low<best){best=mid.dot(y)-low;keep[0]=turn.x;keep[1]=turn.z;}
  }
  part.quaternion.setFromEuler(new Euler(0,yaw,0)).multiply(new Quaternion().setFromEuler(new Euler(keep[0],0,keep[1])));
}
// Shear a limb below its first joint and drop it beside the hull.
export function shear(root,h,m,parts,from,position,yaw) {
  const limb=group(h,'Sheared limb',at(...position));
  for(const p of parts){p.position.sub(new Vector3(...from));limb.add(p);}
  tumble(limb,yaw);
  settle(root,limb,u(.05));
  const stub=group(h,'Sheared stub',from);
  for(let i=0;i<5;i++) {
    const a=i*1.26,r=u(.2);
    bar(stub,i%2?m.char:m.scorch,[Math.cos(a)*r*.4,-u(.1),Math.sin(a)*r*.4],[Math.cos(a)*r*1.3,u(.12+.12*rnd(i,3)),Math.sin(a)*r*1.3],u(.1),u(.05),1);
  }
  for(let i=0;i<3;i++)tube(stub,i?m.gun:m.copper,[[0,0,0],[u(.16),u(.12+i*.05),u(.1*i)],[u(.34),-u(.06),u(.12*i)],[u(.4),-u(.4+.1*i),u(.1*i)]],u(.03),false,6);
}
