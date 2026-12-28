import {Matrix4,Quaternion,Vector3} from 'three';

// Motion of the OG-9 homing spider droid. Everything here is a plain function
// of the way walked or of a time. Nothing is stored, so two machines that ask
// for the same moment see the same droid. Metres, +Y up, +Z forward, +X left.
//
// A leg is a tall stilt in a collar. The hip turns about the upright pin, one
// load arm carries the collar, the brace above it is a ram, the stilt slides
// in the collar and the foot is a ball joint.
export const size={
  height:3.2,ball:1.225,
  hip:[1.62,0,.34],pin:.25,low:-.28,high:.22,
  arm:2.19,lift:24*Math.PI/180,offset:.26,collar:.5,
  // Collar ahead of its hip on the ground plan, and the lean of the stilt.
  out:[1.44,2.06],lean:8*Math.PI/180
};
export const legs=['fl','fr','bl','br'].map(key=>({key,x:key[1]==='l'?1:-1,z:key[0]==='f'?1:-1}));
export const guns={upper:{p:[0,1.9,-.02],muzzle:.62,pitch:[-.35,1.35],yaw:Math.PI},lower:{p:[0,-1.88,.05],muzzle:.95,pitch:[-.9,.6],yaw:2.3}};

const heading=leg=>Math.atan2(leg.x*size.out[0],leg.z*size.out[1]);
const collarPin=lift=>[size.pin+size.arm*Math.cos(lift),size.low+size.arm*Math.sin(lift)];
const rest=(()=>{const [r,y]=collarPin(size.lift),drop=size.height+y;
  // Stilt length that puts the foot on level ground at the given lean.
  const d=(drop+size.offset*Math.sin(size.lean))/Math.cos(size.lean);
  return {d,r:r+d*Math.sin(size.lean)+size.offset*Math.cos(size.lean)};})();
/** Foot of a standing leg in the frame of the body, whose origin is the ball. */
export const footing=leg=>{const a=heading(leg);return [leg.x*size.hip[0]+rest.r*Math.sin(a),-size.height,leg.z*size.hip[2]+rest.r*Math.cos(a)];};

/** Joint values that put the foot of LEG at P, in the frame of the body. */
export function reach(leg,p) {
  const x=p[0]-leg.x*size.hip[0],z=p[2]-leg.z*size.hip[2],r=Math.hypot(x,z);
  // The arm rises with the foot, so that the stilt keeps most of its length.
  const lift=Math.min(1.05,Math.max(-.12,size.lift+.62*Math.asin(Math.max(-.9,Math.min(.9,(p[1]+size.height)/size.arm)))));
  const [cr,cy]=collarPin(lift),u=r-cr,v=p[1]-cy,d=Math.sqrt(Math.max(.04,u*u+v*v-size.offset**2));
  const lean=Math.atan2(u,-v)-Math.atan2(size.offset,d);
  // Upper pin of the collar, seen from the upper pin of the hip.
  const tr=cr+size.collar*-Math.sin(lean)-size.pin,ty=cy+size.collar*Math.cos(lean)-size.high;
  return {yaw:Math.atan2(x,z),lift,lean,d,brace:Math.atan2(ty,tr),ram:Math.hypot(tr,ty)};
}
export const bind=Object.fromEntries(legs.map(leg=>[leg.key,reach(leg,footing(leg))]));

// --- Walk ---------------------------------------------------------------------
// One foot at a time, rear before front, with a moment on all four in between.
export const gait={stride:2.6,swing:.2,rise:.85,order:{bl:0,fl:.25,br:.5,fr:.75}};
const soft=t=>t*t*(3-2*t),clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
const at=(pose,[x,,z])=>{const s=Math.sin(pose.yaw),c=Math.cos(pose.yaw);return [pose.x+c*x+s*z,pose.z-s*x+c*z];};

/** WAY is the distance walked, plus about 3 m for each radian turned on the
 * spot. PATH(way) gives {x, z, yaw}. GROUND(x, z) gives the height there. */
