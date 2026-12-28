import {Euler,Matrix4,Quaternion,Vector3} from 'three';
import {group} from '../model/geometry.js';
import {metal} from '../machines/hardware.js';
import {bite,cavity,curl,hit,innards} from './bite.js';
import {H} from './hmpSmooth.js';
import {paintAll} from './vertexPaint.js';
import {scorchOn} from './weather.js';

// A smooth HMP that was shot down. It lies on its belly, nose in the sand,
// with the ground at height zero. No study shows one, so the places of the
// hits and the pose are our design. Points are in metres over the belly.
const M=1500/9.75,rim=750/M;
const hits=[
  {at:[2.95,.35,-3.15],r:[1.35,.95,1.2],seed:5,out:[.5,.5,-.6],along:[1,0,.6],peel:[-.6,0,.7]},
  {at:[-1.95,.8,.75],r:[.85,.62,1.15],turn:[0,.4,0],seed:14,out:[-.1,1,0],along:[0,0,1],peel:[.8,0,-.4]},
  {at:[-3.55,.3,2.35],r:[.75,.6,.8],seed:22,out:[-.7,.4,.5],along:[.5,0,.8],peel:[.6,0,-.5]}
];
const smoke=[[2.6,.7,-2.6,1.7,[-.45,.3,1],1.3],[-1.9,.85,.7,1.3,[.2,.6,-1],2],[-3.3,.5,2.1,1,[.4,.3,-1],1.8],[0,-.4,4.6,1.5]];
const under=([x,y,z])=>{
  const r=Math.hypot(x,z);
  // The nose slot and the two wells for the side mounts are open.
  if(z>2.1&&Math.abs(x)<.64||Math.abs(x)>3.6&&Math.abs(z)<.82)return -.05;
  return Math.min(H(Math.max(180,Math.min(750,r*M)))/M-y,y-.01,rim-.02-r);
};

export function crash(h,m,c) {
  const fine=c.detail!=='light',as=(mat,matter)=>{mat.userData.matter=matter;return mat;};
  m.char=as(metal('Charred steel',0x121214,.93,.1,1.2),'recess');
  m.scorch=as(metal('Heat scorched steel',0x35302e,.7,.45,1.1),'cast');
  m.copper=metal('Oxidised line',0x5a4234,.5,.48,1.1);
  for(const key of ['gun','bare','steel'])m[key].color.multiplyScalar(.42);
  for(const key of ['ruby','line','exhaust'])if(m[key]){m[key].color.set(0x0d0c0c);m[key].emissive.set(0);m[key].emissiveIntensity=0;}
  const hull=h.getObjectByName('Repulsor hull'),paints=[m.skin,m.navy,m.pale,m.charcoal,m.belly,m.edge,m.shell,m.sand];
  for(const q of hits) {
    const k=hit(q),s=group(h,'Torn opening'),o={metre:M,fine};
    const edges=bite(h,[hull],k,{...o,lips:[m.skin,m.navy,m.pale,m.charcoal]});
    cavity(s,m.char,k,under,o);
    curl(s,m,k,edges,{...o,peel:q.peel,size:.27});
    if(fine)innards(s,m,k,{...o,out:q.out,along:q.along,n:5,depth:under});
  }
  const soot=scorchOn(smoke,.6);
  paintAll(h,paints,M,p=>{const f=soot([p.x,p.y,p.z]),b=1-f;return [f*(1+.12*b),f,f*(1-.12*b)];});

  // The hub comes to rest here. Fixed numbers keep near and far builds alike.
  h.position.set(0,.92*M,h.position.z);
  h.rotation.set(.05,0,-.17);
  h.updateMatrix();
  const home=h.matrix.clone().invert(),put=(part,at,turn)=>{
    const pose=new Matrix4().compose(new Vector3(...at).multiplyScalar(M),new Quaternion().setFromEuler(new Euler(...turn)),new Vector3(1,1,1));
    // The part keeps its parent and joint, so its new place is told in that space.
    const up=new Matrix4();
    for(let p=part.parent;p!==h;p=p.parent){p.updateMatrix();up.premultiply(p.matrix);}
    pose.premultiply(home).premultiply(up.invert());
    const flip=new Vector3();
    pose.decompose(part.position,part.quaternion,flip);
  };
  const part=(side,name)=>h.getObjectByName(side+' outrigger').getObjectByName(name);
  // The right shield was thrown clear. The left one is bent up under the rim.
  put(part('Right','Folding yoke'),[-5.5,.3,-2.6],[.06,.7,-.72]);
  part('Left','Folding yoke').rotation.z+=.95;
  const load=h.getObjectByName('Left hardpoint').getObjectByName('Missile carrier');
  if(load)put(load,[4.9,.42,3.1],[.08,.9,.12]);
  h.getObjectByName('Chin turret').rotation.y+=.35;
}
