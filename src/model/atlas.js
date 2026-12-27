import * as T from 'three';
import {potpack} from 'three/addons/libs/potpack.module.js';

// These charts belong to the exported mesh only. Project onto the plane
// with the greatest area. The two sides of each plane use separate
// charts, so even very thin components keep two distinct surfaces.
function projections(mesh,charts) {
  const g=mesh.geometry;
  const {array:pos}=g.attributes.position,idx=g.index.array;
  const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3();
  const output=[];
  for(const [first,end] of g.userData.ranges) {
    const slots=new Array(6);
    for(let i=first;i<end;i+=3) {
      const ia=idx[i],ib=idx[i+1],ic=idx[i+2];
      a.fromArray(pos,ia*3);
      b.fromArray(pos,ib*3).sub(a);
      c.fromArray(pos,ic*3).sub(a);
      b.cross(c);
      const x=Math.abs(b.x),y=Math.abs(b.y),z=Math.abs(b.z);
      if(x+y+z<1e-14) continue;
      const plane=x>y?(x>z?0:2):(y>z?1:2);
      const side=plane*2+(b.getComponent(plane)<0?1:0);
      if(!slots[side]) {
        const box={
          u:(plane+1)%3,v:(plane+2)%3,sign:side%2?-1:1,
          minU:Infinity,maxU:-Infinity,minV:Infinity,maxV:-Infinity,
          indices:[],weight:mesh.material.name==='Katarn visor'?2.9:
            mesh.name.startsWith('Helmet') && mesh.material.userData.armor?2.65:
            mesh.material.userData.armor?1.35:mesh.material.userData.enamel?1.20:
            mesh.material.userData.cloth?.62:mesh.material.userData.wear?.84:.46
        };
        output.push(box);
        charts.push(box);
        slots[side]=box;
      }
      const box=slots[side];
      box.indices.push(ia,ib,ic);
      for(let j=i;j<i+3;j++) {
        const u=pos[3*idx[j]+box.u],v=pos[3*idx[j]+box.v];
        box.minU=Math.min(u,box.minU); box.maxU=Math.max(u,box.maxU);
        box.minV=Math.min(v,box.minV); box.maxV=Math.max(v,box.maxV);
      }
    }
  }
  return output;
}

function unwrap(g,charts,size,pad) {
  const {position,normal}=g.attributes;
  const lookup=new Int32Array(position.count), count=charts.reduce((n,c)=>n+c.indices.length,0);
  const vertices=[],uv=[],tangents=[];
  const n=new T.Vector3(),tangent=new T.Vector3(),axisV=new T.Vector3();
  const index=new Uint32Array(count);
  let io=0;
  for(const chart of charts) {
    const {x,y,minU,maxU,minV,maxV,u,v,sign,indices,w,h}=chart;
    axisV.set(0,0,0).setComponent(v,1);
    const stride=w-2*pad-1, height=h-2*pad-1;
    const du=stride/(maxU-minU || 1),dv=height/(maxV-minV || 1);
    const limit=vertices.length;
    for(const i of indices) {
      if(lookup[i]<=limit) {
        const s=x+pad+.5+(position.array[i*3+u]-minU)*du;
        const t=y+pad+.5+(position.array[i*3+v]-minV)*dv;
        uv.push(s/size,t/size);
        // U follows the intersection of the smooth tangent plane with
        // constant V. Back-facing charts have the opposite handedness.
        // Every seam gets its own basis along with its own UV.
        n.fromBufferAttribute(normal,i).normalize();
        tangent.crossVectors(axisV,n).multiplyScalar(sign);
        if(tangent.lengthSq()<1e-12)tangent.set(0,0,0).setComponent(u,1).projectOnPlane(n);
        tangent.normalize();
        tangents.push(tangent.x,tangent.y,tangent.z,sign);
        lookup[i]=vertices.push(i);
      }
      index[io++]=lookup[i]-1;
    }
  }
  const geo=new T.BufferGeometry();
  // Skin weights and joint indices must follow every UV seam, including
  // duplicated vertices. glTF joint accessors must remain unsigned integers.
  for(const [name,old] of Object.entries(g.attributes)) {
    const k=old.itemSize;
    const array=new old.array.constructor(vertices.length*k);
    for(let i=0;i<vertices.length;i++) {
      const offset=vertices[i]*k;
      for(let j=0;j<k;j++) array[i*k+j]=old.array[offset+j];
    }
    geo.setAttribute(name,new T.BufferAttribute(array,k,old.normalized));
  }
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geo.setAttribute('tangent',new T.Float32BufferAttribute(tangents,4));
  geo.setIndex(new T.BufferAttribute(vertices.length<65535?new Uint16Array(index):index,1));
  tangentFrames(geo);
  return geo;
}

// The UV splits preserve handedness. At a pole or a nearly collapsed
// return, opposing edge tangents can cancel. Construct an orthogonal axis
// there and use this exact frame in the bake and in glTF.
function tangentFrames(geo) {
  geo.computeTangents();
  const {tangent,normal}=geo.attributes;
  const t=new T.Vector3(),n=new T.Vector3();
  for(let i=0;i<tangent.count;i++) {
    t.fromBufferAttribute(tangent,i);
    n.fromBufferAttribute(normal,i).normalize();
    t.addScaledVector(n,-n.dot(t));
    if(!(t.lengthSq()>1e-12)) {
      if(Math.abs(n.x)<.8)t.set(1,0,0);
      else t.set(0,1,0);
      t.addScaledVector(n,-n.dot(t));
    }
    t.normalize();
    tangent.setXYZW(i,t.x,t.y,t.z,tangent.getW(i)<0?-1:1);
  }
}

function pack(charts,size,pad,area) {
  // Even the smallest island needs three texel centers plus both gutters.
  if(charts.length*(2*pad+3)**2>size*size)return;
  let scale=size/Math.sqrt(area);
  for(let i=0;i<12;i++) {
    for(const c of charts) {
      c.w=2*pad+1+Math.max(2,Math.ceil(scale*c.weight*(c.maxU-c.minU)));
      c.h=2*pad+1+Math.max(2,Math.ceil(scale*c.weight*(c.maxV-c.minV)));
    }
    const bounds=potpack(charts);
    if(bounds.w<=size&&bounds.h<=size)return bounds;
    scale*=.99*size/Math.max(bounds.w,bounds.h);
  }
}

// Pack an atlas at roughly uniform texel density, with a higher allowance
// for the painted armor than for the black underlayer or hidden fasteners.
export function makeAtlas(batch,size) {
  const charts=[],parts=[];
  for(const mesh of batch.children) parts.push(projections(mesh,charts));
  const area=charts.reduce((a,c)=>a+(c.maxU-c.minU)*(c.maxV-c.minV)*c.weight**2,0);
  // On a dense vehicle the gutters alone can consume most of a phone
  // atlas. Retry at the original density with a narrower border before
  // unwrapping. The texture bake uses the same padding for dilation.
  let pad=size>=4096?5:3;
  let bounds=pack(charts,size,pad,area);
  while(!bounds&&pad>2)bounds=pack(charts,size,--pad,area);
  if(!bounds)throw new Error('The texture atlas does not fit.');
  batch.children.forEach((mesh,i)=>{
    const g=mesh.geometry;
    mesh.geometry=unwrap(g,parts[i],size,pad);
    g.dispose();
  });
  return {pad,charts:charts.length,coverage:bounds.fill*bounds.w*bounds.h/(size*size)};
}
