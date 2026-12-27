import {Float32BufferAttribute} from 'three';
import {group,box,cylinder,panel,sides,surface,tau} from '../model/geometry.js';
import {metal} from '../machines/hardware.js';

export function storesFinish(m) {
  m.paint=metal('Bone white enamel',0xd6d4c7,.427,.271,1.12);
  m.cover=metal('Light alloy panel',0xaeafa8,.396,.472,1.22);
  m.frame=metal('Phosphate coating',0x656a6b,.426,.641,.96);
  m.edge=metal('Brushed aluminium',0x999b9b,.321,.768,.87);
  m.dark=metal('Manganese steel',0x383c3f,.352,.64,.87);
  m.packing=metal('Packing foam',0x333639,.787,.02,.47);
  m.seal=metal('Seal rubber',0x1e2022,.699,.026,.38);
  m.brick=metal('Release catch',0x913934,.401,.402,1.34);
  m.caution=metal('Lift point paint',0xc58c40,.398,.3,1.12);
  m.decal=metal('Graphite ink',0x393e40,.532,.227,.73);
  return m;
}

// Cases, props, layouts and UE exports share a millimetre grid. Profiles
// may return down the inside of a bin, leaving space for real contents.
// A separate side normal at either end of a bevel keeps the broad faces flat.
export function tray(g,mat,profile,segments=6,solid=true) {
  const n=segments+1,count=4*n;
  const f=surface(g,mat,count,profile.length-1,(u,v,i,j)=>{
    const [y,w,d,r]=profile[j],q=Math.floor(i/n);
    const a=(q+i%n/segments)*tau/4;
    return [(q<2?1:-1)*(w/2-r)+r*Math.sin(a),y,
      (q===1||q===2?-1:1)*(d/2-r)+r*Math.cos(a)];
  },{wrap:true,caps:solid});
  const {position,normal}=f.geometry.attributes;
  const cut=new Float32BufferAttribute(new Float32Array(2*position.count),2);
  for(let j=0;j<profile.length;j++) {
    const [y,w]=profile[j];
    const a=profile[Math.max(0,j-1)],b=profile[Math.min(j+1,profile.length-1)];
    const dy=b[0]-a[0],dw=(b[1]-a[1])/2;
    const length=Math.hypot(dw,dy)||1;
    const first=profile[0],last=profile.at(-1);
    const d=p=>Math.hypot((w-p[1])/2,y-p[0]);
    for(let i=0;i<count;i++){
      const t=(Math.floor(i/n)+i%n/segments)*tau/4;
      normal.setXYZ(j*count+i,Math.sin(t)*dy/length,-dw/length,Math.cos(t)*dy/length);
      cut.setXY(j*count+i,d(first),d(last));
    }
  }
  for(let i=count*profile.length;i<position.count;i++){
    const j=(i-count*profile.length)%(count+1);
    cut.setXY(i,j===count?100:0,100);
  }
  f.geometry.setAttribute('cut',cut);
  return f;
}

// Shallow recessed screws with a dark counterbore and a driver slot.
export function screw(g,m,[x,y,z],r=4,angle=0) {
  cylinder(g,m.dark,[x,y,z],r,r*.38,'z',r*.96,12);
  cylinder(g,m.edge,[x,y,z+r*.16],r*.75,r*.22,'z',r*.696,12);
  box(g,m.dark,[x,y,z+r*.26],[1.13*r,.22*r,.12*r],0,[0,0,angle]);
}

export function inventoryTag(g,m,p,scale=1) {
  const strip=group(g,'Inventory plate',p);
  strip.scale.setScalar(scale);
  box(strip,m.dark,[0,0,0],[70,24,1.6],.67);
  box(strip,m.cover,[1,0,.78],[49,18,.83],.32);
  let x=-20;
  for(const [i,d] of [2,1,3,1,1,1,2,4,1,3,2,1,2].entries()){
    box(strip,m.decal,[x+d*.5,0,1.16],[d,i%3?12:15,.25]);
    x+=d+1.5;
  }
  for(const s of sides)screw(strip,m,[s*30,0,.8],1.9,s*.66);
}

export function liftMark(g,mat,p,w) {
  const a=group(g,'Lift mark',p);
  a.scale.setScalar(w/16);
  panel(a,mat,[[-8,-1],[0,7],[8,-1],[8,-6],[0,2],[-8,-6]],.5,.09);
}

