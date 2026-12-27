import {group,panel,ellipsoid,loft,box,cylinder,ring,tube,sides,clamp,mix,tau,surface,V,through} from '../model/geometry.js';
import {port,linkage,pivot,bar,strut,shaft,axial,vent} from './hardware.js';
import {facets} from './sheet.js';

export function cowl(g,m,fold,sniper) {
  const shell=group(g,'Dorsal carapace',fold?[0,430,0]:sniper?[0,777,4]:[0,675,4],[fold?.751:0,0,0]);
  const leading=sniper?-.94:-.498;
  const point=(x,a,depth=0)=>{
    const w=(sniper?124:133)+8*Math.cos(a-.3);
    const r=(sniper?328:429)+depth-x*x*32;
    return [x*w,r*Math.cos(a),-r*Math.sin(a)];
  };
  // The curved armor is cut into plates and the trailing edge is split
  // into four separate tines. Thin returns close each cut surface.
  const section=(x0,x1,a0,a1,count,finish,notch=0)=>{
    const uv=(u,v,d)=>{
      const x=mix(x0,x1,u);
      const angle=mix(a0,a1-notch*(2*u-1)**4,v);
      const bevel=Math.min(u,(1-u),v,(1-v))<.001?1.45:0;
      return point(x,angle,d-(d>=0?bevel:-bevel));
    };
    for(const d of [0,-18]) surface(shell,d===0?finish:m.under,20,count,(u,v)=>uv(u,v,d),{reverse:d<0});
    for(const t of [0,1]) {
      surface(shell,m.edge,20,2,(u,v)=>uv(u,t,-v*18),{reverse:t===0});
      surface(shell,m.edge,count,2,(u,v)=>uv(t,u,-v*18),{reverse:t===1});
    }
  };
  section(-1,1,leading,.151,28,m.copper);
  section(-1,1,.158,.707,21,m.copper);
  section(-1,1,.713,1.116,18,m.copper);
  for(let j=0;j<4;j++) {
    const x=-1+j*.5;
    section(x+.052,x+.448,1.107,2.181+(j===1||j===2?.061:-.028),34,m.copper,.037);
  }
  // Small square registration slots sit at the crown above the long
  // through-cuts. Keep these bonded to the shell as it rotates.
  for(const x of [-.8,-.53,-.24,.24,.53,.8]) {
    const a=.565;
    box(shell,m.under,point(x,a,-.2),[11,4,18],1.1,[-a,0,-x*.43]);
  }
  for(const x of [-.038,.038])tube(shell,m.under,
    Array.from({length:10},(_,i)=>point(x,.31+i*.041,-.31)),1.25);
  for(const s of sides) {
    const edge=Array.from({length:46},(_,i)=>point(s*.945,mix(leading+.015,2.12,i/45),1));
    tube(shell,m.edge,edge,3.21);
    for(const a of [-.095,.31,.613,.91]) {
      const strip=group(shell,'Panel lug',point(s*.85,a,-1),[-a,0,-.39*s]);
      box(strip,m.edge,[0,2,0],[15,4.5,22],1.45);
      box(strip,m.under,[0,4,0],[5,3,15],.81);
    }
    const bearing=point(s*.62,.393,-24);
    const support=point(s*.62,1.09,-22);
    bar(shell,m.bearing,bearing,support,26,27,2.37,[1,0,0]);
    for(const p of [bearing,support]) pivot(shell,m,p,21,33,m.edge);
  }
  return shell;
}

function antenna(g,m,p,sniper) {
  const a=group(g,'Optic pod',p);
  cylinder(a,m.edge,[0,0,13],12,33,'z',14,20);
  cylinder(a,m.under,[0,0,42],16,38,'z',17,26);
  cylinder(a,m.copper,[0,0,62],17,9,'z',15,26);
  port(a,m,[0,0,67],13,m.hot,'z',m.edge);
  ellipsoid(a,m.hot,[0,0,72],[8.2,8.2,3],null,18);
  return a;
}

