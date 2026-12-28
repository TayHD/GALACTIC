import {BufferGeometry,Float32BufferAttribute,IcosahedronGeometry,Vector3} from 'three';
import {group,mesh,tau} from '../../model/geometry.js';
import {metal} from '../../machines/hardware.js';
import {levels} from './kit.js';

// The ray field is a separate mesh with its own origin on the ground, so
// the game can raise, tint, break or drop it without touching the generator.
export const domeRadius=5000;
export const wallSize=[6400,2500];

// Hexagon cells of a geodesic sphere, clipped to the ground plane.
function domeCells(split) {
  const ico=new IcosahedronGeometry(1,split),{position}=ico.attributes,cells=new Map();
  const key=v=>v.toArray().map(n=>Math.round(n*1e4)).join();
  for(let i=0;i<position.count;i+=3){
    const v=[0,1,2].map(j=>new Vector3().fromBufferAttribute(position,i+j).normalize());
    const mid=v[0].clone().add(v[1]).add(v[2]).normalize();
    for(const p of v){
      const id=key(p);
      if(!cells.has(id))cells.set(id,{p,ring:[]});
      cells.get(id).ring.push(mid);
    }
  }
  ico.dispose();
  const out=[];
  for(const {p,ring} of cells.values()){
    if(!ring.some(v=>v.y>.012))continue;
    const x=new Vector3(0,1,0).cross(p);
    if(x.lengthSq()<1e-6)x.set(1,0,0);
    x.normalize();
    const y=p.clone().cross(x);
    ring.sort((a,b)=>Math.atan2(a.dot(y),a.dot(x))-Math.atan2(b.dot(y),b.dot(x)));
    const flat=v=>v.y>=0?v.clone():new Vector3(v.x,0,v.z).normalize();
    const corners=ring.map(flat);
    const center=corners.reduce((a,v)=>a.add(v),new Vector3()).normalize();
    out.push({center,normal:center.clone(),corners});
  }
  return out.sort((a,b)=>a.center.y-b.center.y||a.center.x-b.center.x);
}

// A free-standing screen bent on a wide arc, 6.4 m across the ground.
function wallCells(size=430) {
  const [w,h]=wallSize,R=7000,out=[];
  const place=(x,y)=>new Vector3(R*Math.sin(x/R),y,R*Math.cos(x/R)-R);
  const dx=size*1.5,dy=size*Math.sqrt(3);
  for(let i=-Math.ceil(w/2/dx);i<=Math.ceil(w/2/dx);i++)for(let j=-1;j<=Math.ceil(h/dy);j++){
    const x=i*dx,y=(j+(i&1?.5:0))*dy;
    const corners=Array.from({length:6},(_,q)=>[x+size*Math.cos(q*tau/6),y+size*Math.sin(q*tau/6)])
      .map(([a,b])=>[Math.max(-w/2,Math.min(w/2,a)),Math.max(0,Math.min(h,b))]);
    const area=corners.reduce((s,[a,b],q)=>{const [c,d]=corners[(q+1)%6];return s+a*d-c*b;},0)/2;
    if(area<size*size*.2)continue;
    const c=corners.reduce(([a,b],[u,v])=>[a+u/6,b+v/6],[0,0]);
    out.push({center:place(...c),normal:new Vector3(Math.sin(c[0]/R),0,Math.cos(c[0]/R)),corners:corners.map(p=>place(...p))});
  }
  return out;
}

function sheet(g,mat,name,p,n) {
  if(!p.length)return;
  const geo=new BufferGeometry().setAttribute('position',new Float32BufferAttribute(p,3))
    .setAttribute('normal',new Float32BufferAttribute(n,3));
  const o=mesh(g,geo,mat);
  o.name=name;o.castShadow=o.receiveShadow=false;
}

