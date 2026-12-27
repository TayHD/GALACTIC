import {surface,tube,clamp,tau} from './geometry.js';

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
