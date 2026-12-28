import {Color,Vector3} from 'three';
import {cylinder,group,mix,sides,surface,tau,tube} from '../model/geometry.js';
import {bite,cavity,curl,hit,innards} from '../vehicles/bite.js';
import {rub,scatter} from '../vehicles/aatLowPaint.js';
import {blend,cloud,paintAll,step,toward} from '../vehicles/vertexPaint.js';
import {scorchOn} from '../vehicles/weather.js';
import {metal} from './hardware.js';
import {legs,reach,size} from './og9Motion.js';

// Use and damage of the OG-9. Sizes are in metres unless a line says otherwise.
const K=1000;
const paints=m=>[m.skin,m.plate,m.edge,m.arm,m.leg,m.bearing,m.dish,m.band];

/** Chips on the ball. ON(bearing, latitude) gives a point in metres. */
export function ballWear(h,m,on) {
  const far=size.ball;
  // Bare metal along both lips of the joint and round the foot of the gun.
  for(const s of sides)for(let q=0;q<4;q++)
    rub(h,m,(u,v)=>on(s>0?q/4+u/4:(q+1)/4-u/4,s*(.052+v/far)),1.9,{clusters:5,seed:40*q+(s>0?7:19),spread:.09,size:.075,lift:.004,unit:K,rust:.25});
  scatter(h,m,(u,v)=>on(u,v),{n:96,seed:11,u:[0,1],v:[.12,1.25],size:.12,bare:.72,lift:.004,unit:K});
  scatter(h,m,(u,v)=>on(u,v),{n:44,seed:83,u:[0,1],v:[-1.0,-.1],size:.1,bare:.5,lift:.004,unit:K});
}

/** Dust, runs of dirt and soot over the standing droid. */
export function weather(root,m) {
  const list=paints(m),tones=new Map(list.map(p=>[p,[0xb7a283,0x1c1713,0x5b3c2a].map(c=>toward(p.color,new Color(c)))]));
  paintAll(root,list,K,(p,n,o)=>{
    const [dust,dirt,rust]=tones.get(o.material),a=Math.atan2(p.x,p.z);
    const broad=cloud(p.x*.9+4,p.y*.9,p.z*.9),mid=cloud(p.x*2.7,p.y*2.7+4,p.z*2.7),fine=cloud(p.x*7,p.y*7,p.z*7+3);
    // Feet wade in dust. It thins out along the first two metres of the leg.
    const low=(step(1.35+.8*(mid-.5),.1,p.y)*(.3+.55*fine)+step(.4,0,p.y)*.35)*(o.material===m.band?.25:1),lies=step(.6,.98,n.y)*(o.material===m.band?.1:.3)*step(.35,.7,mid);
    // Water draws the dirt down the ball in streaks of its own length.
    const ball=Math.hypot(p.x,p.y-size.height,p.z)<size.ball*1.03,run=ball?step(.5,.78,cloud(a*7.5,p.y*.55+3,1))*step(size.height+1.1,size.height-.4,p.y)*.6:0;
    let f=[1,1,1].map(v=>v*mix(.7,1.16,step(.25,.75,broad*.6+mid*.4)));
    f=blend(f,dirt,Math.min(.7,run+.3*step(-.2,-.9,n.y)));
    if(o.material===m.leg||o.material===m.arm)f=blend(f,rust,.45*step(.58,.8,mid));
    return blend(blend(f,dust,lies*(1-run)),dust,Math.min(.92,low));
  });
}
/** Burnt centre of a dish. The group fires along its own Z. */
export function sootyDish(gun,m,r) {
  paintAll(gun,[m.dish,m.edge,m.bearing],K,p=>{
    const d=Math.hypot(p.x,p.y)/r,a=Math.atan2(p.x,p.y),n=.5+.5*Math.sin(a*9+2*Math.sin(a*4)),front=step(-.05,.12,p.z);
    const f=mix(1,mix(.1,.92,step(.14,.85+.5*n,d))**1.5,front);return [f,f*.98,f*.95];
  });
}

export function burntCoat(m) {
  m.char=metal('Charred steel',0x141313,.93,.1,1.2);m.char.userData.matter='recess';
  m.scorch=metal('Heat scorched steel',0x35302e,.7,.45,1.1);m.scorch.userData.matter='cast';
  m.copper=metal('Oxidised line',0x4a4038,.5,.48,1.1);m.gun=m.bearing;
  m.eye=metal('Burnt out optics',0x0b0a0a,.8,.05,0);m.focus=m.eye;
  for(const key of ['bare','bearing','under'])m[key].color.multiplyScalar(.45);
}
/** The end of a stilt that has snapped at the height Y, in millimetres. */
export function snapped(h,m,y,r,fine) {
  const n=fine?20:10;
  surface(h,m.leg,n,1,(u,v,i,j)=>{const a=u*tau,e=j?y+60+130*Math.abs(Math.sin(i*2.3+1)):y;return [r*(1+j*.12*Math.sin(i*1.7))*Math.sin(a),e,r*(1+j*.12*Math.sin(i*1.7))*Math.cos(a)];},{wrap:true});
  surface(h,m.char,n,1,(u,v,i,j)=>{const a=u*tau,e=j?y+60+130*Math.abs(Math.sin(i*2.3+1)):y;return [(r-9)*Math.sin(a),e,(r-9)*Math.cos(a)];},{wrap:true,reverse:true});
  cylinder(h,m.char,[0,y+6,0],r-9,10,'y',r-9,n);
  if(fine)for(let i=0;i<3;i++)tube(h,m.copper,[[30*i-30,y,20],[40*i-40,y+160,40*i],[90*i-110,y+240,110-60*i]],11,false,5,3);
}

