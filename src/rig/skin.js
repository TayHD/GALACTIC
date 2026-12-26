import {Bone,Float32BufferAttribute,Matrix4,Quaternion,Skeleton,SkinnedMesh,Uint16BufferAttribute,Vector3} from 'three';
import {UNIT} from '../model/materials.js';

export const origin=o=>o.getWorldPosition(new Vector3()).divideScalar(UNIT);
export const xyz=(o,x=0,y=0,z=0)=>new Vector3(x,y,z).applyMatrix4(o.matrixWorld).divideScalar(UNIT);
export const children=(o,name)=>o.children.filter(c=>c.name===name);
export const child=(o,name)=>o.children.find(c=>c.name===name);
export const asPoint=p=>p.isObject3D?origin(p):p.isVector3?p.clone():new Vector3(...p);

export function smooth(x,start,end) {
  const t=Math.max(0,Math.min(1,(x-start)/(end-start)));
  return t*t*(3-2*t);
}

// Rules work in the sculpture's coordinates. Hard parts use a single joint,
// flexible seals use short blends, and a cable can follow a longer chain.
export const blend=(a,b,t)=>t<=.00001?a:t>=.99999?b:[a,1-t,b,t];
export function along(a,b,from,to,near=0,far=1) {
  const p=asPoint(from),d=asPoint(to).sub(p);
  d.divideScalar(Math.max(1e-9,d.lengthSq()));
  const base=d.dot(p);
  return v=>blend(a,b,smooth(v.dot(d)-base,near,far));
}
export function chain(names,points) {
  const joints=points.map(asPoint);
  const segments=joints.slice(1).map((next,i)=>{
    const start=joints[i],d=next.clone().sub(start);
    return {start,d,den:Math.max(1e-8,d.lengthSq())};
  });
  const delta=new Vector3();
  return p=>{
    let best=Infinity,index=0,f=0;
    for(let i=0;i<segments.length;i++) {
      const {start,d,den}=segments[i];
      delta.subVectors(p,start);
      const t=Math.max(0,Math.min(1,delta.dot(d)/den));
      const error=delta.addScaledVector(d,-t).lengthSq();
      if(error<best) { best=error;index=i;f=t; }
    }
    return blend(names[index],names[index+1],f);
  };
}

