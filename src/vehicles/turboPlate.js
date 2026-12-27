import {ExtrudeGeometry,Matrix4,Path,Shape,Vector2,BufferAttribute} from 'three';
import {V,group,mesh,panel,box,tau,mix} from '../model/geometry.js';
import {bar} from '../machines/hardware.js';
import {chine} from './chassis.js';

// Repeatable scatter for torn edges. The same build always exports the same
// mesh, so a wreck has a stable vertex count for its detail levels.
export const noise=(i,k=0)=>{const n=Math.sin(i*12.9898+k*78.233)*43758.5453;return n-Math.floor(n);};

// A flat sheet with true openings and a return on every cut edge.
// Plates bolted to the frame leave out the hidden back. Those faces have
// no light, so a distant detail level would drag black across the armor.
export function sheet(g,mat,outline,holes,thickness,bevel=1.2,pos,rot,backed=true){
  const shape=new Shape(outline.map(p=>new Vector2(...p)));
  for(const hole of holes)shape.holes.push(new Path(hole.map(p=>new Vector2(...p))));
  const geo=new ExtrudeGeometry(shape,{depth:thickness,bevelEnabled:bevel>0,bevelSize:-.01,bevelThickness:bevel,bevelSegments:1,steps:1});
  geo.translate(0,0,-thickness/2);
  const {position:v,normal:n}=geo.attributes,edge=new BufferAttribute(new Float32Array(2*v.count),2);
  const d=thickness*.5+bevel;
  for(let i=0;i<v.count;i++){
    const face=Math.abs(n.getZ(i))>.999;
    edge.setXY(i,face?32:d-v.getZ(i),face?32:d+v.getZ(i));
  }
  geo.setAttribute('cut',edge);
  // The face floats 3 mm over its return. Sharing corner positions would
  // let a decimator blend the two normals and smear light over flat armor.
  for(let i=0;i<v.count;i+=3)if([0,1,2].every(k=>n.getZ(i+k)>.999))for(let k=0;k<3;k++)v.setZ(i+k,v.getZ(i+k)+.2);
  if(!backed){
    const back=-thickness/2+.01,index=[];
    for(let i=0;i<v.count;i+=3)if([0,1,2].some(k=>v.getZ(i+k)>back))index.push(i,i+1,i+2);
    geo.setIndex(index);
    // Compact so unused corners don't reach the exported buffers.
    const open=geo.toNonIndexed();
    return mesh(g,open,mat,pos,rot);
  }
  return mesh(g,geo,mat,pos,rot);
}
// A raised field on a larger plate. It has no back and keeps its own face.
export const inset=(g,mat,outline,thickness,bevel=1.2,pos,rot)=>{
  const area=outline.reduce((n,[x,y],i)=>{const [a,b]=outline[(i+1)%outline.length];return n+x*b-a*y;},0);
  return sheet(g,mat,area<0?outline.toReversed():outline,[],thickness,bevel,pos,rot,false);
};
export const rect=(x0,x1,y0,y1)=>[[x0,y0],[x1,y0],[x1,y1],[x0,y1]];

// Local +Z is outward. Corners run around the plate from the lower left.
export function facet(g,name,corners,out){
  const [a,b,c,d]=corners.map(p=>V(...p));
  const center=a.clone().add(b).add(c).add(d).multiplyScalar(.25);
  const x=b.clone().sub(a).add(c).sub(d).normalize();
  const z=x.clone().cross(d.clone().sub(a).add(c).sub(b)).normalize();
  if(z.dot(V(...out))<0){z.negate();x.negate();}
  const y=z.clone().cross(x);
  const h=group(g,name,center.toArray());
  h.quaternion.setFromRotationMatrix(new Matrix4().makeBasis(x,y,z));
  const points=[a,b,c,d].map(p=>{p.sub(center);return [p.dot(x),p.dot(y)];});
  const area=points.reduce((s,p,i)=>s+p[0]*points[(i+1)%4][1]-p[1]*points[(i+1)%4][0],0);
  if(area<0)points.reverse();
  return {h,points};
}
const shrink=(points,gap)=>points.map(([x,y])=>{
  const r=Math.hypot(x,y);
  return [x-x/r*gap*1.4,y-y/r*gap*1.4];
});

// Ragged rim with the metal peeled out along it.
export function breach(h,m,{x=0,y=0,r=40,seed=1,flat=.8},thickness=9){
  const n=13,rim=[];
  // The pocket behind the skin is burnt out and crossed by one bent frame.
  const pocket=Array.from({length:14},(_,i)=>[x+Math.cos(tau*i/14)*r*1.2,y+Math.sin(tau*i/14)*r*1.04]);
  sheet(h,m.voids,pocket,[],2,0,[0,0,-15],undefined,false);
  bar(h,m.char,[x-r*.9,y-r*.3,-9],[x+r*.8,y+r*.42,-5],9,7,.7);
  for(let i=0;i<n;i++){
    const a=tau*i/n,q=r*mix(.62,1.13,noise(i,seed));
    rim.push([x+Math.cos(a)*q,y+Math.sin(a)*q*flat]);
  }
  for(let i=0;i<n;i+=1+Math.floor(noise(i,seed+3)*2)){
    const [ax,ay]=rim[i],[bx,by]=rim[(i+1)%n];
    const mx=(ax+bx)/2,my=(ay+by)/2,len=Math.hypot(bx-ax,by-ay);
    const petal=group(h,'Torn plate',[mx,my,thickness*.35],[0,0,Math.atan2(by-ay,bx-ax)]);
    const curl=group(petal,'Curl',[0,0,0],[mix(.5,1.35,noise(i,seed+7)),0,0]);
    const height=r*mix(.24,.52,noise(i,seed+5));
    panel(curl,i%3?m.char:m.scorch,[[-len*.5,0],[len*.5,0],[len*.2,height],[-len*.16,height*.83]],3,.6);
  }
  return rim;
}

