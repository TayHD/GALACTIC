import {Euler,Quaternion,Vector3} from 'three';
import {group} from '../model/geometry.js';
import {metal} from '../machines/hardware.js';
import {bite,cavity,curl,hit,innards} from './bite.js';
import {locate} from './aatLowPaint.js';
import {paintAll} from './vertexPaint.js';
import {sootOn} from './weather.js';

// Hits on the low AAT. `damaged` still hovers and fires. `wreck` lies on its
// skirt with the turret off its ring. Both keep every joint of the rig.
// No study shows a hit tank, so the places and the look are our design. They
// belong to `aat` with `hull: 'low'` and `condition`, as the low hull itself.
// Points are in metres in the space of the hull, before it is lifted.
const list={
  damaged:{
    casemate:[{at:[1.12,1.72,.95],r:[.3,.34,.52],turn:[-.25,0,0],seed:3,out:[1,.35,0],peel:[.2,-1,.3]}],
    skirt:[{at:[-3.45,.28,1.75],r:[.62,.62,.72],seed:6,out:[-1,.2,.3],peel:[-.2,1,0]}],
    turret:[{at:[.98,.12,-.75],r:[.24,.2,.36],turn:[.1,.5,0],seed:9,out:[1,.2,-.3],peel:[0,-1,.2]}]
  },
  wreck:{
    casemate:[{at:[-.35,2.62,-.35],r:[.72,.5,.95],turn:[0,.25,0],seed:12,out:[-.1,1,.1],peel:[-1,0,.2]},{at:[1.1,1.6,1.25],r:[.32,.42,.5],turn:[.2,0,0],seed:15,out:[1,.3,.1],peel:[.2,-1,0]}],
    skirt:[{at:[2.75,.35,3.15],r:[1.0,.8,.95],seed:21,out:[.7,.2,.7],peel:[0,1,0]},{at:[-3.5,.25,1.2],r:[.6,.6,.8],seed:23,out:[-1,.1,0],peel:[0,1,0]}],
    turret:[{at:[-.72,.42,.1],r:[.42,.3,.5],turn:[0,-.4,.2],seed:27,out:[-.6,1,.2],peel:[-.4,0,-1]}]
  }
};
// Soot as [x, y, z, reach, drag, length] in the same space.
const smoke={
  damaged:{hull:[[1.15,1.8,.85,.75,[0,.4,-1],3],[-3.3,.5,1.7,.8,[.35,.1,-1],2.2]],turret:[[.95,.2,-.85,.5,[0,.3,-1],2]]},
  wreck:{hull:[[-.35,2.6,-.4,1.3,[.1,1,-.6],1.6],[1.1,1.7,1.2,.9,[0,1,-.5],2],[2.6,.5,2.9,1.2,[-.4,.4,-1],1.7],[-3.3,.4,1.1,.9,[.4,.3,-1],1.6]],turret:[[-.7,.45,.1,.9,[0,.4,-1],1.6]]}
};