export function shieldField(g,m,c) {
  const lod=Math.max(0,levels.indexOf(c.detail)),state=c.state??'work',dome=c.shape!=='wall';
  const film=(name,color,opacity,emissive,level)=>{
    const mat=metal(name,color,.2,.05,0,emissive);
    Object.assign(mat,{transparent:true,opacity,depthWrite:false,emissiveIntensity:level});
    return mat;
  };
  const tired=state==='hurt';
  // The charge rises from the ground: the foot is bright and dense, the
  // crown is thin enough to look through from above.
  const films={
    pane:film('Ray field glass',0x2d7fd0,tired?.08:.1,0x1160b4,.4),
    live:film('Charged ray field',0x3f93dc,tired?.13:.2,0x1a70c4,.6),
    foot:film('Ray field foot',0x8fd2fb,.78,0x3aa6f4,1.5),
    web:film('Ray field lattice',0x58b4f2,.5,0x2090ec,1.1),
    crown:film('Ray field crown',0x4a9fe0,.3,0x1a78cc,.75),
    glow:film('Ground glow',0x3f93dc,.24,0x1a70c4,.7),
    burn:film('Failing lattice',0xe89a4a,.62,0xe06a14,1.3)
  };
  const R=dome?domeRadius:1;
  const cells=(dome?domeCells(5):wallCells()).map((cell,i)=>({...cell,i}));
  const top=dome?1:wallSize[1];
  const strike=dome?new Vector3(.52,.62,.59).normalize():new Vector3(1150,1500,-90);
  const carrier=group(g,dome?'Shield dome':'Shield wall');
  const lists=Object.fromEntries(Object.keys(films).map(k=>[k,[[],[]]]));
  const drawn=new Set();
  const push=(list,v,n)=>{list[0].push(v.x,v.y,v.z);list[1].push(n.x,n.y,n.z);};
  const noise=i=>{const v=Math.sin(i*91.7+13.1)*4375.5;return v-Math.floor(v);};
  for(const cell of cells){
    const {center,normal,corners,i}=cell,h=center.y/top;
    let scale=1,edge=h<.24?'foot':h<.66?'web':'crown',shift=null;
    // Half of a line. The neighbour draws the other half.
    let half=[.042,.03,.022][h<.24?0:h<.66?1:2]*(lod===3?1.5:lod===2?1.15:1);
    if(state==='build'){
      // The field closes from the ground up.
      if(h>.72)continue;
      if(h>.36){if(noise(i)<(h-.36)*2)continue;scale=1-(h-.36)*1.4;half=.06;}
    }
    if(state==='hurt'){
      const d=dome?center.angleTo(strike)*domeRadius:center.distanceTo(strike);
      if(d<(dome?1700:640))continue;
      if(d<(dome?2700:1250)){edge='burn';scale=.93;half=.06;}
      else if(noise(i)>.93){scale=.7;half=.06;}
    }
    if(state==='wreck'){
      // Collapsed field. A few fading cells drop to the ground.
      if(noise(i)>(dome?.17:.4))continue;
      scale=.35+.4*noise(i+7);
      const low=(.05+.34*noise(i+3)**2)*(dome?domeRadius:1600);
      shift=low-center.y*R;edge='burn';half=.07;
    }
    const at=(v,s,lift=0)=>{
      const p=center.clone().lerp(v,s);
      if(dome)p.normalize();
      p.multiplyScalar(R).addScaledVector(normal,lift);
      if(shift!==null)p.y+=shift;
      p.y=Math.max(0,p.y);
      return p;
    };
    const n=(p)=>dome&&shift===null?p.clone().normalize():normal;
    const face=(list,a,b,d)=>{for(const p of [a,b,d])push(list,p,n(p));};
    const strip=(list,a,b,s,t,lift)=>{
      const q=[at(a,s,lift),at(b,s,lift),at(a,t,lift),at(b,t,lift)];
      face(list,q[0],q[2],q[1]);face(list,q[1],q[2],q[3]);
    };
    const list=lists[edge],inner=scale-half;
    const sheetOf=lists[state!=='wreck'&&(h<.12||noise(i+31)>.8)?'live':'pane'];
    for(let j=0;j<corners.length;j++){
      const a=corners[j],b=corners[(j+1)%corners.length];
      if(a.distanceTo(b)<1e-5*(dome?1:1e4))continue;
      // Near levels curve each cell. The far one is a flat fan.
      const steps=[6,1,1,1][lod];
      for(let s=0;s<steps;s++){
        const lo=inner*s/steps,hi=inner*(s+1)/steps;
        if(lod>1){if(j&&j<corners.length-1)face(sheetOf,at(corners[0],hi),at(a,hi),at(b,hi));}
        else if(s===0)face(sheetOf,at(a,0),at(a,hi),at(b,hi));
        else strip(sheetOf,a,b,lo,hi,0);
      }
      if(lod<2||scale<1){if(lod<3||state!=='wreck'||j%2===0)strip(list,a,b,inner,scale,lod<2?9:0);}
      else {
        // Farther away one cell draws the whole line of each shared edge.
        const id=a.clone().add(b).toArray().map(v=>Math.round(v*(dome?1e3:1))).join();
        if(!drawn.has(id)&&!(lod===3&&dome&&h>(state==='hurt'?.7:.9))){drawn.add(id);strip(list,a,b,scale-half*2,scale,0);}
      }
      if(lod===0)strip(list,a,b,inner,scale,-9);
    }
  }
  // The bright line where the field meets the ground.
  if(state!=='wreck'){
    const count=[96,56,40,28][lod],up=new Vector3(0,1,0);
    const line=(t,r)=>{
      if(dome)return new Vector3(Math.sin(t*tau)*(domeRadius+r),7,Math.cos(t*tau)*(domeRadius+r));
      const a=(t-.5)*wallSize[0]/7000;
      return new Vector3(Math.sin(a)*(7000+r),7,Math.cos(a)*(7000+r)-7000);
    };
    const ring=(list,r0,r1)=>{
      for(let i=0;i<count;i++){
        const [a,b,p,q]=[line(i/count,r0),line((i+1)/count,r0),line(i/count,r1),line((i+1)/count,r1)];
        for(const v of [a,p,b,b,p,q])push(list,v,up);
      }
    };
    ring(lists.foot,-30,45);
    // A soft spill of light on the soil, inside the field only.
    if(lod<3){ring(lists.glow,-210,-30);ring(lists.glow,-420,-30);}
  }
  const names={pane:'Ray field',live:'Charged cells',foot:'Ground line',web:'Hexagon lattice',
    crown:'Crown lattice',glow:'Ground glow',burn:'Failing lattice'};
  for(const k of Object.keys(films))sheet(carrier,films[k],names[k],...lists[k]);
}
