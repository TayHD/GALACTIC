import {group,clamp,mix,sides,through,tube,loft,surface,patch} from './geometry.js';

// Two tails share a neck opening and shoulder seams. Open side cuts leave
// the wrists clear rather than running a closed cylinder through the arms.
export function rainCape(parent,m,short) {
  const mat=short?m.fabric:m.duck;
  const trim=short?m.lining:m.canvas;
  const root=group(parent,'Rain gear');
  for(const front of [true,false]) {
    const sheet=group(root,front?'Front drape':'Back drape');
    const sign=front?1:-1;
    const rows=[
      [936,63,65],[941,123,92],[923,179,113],[881,198,131],
      [826,207,142],[778,211,149],[723,front?167:210,157],
      [658,front?132:203,159],[577,front?127:197,158],[512,front?122:195,156],
      [front?454:326,front?122:191,158]
    ];
    const cloth=(u,t,lift=0)=>{
      const a=(2*u-1)*Math.PI*.5;
      const q=Math.sin(a),side=Math.abs(q);
      const [y,w,d]=through(rows,t,.72);
      const open=clamp((t-.45)/.23);
      const hem=clamp((t-.78)/.22);
      const point=short&&front;
      const edge=point?365+253*Math.pow(Math.abs(2*u-1),1.12):front?463+12*side:short?398-63*side:329-66*side;
      const line=mix(q,u*2-1,.85*open);
      const pull=front?.096*Math.sin(3*a+.73)*t:0;
      const fold=clamp(t*3.2)*(
        (6+6*t)*Math.sin(13*line+pull+.98*t)+
        (5+8*t)*Math.sin(7.7*line-1.6*t)-4*Math.cos(21*line-.7*t));
      const hang=front&&!short?19*t*t*line:7*t*t*line;
      const dy=(4*Math.sin(5*a+sign*t)*t+hang)*open;
      const depth=mix(Math.pow(Math.max(0,Math.cos(a)),.73),1-(front?.21:.6)*line*line,open);
      return [(w+fold*.36)*line,y+(edge-rows.at(-1)[0])*hem+dy,sign*depth*(d+fold+lift)];
    };
    surface(sheet,mat,68,58,(u,v)=>cloth(front?u:1-u,1-v));
    // Woven double seam follows the actual cut all the way around.
    surface(sheet,trim,68,2,(u,v)=>cloth(u,1-v*.008,1.5));
    for(const s of sides) {
      const u=s===1?1:0;
      tube(sheet,trim,Array.from({length:25},(_,j)=>cloth(u,.45+.55*j/24,1)),1.3);
    }
    for(const t of [.027,.048])tube(sheet,mat,Array.from({length:36},(_,i)=>cloth(i/35,t,1)),3.15);
  }

  const collar=group(root,'Folded rain hood');
  loft(collar,trim,[[912,80,78],[921,87,84],[936,79,77],[944,72,72],[946,67,67],[935,62,62]],
    ([x,y,z],{a,s,c})=>[x+s*2,y+4*Math.sin(4*a)+3*s-5*c,z-4],68,false);
  const hood=[
    [[-69,939,-9],[-72,951,-55],[-44,955,-86],[0,958,-99],[45,952,-85],[73,941,-59],[70,933,-13]],
    [[-79,919,-43],[-82,910,-86],[-50,899,-119],[0,894,-132],[52,902,-117],[84,916,-83],[79,917,-38]],
    [[-73,897,-76],[-67,865,-117],[-32,847,-153],[4,843,-156],[48,859,-141],[74,876,-106],[80,894,-66]],
    [[-68,899,-79],[-52,856,-127],[-28,835,-147],[6,826,-154],[41,841,-139],[64,862,-113],[74,898,-79]]
  ];
  hood.forEach((row,i)=>row.forEach(p=>{p[2]-=i?33:0;}));
  patch(collar,mat,hood,.93,8);
  tube(collar,trim,hood.at(-1),3.14);
  tube(collar,trim,hood.map(r=>r[3]),1.52);
}
