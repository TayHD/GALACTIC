import {Color,Euler,Matrix4,Quaternion,Vector3} from 'three';
import {group,sides} from '../model/geometry.js';
import {bar,metal} from '../machines/hardware.js';
import {bite,cavity,curl,hit,innards} from './bite.js';
import {crewMaterials} from './droidCrew.js';
import {rampAngle} from './mttBay.js';
import {onHead,wing} from './mttWide.js';
import {stowedB1} from './stowedB1.js';
import {transportRack} from './transportRack.js';
import {paintAll} from './vertexPaint.js';
import {sootOn} from './weather.js';

// Hits on the wide MTT. `damaged` still hovers and unloads. `wreck` lies in
// the sand with its door off and its droids spilled. Both keep every joint.
// No study shows a hit MTT, so the places and the look are our design.
// Points are in metres in the frame of the closed vehicle, ground at zero.
const list={
  damaged:[
    {part:'nose',at:[3.05,7.3,5.2],r:[1.2,1.1,1.5],seed:4,out:[1,.3,0],peel:[0,-1,.2]},
    {part:'wing',s:-1,at:[7.0,3.4,-8.2],r:[1.0,1.15,1.6],seed:8,out:[1,.2,0],peel:[0,1,.3]},
    {part:'head',s:-1,at:[1.7,12.7,3.4],r:[.8,.75,1.2],seed:13,out:[.7,.8,0],peel:[-.3,1,0]}
  ],
  wreck:[
    // The great breach. Its floor is the ground, so a squad fits inside.
    {part:'wing',at:[6.7,2.5,-6.2],r:[3.3,3.0,4.4],seed:21,rough:.22,out:[1,.25,0],peel:[.2,1,0]},
    {part:'nose',at:[2.6,8.1,4.8],r:[1.5,1.7,2.2],seed:25,out:[1,.35,0],peel:[0,-1,.2]},
    {part:'head',at:[.5,13.3,3.2],r:[1.7,1.3,2.4],seed:29,out:[.2,1,0],peel:[-1,.2,0]},
    {part:'wing',s:-1,at:[5.4,6.9,-9.6],r:[1.5,1.5,2.0],seed:33,out:[.8,.6,0],peel:[0,1,.4]},
    {part:'nose',s:-1,at:[3.0,6.6,5.6],r:[1.0,1.0,1.4],seed:38,out:[1,.3,0],peel:[0,1,0]}
  ]
};
// Soot as [x, y, z, reach, drag, length] in the same frame.
const smoke={
  damaged:[[3.1,7.7,4.8,2.2,[0,.35,-1],2.6],[-7,3.8,-8.6,2.1,[0,.4,-1],2],[-1.7,12.9,3,1.5,[0,.3,-1],2.4]],
  wreck:[[6.6,4.2,-6.4,4.6,[-.5,.8,-.4],1.6],[2.7,9.2,4.4,2.8,[-.2,.9,-.6],1.8],[.5,13.2,3,2.9,[0,.4,-1],2],
    [-5.4,7.4,-9.8,2.7,[.2,.7,-.8],1.7],[-3,7.2,5.2,2.2,[0,.8,-.7],1.7],[0,6.5,14,3.4,[0,1,-.35],1.6],[3.9,2.4,4,3.2],[-3.9,2.4,4,3]]
};

// Depth below the skin of each part of the hull.
const between=(rows,z)=>{
  let i=1;while(i<rows.length-1&&rows[i][0][2]>z)i++;
  const [a,b]=[rows[i-1],rows[i]];
  return a.map((p,k)=>{const t=(z-p[2])/(b[k][2]-p[2]);return p.map((n,j)=>n+(b[k][j]-n)*t);});
};
const width=(line,y)=>{
  for(let i=1;i<line.length;i++){const [a,b]=[line[i-1],line[i]];if(y<=a[1]&&y>=b[1])return a[0]+(b[0]-a[0])*(a[1]-y)/(a[1]-b[1]);}
  return -9;
};
const depth={
  wing:([x,y,z])=>{const line=between(wing,z);return Math.min(width(line,y)-Math.abs(x),line[0][1]+.1-y,y-.76,2-z,z+15);},
  nose:([x,y,z])=>{
    const t=(z-2.1)/6.4,low=[5.25-2.13*t,3.1+1.85*t],top=[1.9+.5*t,10.95-2.2*t];
    return Math.min(width([top,low],y)-Math.abs(x),z-2.15,8.2-z);
  },
  head:([x,y,z])=>{
    if(y>13.45)return -.05;
    const a=onHead(.25,Math.max(8.5,y)),f=onHead(0,Math.max(8.5,y))[2],b=onHead(.5,Math.max(8.5,y))[2];
    return Math.min(a[0]-Math.abs(x),f-z,z-b,13.4-y);
  }
};

