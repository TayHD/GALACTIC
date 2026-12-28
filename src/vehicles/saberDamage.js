import {Euler,Quaternion,Vector3} from 'three';
import {box,group,mix} from '../model/geometry.js';
import {bite,cavity,curl,hit,innards} from './bite.js';

// Hits on the TX-130. `damaged` still hovers and fires. `wreck` lies on its
// belly with the turret blown off its race and one cannon torn away. Both
// keep every joint of the rig. No study shows a hit tank, so the places and
// the look are our design. Points are in metres in the space of the hull.
export const K=1669/8.2;
const list={
  damaged:[
    {body:'runner',at:[-1.86,.5,2.35],r:[.5,.34,.58],turn:[.1,.4,0],seed:4,out:[-.2,1,.2],peel:[.2,0,-1]},
    {body:'runner',at:[2.98,.42,-1.75],r:[.34,.36,.6],turn:[0,.1,0],seed:8,out:[1,.5,0],peel:[0,1,-.2]},
    {body:'cabin',at:[1.02,1.28,-1.42],r:[.2,.27,.36],turn:[.3,0,0],seed:11,out:[1,.1,0],peel:[0,-1,.2]}
  ],
  wreck:[
    {body:'runner',at:[-2.0,.42,2.5],r:[.82,.6,.95],turn:[0,.35,0],seed:14,out:[-.3,1,.3],peel:[.3,.2,-1]},
    {body:'runner',at:[2.6,.6,-1.95],r:[.72,.5,.85],turn:[0,-.2,0],seed:18,out:[.5,1,0],peel:[-1,.2,0]},
    {body:'cabin',at:[-.85,1.45,-1.35],r:[.5,.5,.62],turn:[.2,.2,0],seed:22,out:[-.7,.8,.2],peel:[0,-.4,1]},
    {body:'cabin',at:[.45,1.0,-.15],r:[.4,.36,.45],turn:[.3,0,0],seed:25,out:[.3,1,.5],peel:[1,0,-.2]}
  ]
};
// Soot as [x, y, z, reach, drag, length] in the same space.
export const burns={
  damaged:{char:0,spots:[[-1.86,.55,2.25,.95,[0,.2,-1],2.6],[2.8,.6,-1.8,1.0,[0,.2,-1],2],[1.0,1.35,-1.45,.6,[0,.6,-1],2.2],[.62,1.72,-1.3,1.15,[-.2,.05,-1],2.2]]},
  wreck:{char:.72,spots:[[-2,.5,2.4,1.2,[.2,.2,-1],1.6],[2.5,.7,-2,1.2,[-.2,.4,-1],1.6],[-.7,1.6,-1.4,1,[0,.6,-1],1.8],[0,1.8,-2.4,.95,[0,.4,-1],1.5],[.45,1.1,-.2,.7,[0,.4,-1],1.6]]}
};

// Stations of a runner in units: z, inner, crown, outer, top, shoulder, sole.
const runner=[[-834,309,452,524,77,43,8],[-690,254,490,625,142,79,4],[-592,252,520,628,150,90,2],[-588,246,552,629,166,98,2],
  [-196,246,552,629,166,98,2],[-140,246,470,629,116,70,2],[-126,246,452,540,115,95,2],[309,251,466,540,115,95,2],[313,253,467,627,115,70,2],
  [398,256,467,627,114,70,2],[834,298,408,437,53,33,5]];
const depth={
  runner:([X,Y,Z])=>{
    const [x,y,z]=[Math.abs(X)*K,Y*K,Z*K],i=runner.findIndex(r=>r[0]>=z);
    if(i<1)return -.05;
    const p=runner[i-1],q=runner[i],[,a,c,d,t,h,f]=p.map((v,n)=>mix(v,q[n],(z-p[0])/(q[0]-p[0])));
    const l=Math.hypot(d-c,t-h),slope=((t-y)*(d-c)-(x-c)*(t-h))/l;
    return (Math.min(x-a,d-x,y-f,t-y,slope)-9)/K;
  },
  cabin:([X,Y,Z])=>{
    const z=Z*K,top=z<-148?345:mix(290,150,Math.min(1,(z+148)/280));
    return (Math.min((z<-148?192:mix(200,130,Math.min(1,(z+148)/280)))-Math.abs(X)*K,top-Y*K,Y*K-60,z+640,150-z)-10)/K;
  }
};

export function strikeSaber(g,m,c) {
  const fine=c.detail!=='light',wreck=c.condition==='wreck',parts=[...g.children];
  const side={runner:'Runner',cabin:null};
  if(!wreck) {
    // The blast under the port pod throws its deck plate up on the inner edge.
    const pod=parts.filter(o=>o.name==='Runner')[1].getObjectByName('Pod housing'),lid=pod.getObjectByName('Plate');
    const hinge=group(pod,'Lifted plate',[342,166,0],[0,0,.62]);
    pod.remove(lid);lid.position.set(-342,-166,0);hinge.add(lid);
    box(hinge,m.under,[105,-8.2,-392],[206,2.4,386],.5);
  }
  // Ash and slag fill the bottom of the burnt cabin.
  if(wreck)box(group(g,'Cabin ash'),m.char,[0,128,-430],[372,22,500]);
  for(const q of list[c.condition]) {
    const h=hit(q),s=group(g,'Torn opening'),o={metre:K,fine};
    const roots=parts.filter(p=>side[q.body]?p.name===side[q.body]:p.name!=='Runner'&&p.name!=='Gun ring'&&p.name!=='Gun sponson');
    const edges=bite(g,roots,h,{...o,lips:[m.skin,m.line,m.edge]});
    cavity(s,m.char,h,depth[q.body],o);
    curl(s,m,h,edges,{...o,peel:q.peel,size:wreck?.2:.14});
    if(fine)innards(s,m,h,{...o,out:q.out,along:[0,0,1],n:wreck?4:3,depth:depth[q.body]});
  }
}

// The burnt out hull on the ground. All numbers are fixed, so that near and
// far builds lie at the same height.
export function dropSaber(g) {
  const at=(...p)=>new Vector3(...p).multiplyScalar(K),turret=g.getObjectByName('Gun ring');
  // The seat burnt away and the ring lies over the starboard rear corner.
  for(const o of turret.children.filter(o=>/Gunner seat|Trigger grip/.test(o.name)))turret.remove(o);
  turret.position.add(at(-.62,-.06,-.5));
  turret.rotation.set(-.2,-.7,.42);
  const [port,starboard]=g.children.filter(o=>o.name==='Gun sponson').sort((a,b)=>b.scale.x-a.scale.x);
  port.getObjectByName('Heavy laser').rotation.x=.17;
  const q=new Quaternion().setFromEuler(new Euler(.035,0,.045));
  for(const o of g.children){o.position.applyQuaternion(q);o.quaternion.premultiply(q);}
  for(const o of g.children)o.position.y+=.1*K;
  // The starboard cannon lies in the sand beside the runner.
  const gun=starboard.getObjectByName('Heavy laser');
  g.updateWorldMatrix(true,true);
  gun.position.copy(starboard.worldToLocal(g.localToWorld(at(-3.9,.26,-.9))));
  gun.quaternion.copy(starboard.getWorldQuaternion(new Quaternion()).invert()).multiply(new Quaternion().setFromEuler(new Euler(0,.26,1.2)));
}
