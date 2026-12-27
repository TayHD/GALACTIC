import {group,mix,tau,box,cylinder,sides,loft,panel,clamp} from '../model/geometry.js';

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

// Equal arcs give shorter chords on a small wheel. Redistribute the
// fixed perimeter until all pin-to-pin distances match, including the
// two shoes straddling each tangent. Use one station per shared pin.
export function trackFrames(path,count,travel=0) {
  const steps=new Array(count).fill(path.length/count);
  let points,pitch;
  for(let pass=0;pass<7;pass++) {
    let distance=travel;
    points=steps.map(step=>{
      const point=path.sample(distance/path.length);
      distance+=step;
      return point;
    });
    const chords=points.map(([z,y],i)=>{
      const [nextZ,nextY]=points[(i+1)%count];
      return Math.hypot(nextZ-z,nextY-y);
    });
    pitch=chords.reduce((a,b)=>a+b)/count;
    for(let i=0;i<count;i++)steps[i]+=pitch-chords[i];
  }
  const frames=points.map(([z,y],i)=>{
    const [nextZ,nextY]=points[(i+1)%count];
    return [(z+nextZ)/2,(y+nextY)/2,Math.atan2(y-nextY,nextZ-z)];
  });
  return {frames,pitch};
}

// A central tongue enters the clevis on the following shoe.
function hinge(g,m,x,h,w,pitch) {
  const end=pitch/2;
  box(g,m.bearing,[x,h*.15,0],[w*.218,h*.64,pitch*.765],h<15?0:1.17);
  box(g,m.black,[x,h*.033,pitch*.43],[w*.116,h*.31,pitch*.185]);
  cylinder(g,m.pin,[x,0,end],h*.104,w*.244,'x',h*.104,12);
  for(const s of sides) {
    const lug=group(g,'Knuckle',[x+s*w*.091,0,-end]);
    box(lug,m.bearing,[0,0,.096*pitch],[w*.049,h*.285,pitch*.094]);
    const d=w*.025,r=h*.168,b=h*.132;
    loft(lug,m.metal,[[-d,r],[d,r],[d,b],[-d,b],[-d,r]],null,12,false).rotateZ(-Math.PI/2);
  }
}

// The two return wheels share a tangent at the height of the grousers.
// Keep the open slots between bars. Each shoe is one rigid moving unit.
export function caterpillar(g,m,wheels,width,step,small=false) {
  const chain=group(g,'Continuous track');
  chain.userData.wheels=wheels;
  const path=treadPath(wheels);
  const count=Math.round(path.length/step);
  const {pitch,frames}=trackFrames(path,count);
  chain.userData.pitch=pitch;
  const h=small?10:20;
  for(let i=0;i<count;i++) {
    const [z,y,rot]=frames[i];
    const shoe=group(chain,'Tread shoe',[0,y,z],[rot,0,0]);
    for(const s of sides)hinge(shoe,m,s*width*.277,h,width,pitch);
    box(shoe,i%6===0?m.gun:m.bearing,[0,h*.555,0],[width,h*.406,pitch*.544],small?.79:1.58);
    // Crown the contact face so the corners clear the ground on the bend.
    const b=pitch*.104;
    panel(shoe,m.alloy,[[-b,h*.715],[-b,h*.934],[-b*.8,h*.98],[0,h],[b*.8,h*.98],[b,h*.934],[b,h*.715]],
      width*.977,0,[0,0,0],[0,Math.PI/2,0]);
    if(!small) {
      box(shoe,m.metal,[0,h*.77,-pitch*.243],[width*.95,h*.081,3.67]);
      for(const s of sides)cylinder(shoe,m.pin,[s*width*.421,15.18,-8.42],2.42,1.2,'y',2.42,8);
    }
  }
  return chain;
}