export function hurtMtt(g,h,m,c,K) {
  const wreck=c.condition==='wreck',fine=c.detail!=='light',o={metre:K,fine};
  const as=(mat,matter)=>{mat.userData.matter=matter;return mat;};
  m.char=as(metal('Charred steel',0x14100e,.93,.1,1.2),'recess');
  m.scorch=as(metal('Heat scorched steel',0x3a2a22,.7,.45,1.1),'cast');
  m.copper=metal('Oxidised line',0x5a4234,.5,.48,1.1);m.gun=m.steel;
  const roots=h.children.filter(q=>q.name!=='Deployment drive');
  for(const q of list[c.condition]) {
    const big=q.r[2]>3,s=q.s??1,at=[q.at[0]*s,q.at[1],q.at[2]],flip=v=>[v[0]*s,v[1],v[2]];
    const wound=hit({...q,at}),part=group(h,'Torn opening'),inside=depth[q.part];
    let edges=bite(h,roots,wound,{...o,lips:[m.skin,m.facet],limit:big?fine?.24:.4:fine?.11:.2});
    // A side that is a mirror image runs its edges the other way round.
    if(s<0&&q.part!=='head')edges=edges.map(([a,b])=>[b,a]);
    cavity(part,m.char,wound,inside,o);
    // The teeth of a torn rim alone would use up the budget far away.
    if(fine)curl(part,m,wound,edges,{...o,peel:flip(q.peel),size:wreck?.55:.34});
    if(big)ribs(part,m,q,K,fine);
    else if(fine)innards(part,m,wound,{...o,out:flip(q.out),along:[0,0,1],n:4,depth:inside});
  }
  // Fire takes the brown out before it blackens.
  const burnt=f=>{const b=1-f;return [f*(1-.1*b),f,f*(1+.8*b)];},k=sootOn(smoke[c.condition],wreck?.7:0);
  paintAll(h,[m.skin,m.facet,m.edge],K,p=>burnt(k([p.x,p.y,p.z])));
  if(wreck)fall(g,h,m,c,K,fine);
}

// The frames of the wing stand in the breach, burnt off at different heights.
// Pipes of the drive run along the wall behind them. A person fits between.
function ribs(g,m,q,K,fine) {
  const h=group(g,'Bare frames'),[,,cz]=q.at,p=([x,y,z])=>[x*K,y*K,z*K];
  const height=[2.1,4.9,1.35,5.3,3.3,5.0];
  for(let i=0;i<6;i++) {
    const z=cz+3.4-i*1.35,line=between(wing,z),top=height[i],n=5,path=[];
    for(let j=0;j<=n;j++){const y=.62+(top-.62)*j/n;path.push([Math.max(3.6,width(line,Math.max(line[4][1]+.01,y))-.5),y,z+.14*Math.sin(j*2.1+i)*(j/n)**2]);}
    // A tall frame carries on inward under the deck.
    if(top>4.5)path.push([path.at(-1)[0]-1.1,top+.5,z],[3.7,top+.7+.1*i,z-.1]);
    for(let j=1;j<path.length;j++)bar(h,i%2?m.scorch:m.char,p(path[j-1]),p(path[j]),.16*K,.3*K,1,[0,0,1]);
    if(fine&&top>4.5)bar(h,m.scorch,p([path[2][0]-.1,2.5,z]),p([3.65,2.5+.15*i,z]),.12*K,.2*K,1,[0,0,1]);
  }
  for(const [y,r,a,b] of [[1.5,.16,3.7,-3.4],[2.15,.11,3.6,.4],[3.9,.2,3.0,-3.0]])
    bar(h,y===3.9?m.scorch:m.gun,p([3.72,y,cz+a]),p([3.72,y-.12,cz+b]),r*2*K,r*2*K,r*.6*K,[0,1,0]);
  // What hung on the frames has come down.
  for(const [x,z,w,d,t] of [[5.2,1.7,1.3,.9,.3],[4.7,-1.9,1.0,1.3,-.5]])
    bar(h,m.scorch,p([x-w/2,.95,cz+z]),p([x+w/2,1.15+.3*t,cz+z+d*.4]),d*K,.12*K,2,[0,1,0]);
}

