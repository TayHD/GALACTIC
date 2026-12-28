import {group,sides,tau} from '../../model/geometry.js';
import {aged,baseFinish,parts,turn} from './kit.js';

// One closed block of prefab modules. Each roof holds a dark sunken well in
// a pale frame. The long side to the street (+Z) is tall ribbed panels lit
// from below. A passage runs through the block from front to back: two real
// door openings, wide enough for a squad.
export const modulePitch=8,blockHeight=6.12;
export const blockSets={fifteen:[5,3],four:[2,2]};
export const passage={half:1.5,high:3};
/** X of the passage. It runs through the middle, or the left of two. */
export const passageX=nx=>(Math.floor((nx-1)/2)-(nx-1)/2)*modulePitch;

const deck=5.1,wall=5.15,rim=5.92;

export function baseBarracks(g,m,c) {
  baseFinish(m);
  const t=parts(m,c),{lod,fine,n,S,box,cyl,turned,line,casing,folded,plates}=t;
  const [nx,nz]=blockSets[c.set]??blockSets.fifteen,W=nx*modulePitch,D=nz*modulePitch,px=passageX(nx),{half,high}=passage;
  const at=(i,j)=>[(i-(nx-1)/2)*modulePitch,(j-(nz-1)/2)*modulePitch];
  // Dark core behind all panels, split by the passage.
  const core=group(g,'Core');
  for(const [a,b] of [[-W/2+.3,px-half],[px+half,W/2-.3]])box(core,m.dark,[(a+b)/2,deck/2-.02,0],[b-a,deck-.04,D-.6]);
  box(core,m.dark,[px,(high+deck)/2-.01,0],[2*half+.02,deck-high-.06,D-.6]);

  // Roofs -----------------------------------------------------------------
  // Pairs of red-brown stripes cross whole rows of modules from the street
  // to the back, down over the edge and into a painted rib of the wall.
  const striped=(i,e)=>nx>2?(i===0&&e>0)||(i===1&&e<0)||(i===3):i===1;
  for(let i=0;i<nx;i++)for(let j=0;j<nz;j++) {
    const [cx,cz]=at(i,j),cell=group(g,'Module roof',[cx*1000,0,cz*1000]);
    casing(cell,m.shell,[[wall-.1,3.9,3.9,.5],...n([[5.62,3.9,3.9,.5],[5.7,3.88,3.88,.49]],[[5.7,3.9,3.9,.5]]),[rim,3.68,3.68,.4],[rim,2.7,2.7,.3]]);
    casing(cell,m.ivory,[[rim-.02,2.78,2.78,.34],...n([[6.06,2.78,2.78,.34]],[[6.06,2.78,2.78,.34]],[]),[6.12,2.7,2.7,.3],[6.12,2.3,2.3,.22],[6.02,2.24,2.24,.2]]);
    casing(cell,m.dark,[[6.02,2.24,2.24,.2],[deck,2.12,2.12,.2],[deck,.02,.02,.004]]);
    for(const e of sides)if(striped(i,e))
      folded(cell,m.stripe,[[5.2,3.92],[5.7,3.92],[rim+.02,3.7],[rim+.02,-3.7],[5.7,-3.92],[5.2,-3.92]],e*3.2-.31,e*3.2+.31);
    fine(1,()=>{
      // Lifting lugs on the corners, clamps over the joints, seams on the rim.
      for(const x of sides)for(const z of sides){box(cell,m.frame,[x*3.22,rim+.04,z*3.22],[.36,.1,.36],.03);box(cell,m.dark,[x*3.22,rim+.1,z*3.22],[.16,.04,.16]);}
      if(i<nx-1)for(const z of [-1.6,1.6])box(cell,m.frame,[4,5.84,z],[.62,.14,.4],.03);
      if(j<nz-1)for(const x of [-1.6,1.6])box(cell,m.frame,[x,5.84,4],[.4,.14,.62],.03);
      for(const e of sides){box(cell,m.dark,[e*3.18,rim+.005,0],[.95,.02,.05]);box(cell,m.dark,[0,rim+.005,e*3.18],[.05,.02,.95]);}
    });
    well(group(cell,'Roof well',[0,deck*1000,0],[0,((i+j)%2)*tau/4,0]),(i*2+j*3)%4);
  }
  // What stands in a well stays below its frame, except for one thin mast.
  function well(w,kind) {
    if(kind===0) {
      // Large extractor fan.
      const N=n(40,24,14,8);
      turned(w,m.frame,[[0,1.62],[.12,1.55],[.5,1.5],[.6,1.42],[.6,1.28],[.5,1.22],[.06,1.22]],N);
      S(w,m.void,N,1,(u,v)=>[v*1.22*Math.sin(u*tau),.14,v*1.22*Math.cos(u*tau)],{wrap:true,reverse:true});
      fine(1,()=>{turn(9,(i,a)=>box(group(w,'Fan blade',undefined,[0,a,0]),m.ivory,[0,.34,.72],[.26,.05,.92],0,[0,0,.55]));for(const a of [0,tau/4])box(group(w,'Fan guard',undefined,[0,a+.4,0]),m.dark,[0,.56,0],[.07,.05,2.7]);});
      cyl(w,m.frame,[0,.36,0],.27,.42,'y',.2,n(16,24,20,18));
      fine(2,()=>{for(const e of sides)box(w,m.frame,[e*1.8,.16,-1.5],[.34,.32,.8],.04);});
    } else if(kind===1) {
      // Two air ducts with louvres and a pipe between them.
      for(const e of sides) {
        box(w,m.ivory,[e*1.12,.32,0],[1.1,.64,3.3],.07);
        fine(2,()=>{for(const z of [-.95,.45])box(w,m.void,[e*1.12,.645,z],[.8,.03,1.0]);});
        fine(1,()=>{for(const z of [-.95,.45])for(let q=0;q<5;q++)box(w,m.frame,[e*1.12,.66,z+(q-2)*.2],[.8,.05,.07],0,[.5,0,0]);box(w,m.stripe,[e*1.12,.65,1.3],[.8,.02,.16]);});
      }
      fine(2,()=>line(w,m.frame,[[0,.2,-1.9],[0,.2,1.0],[0,.2,1.9]],.15,8,1));
      fine(1,()=>{for(const z of [-1.1,.2,1.4])box(w,m.dark,[0,.2,z],[.42,.4,.1],.02);});
    } else if(kind===2) {
      // Skylight: three thin pale slits in a steel frame.
      box(w,m.frame,[0,.2,0],[3.1,.4,3.1],.09);
      for(const x of [-.86,0,.86]) {
        box(w,m.void,[x,.405,0],[.5,.03,2.6]);
        box(w,m.teal,[x,.42,0],[.07,.03,2.0]);
        fine(1,()=>{for(const z of [-.62,.62])box(w,m.frame,[x,.44,z],[.56,.06,.1],.01);});
      }
      fine(1,()=>{for(const x of sides)for(const z of sides)box(w,m.dark,[x*1.38,.42,z*1.38],[.14,.05,.14]);});
    } else {
      // Hatch, relay boxes and a mast.
      box(w,m.ivory,[-.75,.18,-.65],[1.7,.36,1.7],.07);
      box(w,m.frame,[1.2,.36,-.9],[1.0,.72,1.6],.06);box(w,m.frame,[.9,.24,1.2],[1.8,.48,.9],.06);
      fine(2,()=>box(w,m.shell,[-.75,.4,-.65],[1.35,.12,1.35],.04));
      fine(1,()=>{box(w,m.dark,[-.75,.48,-.2],[.5,.06,.08]);for(let q=0;q<4;q++)box(w,m.dark,[1.2,.74,-1.4+q*.32],[.8,.04,.12]);box(w,m.amber,[1.5,.5,1.2],[.16,.05,.4]);line(w,m.dark,[[-.75,.1,.25],[-.75,.12,1.2],[-.1,.12,1.35]],.07,6,3);});
      cyl(w,m.dark,[-1.55,1.0,1.55],.045,2.0,'y',.025,18);
      fine(1,()=>box(w,m.dark,[-1.55,1.7,1.55],[.6,.035,.035]));
    }
  }

  // Walls -----------------------------------------------------------------
  // One panel for each module on each open side. Local +Z points outward.
  const ribs=[-3.2,-2.133,-1.067,0,1.067,2.133,3.2];
  const panel=(name,x,z,yaw,{street,door,stripes})=>{
    const w=group(g,name,[x*1000,0,z*1000],[0,yaw,0]),open=half+.35;
    const spans=door?[[-3.9,-open],[open,3.9]]:[[-3.9,3.9]];
    for(const [a,b] of spans) {
      box(w,m.shell,[(a+b)/2,2.85,-.26],[b-a,4.62,.3]);
      box(w,m.frame,[(a+b)/2,.26,-.04],[b-a,.52,.62],.06);
      fine(1,()=>box(w,m.dark,[(a+b)/2,.5,.2],[b-a-.3,.08,.2]));
    }
    // The baked shade sits on corners. A face with corners in the open bays
    // keeps a quiet wall from going dark as a whole.
    if(!street)fine(2,()=>{for(const [a,b] of spans) {
      const xs=[a,...[-2.133,0,2.133].filter(x=>x>a+.3&&x<b-.3),b],ys=[.55,1.0,4.2,4.93];
      S(w,m.shell,xs.length-1,3,(u,v,i,j)=>[xs[i],ys[j],-.085]);
    }});
    if(door)box(w,m.shell,[0,4.3,-.26],[2*open,1.7,.3]);
    box(w,m.ivory,[0,5.06,-.06],[7.8,.26,.4],.05);
    const list=street?ribs:[-3.2,-1.067,1.067,3.2];
    for(const x of list) {
      const paint=Math.abs(x)===3.2&&stripes.includes(Math.sign(x)),mat=paint?m.stripe:m.shell;
      if(door&&Math.abs(x)<open+.2){box(w,mat,[x,4.35,.0],[.34,1.2,.26],.05);continue;}
      box(w,mat,[x,2.73,.06],[paint?.62:.5,4.42,.42],.06,undefined,[1,.55]);
      if(street)fine(1,()=>{box(w,m.dark,[x,.68,.32],[.3,.3,.12],.02);});
    }
    if(street) {
      // Foot lamps between the ribs, and their light on the panel above.
      for(let q=0;q<ribs.length-1;q++) {
        const x=(ribs[q]+ribs[q+1])/2;if(door&&Math.abs(x)<open+.2)continue;
        box(w,m.white,[x,.57,.08],[.36,.1,.2]);
        const steps=n(4,4,3,2),y0=.62,rise=3.3/steps;
        for(let e=0;e<steps;e++){const h=y0+e*rise,k=.27;plates(w,m.wash[lod<2?e:lod===2?e:e+1],[[[x-k,h,-.1],[x+k,h,-.1],[x-k,h+rise,-.1],[x+k,h+rise,-.1]]]);}
        fine(1,()=>box(w,m.frame,[x,4.45,-.08],[.5,.1,.1],.02));
      }
    } else {
      // The quiet sides carry services.
      fine(2,()=>{if(!door)for(const x of [-2.13,2.13])box(w,m.frame,[x,1.5,-.02],[1.2,1.5,.34],.05);});
      fine(1,()=>{
        if(!door)for(const x of [-2.13,2.13])for(let q=0;q<5;q++)box(w,m.dark,[x,1.02+q*.24,.16],[.95,.1,.05],0,[.4,0,0]);
        for(const x of door?[-2.55,2.55]:[-.28,.02])box(w,m.teal,[x,3.7,-.1],[.1,door?.8:1.3+x,.06]);
      });
      fine(2,()=>line(w,m.frame,[[-3.8,4.55,.2],[0,4.55,.2],[3.8,4.55,.2]],.09,7,1));
    }
    if(door) {
      // Portal with a hood, a lamp under it and a flat sill.
      for(const e of sides){box(w,m.ivory,[e*(half+.24),1.62,.12],[.5,3.24,1.0],.08);fine(1,()=>{box(w,m.stripe,[e*(half+.24),1.7,.63],[.2,1.9,.03]);box(w,m.amber,[e*(half+.24),2.86,.63],[.2,.12,.03]);});}
      box(w,m.ivory,[0,high+.3,.16],[2*half+1.3,.5,1.12],.09);
      fine(1,()=>box(w,m.frame,[0,high+.6,.3],[2.6,.12,.8],.03));
      box(w,m.white,[0,high+.02,.3],[2.0,.08,.2]);
      box(w,m.frame,[0,.04,.45],[2*half+.6,.08,1.1],.02);
    }
  };
  const mid=Math.floor((nx-1)/2),has=i=>sides.filter(e=>striped(i,e));
  for(let i=0;i<nx;i++) {
    const [x]=at(i,0);
    panel('Street wall',x,D/2-.1,0,{street:true,door:i===mid,stripes:has(i)});
    panel('Rear wall',x,.1-D/2,Math.PI,{door:i===mid,stripes:has(i).map(e=>-e)});
  }
  for(let j=0;j<nz;j++)for(const e of sides)panel('Side wall',e*(W/2-.1),at(0,j)[1],e*Math.PI/2,{stripes:[]});

  // The passage: a floor, lined walls, a strip of light and closed rooms.
  const hall=group(g,'Passage',[px*1000,0,0]);
  box(hall,m.dark,[0,.02,0],[2*half,.04,D-.4]);
  box(hall,m.white,[0,high-.03,0],[.18,.06,D-2.4]);
  for(let j=0;j<nz;j++)for(const e of sides) {
    const z=at(0,j)[1];
    fine(2,()=>box(hall,m.ivory,[e*(half-.03),1.5,z],[.1,2.5,5.4],.02));
    box(hall,m.void,[e*(half-.09),1.1,z+e*1.2],[.06,2.2,1.2]);
    fine(1,()=>{for(const q of sides)box(hall,m.frame,[e*(half-.1),1.2,z+e*1.2+q*.7],[.14,2.4,.16],.03);box(hall,m.frame,[e*(half-.1),2.36,z+e*1.2],[.14,.16,1.56],.03);});
  }
  aged(g,[m.shell,m.ivory,...m.wash],{foot:1.1,lies:.3});
}
