import {Vector3} from 'three';

// The low AAT follows one approved art-direction view, not the older studies
// in tankMeasures.js. The view is a perspective picture from the front
// quarter, read by eye. It is not a model study and is not in this repository.
//
// CAMERA was fitted to twelve points of the picture, with this hull as the
// yardstick. The mean miss is about 2 % of the skirt. So a ratio here shows
// whether a part sits in the right place on this hull. It is no independent
// proof of the size of the hull. Metres, from the lower lip of the skirt.
const eye=new Vector3(-6.17,4.09,10.5),yaw=2.643,pitch=.202;
const ahead=new Vector3(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch));
const right=new Vector3(-Math.cos(yaw),0,Math.sin(yaw)),up=new Vector3().crossVectors(right,ahead);
const hover=.569;

export function lowTankChecks({model,exportScale}) {
  const see=p=>{
    const q=p.clone().multiplyScalar(exportScale);q.y-=hover;q.sub(eye);
    const d=q.dot(ahead);return [q.dot(right)/d,-q.dot(up)/d];
  };
  const box=(...parts)=>{
    const x=[],y=[],v=new Vector3();
    for(const part of parts)part.traverse(o=>{
      if(!o.isMesh)return;
      const p=o.geometry.attributes.position;
      for(let i=0;i<p.count;i++){const [a,b]=see(v.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld));x.push(a);y.push(b);}
    });
    const least=a=>a.reduce((m,n)=>Math.min(m,n)),most=a=>a.reduce((m,n)=>Math.max(m,n));
    const [l,r,t,b]=[least(x),most(x),least(y),most(y)];
    return {l,r,t,b,w:r-l,h:b-t,x:(l+r)/2,y:(t+b)/2};
  };
  const all=name=>model.getObjectsByProperty('name',name),one=name=>all(name)[0];
  const rows=[],skirt=box(one('Armored bow'));
  // TARGET is a share of the skirt as seen. SURE is how far the reading and
  // the camera may be out together, in points.
  const row=(label,value,target,sure)=>rows.push({label,value:100*value/skirt.w,target,spread:sure,study:'approvedView',unit:'% of skirt in view'});
  // The three near ports, counted from the bow.
  const port=all('Launch chamber').map(o=>box(o)).sort((a,b)=>b.x-a.x).slice(-3);
  row('First to second port',port[0].x-port[1].x,15.3,1.2);
  row('Second to third port',port[1].x-port[2].x,19,1.2);
  row('First port from the left end',port[0].x-skirt.l,61,2.5);
  // Steps along the gun lie on one line, so they are the surest readings.
  const gun=box(one('Long cannon'));
  row('Muzzle from the left end',gun.r-skirt.l,77.5,2.5);
  const made=(part,name)=>{
    const list=[];part.traverse(o=>{if(o.isMesh&&o.material.name===name)list.push(o);});
    return box(...list);
  },step=name=>made(one('Long cannon'),name);
  row('Yellow sleeve to muzzle',gun.r-step('Hull paint').r,18.9,1.5);
  row('Brown collar to muzzle',gun.r-step('Heat-browned collar').r,6.4,1);
  const block=made(one('Starboard repeater'),'Pale steel block');
  row('Side block width',block.w,6.9,1.2);
  row('Side block height',block.h,5.9,1.2);
  const head=one('Rotating gun platform'),skip=['Main cannon','Command hatch','Aerial','Cupola ring','Tail pod'];
  row('Turret height',box(...head.children.filter(o=>!skip.includes(o.name))).h,9.6,1.2);
  row('Cupola ring width',box(one('Cupola ring')).w,13.7,1.5);
  row('Nose dome width',made(one('Pilot dome'),'Hull paint').w,12.3,1.2);
  return {unit:'% of skirt in view',rows};
}
