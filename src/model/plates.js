import {Matrix4} from 'three';
import {box,cylinder,group,surface,tube,clamp,tau,V} from './geometry.js';

// Limb armor is cut from a continuous sculpted form. The hems are drawn on
// that form as height over angle, so a rising edge never shears the plate.
// Rows are [height, half width, half depth, shift X, shift Z], low to high.
export function profileAt(rows,y) {
  const last=rows.length-1;
  let j=0;
  while(j<last-1&&y>rows[j+1][0])j++;
  const a=rows[Math.max(0,j-1)],b=rows[j],c=rows[j+1],d=rows[Math.min(last,j+2)];
  const h=c[0]-b[0],t=clamp((y-b[0])/h),t2=t*t,t3=t2*t;
  return b.map((value,i)=>{
    const from=(c[i]-a[i])/(c[0]-a[0]||1),to=(d[i]-b[i])/(d[0]-b[0]||1);
    return (2*t3-3*t2+1)*value+(t3-2*t2+t)*h*from+(3*t2-2*t3)*c[i]+(t3-t2)*h*to;
  });
}

// Angle zero faces +Z and grows toward +X. An offset follows the section.
export const form=(rows,relief)=>(a,y,offset=0)=>{
  const s=Math.sin(a),c=Math.cos(a);
  const [,w,d,x=0,z=0]=profileAt(rows,y);
  const r=offset+(relief?relief(a,y,s,c):0);
  return [x+(w+r)*s,y,z+(d+r)*c];
};

// The shell has real thickness. Each hem rolls over to an inside return, so
// the opening around a joint shows an edge instead of a paper cut.
export function plate(g,m,point,low,high,{nu=60,nv=16,lip=3.4}={}) {
  const rows=[[0,4,-1],[0,.4,-1],[0,0,-.32],[0,.8,0]];
  for(let j=1;j<nv;j++)rows.push([j/nv,0,0]);
  rows.push([1,-.8,0],[1,0,-.32],[1,-.4,-1],[1,-4,-1]);
  return surface(g,m,nu,rows.length-1,(u,v,i,j)=>{
    const a=u*tau,[t,shift,inset]=rows[j];
    const from=low(a),to=high(a);
    return point(a,from+(to-from)*t+shift*lip,inset*lip);
  },{wrap:true});
}

// A scribed or raised line that stays on the form. The path gives [angle, y].
export const trace=(g,m,point,path,r=.75,offset=.1,count=24)=>
  tube(g,m,Array.from({length:count+1},(_,i)=>{
    const [a,y]=path(i/count);
    return point(a,y,offset);
  }),r,false,6,1);

// Treat a finished loft as a form. Takes [angle, row], so a detail can sit on
// any casting, including one whose hem was sheared after it was lofted.
export function over(shell,nu,wrap=true) {
  const {position,normal}=shell.geometry.attributes;
  const stride=wrap?nu:nu+1,last=Math.floor(position.count/stride)-1;
  const read=(attr,i,j)=>{
    const k=j*stride+(wrap?((i%nu)+nu)%nu:Math.max(0,Math.min(nu,i)));
    return [attr.getX(k),attr.getY(k),attr.getZ(k)];
  };
  return (a,row,offset=0)=>{
    const x=wrap?a/tau*nu:a*nu,y=clamp(row,0,last);
    const i=Math.floor(x),j=Math.min(last-1,Math.floor(y)),u=x-i,v=y-j;
    const at=attr=>[0,1,2].map(n=>(read(attr,i,j)[n]*(1-u)+read(attr,i+1,j)[n]*u)*(1-v)+
      (read(attr,i,j+1)[n]*(1-u)+read(attr,i+1,j+1)[n]*u)*v);
    const p=at(position);
    if(!offset)return p;
    const d=at(normal),size=Math.hypot(...d)||1;
    return p.map((value,n)=>value+d[n]/size*offset);
  };
}

// A scribed joint. The seal material marks it as relief: the game shades it
// as a groove in the plate below and drops it past the near version.
export const groove=(g,m,point,path,count=16,r=.85)=>
  tube(g,m.gasket,Array.from({length:count+1},(_,i)=>{
    const [a,y]=path(i/count);
    return point(a,y,.34);
  }),r,false,5,1);

// A frame on the form: local Z leaves the plate and local Y runs up it.
export function seat(g,name,point,a,y,offset=0,da=.03,dy=.4) {
  const p=V(...point(a,y,offset));
  const right=V(...point(a+da,y,offset)).sub(V(...point(a-da,y,offset))).normalize();
  const up=V(...point(a,y+dy,offset)).sub(V(...point(a,y-dy,offset)));
  const out=right.clone().cross(up).normalize();
  up.crossVectors(out,right).normalize();
  const h=group(g,name);
  h.position.copy(p);
  h.quaternion.setFromRotationMatrix(new Matrix4().makeBasis(right,up,out));
  return h;
}

export function studs(g,m,point,list,r=2.3,options=[]) {
  for(const [a,y] of list) {
    const h=seat(g,'Plate fastener',point,a,y,0,...options);
    cylinder(h,m.graphite,[0,0,.2],r,1.7,'z',r*.82,8);
  }
}

// A plate laid over the form. The rim rolls down on all four sides and the
// corners are cut, so the step reads from its shadow and not from a line.
export function raised(g,mat,point,[a0,a1],[low,high],{height=2,bevel=.09,cut=.22,nu=14,nv=8}={}) {
  const edge=[0,.0008,.012,bevel];
  const steps=n=>[...edge,...Array.from({length:n-1},(_,i)=>bevel+(1-2*bevel)*(i+1)/n),...edge.map(x=>1-x).reverse()];
  const us=steps(nu),vs=steps(nv);
  const lift=t=>{
    // A near upright side, a narrow chamfer, then the flat.
    const d=Math.min(t,1-t);
    return d<=0?-.8:d<.01?.72:1;
  };
  return surface(g,mat,us.length-1,vs.length-1,(_,__,i,j)=>{
    const u=us[i],v=vs[j],a=a0+(a1-a0)*u;
    // Draw the ends of the rows in toward the middle near a side edge.
    const corner=cut*clamp(1-Math.min(u,1-u)/.2);
    const t=v+(.5-v)*corner;
    const from=typeof low==='function'?low(a):low,to=typeof high==='function'?high(a):high;
    return point(a,from+(to-from)*t,height*Math.min(lift(u),lift(v)));
  });
}

// A small over-center latch that ties two plates across a joint.
export function latch(g,m,point,a,y,{w=17,h=9,turn=0,offset=0,options=[]}={}) {
  const f=seat(g,'Plate latch',point,a,y,offset,...options);
  const c=group(f,'Latch body',[0,0,0],[0,0,turn]);
  box(c,m.gasket,[0,0,.6],[w+2.4,h+2.4,2.4],.7);
  box(c,m.edging,[-w*.28,0,2.2],[w*.4,h,3],.8);
  box(c,m.armor,[w*.18,0,2.5],[w*.58,h*.82,3.4],.9);
  box(c,m.gasket,[w*.3,0,4.3],[w*.14,h*.5,.8],.2);
  return f;
}

// Close-up dressing belongs to a figure the camera can approach. Crews and
// riders share the same castings without it.
const bare={groove(){},studs(){},raised(){},latch(){}};
export const dressing=m=>m.fine?{groove,studs,raised,latch}:bare;