// Record the actual local joint on the mesh group. The field rig uses
// these same pins and endpoints for individual props and for assemblies.
export function hinge(g,label,p,key,axis,angle,poses) {
  const h=group(g,label,p);
  h.rotation[axis]=angle*Math.PI/180;
  h.userData.motion={key,axis,bind:angle,poses};
  return h;
}

export function rim(g,mat,profile,segments=6) {
  return tray(g,mat,[...profile,profile[0]],segments,false);
}

// A slide travels in its parent's local frame. Keep any fixed turn of
// the payload inside the slider so that the carrier and rig axes agree.
export function translate(g,label,p,key,offset,poses) {
  const h=group(g,label,p.map((v,i)=>v+offset[i]));
  h.userData.motion={key,bind:offset,poses,slide:true};
  return h;
}

export function slide(g,label,p,key,axis,offset,poses) {
  const along=v=>[axis==='x'?v:0,axis==='y'?v:0,axis==='z'?v:0];
  return translate(g,label,p,key,along(offset),
    Object.fromEntries(Object.entries(poses).map(([k,v])=>[k,along(v)])));
}

// Four inset plates around a protected circular boss. The recess is cut
// into each corner so the dark radial channel has a physical return face.
export function quadrant(x,y,r,b,n=18) {
  const points=[[b,y],[x,y],[x,b]];
  const a=Math.asin(b/r);
  for(let i=0;i<=n;i++){
    const t=a+(Math.PI/2-2*a)*i/n;
    points.push([r*Math.cos(t),r*Math.sin(t)]);
  }
  return points;
}

// Surface of revolution. Follow [height, radius] from the sole up the
// outside, then back down the bore for an open drum or counterbore.
// Average the adjacent unit tangents so a long flat does not overwhelm
// the next bevel. The two cap normals are independent of the profile.
export function turned(g,mat,profile,n=64,loop=false) {
  const rows=loop?[...profile,profile[0]]:profile;
  const part=surface(g,mat,n,rows.length-1,(u,v,i,j)=>{
    const [y,r]=rows[j];
    return [Math.sin(u*tau)*r,y,Math.cos(u*tau)*r];
  },{wrap:true,caps:!loop});
  const {normal,cut}=part.geometry.attributes;
  const edge=([y,r],[Y,R])=>Math.hypot(y-Y,r-R);
  const tangent=(a,b)=>{
    const l=edge(a,b)||1;
    return [(b[0]-a[0])/l,(b[1]-a[1])/l];
  };
  for(const [j,p] of rows.entries()){
    const prev=rows[j-1]??(loop?rows.at(-2):p),next=rows[j+1]??(loop?rows[1]:p);
    const [a,b]=tangent(prev,p),[c,d]=tangent(p,next);
    const len=Math.hypot(a+c,b+d)||1,x=(a+c)/len,y=-(b+d)/len;
    for(let i=0;i<n;i++){
      const t=i*tau/n;
      normal.setXYZ(j*n+i,x*Math.sin(t),y,x*Math.cos(t));
      cut.setXY(j*n+i,edge(p,rows[0]),edge(p,rows.at(-1)));
    }
  }
  return part;
}

// Revolve a radial section through part of a turn, from the inner edge
// across the top face and down the apron. Flat end caps preserve the
// seam between adjacent castings. Section coordinates are [radius, Y].
export function sector(g,mat,width,points,n=8) {
  const count=points.length;
  const part=surface(g,mat,count,n,(u,v,i)=>{
    const [r,y]=points[i],a=width*(v-.5);
    return [r*Math.sin(a),y,r*Math.cos(a)];
  },{wrap:true,caps:true});
  const {normal,cut}=part.geometry.attributes;
  const dir=([r,y],[x,z])=>{
    const d=Math.hypot(x-r,z-y);
    return [(y-z)/d,(x-r)/d];
  };
  for(let i=0;i<count;i++){
    const p=points[i];
    const [a,b]=dir(points[(i+count-1)%count],p);
    const [c,d]=dir(p,points[(i+1)%count]);
    const length=Math.hypot(a+c,b+d),dr=(a+c)/length,dy=(b+d)/length;
    for(let j=0;j<=n;j++){
      const angle=width*(j/n-.5);
      normal.setXYZ(j*count+i,dr*Math.sin(angle),dy,dr*Math.cos(angle));
      cut.setXY(j*count+i,Math.min(j,n-j)*p[0]*width/n,
        Math.min(Math.abs(p[0]-points[0][0]),Math.abs(p[0]-points.at(-2)[0])));
    }
  }
  return part;
}
