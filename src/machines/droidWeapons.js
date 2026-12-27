import {group,V,box,cylinder} from '../model/geometry.js';
import {bar,linkage} from './hardware.js';
import {facets} from './sheet.js';
import {grips,buildBlaster} from './blasters.js';

export function digit(g,m,knots,r,mat=m.skin) {
  // All links share the plane of the curl, so every pin runs parallel.
  const across=V();
  for(let i=2;i<knots.length;i++) {
    const [a,b,c]=knots.slice(i-2,i+1).map(k=>V(...k));
    across.add(b.clone().sub(a).cross(c.sub(b)));
  }
  if(across.lengthSq()<1e-6)across.set(0,1,0);
  across.normalize();
  const face=dir=>across.clone().cross(V(...dir)).normalize().toArray();
  const start=knots[0];
  g=group(g,'Finger',start);
  knots=knots.map(p=>p.map((x,i)=>x-start[i]));
  for(let i=1;i<knots.length;i++) {
    if(i===2) {
      const pivot=knots[1];
      g=group(g,'Tip',pivot);
      knots=knots.map(p=>p.map((x,axis)=>x-pivot[axis]));
    }
    const p=knots[i-1],q=knots[i],last=i===knots.length-1;
    const [piece,len]=linkage(g,'Digit link',p,q,face(q.map((x,k)=>x-p[k])));
    // Tapered link with a flat back. The last one narrows to a pad.
    const row=(t,w,d)=>[[-w*.55,t*len,d*r],[w*.55,t*len,d*r],[w,t*len,d*r*.5],[w,t*len,-d*r*.8],
      [w*.6,t*len,-d*r],[-w*.6,t*len,-d*r],[-w,t*len,-d*r*.8],[-w,t*len,d*r*.5]];
    facets(piece,mat,[row(0,r*.8,.8),row(.24,r*1.02,.98),row(.7,r*.95,.92),row(1,r*(last?.66:.8),last?.58:.8)]);
    // Turned pin across the bend.
    const pin=group(piece,'Digit pin');
    cylinder(pin,m.edge,[0,0,0],r*1.12,r*2.05,'x',r*1.12,18);
    cylinder(pin,m.under,[0,0,0],r*.6,r*2.36,'x',r*.6,12);
  }
}
// Mechanical clasp for a vertical handle. The rear face meets the wrist.
export function handle(g,m,p,side=1) {
  const h=group(g,'Manipulator',p);
  box(h,m.skin,[-14,0,side*13],[29,42,14],1.66);
  box(h,m.edge,[-24,1,side*14],[17,40,14],2);
  for(let i=0;i<3;i++) {
    const y=(i-1)*14.5;
    digit(h,m,[[-10,y,side*16],[10,y,side*17],[19,y,side*11],[19,y,-side*7],[11,y,-side*13]],5.38);
  }
  digit(h,m,[[-23,14,side*11],[-22,14,-side*8],[-8,10,-side*16],[6,5,-side*16]],5.6);
  return h;
}

// The three tines curl from one side. The opposing digit returns
// around the rear of the grip. The launcher has much smaller handles.
function clasp(g,m,p,side,type) {
  const h=group(g,'Manipulator',p);
  const rocket=type==='e60r',long=type==='e5s';
  const radius=rocket?4.34:4.71;
  const z=rocket?15.64:long?18.35:18.18;
  const step=rocket?12:11.5;
  const x=rocket?-10:-14;
  box(h,m.skin,[x,0,(z+2)*side],[rocket?21:31,step*3,12],1.84);
  box(h,m.edge,[x-10,0,(z+3)*side],[14,step*2.6,14],1.74);
  for(let i=-1;i<=1;i++) {
    const y=i*step;
    const reach=rocket?16.3:long?27:22;
    const row=[[x,y,z*side],[reach-6,y,z*side],[reach,y,side*(z-6)]];
    // Leave the bottom edge of the guard clear of the lowest finger.
    if(rocket||i===0)row.push([reach,y,-side*9],[reach-5,y,-side*z]);
    else if(i>0)row.push([reach,y,side*6]);
    digit(h,m,row,radius);
  }
  const back=rocket?-17:long?-32:-28;
  const thumb=[[x-4,6,side*z],[back,2,side*(z-2)]];
  if(!long)thumb.push([back,0,-side*10],[back+6,1,-side*z],[-4,3,-side*z]);
  else thumb.push([back-3,-4,side*z],[-21,-10,side*(z+3)]);
  digit(h,m,thumb,radius);
  return h;
}

function cradle(g,m,p,type) {
  const h=group(g,'Support claw',p);
  const heavy=type==='e5c',standard=type==='e5';
  const y=standard?-32:heavy?-30:-26.35;
  const span=heavy?32.3:standard?25:25.4;
  box(h,m.skin,[0,y,-12],[53,13,27],2.16);
  box(h,m.edge,[0,y-2,-26],[45,14,16],2);
  for(let i=0;i<3;i++) {
    const q=(i-1)*17;
    digit(h,m,[[q,y,-3],[q,y,15],[q,y+9,span],[q,1,span],[q,10,span-1]],5.32);
  }
  digit(h,m,[[19,y,-14],[21,y+9,-span],[21,1,-span],[12,8,-span]],5.5);
  return h;
}

export function mountWeapon(g,m,type,at,angles,{single=false,side=type==='e5s'?-1:1,scale=1}={}) {
  const weapon=group(g,type==='e60r'?'Launcher':'Blaster',at,angles);
  weapon.scale.setScalar(scale);
  const {right,left,rake}=grips[type];
  buildBlaster(weapon,m,type);
  const rocket=type==='e60r';
  // Approach the open stock from behind in the two-handed hold. The
  // shield carrier instead holds it away from the body with one claw.
  const trigger=clasp(weapon,m,right,side,type);
  const triggerAxis=rocket?[-30,0,31]:[-34,0,(single||type==='e5c')?52:39*side];
  const supportAxis=rocket?[-15,0,-35]:[0,-30,-39];
  const socket=single?[-31,0,44]:triggerAxis;
  bar(trigger,m.edge,[-18,0,19*side],socket,16,single?19:25,1.62);
  if(type==='e5s'||type==='e5c')trigger.scale.y=type==='e5c'?.8:.84;
  trigger.rotation.z=rake;
  const support=single?null:rocket?clasp(weapon,m,left,-1,type):cradle(weapon,m,left,type);
  if(rocket)bar(support,m.edge,[-12,0,-17],supportAxis,17,26,1.7);
  const wrist=(hand,offset)=>V(...offset).multiply(hand.scale).applyQuaternion(hand.quaternion).add(hand.position)
    .multiplyScalar(scale).applyQuaternion(weapon.quaternion).add(weapon.position).toArray();
  return {weapon,right:wrist(trigger,triggerAxis),left:support&&wrist(support,supportAxis)};
}