export function footfall(leg,way,path,ground) {
  const t=way/gait.stride-gait.order[leg.key],n=Math.floor(t),k=t-n;
  // The foot lands where the body will be halfway through its stand.
  const spot=i=>{const mid=(i+gait.order[leg.key]+gait.swing+(1-gait.swing)/2)*gait.stride,pose=path(mid),[x,z]=at(pose,footing(leg));return {x,z,y:ground(x,z),yaw:pose.yaw};};
  const to=spot(n);
  if(k>=gait.swing)return {...to,air:0};
  const from=spot(n-1),q=soft(k/gait.swing),turn=Math.atan2(Math.sin(to.yaw-from.yaw),Math.cos(to.yaw-from.yaw));
  const up=Math.sin(Math.PI*k/gait.swing),m=(a,b)=>a+(b-a)*q;
  return {x:m(from.x,to.x),z:m(from.z,to.z),y:m(from.y,to.y)+up**.8*(gait.rise+.35*Math.abs(to.y-from.y)),yaw:from.yaw+turn*q,air:up};
}
/** The nearest way at which all four feet stand. Stop there. */
export const settled=way=>{const q=gait.stride/4,gap=(gait.swing+.25)/2*gait.stride;return Math.round((way-gap)/q)*q+gap;};

/** Where the body is: the frame that carries the hips. */
export function carriage(way,path,ground,push=null) {
  const pose=path(way),feet=Object.fromEntries(legs.map(l=>[l.key,footfall(l,way,path,ground)]));
  // Height and tilt follow the feet that stand. A lifted one counts where it lands.
  const y=l=>{const f=feet[l.key];return f.y-(f.air?f.air**.8*gait.rise:0);};
  let mean=0,pitch=0,roll=0,side=0,ahead=0;
  for(const l of legs) {
    const h=y(l),[x,,z]=footing(l);mean+=h/4;pitch+=h*Math.sign(z)/4/Math.abs(z);roll+=h*Math.sign(x)/4/Math.abs(x);
    // It leans away from the foot in the air.
    side-=l.x*.11*feet[l.key].air;ahead-=l.z*.07*feet[l.key].air;
  }
  const bob=.045*Math.cos(way/gait.stride*8*Math.PI);
  const q=new Quaternion().setFromAxisAngle(new Vector3(0,1,0),pose.yaw)
    .multiply(new Quaternion().setFromAxisAngle(new Vector3(1,0,0),-pitch*.75+(push?.pitch??0)))
    .multiply(new Quaternion().setFromAxisAngle(new Vector3(0,0,1),roll*.75-side*.12+(push?.roll??0)));
  const [x,z]=at(pose,[side+(push?.x??0),0,ahead+(push?.z??0)]);
  return {p:new Vector3(x,mean+size.height+bob+(push?.y??0),z),q,feet,yaw:pose.yaw};
}

/** What a heavy hit does after T seconds. FROM is the bearing it came from, in
 * the frame of the droid. The feet stay where they stand. */
export function stagger(t,from=0,force=1) {
  if(t<0||t>3.2)return {x:0,y:0,z:0,pitch:0,roll:0};
  const kick=Math.exp(-2.1*t)*Math.sin(Math.min(Math.PI/2,t*14))*Math.cos(Math.max(0,t-.11)*4.6)*force,sag=Math.exp(-1.5*t)*(1-Math.exp(-9*t))*force;
  return {x:-Math.sin(from)*.42*kick,z:-Math.cos(from)*.42*kick,y:-.34*sag,pitch:-Math.cos(from)*.13*kick,roll:Math.sin(from)*.13*kick};
}

// --- Laser ---------------------------------------------------------------------
export const laser={charge:1.15,beam:.7,cool:1.4};
/** State T seconds after the trigger: glow of the dish 0 to 1, beam 0 to 1, kick. */
export function shot(t) {
  const {charge,beam,cool}=laser,b=t-charge;
  if(t<0||t>charge+beam+cool)return {glow:0,beam:0,kick:0};
  if(b<0)return {glow:(t/charge)**2.2,beam:0,kick:0};
  if(b<beam)return {glow:1,beam:Math.min(1,b/.05,(beam-b)/.12),kick:.05*Math.exp(-3*b)};
  return {glow:Math.exp(-3.2*(b-beam)),beam:0,kick:.05*Math.exp(-3*beam)*Math.exp(-6*(b-beam))};
}
/** Yaw and pitch of a gun toward TARGET, a point in the frame of the walk. */
export function aim(name,body,target) {
  const g=guns[name],v=new Vector3(...target).sub(body.p).applyQuaternion(body.q.clone().invert()).sub(new Vector3(...g.p));
  const yaw=clamp(Math.atan2(v.x,v.z),-g.yaw,g.yaw),pitch=clamp(Math.atan2(v.y,Math.hypot(v.x,v.z)),...g.pitch);
  return {yaw,pitch};
}