// Heat blackens the paint around a hit. The edge stays on its own plate.
export function halo(h,m,outline,{x=0,y=0,r=40,seed=1},z){
  const reach=(dx,dy)=>outline.reduce((best,[ax,ay],i)=>{
    const [bx,by]=outline[(i+1)%outline.length],ex=bx-ax,ey=by-ay,den=dx*ey-dy*ex;
    if(Math.abs(den)<1e-6)return best;
    const t=((ax-x)*ey-(ay-y)*ex)/den,u=((ax-x)*dy-(ay-y)*dx)/den;
    return t>0&&u>=-.001&&u<=1.001?Math.min(best,t):best;
  },Infinity);
  const ringAt=(near,far,k)=>Array.from({length:26},(_,i)=>{
    const a=i*tau/26,dx=Math.cos(a),dy=Math.sin(a);
    const q=Math.min(r*mix(near,far,noise(i,seed+k)),Math.max(1,reach(dx,dy)-2));
    return [x+dx*q,y+dy*q];
  });
  const inner=Array.from({length:13},(_,i)=>{
    const a=i*tau/13,q=r*mix(.62,1.13,noise(i,seed))*1.02;
    return [x+Math.cos(a)*q,y+Math.sin(a)*q*.8];
  });
  sheet(h,m.scorch,ringAt(1.75,2.5,11),[inner],1,0,[0,0,z],undefined,false);
  sheet(h,m.char,ringAt(1.25,1.75,17),[inner],1,0,[0,0,z+.9],undefined,false);
}

// Armor sits on a frame, 16 units off the inner shell. Each fold has its own
// plate, so a missing one shows the ribs and the shell behind it.
export function plating(g,m,rows,{tag,thick=9,gap=2.2,finish={},skip=[],holes={},inner=true,faces=['side','upper','roof','lower']}={}){
  if(inner){
    const set=17;
    chine(g,m.frame,rows.map(([z,x,b,t,w,h,l],i)=>[z+(i===0?6:i===rows.length-1?-6:0),x,b+set,t-set,w-set,h,l]),
      ([x,y,z],i,j)=>[x,y,z+(y-rows[j][2])*(rows[j][7]??0)]);
  }
  const parts={};
  for(let k=0;k<rows.length-1;k++){
    const [za,,ba,ta,wa,ha=12,la=9]=rows[k],[zb,,bb,tb,wb,hb=12,lb=9]=rows[k+1];
    const roof=[[-wa+ha,ta,za],[wa-ha,ta,za],[wb-hb,tb,zb],[-wb+hb,tb,zb]];
    const lean=([x,y,z])=>{const [,,b,,,,,q=0]=z===za?rows[k]:rows[k+1];return [x,y,z+(y-b)*q];};
    for(const face of faces){
      for(const s of face==='roof'?[0]:[-1,1]){
        const id=`${k}:${face}${s<0?':r':s>0?':l':''}`,common=`${k}:${face}`;
        if(skip.includes(id)||skip.includes(common))continue;
        const quad=face==='roof'?roof:face==='side'?[[s*wa,ba+la,za],[s*wb,bb+lb,zb],[s*wb,tb-hb,zb],[s*wa,ta-ha,za]]:
          face==='upper'?[[s*wa,ta-ha,za],[s*wb,tb-hb,zb],[s*(wb-hb),tb,zb],[s*(wa-ha),ta,za]]:
            [[s*(wa-la),ba,za],[s*(wb-lb),bb,zb],[s*wb,bb+lb,zb],[s*wa,ba+la,za]];
        const out=face==='roof'?[0,1,0]:face==='side'?[s,0,0]:face==='upper'?[s,1,0]:[s,-1,0];
        const {h,points}=facet(g,tag+' plate',quad.map(lean),out);
        const mat=finish[id]??finish[common]??finish[face]??m.skin;
        const outline=shrink(points,face==='side'||face==='roof'?gap:gap*.4);
        const damage=holes[id];
        sheet(h,mat,outline,damage?damage.map(d=>{halo(h,m,outline,d,2);return breach(h,m,d,thick);}):[],face==='side'||face==='roof'?thick:thick*.7,1.3,[0,0,-thick*.5],undefined,false);
        parts[id]={h,points,out};
      }
    }
    // Frames under the seam between adjacent plates.
    for(const s of [-1,1]){
      // Frames lean with an inclined end plate.
      const [z0,z1]=[20,ta-22-ba].map(y=>za+8+y*(rows[k][7]??0));
      bar(g,m.rib,[s*(wa-10),ba+20,z0],[s*(wa-10),ta-22,z1],12,9,.8);
    }
    box(g,m.rib,[0,ta-10,za+8+(ta-10-ba)*(rows[k][7]??0)],[2*(wa-26),8,12],.8);
  }
  return parts;
}
