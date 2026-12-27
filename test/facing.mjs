import {Box3,Matrix3,Sphere,Vector3} from 'three';

// Find parts whose shading normals point into the model. The studio lights
// both sides of a face, so an inside-out part looks right there. A baked
// export takes its exposure from the normal and shades that part too dark.
//
// Look at the model from all around. At each pixel the nearest opaque face
// is the one a player sees. Its normal must point toward the viewer. Thin
// sheets show their backs from some angles, so count over every view.
const golden=2.399963229728653;
export function facingAway(model,{views=26,size=300,share=.0004,limit=.6}={}) {
  model.updateMatrixWorld(true);
  const parts=[],bounds=new Box3(),v=new Vector3(),m=new Matrix3();
  model.traverseVisible(o=>{
    if(!o.isMesh||o.material.transparent)return;
    const {position,normal}=o.geometry.attributes,index=o.geometry.index;
    const p=new Float32Array(position.count*3),n=new Float32Array(position.count*3);
    m.getNormalMatrix(o.matrixWorld);
    for(let i=0;i<position.count;i++) {
      v.fromBufferAttribute(position,i).applyMatrix4(o.matrixWorld).toArray(p,i*3);
      bounds.expandByPoint(v);
      v.fromBufferAttribute(normal,i).applyMatrix3(m).normalize().toArray(n,i*3);
    }
    parts.push({o,p,n,index:index?.array,count:index?index.count:position.count,seen:0,away:0,q:new Float32Array(p.length)});
  });
  const {center,radius}=bounds.getBoundingSphere(new Sphere());
  const scale=(size-4)/2/radius,mid=size/2;
  const depth=new Float32Array(size*size),owner=new Int32Array(size*size),back=new Uint8Array(size*size);
  const eye=new Vector3(),right=new Vector3(),up=new Vector3();
  let total=0;
  for(let k=0;k<views;k++) {
    const y=1-(2*k+1)/views,r=Math.sqrt(1-y*y);
    eye.set(r*Math.cos(k*golden),y,r*Math.sin(k*golden));
    right.set(eye.z,0,-eye.x).normalize();
    up.crossVectors(eye,right);
    depth.fill(-Infinity);
    owner.fill(-1);
    const project=(axis,p,i)=>axis.x*(p[i]-center.x)+axis.y*(p[i+1]-center.y)+axis.z*(p[i+2]-center.z);
    for(const [id,{p,n,q,index,count}] of parts.entries()) {
      for(let i=0;i<p.length;i+=3) {
        q[i]=mid+scale*project(right,p,i);
        q[i+1]=mid+scale*project(up,p,i);
        q[i+2]=project(eye,p,i);
      }
      for(let t=0;t<count;t+=3) {
        const a=3*(index?index[t]:t),b=3*(index?index[t+1]:t+1),c=3*(index?index[t+2]:t+2);
        const ax=q[a],ay=q[a+1],ux=q[b]-ax,uy=q[b+1]-ay,wx=q[c]-ax,wy=q[c+1]-ay;
        const area=ux*wy-uy*wx;
        if(Math.abs(area)<1e-4)continue;
        const x0=Math.ceil(ax+Math.min(0,ux,wx)),x1=Math.floor(ax+Math.max(0,ux,wx));
        const y0=Math.ceil(ay+Math.min(0,uy,wy)),y1=Math.floor(ay+Math.max(0,uy,wy));
        if(x0>x1||y0>y1)continue;
        const side=(n[a]+n[b]+n[c])*eye.x+(n[a+1]+n[b+1]+n[c+1])*eye.y+(n[a+2]+n[b+2]+n[c+2])*eye.z<0?1:0;
        for(let py=y0;py<=y1;py++)for(let px=x0;px<=x1;px++) {
          const s=((px-ax)*wy-(py-ay)*wx)/area,u=(ux*(py-ay)-uy*(px-ax))/area;
          if(s<0||u<0||s+u>1)continue;
          const z=q[a+2]+s*(q[b+2]-q[a+2])+u*(q[c+2]-q[a+2]),j=py*size+px;
          if(z<=depth[j])continue;
          depth[j]=z;
          owner[j]=id;
          back[j]=side;
        }
      }
    }
    for(let j=0;j<owner.length;j++)if(owner[j]>=0) {
      const part=parts[owner[j]];
      total++;
      part.seen++;
      part.away+=back[j];
    }
  }
  // Mirrored halves and repeated fittings share a name and one fault.
  const faults=new Map();
  for(const {o,seen,away} of parts) {
    if(seen<total*share||away<seen*limit)continue;
    const name=o.parent.name+' / '+o.material.name;
    faults.set(name,(faults.get(name)??0)+seen/total);
  }
  return faults;
}
