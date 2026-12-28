import {BufferAttribute,BufferGeometry,Group,Matrix4,Mesh,Quaternion,Vector3} from 'three';
import {batchModel} from '../model/batch.js';
import {physicalScale} from '../model/vehicleScale.js';

// Several conditions of one vehicle on one skeleton, with each part stored
// once. A part of a later state is shared when it matches a part on the same
// joint after one turn of that joint. That turn becomes part of the state's
// rest pose, so a settled or tilted hull still shares its plates. A shared
// part keeps the paint of the first state, so soot shows on changed parts.
const tolerance=.05;
const point=(a,i)=>new Vector3().fromBufferAttribute(a,i);

function read(subject,unit) {
  const batch=batchModel(subject.model,true,subject.rig);
  physicalScale(batch,subject.model.userData.dimensions,subject.rig);
  const {bones}=subject.rig,at=bones.map(b=>b.getWorldPosition(new Vector3()));
  const parts=[];
  for(const {geometry:g,material} of batch.children) {
    const {position:p,normal:n,skinIndex:si,skinWeight:sw,color}=g.attributes;
    g.userData.parts.forEach((part,k)=>{
      const count=part.end-part.first,joint=si.getX(part.first);
      const v=[],w=[];
      for(let i=part.first;i<part.end;i++) {
        if(si.getX(i)!==joint||sw.getX(i)<.999)throw Error('Flexible part on '+bones[joint].name);
        v.push(point(p,i).sub(at[joint]));
        w.push(point(n,i));
      }
      const [a,b]=g.userData.ranges[k];
      const index=Array.from(g.index.array.subarray(a,b),i=>i-part.first);
      parts.push({joint,count,v,n:w,index,material,relief:part.relief,cause:part.cause,flat:part.flat,
        color:color&&color.array.slice(part.first*3,part.end*3)});
    });
  }
  return {parts,at,bones,eps:tolerance*unit};
}

// A frame from three well separated vertices of a part.
function frame({v}) {
  const a=v[0];
  let b=a,c=a,far=0,wide=0;
  for(const q of v){const d=q.distanceToSquared(a);if(d>far){far=d;b=q;}}
  const x=b.clone().sub(a).normalize(),t=new Vector3();
  for(const q of v){const d=t.copy(q).sub(a).cross(x).lengthSq();if(d>wide){wide=d;c=q;}}
  if(far<1e-9||wide<1e-9)return;
  const z=x.clone().cross(t.copy(c).sub(a)).normalize();
  return new Matrix4().makeBasis(x,z.clone().cross(x),z);
}
const turnBetween=(from,to)=>{
  const a=frame(from),b=frame(to);
  return a&&b&&new Quaternion().setFromRotationMatrix(b.multiply(a.transpose())).normalize();
};
function matches(from,to,q,eps) {
  const p=new Vector3();
  return from.v.every((v,i)=>p.copy(v).applyQuaternion(q).distanceTo(to.v[i])<eps);
}
const label=p=>p.joint+'|'+p.count+'|'+p.index.length;

