import assert from 'node:assert/strict';
import {poseBatch} from '../src/rig/pose.js';

// Inspect the actual skinned vertices. Report bounds per primary
// influence and the pairs of joints that share flexible surfaces.
export function inspectPose(subject,pose) {
  const {rig}=subject;
  const bind=rig.bones.map(b=>b.matrixWorld.clone());
  const batch=poseBatch(subject,pose);
  const bounds=rig.bones.map(()=>({minX:Infinity,maxX:-Infinity,minY:Infinity,maxY:-Infinity,
    minZ:Infinity,maxZ:-Infinity,count:0}));
  const blends=new Set();
  let count=0;
  for(const mesh of batch.children) {
    const {position:p,normal:n,skinIndex:ids,skinWeight:weights}=mesh.geometry.attributes;
    assert.equal(ids.count,p.count);
    assert.equal(weights.count,p.count);
    count+=p.count;
    for(let k=0;k<p.count;k++) {
      if(!Number.isFinite(p.getX(k)+p.getY(k)+p.getZ(k)+n.getX(k)+n.getY(k)+n.getZ(k))) {
        assert.fail(pose+' nonfinite vertex');
      }
      const first=ids.getX(k);
      let total=0;
      for(let slot=0;slot<4;slot++) {
        const w=weights.getComponent(k,slot),j=ids.getComponent(k,slot);
        if(!rig.bones[j]||!Number.isFinite(w)||w<0)assert.fail(pose+' invalid influence');
        if(w&&slot>0) {
          if(w>weights.getX(k))assert.fail(pose+' unsorted weights');
          const a=rig.bones[first],b=rig.bones[j];
          // Record a joint pair only once, even when the dominant influence
          // switches halfway along a cable.
          blends.add(a.parent===b?b.name+' '+a.name:a.name+' '+b.name);
        }
        total+=w;
      }
      if(Math.abs(total-1)>1e-6)assert.fail(pose+' weights do not sum to one');
      const entry=bounds[first];
      entry.count++;
      entry.minX=Math.min(entry.minX,p.getX(k));
      entry.maxX=Math.max(entry.maxX,p.getX(k));
      entry.minY=Math.min(entry.minY,p.getY(k));
      entry.maxY=Math.max(entry.maxY,p.getY(k));
      entry.minZ=Math.min(entry.minZ,p.getZ(k));
      entry.maxZ=Math.max(entry.maxZ,p.getZ(k));
    }
    mesh.geometry.dispose();
  }
  for(const [i,bone] of rig.bones.entries()) {
    assert.deepEqual(bone.matrixWorld,bind[i],pose+' modified '+bone.name+' bind');
  }
  const points=new Map(batch.userData.joints.map(({name,position})=>[name,position]));
  return {count,blends,at:name=>points.get(name),bounds:name=>bounds[rig.lookup.get(name).index]};
}
