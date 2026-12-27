import {Box3,Vector3} from 'three';

// Sample the assembled, visible parts in the frame used by a model
// study. Read marker positions after local rotations and mirroring.
export function vehicleViews(model,label,extent) {
  const frame=model.getObjectByName(label);
  const inverse=frame.matrixWorld.clone().invert();
  const parts=name=>frame.getObjectsByProperty('name',name);
  const at=(item,x=0,y=0,z=0)=>new Vector3(x,y,z).applyMatrix4(item.matrixWorld).applyMatrix4(inverse);
  const pos=(name,...p)=>at(parts(name)[0],...p);
  const one=(name,index=0)=>extent(parts(name)[index],undefined,frame);
  const box=(name,ignore)=>parts(name).reduce((b,o)=>b.union(extent(o,ignore,frame)),new Box3());
  const gap=(name,key='x')=>{
    const coords=parts(name).map(o=>at(o)[key]);
    return Math.max(...coords)-Math.min(...coords);
  };
  const size=name=>box(name).getSize(new Vector3());
  const rows=[];
  const scale=(base,pixels,study,unit)=> (label,value,distance,error)=>{
    const target=+(100*distance/pixels).toFixed(2);
    const spread=+(100*error/pixels).toFixed(2);
    rows.push({label,value:100*value/base,target,spread,study,unit});
  };
  // [azimuth, elevation, pixels per unit, projected origin, principal
  // point, focal length in pixels, camera roll]. The optical center can
  // fall outside a crop. For a parallel projection the focal length is infinite.
  const camera=(study,view,origin,[a,b,k,cx,cy,u,v,f=Infinity,roll=0])=>{
    return (label,point,x,y,tolerance=6)=>{
      const p=point.clone().sub(origin);
      const q=p.x*Math.sin(a)+p.z*Math.cos(a);
      const depth=1-k*(p.y*Math.sin(b)+q*Math.cos(b))/f;
      const r=u+(cx-u+k*(p.x*Math.cos(a)-p.z*Math.sin(a)))/depth;
      const t=v+(cy-v+k*(q*Math.sin(b)-p.y*Math.cos(b)))/depth;
      const dx=cx-x+(r-cx)*Math.cos(roll)-(t-cy)*Math.sin(roll);
      const dy=cy-y+(r-cx)*Math.sin(roll)+(t-cy)*Math.cos(roll);
      rows.push({label,value:Math.hypot(dx,dy),target:0,spread:tolerance,study,
        unit:'px from reference · '+view});
    };
  };
  return {frame,parts,at,box,one,pos,size,gap,scale,rows,camera};
}
