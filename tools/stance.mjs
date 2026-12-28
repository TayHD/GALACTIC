// Writes src/rig/stance.js, the standing pose of a man without a rifle.
//   node tools/stance.mjs
// The body is set up here in meters: weight over the left leg, the right one
// loose. What is stored is the turn of each joint away from the bind pose.
import {writeFileSync} from 'node:fs';
import {Quaternion,Vector3} from 'three';
import {configuration} from '../src/armory/catalog.js';
import {UNIT} from '../src/model/materials.js';
import {riggedSubject} from '../src/rig/index.js';
import {controls} from '../src/rig/pose.js';

const v=(...p)=>new Vector3(...p);
const {rig}=riggedSubject({...configuration('p1'),weapon:'unarmed'});
const {turn,aim}=controls(rig),bone=name=>rig.bone(name);
const at=name=>bone(name).getWorldPosition(v()),facing=name=>bone(name).getWorldQuaternion(new Quaternion());
rig.bones[0].updateMatrixWorld(true);
const names=rig.bones.map(b=>b.name).filter(n=>!/^(root|ik_|interaction|center)/.test(n));
const bind=Object.fromEntries(names.map(n=>[n,facing(n)])),rest=at('pelvis');
const face=(name,q)=>{
  const b=bone(name);
  b.quaternion.copy(b.parent.getWorldQuaternion(new Quaternion()).invert().multiply(q)).normalize();
  b.updateMatrixWorld(true);
};

// The hips go over the left foot and rise on that side.
const shift=v(.058,-.011,.004);
bone('pelvis').position.copy(bone('pelvis').parent.worldToLocal(rest.clone().add(shift)));
bone('pelvis').updateMatrixWorld(true);
turn('pelvis',[0,0,1],3.6);
turn('pelvis',[0,1,0],-4);

// Both soles are flat on the ground. Knees point along the feet.
for(const [s,ankle,out] of [['l',v(.092,0,-.022),3],['r',v(-.138,0,.052),-14]]) {
  ankle.y=.0824;
  const hip=at('thigh_'+s),knee=at('calf_'+s),foot=at('foot_'+s);
  const a=hip.distanceTo(knee),b=knee.distanceTo(foot),line=ankle.clone().sub(hip),d=Math.min(line.length(),(a+b)*.9995);
  line.normalize();
  const yaw=(out+(s==='l'?5:-5))*Math.PI/180,front=v(Math.sin(yaw),0,Math.cos(yaw));
  front.addScaledVector(line,-front.dot(line)).normalize();
  const along=(a*a+d*d-b*b)/(2*d),bend=hip.clone().addScaledVector(line,along).addScaledVector(front,Math.sqrt(Math.max(0,a*a-along*along)));
  aim('thigh_'+s,'calf_'+s,bend.sub(hip).toArray());
  aim('calf_'+s,'foot_'+s,ankle.clone().sub(at('calf_'+s)).toArray());
  const flat=new Quaternion().setFromAxisAngle(v(0,1,0),out*Math.PI/180);
  for(const part of ['foot_','ball_'])face(part+s,flat.clone().multiply(bind[part+s]));
}
// The chest leans back over the middle and the head stays level.
turn('spine_01',[0,0,1],-3.4);
turn('spine_02',[0,0,1],-2);
turn('spine_03',[0,1,0],3);
turn('spine_04',[1,0,0],1.5);
face('neck_01',new Quaternion().setFromAxisAngle(v(0,0,1),-.01).multiply(bind.neck_01));
face('neck_02',bind.neck_02.clone());
face('head',new Quaternion().setFromAxisAngle(v(0,1,0),.05).multiply(bind.head));
// Arms hang outside vest, belt cases and pouches.
for(const [s,m,upper,fore] of [['l',1,[.40,-.92,-.05],[-.02,-.98,.2]],['r',-1,[.44,-.90,-.02],[.0,-.95,.3]]]) {
  turn('clavicle_'+s,[0,0,1],-m*2);
  aim('upperarm_'+s,'lowerarm_'+s,[m*upper[0],upper[1],upper[2]]);
  aim('lowerarm_'+s,'hand_'+s,[m*fore[0],fore[1],fore[2]]);
  // Turn the forearm in until the palm looks at the thigh.
  const across=at('index_01_'+s).sub(at('pinky_01_'+s)),down=at('hand_'+s).sub(at('lowerarm_'+s)).normalize();
  across.addScaledVector(down,-across.dot(down)).normalize();
  const want=v(-m*.45,0,1).addScaledVector(down,m*.45*down.x-down.z).normalize();
  const angle=Math.atan2(across.clone().cross(want).dot(down),across.dot(want));
  turn('hand_'+s,down.toArray(),angle*180/Math.PI*.5);
  turn('lowerarm_'+s,down.toArray(),angle*180/Math.PI*.5);
  const hinge=at('index_01_'+s).sub(at('pinky_01_'+s)).normalize().toArray();
  for(const [i,finger] of ['index','middle','ring','pinky'].entries())
    for(const [part,angle] of [['01',12+3*i],['02',22+3*i],['03',14]])turn(finger+'_'+part+'_'+s,hinge,m*-angle);
}
const round=x=>+x.toFixed(5)||0;
const turns=names.map(n=>{
  const q=facing(n).multiply(bind[n].clone().invert()).normalize();
  if(q.w<0)q.set(-q.x,-q.y,-q.z,-q.w);
  return '    '+n+': ['+q.toArray().map(round).join(',')+']';
});
writeFileSync(new URL('../src/rig/stance.js',import.meta.url),`// Written by tools/stance.mjs. Do not edit by hand.
// A man at ease without a rifle: feet together, weight on his left leg. Each
// joint has its turn (XYZW) away from the bind pose in the frame of the whole
// man, +Y up, +Z ahead, +X his left. So the axes of a skeleton do not matter:
//   world turn = facing * turn * world turn of that joint in the bind pose
// Go from the pelvis outward. \`shift\` moves the pelvis from its bind place, m.
export const stance={
  shift: [${shift.toArray().map(round).join(',')}],
  turns: {
${turns.join(',\n')}
  }
};
`);
