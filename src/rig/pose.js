import {Matrix4,Quaternion,Skeleton,Vector3} from 'three';
import {batchModel} from '../model/batch.js';
import {stance} from './stance.js';

const radians=Math.PI/180;
const position=bone=>bone.getWorldPosition(new Vector3());
const orientation=bone=>bone.getWorldQuaternion(new Quaternion());

// Pose in the current component frame so the same test works with the
// opposite bone rolls of the left and right sides of a Mannequin.
export function controls(rig) {
  function rotate(name,delta) {
    const bone=rig.bone(name);
    const parent=bone.parent?orientation(bone.parent):new Quaternion();
    bone.quaternion.premultiply(parent.clone().invert().multiply(delta).multiply(parent)).normalize();
    bone.updateMatrixWorld(true);
  }
  function turn(name,axis,degrees) {
    rotate(name,new Quaternion().setFromAxisAngle(new Vector3(...axis).normalize(),degrees*radians));
  }
  function aim(name,next,direction) {
    const from=position(rig.bone(next)).sub(position(rig.bone(name))).normalize();
    rotate(name,new Quaternion().setFromUnitVectors(from,new Vector3(...direction).normalize()));
  }
  function track(name,local,toward) {
    const joint=rig.bone(name);
    const from=local.clone().normalize().applyQuaternion(orientation(joint));
    const to=position(rig.bone(toward)).sub(position(joint)).normalize();
    rotate(name,new Quaternion().setFromUnitVectors(from,to));
  }
  return {turn,aim,track};
}

// The other leg carries him: left and right change places.
export function mirrored({shift:[x,y,z],turns}) {
  const other=name=>name.endsWith('_l')?name.slice(0,-1)+'r':name.endsWith('_r')?name.slice(0,-1)+'l':name;
  return {shift:[-x,y,z],turns:Object.fromEntries(Object.entries(turns).map(([name,[i,j,k,w]])=>[other(name),[i,-j,-k,w]]))};
}
// Lay a stance over a rig in its bind pose. The parents come first in the list.
export function layStance(rig,{shift,turns}=stance) {
  const rest=new Map(Object.keys(turns).map(name=>[name,orientation(rig.bone(name))]));
  const pelvis=rig.bone('pelvis');
  pelvis.position.copy(pelvis.parent.worldToLocal(position(pelvis).add(new Vector3(...shift))));
  pelvis.updateMatrixWorld(true);
  for(const {name} of rig.bones) {
    if(!turns[name])continue;
    const bone=rig.bone(name),world=new Quaternion(...turns[name]).multiply(rest.get(name));
    bone.quaternion.copy(orientation(bone.parent).invert().multiply(world)).normalize();
    bone.updateMatrixWorld(true);
  }
}

export function testBiped(rig,pose) {
  if(pose==='ease')return layStance(rig);
  const {turn,aim}=controls(rig);
  const stride=pose==='step';
  if(stride) {
    aim('thigh_l','calf_l',[.08,-.52,.85]);
    aim('calf_l','foot_l',[.045,-.89,-.45]);
    turn('foot_l',[1,0,0],-30);
  }
  turn('spine_03',[0,1,0],stride?-12:11);
  turn('spine_04',[1,0,0],stride?6:1);
  turn('head',[0,1,0],stride?34:-41);
  aim('upperarm_l','lowerarm_l',stride?[.26,-.95,-.28]:[.87,.06,.46]);
  aim('lowerarm_l','hand_l',stride?[.04,-.65,.58]:[.17,.95,.29]);
  aim('upperarm_r','lowerarm_r',stride?[-.53,-.77,.52]:[-.59,-.69,.46]);
  aim('lowerarm_r','hand_r',stride?[.52,.53,.67]:[.24,-.08,.96]);
  const axis=position(rig.bone('index_01_r')).sub(position(rig.bone('pinky_01_r'))).normalize().toArray();
  for(const finger of ['index','middle','ring','pinky']) {
    for(const [part,angle] of [['01',44],['02',58],['03',22]])turn(finger+'_'+part+'_r',axis,angle);
  }
  turn('thumb_02_r',axis,16);
}

// Freeze a check pose for the static studio renderer. This uses the same
// skin attributes and inverse bind transforms as the downloadable GLB.
// The neutral subject, selection and export pose stay independent.
export function poseBatch({model,rig},pose='bind') {
  const batch=batchModel(model,false,rig);
  const skeleton=new Skeleton(rig.bones);
  const state=rig.bones.map(b=>[b.position.clone(),b.quaternion.clone()]);
  try {
    if(pose!=='bind') {
      if(rig.testPose)rig.testPose(pose);
      else testBiped(rig,pose);
    }
    rig.bones[0].updateMatrixWorld(true);
    batch.userData.joints=rig.bones.map(b=>({
      name:b.name,parent:b.parent?.name,position:position(b),
      link:rig.overlayLinks?.get(b.name)
    }));
    if(pose==='bind')return batch;
    const offsets=rig.bones.map((b,i)=>new Matrix4().multiplyMatrices(b.matrixWorld,skeleton.boneInverses[i]));
    const matrix=new Matrix4(),v=new Vector3();
    for(const mesh of batch.children) {
      const {position:pos,normal,skinWeight,skinIndex}=mesh.geometry.attributes;
      for(let i=0;i<pos.count;i++) {
        const j=i*4;
        const influence=skinWeight.array;
        matrix.copy(offsets[skinIndex.array[j]]);
        if(influence[j]!==1) {
          matrix.multiplyScalar(influence[j]);
          for(let k=1;k<4;k++) {
            const w=influence[j+k];
            if(!w)continue;
            const b=offsets[skinIndex.array[j+k]].elements;
            for(let n=0;n<16;n++)matrix.elements[n]+=w*b[n];
          }
        }
        v.fromBufferAttribute(pos,i).applyMatrix4(matrix);
        pos.setXYZ(i,v.x,v.y,v.z);
        v.fromBufferAttribute(normal,i).transformDirection(matrix);
        normal.setXYZ(i,v.x,v.y,v.z);
      }
    }
    return batch;
  } finally {
    rig.bones.forEach((b,i)=>{
      b.position.copy(state[i][0]);
      b.quaternion.copy(state[i][1]);
    });
    rig.bones[0].updateMatrixWorld(true);
    skeleton.dispose();
  }
}