// Seat a loose part so that its lowest point lies DEEP metres in the sand.
function seat(g,part,K,deep) {
  g.updateWorldMatrix(true,true);
  const back=g.matrixWorld.clone().invert(),w=new Matrix4(),v=new Vector3();let low=Infinity;
  part.traverse(q=>{
    if(!q.isMesh)return;
    w.multiplyMatrices(back,q.matrixWorld);const p=q.geometry.attributes.position;
    for(let i=0;i<p.count;i++)low=Math.min(low,v.fromBufferAttribute(p,i).applyMatrix4(w).y);
  });
  // The lift is upright in G, whatever way the parent of the part leans.
  const to=new Matrix4().copy(part.parent.matrixWorld).invert().multiply(g.matrixWorld);
  const lift=new Vector3(0,-low-deep*K,0).transformDirection(to).multiplyScalar(Math.abs(low+deep*K)*Math.cbrt(Math.abs(to.determinant())));
  part.position.add(lift);
}

// The hull leans on its belly, the door lies before it and the front of the
// rack has broken away over the ramp.
function fall(g,h,m,c,K,fine) {
  for(const key of ['steel','bare','bearing','pin','metal'])m[key]?.color.multiplyScalar(.42);
  const named=name=>h.getObjectByName(name);
  h.position.y-=.82*K;h.rotation.set(.012,0,-.028);
  const ramp=named('Lower ramp');ramp.rotation.x=rampAngle(true)-.05;
  for(const [i,gun] of h.getObjectsByProperty('name','Blaster cradle').entries()){gun.rotation.x=i?.3:.16;gun.rotation.y=i?-.2:.1;}
  // The door keeps its joint. Its rest is the sand to the left of the ramp.
  g.updateWorldMatrix(true,true);
  const door=named('Upper hatch'),hull=door.parent,inverse=hull.matrixWorld.clone().invert();
  door.position.copy(g.localToWorld(new Vector3(8.4*K,1.2*K,12.4*K)).applyMatrix4(inverse));
  door.quaternion.copy(hull.getWorldQuaternion(new Quaternion()).invert()).multiply(new Quaternion().setFromEuler(new Euler(-1.32,.18,.75)));
  seat(g,door,K,.16);

  const spill=group(g,'Spilled cargo');
  const rack=transportRack(spill,m,{...c,load:fine?'half':'empty'},[.35*K,3.1*K,13.6*K],6,4);
  rack.name='Broken rack';rack.rotation.set(.2,.09,.07);
  seat(g,rack,K,.22);
  const crew=crewMaterials(c);
  for(const mat of new Set(Object.values(crew)))mat.color?.lerp(new Color(0x2a1d14),.35);
  const packed=stowedB1(crew,true),noise=n=>{const x=Math.sin(n*127.1+3.7)*43758.5;return x-Math.floor(x);};
  // Folded droids fan out from the mouth of the bay, thickest close to it.
  // A few are enough far away, where each would cost more than it shows.
  const n=fine?18:5;
  for(let i=0;i<n;i++) {
    const droid=packed.clone(),a=(i%2?1:-1)*(.25+1.0*noise(i*3+1)),d=2.4+5.2*noise(i*5+2)**1.3;
    droid.name='Spilled B1';droid.scale.copy(rack.scale);
    droid.position.set((.3+Math.sin(a)*d*1.05)*K,K,(11.6+Math.cos(a)*d*.72)*K);
    droid.rotation.set(noise(i*7)>.35?1.5+.25*(noise(i)-.5):.2,noise(i*11)*6.28,noise(i*13)>.6?1.45:.25*(noise(i*17)-.5));
    spill.add(droid);seat(g,droid,K,.04);
  }
}
export const breach=list.wreck[0];