/** The wreck: the ball on the ground between two folded legs in front and two
 * stilts behind that still stand, with their sleeves slid down. */
export const down={y:1.04,pitch:.2,roll:-.17};
export function crash(root,frame,m,c,mastPiece) {
  const fine=c.detail!=='light',key=k=>{let found;root.traverse(o=>{if(o.userData.motion?.key===k)found=o;});return found;};
  frame.position.set(0,down.y*K,0);frame.rotation.set(down.pitch,0,down.roll);
  root.updateWorldMatrix(true,true);
  const local=(o,p)=>o.worldToLocal(root.localToWorld(new Vector3(...p.map(n=>n*K)))).divideScalar(K).toArray();
  const set=(l,v)=>{
    const k=l.key;
    key('hip_'+k).rotation.y=v.yaw;key('arm_'+k).rotation.x=-v.lift;key('collar_'+k).rotation.x=v.lift-v.lean;
    key('stilt_'+k).position.y=-v.d*K;key('foot_'+k).rotation.x=v.foot??v.lean;
    key('brace_'+k).rotation.x=-v.brace;key('ram_'+k).position.z=v.ram*K;
  };
  for(const l of legs) {
    if(l.z<0){const v=reach(l,local(frame,[l.x*(l.x>0?3.1:3.5),0,l.x>0?-3.2:-2.6]));set(l,v);continue;}
    // Foot folded in under the ball, stump of the mast out in front.
    const lift=l.x>0?-.02:.16,lean=l.x>0?-1.36:-1.3,r=size.pin+size.arm*Math.cos(lift),y=size.low+size.arm*Math.sin(lift);
    const tr=r-size.collar*Math.sin(lean)-size.pin,ty=y+size.collar*Math.cos(lean)-size.high;
    set(l,{yaw:Math.atan2(l.x*(l.x>0?.75:1.05),1),lift,lean,d:1.35,foot:l.x>0?.25:.5,brace:Math.atan2(ty,tr),ram:Math.hypot(tr,ty)});
  }
  // The ball came down on the lower gun, which has broken off its neck.
  const low=key('lower_yaw');root.updateWorldMatrix(true,true);
  low.position.fromArray(local(frame,[-1.75,.47,1.55]).map(n=>n*K));low.rotation.set(-.35,-.9,1.15);
  key('upper_yaw').rotation.y=.8;key('upper_pitch').rotation.x=.42;
  // The torn off masts lie where they fell.
  for(const [x,z,a,t] of [[4.3,1.1,.5,.03],[-2.6,4.9,2.2,-.02]]) {
    const g=group(root,'Broken mast',[x*K,.17*K,z*K],[Math.PI/2+t,0,a]);mastPiece(g);
  }
  const hull=frame.getObjectByName('Ball hull'),o={metre:K,fine},depth=([x,y,z])=>size.ball-Math.hypot(x,y,z);
  const holes=[{at:[.52,.78,.55],r:[.62,.55,.66],turn:[.4,.6,0],seed:14,rough:.3},{at:[-.95,.15,-.72],r:[.36,.42,.4],turn:[0,.6,0],seed:23,rough:.3}];
  holes.forEach((q,i)=>{
    const h=hit(q),part=group(hull,'Torn opening'),edges=bite(hull,hull.children.filter(p=>p!==part),h,{...o,lips:[m.skin]});
    cavity(part,m.char,h,depth,o);curl(part,m,h,edges,{...o,peel:i?[0,-1,0]:[.2,1,-.1],size:i?.16:.26});
    if(fine)innards(part,m,h,{...o,out:q.at,along:[0,1,0],n:i?2:4,depth});
  });
  const burn=scorchOn([[.5,2.0,.6,1.7,[-.2,1,-.3],1.5],[-1,1.2,-.7,1.1,[0,1,-.2],1.4],[2.6,.6,2.2,1.1],[-2.4,.5,2.0,1.1],[-1.7,.5,1.6,.8]],.42);
  paintAll(root,[...paints(m)],K,p=>{const f=burn([p.x,p.y,p.z]),b=1-f;return [f*(1-.05*b),f,f*(1+.25*b)];});
  // Nothing is kept of what lies deeper than a hand in the ground.
  root.updateWorldMatrix(true,true);
  bite(root,[...root.children],{at:[0,0,0],r:[99,99,99],field:([,y])=>y+.13},{metre:K,lips:[],fine:false});
}