// The builder records independent world-space landmarks. Convert them to
// parent-relative transforms once, before computing inverse bind matrices.
export class Binding {
  constructor(model,profile) {
    model.updateWorldMatrix(true,true);
    this.model=model;
    this.profile=profile;
    this.bones=[];
    this.lookup=new Map();
    this.rules=new WeakMap();
    this.add('root',null,[0,0,0]);
  }
  add(name,parent,point,rotation) {
    if(!/^[a-z][a-z0-9_]*$/.test(name)||this.lookup.has(name))throw Error('Invalid joint '+name);
    if(this.bones.length&&!this.lookup.has(parent))throw Error('Unknown parent for '+name+' / '+parent);
    const bone=new Bone();
    bone.name=name;
    const p=asPoint(point).multiplyScalar(UNIT);
    const q=rotation?.isQuaternion?rotation.clone():new Quaternion(...(rotation||[])).normalize();
    const world=new Matrix4().makeRotationFromQuaternion(q).setPosition(p);
    const ancestor=this.lookup.get(parent)?.bone;
    if(ancestor) {
      ancestor.add(bone);
      world.premultiply(ancestor.matrixWorld.clone().invert());
    }
    world.decompose(bone.position,bone.quaternion,bone.scale);
    bone.scale.setScalar(1);
    bone.quaternion.normalize();
    bone.updateMatrixWorld(true);
    this.lookup.set(name,{bone,index:this.bones.length});
    this.bones.push(bone);
    return name;
  }
  attach(part,rule) {
    if(!part||!rule)throw Error('Invalid skin assignment '+this.profile+' / '+part?.name);
    this.rules.set(part,rule);
    return part;
  }
  bone(name) {
    const entry=this.lookup.get(name);
    if(!entry)throw Error('Missing '+name+' in '+this.profile);
    return entry.bone;
  }
  // Resolve at the original part, before the display renderer combines mesh
  // instances with the same material. No nearest-body guess for unmapped parts.
  assign(geometry,objects) {
    const pos=geometry.attributes.position;
    const indices=new Uint16BufferAttribute(new Uint16Array(4*pos.count),4);
    const weights=new Float32BufferAttribute(new Float32Array(4*pos.count),4);
    const p=new Vector3();
    const index=name=>{
      const entry=this.lookup.get(name);
      if(!entry)throw Error('Unknown influence '+name+' / '+this.profile);
      return entry.index;
    };
    let i=0;
    for(const object of objects) {
      let part=object;
      while(part&&!this.rules.has(part))part=part.parent;
      if(!part)throw Error('Unassigned '+object.parent.name+' / '+object.name);
      const rule=this.rules.get(part);
      const start=i,end=i+object.geometry.attributes.position.count;
      const rigid=typeof rule==='string'?index(rule):null;
      for(;i<end;i++) {
        if(rigid!==null) {
          indices.setX(i,rigid);
          weights.setX(i,1);
          continue;
        }
        const pairs=rule(p.fromBufferAttribute(pos,i).divideScalar(UNIT),object,i-start);
        if(typeof pairs==='string') {
          indices.setX(i,index(pairs));
          weights.setX(i,1);
          continue;
        }
        if(!pairs.length||pairs.length>8||pairs.length%2)throw Error('Expected 1–4 influences');
        // Keep the strongest influence first. At the ends of a fabric
        // blend the pelvis can drop out completely. A zero in the first
        // slot makes some importers interpret that vertex as unassigned.
        let sum=0,count=0;
        for(let j=0;j<pairs.length;j+=2) {
          const w=pairs[j+1];
          if(w<0||!Number.isFinite(w))throw Error('Invalid weight for '+pairs[j]);
          if(!w)continue;
          const bone=index(pairs[j]);
          let k=0;
          while(k<count&&indices.getComponent(i,k)!==bone)k++;
          if(k===count)count++;
          const weight=weights.getComponent(i,k)+w;
          while(k>0&&weight>weights.getComponent(i,k-1)) {
            indices.setComponent(i,k,indices.getComponent(i,k-1));
            weights.setComponent(i,k,weights.getComponent(i,k-1));
            k--;
          }
          indices.setComponent(i,k,bone);
          weights.setComponent(i,k,weight);
          sum+=w;
        }
        if(Math.abs(sum-1)>1e-5)throw Error('Weights do not sum to one for '+part.name);
        if(sum!==1)for(let k=0;k<count;k++)weights.setComponent(i,k,weights.getComponent(i,k)/sum);
      }
    }
    if(pos.count!==i)throw Error('Vertex count changed during skin assignment');
    geometry.setAttribute('skinIndex',indices);
    geometry.setAttribute('skinWeight',weights);
  }
  // Sibling meshes share one skeleton. The armature root stays at the origin
  // for root motion. Never parent a skinned mesh beneath a moving joint.
  skeleton() {
    this.bones[0].updateMatrixWorld(true);
    return new Skeleton(this.bones);
  }
  skin(batch) {
    const skeleton=this.skeleton();
    for(const item of [...batch.children]) {
      const mesh=new SkinnedMesh(item.geometry,item.material);
      mesh.name=item.name;
      mesh.bind(skeleton,new Matrix4());
      mesh.castShadow=mesh.receiveShadow=true;
      mesh.frustumCulled=false;
      batch.remove(item);
      batch.add(mesh);
    }
    batch.add(this.bones[0]);
    batch.updateMatrixWorld(true);
    skeleton.update();
    return skeleton;
  }
}
