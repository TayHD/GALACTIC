import {UNIT} from './materials.js';

// The turntable fits every vehicle into the same display volume. Physical
// exports bake the inverse display scale into the vertices and joint offsets.
// A bone with non-unit scale would change the interpretation of its children.
export function displayScale(model,metersPerUnit,display=1,datum=[0,0,0]) {
  model.userData.dimensions={metersPerUnit,display,datum};
}

export function physicalScale(batch,dimensions,rig=null) {
  if(!dimensions)return ()=>{};
  const {metersPerUnit,display,datum}=dimensions;
  const factor=metersPerUnit/(display*UNIT);
  const origin=datum.map(x=>x*UNIT);
  batch.userData.metersPerUnit=metersPerUnit;
  for(const item of batch.children) {
    item.geometry.translate(...origin.map(x=>-x));
    item.geometry.scale(factor,factor,factor);
  }
  if(!rig)return ()=>{};
  const rest=rig.bones.map(b=>b.position.clone());
  for(const bone of rig.bones.slice(1)) {
    if(bone.parent===rig.bones[0])bone.position.sub({x:origin[0],y:origin[1],z:origin[2]});
    bone.position.multiplyScalar(factor);
  }
  rig.bones[0].updateMatrixWorld(true);
  return ()=>{
    rig.bones.forEach((b,i)=>b.position.copy(rest[i]));
    rig.bones[0].updateMatrixWorld(true);
  };
}
