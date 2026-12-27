import {Matrix4,Quaternion,Vector3} from 'three';
import {createMachine} from '../machines/index.js';
import {UNIT} from '../model/materials.js';
import {dock,outlet,tankScale} from '../props/fluidTank.js';
import {hosePath} from '../props/hose.js';
import {Binding,chain,xyz} from './skin.js';
import {orientation} from './manipulator.js';

export function fluidTankProfile({line}) {
  const poses=[['bind','Bind pose']];
  if(line==='hose')poses.push(['flow','Turn valve'],['lift','Lift probe']);
  else poses.push(['pull','Pull cap'],line==='sealed'?['open','Park cap']:['sealed','Refit cap']);
  return {name:'Transfer tank',build:rigTank,poses,
    hint:'The cap parks on the upper boss. Fit the hose to the lower outlet. The valve turns around the end hub. Lift the pick-up vertically out of the drum.'};
}

// Preserve the ferrule directions and the distance between neighboring
// joints. Project the inner links back to their rest lengths from both
// ends after moving the pick-up. Only the inspection pose uses this solve.
function raise(rest,height) {
  const n=rest.length-1,p=rest.map((v,i)=>{
    const t=Math.min(1,Math.max(0,(i-1)/(n-2)));
    return v.clone().add(new Vector3(0,height*t*t*(3-2*t),0));
  });
  function project(i,j) {
    p[i].sub(p[j]).setLength(rest[i].distanceTo(rest[j])).add(p[j]);
  }
  for(let step=0;step<96;step++) {
    for(let i=2;i<=n-2;i++)project(i,i-1);
    for(let i=n-2;i>=2;i--)project(i,i+1);
  }
  return p;
}

// Local Y follows the centerline. The hose never points straight ahead,
// so the projected Z axis gives a continuous roll frame over the bend.
function tangent(points,i) {
  const a=points[Math.max(0,i-1)],b=points[Math.min(i+1,points.length-1)];
  const y=b.clone().sub(a).normalize();
  const x=y.clone().cross(new Vector3(0,0,1)).normalize();
  const z=x.clone().cross(y);
  return new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(x,y,z));
}

function bindHose(rig,root,tank) {
  const get=name=>root.getObjectByName(name);
  const receiver=get('Receiving drum'),probe=get('Pick-up');
  rig.attach(receiver,rig.add('receiver','root',receiver));
  rig.attach(get('Supply fitting'),tank);
  const rest=hosePath().getSpacedPoints(16).map(v=>xyz(root,v.x,v.y,v.z));
  const names=[];
  for(const [i,p] of rest.entries()){
    const name='hose_'+String(i+1).padStart(2,'0');
    names.push(rig.add(name,names.at(-1)||tank,p,tangent(rest,i)));
  }
  rig.attach(get('Transfer line'),chain(names,rest));
  rig.attach(probe,rig.add('probe',names.at(-1),probe,orientation(probe)));
  return ()=>{
    const next=raise(rest,92*tankScale);
    for(const [i,name] of names.entries()){
      const bone=rig.bone(name),parent=bone.parent;
      bone.position.copy(next[i]).multiplyScalar(UNIT);
      parent.worldToLocal(bone.position);
      parent.getWorldQuaternion(bone.quaternion).invert().multiply(tangent(next,i));
      bone.updateMatrixWorld(true);
    }
  };
}

function rigTank(config) {
  const unit=createMachine(config);
  const {model,head:body,weapon:cap}=unit;
  const wheel=body.getObjectByName('Valve wheel');
  const rig=new Binding(model,fluidTankProfile(config).name);
  const tank=rig.add('reservoir','root',body);
  rig.attach(body,tank);
  rig.attach(wheel,rig.add('valve',tank,wheel,orientation(wheel)));
  rig.attach(cap,rig.add('dust_cap',tank,cap,orientation(cap)));
  const lift=config.line==='hose'?bindHose(rig,body.parent,tank):null;
  rig.testPose=pose=>{
    if(pose==='bind')return;
    if(pose==='lift')lift();
    if(pose==='flow')rig.bone('valve').rotateZ(Math.PI/2);
    const plug=rig.bone('dust_cap');
    if(pose==='pull')plug.position.x-=50*UNIT*tankScale;
    if(pose==='sealed'||pose==='open')plug.position.y=(pose==='open'?dock:outlet)[1]*UNIT*tankScale;
    rig.bones[0].updateMatrixWorld(true);
  };
  return {...unit,rig};
}
