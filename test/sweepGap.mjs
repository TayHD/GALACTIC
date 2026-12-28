import {Matrix4,Vector3} from 'three';

// Clear height between a turning turret and the hull below it. The hull gives
// a map of its highest points and the posed part a map of its lowest ones.
// Both are drawn from the real triangles on a 2 cm grid.
const C=.02,W=500,O=-5;
const inside=(o,a)=>{for(;o;o=o.parent)if(o===a)return true;return false;};

function triangles(root,skip,origin,k) {
  const out=[],v=new Vector3(),shift=new Matrix4().makeTranslation(...origin.toArray().map(n=>-n));
  root.traverse(o=>{
    if(!o.isMesh||skip.some(s=>inside(o,s)))return;
    const p=o.geometry.attributes.position,m=shift.clone().multiply(o.matrixWorld),at=[];
    for(let i=0;i<p.count;i++)at.push(v.fromBufferAttribute(p,i).applyMatrix4(m).multiplyScalar(k).toArray());
    for(const i of o.geometry.index?.array??at.keys())out.push(at[i]);
  });
  return out;
}

function draw(list,map,sign) {
  const put=(x,z,y)=>{if(x>=0&&z>=0&&x<W&&z<W&&y*sign>map[z*W+x]*sign)map[z*W+x]=y;};
  for(let i=0;i<list.length;i+=3) {
    const t=list.slice(i,i+3).map(([x,y,z])=>[(x-O)/C,y,(z-O)/C]),[a,b,c]=t;
    for(let e=0;e<3;e++) {
      const p=t[e],q=t[(e+1)%3],n=Math.ceil(Math.max(Math.abs(p[0]-q[0]),Math.abs(p[2]-q[2])))+1;
      for(let j=0;j<=n;j++) {const w=j/n;put(Math.round(p[0]+(q[0]-p[0])*w),Math.round(p[2]+(q[2]-p[2])*w),p[1]+(q[1]-p[1])*w);}
    }
    const d=(b[0]-a[0])*(c[2]-a[2])-(b[2]-a[2])*(c[0]-a[0]);
    if(Math.abs(d)<1e-6)continue;
    const range=k=>[Math.ceil(Math.min(a[k],b[k],c[k])),Math.max(a[k],b[k],c[k])],[x0,x1]=range(0),[z0,z1]=range(2);
    for(let z=z0;z<=z1;z++)for(let x=x0;x<=x1;x++) {
      const u=((x-a[0])*(c[2]-a[2])-(z-a[2])*(c[0]-a[0]))/d,w=((b[0]-a[0])*(z-a[2])-(b[2]-a[2])*(x-a[0]))/d;
      if(u>=0&&w>=0&&u+w<=1)put(x,z,a[1]+u*(b[1]-a[1])+w*(c[1]-a[1]));
    }
  }
}

/** Smallest gap in metres. A positive pitch lowers the gun. */
export function sweepGap({model,head,weapon,exportScale:k}) {
  model.updateMatrixWorld(true);
  const pin=new Vector3().setFromMatrixPosition(head.matrixWorld),axle=new Vector3().setFromMatrixPosition(weapon.matrixWorld);
  const deck=triangles(head,[weapon],pin,k),gun=triangles(weapon,[],axle,k),top=new Float64Array(W*W).fill(-1e3);
  draw(triangles(model,[head],new Vector3(),k),top,1);
  const base=pin.clone().multiplyScalar(k),arm=axle.clone().sub(pin).multiplyScalar(k);
  return (part,yaw,pitch=0)=>{
    const low=new Float64Array(W*W).fill(1e3),[c,s,cp,sp]=[Math.cos(yaw),Math.sin(yaw),Math.cos(pitch),Math.sin(pitch)];
    draw((part==='gun'?gun:deck).map(([x,y,z])=>{
      if(part==='gun')[x,y,z]=[x+arm.x,y*cp-z*sp+arm.y,y*sp+z*cp+arm.z];
      return [x*c+z*s+base.x,y+base.y,z*c-x*s+base.z];
    }),low,-1);
    let gap=1e3;
    for(let i=0;i<low.length;i++)if(top[i]>-1e3&&low[i]<1e3)gap=Math.min(gap,low[i]-top[i]);
    return gap;
  };
}