// `subjects` is a list of [name, riggedSubject]. Returns one batch in the
// first state's bind pose and in metres. `userData.states` on each mesh is a
// bit mask, lowest bit first. `poses` holds each state's local joints.
export function sharedStates(subjects) {
  const pool=[];
  let base;
  const poses={};
  subjects.forEach(([name,subject],s)=>{
    const {metersPerUnit}=subject.model.userData.dimensions;
    const state=read(subject,metersPerUnit),bit=1<<s,{bones,eps}=state;
    if(!base) {
      base=state;
      for(const part of state.parts)pool.push({...part,states:bit});
    } else if(bones.length!==base.bones.length||bones.some((b,i)=>b.name!==base.bones[i].name))
      throw Error(name+' has a different skeleton');
    const turns=bones.map(()=>null);
    if(s) {
      const known=new Map(),mine=bones.map(()=>[]);
      for(const p of pool){const k=label(p);if(!known.has(k))known.set(k,[]);known.get(k).push(p);}
      for(const p of state.parts)mine[p.joint].push(p);
      mine.forEach((parts,joint)=>{
        // Try no turn first, then the turns suggested by the largest parts.
        const tries=[new Quaternion()];
        for(const p of [...parts].sort((a,b)=>b.count-a.count).slice(0,14))
          for(const q of (known.get(label(p))||[]).slice(0,6)) {
            const turn=turnBetween(q,p);
            if(turn&&!tries.some(t=>t.angleTo(turn)<1e-4))tries.push(turn);
          }
        let best=[],score=-1;
        for(const turn of tries) {
          const used=new Set(),pairs=[];
          let total=0;
          for(const p of parts) {
            const hit=(known.get(label(p))||[]).find(q=>!used.has(q)&&matches(q,p,turn,eps));
            pairs.push([p,hit]);
            if(hit){used.add(hit);total+=p.index.length;}
          }
          if(total>score){score=total;best=pairs;turns[joint]=turn;}
        }
        // With nothing in common, turn with the parent joint.
        if(!score)turns[joint]=turns[bones.indexOf(bones[joint].parent)]??new Quaternion();
        const back=turns[joint].clone().invert();
        for(const [p,hit] of best) {
          if(hit)hit.states|=bit;
          else pool.push({...p,states:bit,v:p.v.map(v=>v.clone().applyQuaternion(back)),n:p.n.map(v=>v.clone().applyQuaternion(back))});
        }
      });
    }
    const world=[];
    poses[name]=bones.map((b,i)=>{
      const parent=bones.indexOf(b.parent);
      const q=turns[i]??new Quaternion();
      world[i]={q,p:state.at[i]};
      if(parent<0)return {p:state.at[i].toArray(),q:q.toArray()};
      const inverse=world[parent].q.clone().invert();
      return {p:state.at[i].clone().sub(world[parent].p).applyQuaternion(inverse).toArray(),q:inverse.multiply(q).toArray()};
    });
  });
  return {batch:draw(pool,base.at),rig:subjects[0][1].rig,poses,states:subjects.map(([name])=>name)};
}

// One mesh for each material and set of states.
function draw(pool,at) {
  const groups=new Map(),batch=new Group();
  for(const p of pool) {
    const key=p.states+' / '+p.material.name;
    if(!groups.has(key))groups.set(key,[]);
    groups.get(key).push(p);
  }
  for(const [name,parts] of groups) {
    const nv=parts.reduce((t,p)=>t+p.count,0),ni=parts.reduce((t,p)=>t+p.index.length,0);
    const position=new Float32Array(nv*3),normal=new Float32Array(nv*3),index=new Uint32Array(ni);
    const skinIndex=new Uint16Array(nv*4),skinWeight=new Float32Array(nv*4),color=parts[0].color&&new Float32Array(nv*3),ranges=[],spans=[];
    let vo=0,io=0;
    for(const p of parts) {
      ranges.push([io,io+p.index.length]);
      spans.push({first:vo,end:vo+p.count,relief:p.relief,cause:p.cause,flat:p.flat});
      if(color)color.set(p.color,vo*3);
      for(const i of p.index)index[io++]=vo+i;
      p.v.forEach((v,i)=>{
        v.clone().add(at[p.joint]).toArray(position,vo*3);
        p.n[i].toArray(normal,vo*3);
        skinIndex[vo*4]=p.joint;skinWeight[vo++*4]=1;
      });
    }
    const g=new BufferGeometry();
    g.setAttribute('position',new BufferAttribute(position,3)).setAttribute('normal',new BufferAttribute(normal,3));
    g.setAttribute('skinIndex',new BufferAttribute(skinIndex,4)).setAttribute('skinWeight',new BufferAttribute(skinWeight,4));
    if(color)g.setAttribute('color',new BufferAttribute(color,3));
    g.setIndex(new BufferAttribute(index,1));
    Object.assign(g.userData,{ranges,parts:spans});
    const mesh=new Mesh(g,parts[0].material);
    mesh.name=name;
    mesh.userData.states=parts[0].states;
    batch.add(mesh);
  }
  return batch;
}
