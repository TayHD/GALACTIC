import {group,mix,tau,box,cylinder,sides,surface,clamp,ring} from '../model/geometry.js';

// A clockwise chain in the side elevation. The support circles can be
// different sizes. Each straight section is the outside common tangent
// of two wheels. The links are distributed by distance, including bends.
export function treadPath(wheels) {
  const count=wheels.length;
  const normal=wheels.map(([z,y,r],i)=>{
    const [nz,ny,nr]=wheels[(i+1)%count];
    return Math.atan2(ny-y,nz-z)+Math.acos(clamp((r-nr)/Math.hypot(ny-y,nz-z),-1,1));
  });
  const pieces=[];
  let length=0;
  function append(d,sample) {if(d>1e-6){pieces.push({start:length,d,sample});length+=d;}}
  const point=(z,y,r,t)=>[z+r*Math.cos(t),y+r*Math.sin(t)];
  for(let i=0;i<count;i++) {
    const [z,y,r]=wheels[i],[nz,ny,nr]=wheels[(i+1)%count];
    const from=normal[(i+count-1)%count],to=normal[i],arc=((from-to)%tau+tau)%tau;
    append(r*arc,u=>{
      const a=from-u*arc;
      return [...point(z,y,r,a),Math.PI/2-a];
    });
    const [x1,y1]=point(z,y,r,to),[x2,y2]=point(nz,ny,nr,to);
    append(Math.hypot(x2-x1,y2-y1),u=>[mix(x1,x2,u),mix(y1,y2,u),Math.PI/2-to]);
  }
  const sample=t=>{
    const dist=(((t%1)+1)%1)*length;
    const seg=pieces.find(s=>dist<s.start+s.d)||pieces.at(-1);
    return seg.sample((dist-seg.start)/seg.d);
  };
  return {length,sample};
}

export function caterpillar(g,m,wheels,w,step=36,small=false) {
  const h=group(g,'Continuous track');
  const path=treadPath(wheels);
  const n=Math.round(path.length/step);
  const pitch=path.length/n,h2=pitch*.252;
  const a=w*.48;
  const section=[[-a*.963,-h2],[-a,0],[-a*.974,h2*.6],[a*.974,h2*.6],[a,0],[a*.963,-h2],[-a*.963,-h2]];
  surface(h,m.black,n*2,section.length-1,(u,v,i,j)=>{
    const [z,y,rot]=path.sample(u);
    const [x,d]=section[j];
    return [x,y+d*Math.cos(rot),z+d*Math.sin(rot)];
  },{wrap:true,reverse:false});
  for(let i=0;i<n;i++) {
    const [z,y,rot]=path.sample((i+.5)/n);
    const plate=group(h,'Tread shoe',[0,y,z],[rot,0,0]);
    box(plate,i%6===0?m.gun:m.bearing,[0,h2*.74,0],[w,h2*1.44,pitch*.921],small?0:1.73);
    cylinder(plate,m.metal,[0,h2*.4,pitch*.44],h2*.53,w*1.012,'x',h2*.53,8);
    box(plate,m.alloy,[0,h2*1.52,-pitch*.14],[w*.934,h2*.48,pitch*.227],small?0:1.06);
    if(!small) {
      box(plate,m.bearing,[0,h2*1.49,pitch*.151],[w*.65,h2*.355,pitch*.204],.81);
      for(const s of sides) {
        box(plate,m.metal,[s*w*.354,h2*1.46,pitch*.139],[w*.065,h2*.47,pitch*.442]);
        cylinder(plate,m.pin,[s*w*.43,h2*1.53,pitch*.164],h2*.35,h2*.23,'y',h2*.35,6);
      }
    }
  }
  return h;
}
