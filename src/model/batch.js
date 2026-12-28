import * as T from 'three';
import {causeOf,reliefOf} from './matter.js';

// The source model keeps every part editable. A second, static draw list
// groups surfaces by material, avoiding a WebGL draw call per fastener.
export function batchModel(root,byPart=false,binding=null) {
  const byMaterial=new Map();
  const handheld=new Set();

  const batch=new T.Group();
  batch.name=root.name;

  root.updateWorldMatrix(true,true);
  root.traverseVisible(o=>{
    if(!o.isMesh) return;
    let top=o;
    while(top.parent!==root) top=top.parent;
    if(!byPart&&top.userData.handheld)handheld.add(o);
    const key=byPart&&!binding?top.name+' / '+o.material.name:o.material.name;
    if(!byMaterial.has(key)) byMaterial.set(key,[]);
    byMaterial.get(key).push(o);
  });
  for(const [key,objects] of byMaterial) {
    let nv=0,ni=0;
    for(const o of objects) {
      const g=o.geometry;
      nv+=g.attributes.position.count;
      ni+=g.index?.count??g.attributes.position.count;
    }
    const pos=new T.BufferAttribute(new Float32Array(nv*3),3);
    const norm=new T.BufferAttribute(new Float32Array(nv*3),3);
    const coords=new T.BufferAttribute(new Float32Array(nv*4),4);
    const margins=new T.BufferAttribute(new Float32Array(nv*2),2);
    const sides=new T.BufferAttribute(new Float32Array(nv*4),4);
    // Paint may carry a color factor on its vertices. Others stay at one.
    const tints=objects[0].material.vertexColors?new T.BufferAttribute(new Float32Array(nv*3).fill(1),3):null;
    const index=nv>65535?new Uint32Array(ni):new Uint16Array(ni);
    const v=new T.Vector3(), matrix=new T.Matrix3();
    const transform=new T.Matrix4();
    const regions={'Body armor':2,'Pauldron':3,'Upper arm':4,'Forearm':5,'Dorsal glove plate':6,
      'Thigh':7,'Knee':8,'Greave':9,'Boot':10,'Equipment belt':11,'Hip protection':12,
      'Reinforced cuirass':2,'Katarn shoulder':3,'Katarn backpack':13};
    let vo=0,io=0;
    const ranges=[],parts=[],equipment=[];
    for(const obj of objects) {
      const {position,normal}=obj.geometry.attributes;
      let anchor=obj.parent;
      while(anchor!==root && !regions[anchor.name] && !anchor.name.startsWith('Helmet •')) anchor=anchor.parent;
      const region=regions[anchor.name]??(anchor===root?0:1);
      const cut=obj.geometry.attributes.cut;
      const half=obj.geometry.userData.box;
      if(tints&&obj.geometry.attributes.tint)tints.array.set(obj.geometry.attributes.tint.array,vo*3);
      transform.copy(anchor.matrixWorld).invert().multiply(obj.matrixWorld);
      const idx=obj.geometry.index;
      const flip=obj.matrixWorld.determinant()<0;
      matrix.getNormalMatrix(obj.matrixWorld);
      for(let j=0;j<position.count;j++) {
        v.fromBufferAttribute(position,j).applyMatrix4(transform);
        coords.setXYZW(vo+j,v.x,v.y,v.z,region);
        if(half) {
          margins.setXY(vo+j,half[0],half[1]);
          sides.setXYZW(vo+j,position.getX(j),position.getY(j),position.getZ(j),half[2]);
        } else if(cut) margins.setXY(vo+j,cut.getX(j),cut.getY(j));
        else margins.setXY(vo+j,32,32);
        v.fromBufferAttribute(position,j).applyMatrix4(obj.matrixWorld);
        pos.setXYZ(vo+j,v.x,v.y,v.z);
        v.fromBufferAttribute(normal,j).applyNormalMatrix(matrix);
        norm.setXYZ(vo+j,v.x,v.y,v.z);
      }
      const count=idx?idx.count:position.count;
      if(byPart) {
        ranges.push([io,io+count]);
        parts.push({first:vo,end:vo+position.count,relief:reliefOf(obj),cause:causeOf(obj,root),flat:!!obj.userData.flat});
      }
      for(let j=0;j<count;j+=3) {
        const a=idx?idx.getX(j):j;
        const b=idx?idx.getX(j+1):j+1;
        const c=idx?idx.getX(j+2):j+2;
        index[io++]=vo+a;
        index[io++]=vo+(flip?c:b);
        index[io++]=vo+(flip?b:c);
      }
      if(handheld.has(obj)) {
        const last=equipment.at(-1);
        if(last?.[1]===vo)last[1]+=position.count;
        else equipment.push([vo,vo+position.count]);
      }
      vo+=position.count;
    }
    const geo=new T.BufferGeometry().setAttribute('position',pos).setAttribute('normal',norm);
    geo.setAttribute('stencil',coords).setAttribute('margin',margins).setAttribute('boxEdge',sides);
    if(tints)geo.setAttribute('color',tints);
    geo.setIndex(new T.BufferAttribute(index,1));
    if(binding)binding.assign(geo,objects);
    if(byPart) Object.assign(geo.userData,{ranges,parts});
    // Keep only the ranges for framing the actual handheld geometry.
    // Each one is a view onto an existing vertex buffer.
    if(equipment.length) {
      const pieces=batch.userData.handheld??=[];
      for(const [first,end] of equipment) {
        const array=pos.array.subarray(first*3,end*3);
        pieces.push(array);
      }
    }
    const mesh=new T.Mesh(geo,objects[0].material);
    mesh.name=key;
    mesh.castShadow=true;
    mesh.receiveShadow=true;
    batch.add(mesh);
  }

  return batch;
}
