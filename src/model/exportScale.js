import {Skeleton} from 'three';

// Vehicle display geometry fits the same studio as a trooper. When a
// measured scale exists, convert the baked copy to metres. Keep unit
// transforms on the root and every joint, including after FBX conversion.
export function scaleForExport(batch,rig,factor=1) {
  if(factor===1)return rig;
  if(!Number.isFinite(factor)||factor<=0)throw Error('Invalid physical scale');
  for(const mesh of batch.children)mesh.geometry.scale(factor,factor,factor);
  batch.userData.metresPerStudioMetre=factor;
  if(!rig)return;
  const bones=rig.bones.map(b=>b.clone(false));
  const copies=new Map(rig.bones.map((b,i)=>[b,bones[i]]));
  for(const bone of rig.bones) {
    const copy=copies.get(bone);
    copy.position.multiplyScalar(factor);
    copies.get(bone.parent)?.add(copy);
  }
  bones[0].updateMatrixWorld(true);
  return {bones,profile:rig.profile,skeleton:()=>new Skeleton(bones)};
}