export function hurt(g,m,c,children,parts,{K,hover,deck,roofOn,rise,egg}) {
  const wreck=c.condition==='wreck',fine=c.detail!=='light',plan=list[c.condition],soot=smoke[c.condition];
  const as=(mat,matter)=>{mat.userData.matter=matter;return mat;};
  m.char=as(metal('Charred steel',0x14100e,.93,.1,1.2),'recess');
  m.scorch=as(metal('Heat scorched steel',0x3a2a22,.7,.45,1.1),'cast');
  m.copper=metal('Oxidised line',0x5a4234,.5,.48,1.1);
  if(wreck)for(const key of ['gun','alloy','steel','pale','muzzle','rust','bare','edge'])m[key].color.multiplyScalar(.4);
  const find=name=>children.find(o=>o.name===name),turret=parts.head;
  // Distance below the skin of each body.
  const depth={
    casemate:([x,y,z])=>Math.min(roofOn(x,z)-y,z+2.7,3.2-z,y-.8),
    skirt:([x,y,z])=>{const [a,v,ok]=locate(deck,Math.abs(x),z,[.7,.5]);return ok?Math.min(deck(a,v)[1]-y,y+.1,z-.3):-.05;},
    turret:([x,y,z])=>{
      const i=Math.max(1,rise.findIndex(q=>q[0]>=y));
      if(y<rise[0][0]||y>rise.at(-1)[0])return -.05;
      const [a,b]=[rise[i-1],rise[i]],k=a[1]+(b[1]-a[1])*(y-a[0])/(b[0]-a[0]);
      // Bearing on the egg that points at this spot.
      let q=Math.atan2(x,z+.3);
      for(let n=0;n<8;n++){const e=egg(q),d=Math.atan2(x,z+.3)-Math.atan2(e[0],e[1]+.3);q+=d;}
      const e=egg(q),deep=Math.hypot(e[0],e[1]+.3)*k-Math.hypot(x,z+.3);
      return Math.min(deep,rise.at(-1)[0]-y);
    }
  };
  const strike=(frame,roots,key)=>{
    for(const q of plan[key]) {
      const h=hit(q),s=group(frame,'Torn opening'),o={metre:K,fine};
      const edges=bite(frame,roots,h,{...o,lips:[m.skin]});
      cavity(s,m.char,h,depth[key],o);
      curl(s,m,h,edges,{...o,peel:q.peel,size:wreck?.24:.18});
      if(fine)innards(s,m,h,{...o,out:q.out,along:key==='skirt'?[0,1,0]:[0,0,1],n:wreck?4:3,depth:depth[key]});
    }
  };
  const hull=children.filter(o=>o!==turret&&!/repeater$/.test(o.name));
  strike(g,hull,'casemate');strike(g,hull,'skirt');
  strike(turret,turret.children.filter(o=>o!==parts.weapon),'turret');

  // Fire takes the yellow out before it blackens.
  const burnt=f=>{const b=1-f;return [f*(1-.12*b),f*(1+.02*b),f*(1+1.15*b)];};
  const burn=(root,spots,char)=>{const k=sootOn(spots,char);paintAll(root,[m.skin,m.edge],K,p=>{const f=k([p.x,p.y,p.z]);return burnt(f);});};
  // The turret and the arms are burnt in their own space.
  const char=wreck?.68:0;
  turret.removeFromParent();
  burn(g,soot.hull,char);
  g.add(turret);
  burn(turret,soot.turret,char);
  if(!wreck) {
    for(const part of children)part.position.y+=hover*K;
    for(const s of g.children)if(s.name==='Torn opening')s.position.y+=hover*K;
    return parts;
  }
  return fall(g,m,parts,children,K);
}

// Put the wreck on the ground: turret off its ring, a gun arm shot away.
function fall(g,m,parts,children,K) {
  const turret=parts.head,at=(...p)=>new Vector3(...p).multiplyScalar(K);
  turret.position.add(at(-.5,-.42,-.28));
  turret.rotation.set(-.12,-.42,.3);
  parts.weapon.rotation.x=.2;
  const lid=turret.getObjectByName('Lid hinge');
  if(lid)lid.rotation.x-=1.75;
  const arm=children.find(o=>o.name==='Starboard repeater'),pod=arm.getObjectByName('Sponson');
  const port=children.find(o=>o.name==='Port repeater');
  port.getObjectByName('Sponson').rotation.x=.38;
  // Everything leans to the broken corner of the skirt.
  const q=new Quaternion().setFromEuler(new Euler(.03,0,-.05));
  for(const o of g.children) {
    o.position.applyQuaternion(q);o.quaternion.premultiply(q);
  }
  // Its lowest edge is pressed 10 cm into the ground. The lift is a fixed
  // number, so near and far builds lie at the same height.
  for(const o of g.children)o.position.y+=.242*K;
  // The starboard pod lies in the sand beside its arm.
  g.updateWorldMatrix(true,true);
  const spot=at(-3.7,.295,-1.35),inverse=arm.matrixWorld.clone().invert();
  pod.position.copy(g.localToWorld(spot).applyMatrix4(inverse));
  pod.quaternion.copy(arm.getWorldQuaternion(new Quaternion()).invert()).multiply(new Quaternion().setFromEuler(new Euler(.12,.9,1.35)));
  return parts;
}