function brow(g,m,sniper) {
  axial(g,m.copper,[[-83,47,28,0,-1],[-71,84,33,0,1,.74],[-34,110,35,0,1,.69],[32,105,32,0,0,.56],[54,85,29,0,0,.57],[78,36,20,0,-6,.65]],38);
  axial(g,m.edge,[[-60,38,28,0,10,.59],[45,34,26,0,10,.6],[96,27,21,0,0,.59]],26);
  box(g,m.copper,[0,34,16],[51,9,128],2.31,[.088,0,0]);
  for(const s of sides) {
    antenna(g,m,[s*64,-2,46],sniper);
    bar(g,m.under,[s*73,29,-41],[s*68,23,53],6,8,1.86);
    cylinder(g,m.bearing,[s*59,-29,-17],26,18,'x');
  }
  if(sniper) {
    antenna(g,m,[0,-32,49],true);
    return;
  }
  tube(g,m.edge,[[0,-11,72],[0,-23,99],[0,-78,127],[0,-129,139],[0,-150,174],[0,-150,210]],5.4,false,14);
  antenna(g,m,[0,-150,198],false).scale.setScalar(.81);
}
export function destroyerTop(g,m,fold,sniper) {
  const spine=group(g,'Armored spine');
  const knots=fold?
    [[0,479,-202],[0,540,-170],[0,585,-105],[0,613,-30],[0,604,66],[0,568,111]]:
    [[0,457,-33],[0,524,-44],[0,589,-84],[0,658,-121],[0,739,-125],[0,818,-79]];
  const spinePoint=t=>through(knots,t,.86);
  tube(spine,m.bearing,knots,74,false,18);
  for(let i=0;i<11;i++) {
    const a=spinePoint(i/11),b=spinePoint((i+1)/11);
    const [block,len]=linkage(spine,'Vertebra',a,b);
    // Overlapping plates make one tapering column. Each lower lip stands
    // proud of the plate beneath, front and back.
    const w=140-32*i/10;
    box(block,m.under,[0,len/2,0],[w*.9,len*1.04,124],2.42);
    const tile=(y,x,front,rear)=>[[-x,y,-rear+12],[-x+10,y,-rear],[x-10,y,-rear],[x,y,-rear+12],
      [x,y,front-15],[x-13,y,front],[-x+13,y,front],[-x,y,front-15]];
    facets(block,i%2?m.edge:m.skin,[tile(-1,w*.47,80,68),tile(4,w*.5,86,72),tile(len*.55,w*.485,81,68),tile(len*.84,w*.46,74,62)]);
    for(const s of sides) cylinder(block,m.bearing,[s*w*.49,len*.5,0],len*.386,14,'x',len*.386,22);
  }
  for(const s of sides) {
    tube(spine,m.black,knots.map(([x,y,z])=>[s*69,y,z-24]),9.38);
    tube(spine,m.bearing,knots.map(([x,y,z])=>[s*72,y,z+21]),8.37);
  }
  const frame=group(g,'Head cradle',fold?[0,590,118]:[0,758,30],[fold?1.37:0,0,0]);
  box(frame,m.under,[0,-15,-52],[109,153,146],2.4);
  box(frame,m.edge,[0,0,12],[112,197,76],2.48);
  box(frame,m.skin,[0,1,46],[31,179,13],2.38);
  for(const s of sides) {
    port(frame,m,[s*32,40,51],10.52,m.bearing,'z',m.under);
    box(frame,m.bearing,[s*45,-44,40],[13,84,21],2.31);
    const left=[s*44,38,14];
    const high=[s*79,171,-79];
    const front=[s*66,178,114];
    bar(frame,m.under,left,high,25,34,1.93,[1,0,0]);
    bar(frame,m.edge,high,front,21,30,2.37,[1,0,0]);
    bar(frame,m.edge,front,left,25,28,1.91,[1,0,0]);
    pivot(frame,m,high,30,45,m.under,1);
    pivot(frame,m,front,28,41,m.edge,1);
    if(!fold) {
      // Two jointed arms carry the shell from the cradle, each on a shoe
      // bolted inside the arch. The rams below only steady the tail.
      const crown=[s*86,262,-176],tail=[s*92,126,sniper?-295:-364];
      bar(frame,m.under,high,crown,34,40,2.36);
      bar(frame,m.edge,[s*98,186,-94],[s*98,243,-153],8,24,1.6);
      strut(frame,m,[s*74,-87,-102],tail,15.5);
      for(const [end,w,d] of [[crown,40,62],[tail,34,56]]) {
        // Point out from the center of the arch, through its inner face.
        const y=end[1]+(sniper?-19:83),z=end[2]+26,r=Math.hypot(y,z);
        const reach=(sniper?294:395)-r+4;
        const at=k=>[end[0],end[1]+y/r*k,end[2]+z/r*k];
        bar(frame,m.bearing,at(-9),at(reach),w*.62,d*.55,2);
        bar(frame,m.edge,at(reach-8),at(reach),w,d,2.2);
      }
    } else {
      bar(spine,m.edge,[s*84,605,-23],[s*94,837,4],26,23,2.32);
      bar(spine,m.bearing,[s*73,488,371],[s*74,595,364],33,29,2.27);
    }
  }
  const head=group(g,'Three sensor cluster',fold?[0,431,356]:sniper?[0,901,211]:[0,948,292],[fold?1.61:sniper?.09:.33,0,0]);
  if(sniper)head.scale.setScalar(.85);
  brow(head,m,sniper);
  if(!fold) {
    const bridge=group(g,'Forward shell',[0,0,0]);
    const rail=[[0,1071,145],[0,1054,204],[0,1032,263],[0,1004,302],[0,973,328]];
    if(!sniper) {
      surface(bridge,m.copper,12,30,(u,v)=>{
        const [,y,z]=through(rail,v);
        const r=(u*2-1);
        return [r*(31+v*2),y-6*r*r,z-7*r*r];
      },{reverse:true});
      for(const s of sides) tube(bridge,m.edge,rail.map(([x,y,z])=>[s*31,y-7,z-8]),6);
      tube(bridge,m.under,rail.map(([x,y,z])=>[x,y-16,z-14]),21.1);
      bar(frame,m.edge,[0,174,85],[0,179,235],55,42,2.4,[1,0,0]);
    } else {
      bar(frame,m.under,[0,189,0],[0,157,171],57,66,2.36,[1,0,0]);
    }
  }
  if(fold) {
    const bridge=group(g,'Forward shell');
    tube(bridge,m.copper,[[0,421,393],[0,487,396],[0,557,378],[0,600,357]],26.49,false,18);
  }
  return head;
}