// --- Skeleton ------------------------------------------------------------------
const X=new Vector3(1,0,0),Y=new Vector3(0,1,0),one=new Vector3(1,1,1);
const T=(p,axis,a)=>new Matrix4().compose(new Vector3(...p),axis?new Quaternion().setFromAxisAngle(axis,a):new Quaternion(),one);
// World matrix of each joint, with the parent before the child.
function frames(body,joints,aims,feet) {
  const out={root:new Matrix4(),body:new Matrix4().compose(body.p,body.q,one)},put=(name,parent,m)=>out[name]=out[parent].clone().multiply(m);
  for(const [name,g] of Object.entries(guns)) {
    const a=aims?.[name]??{yaw:0,pitch:0};
    put(name+'_yaw','body',T(g.p,Y,a.yaw));put(name+'_pitch',name+'_yaw',T([0,0,0],X,-a.pitch));
  }
  for(const l of legs) {
    const k=l.key,j=joints[k];
    put('hip_'+k,'body',T([l.x*size.hip[0],size.hip[1],l.z*size.hip[2]],Y,j.yaw));
    put('arm_'+k,'hip_'+k,T([0,size.low,size.pin],X,-j.lift));
    put('collar_'+k,'arm_'+k,T([0,0,size.arm],X,j.lift-j.lean));
    put('stilt_'+k,'collar_'+k,T([0,-j.d,size.offset]));
    put('foot_'+k,'stilt_'+k,T([0,0,0],X,j.lean));
    put('brace_'+k,'hip_'+k,T([0,size.high,size.pin],X,-j.brace));
    put('ram_'+k,'brace_'+k,T([0,0,j.ram]));
    if(feet){const p=new Vector3().setFromMatrixPosition(out['foot_'+k]);out['foot_'+k]=new Matrix4().compose(p,new Quaternion().setFromAxisAngle(Y,feet[k].yaw+heading(l)),one);}
  }
  return out;
}
export const parents=Object.fromEntries([['body','root'],...Object.keys(guns).flatMap(n=>[[n+'_yaw','body'],[n+'_pitch',n+'_yaw']]),
  ...legs.flatMap(({key:k})=>[['hip_'+k,'body'],['arm_'+k,'hip_'+k],['collar_'+k,'arm_'+k],['stilt_'+k,'collar_'+k],['foot_'+k,'stilt_'+k],['brace_'+k,'hip_'+k],['ram_'+k,'brace_'+k]])]);
const home=frames({p:new Vector3(0,size.height,0),q:new Quaternion()},bind);

/** Local position and quaternion of every joint, for a skeleton whose joints
 * have no turn of their own at rest. That is how the model is exported. */
export function skeleton(body,{aims,feet=body.feet}={}) {
  const back=new Matrix4().compose(body.p,body.q,one).invert(),joints={};
  for(const l of legs){const f=feet[l.key];joints[l.key]=reach(l,new Vector3(f.x,f.y,f.z).applyMatrix4(back).toArray());}
  const now=frames(body,joints,aims,feet),world={},out={};
  const turn=m=>new Quaternion().setFromRotationMatrix(m);
  for(const name in now)world[name]=new Matrix4().compose(new Vector3().setFromMatrixPosition(now[name]),turn(now[name]).multiply(turn(home[name]).invert()),one);
  for(const [name,parent] of Object.entries(parents)) {
    const m=world[parent].clone().invert().multiply(world[name]),p=new Vector3(),q=new Quaternion();m.decompose(p,q,new Vector3());
    out[name]={p:p.toArray(),q:q.toArray()};
  }
  return {joints:out,world,legs:joints};
}
