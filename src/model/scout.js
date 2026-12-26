// ARF I, ARF II and the swamp scout have related sun peaks but
// different skulls, snout lengths, face apertures and side protection.
import {group,box,surface,loft,cylinder,ring,tube,through,patch,panel,sides,tau,mix,clamp,ellipsoid,insetScrew,coons,signedPow} from './geometry.js';

function canopy(h,m,k) {
  const a=k?104:124;
  const front=k?
   [[0,140,a],[18,140,a],[41,139,102],[58,137,97],[65,134,93],[69,129,89],[71,119,88]]:
   [[0,151,a],[15,149,122.5],[30,146,119],[48,141,113],[61,137,106],[69,134,102],[75,130,98]];
  const back=k?[[0,148,61],[16,147,61],[28,147,59],[42,146,54],[55,141,45],[64,138,28],[69,136,18]]:
    [[0,141,70],[14,141,68],[28,141,64],[40,140,57],[51,140,45],[59,139,34],[65,137,23]];
  const roof=(u,v,d)=>{
    const edge=through(front,u,.87),rim=through(back,u,.88);
    return edge.map((p,i)=>mix(p,rim[i],v)+(i===1?d+.92*Math.sin(Math.PI*v):0));
  };
  surface(h,m.armor,42,12,(u,v)=>roof(u,v,0));
  surface(h,m.inlay,42,12,(u,v)=>roof(u,v,-5.4));
  for(const t of [0,1])surface(h,m.edging,42,3,(u,v)=>roof(u,t,-v*5.4));
  const top=front.at(-1);
  const guard=k?[
    [top,[71,91,81],[68,72,74],[64,54,58]],
    [[71.5,131,77],[72,99,65],[71,72,57],[70,56,49]],
    [[71,135,46],[74,104,45],[73,77,39],[72,59,29]],
    [back.at(-1),[74,107,19],[74,86,13],[71,76,9]],
    [[69,135,1],[72,117,1],[75,106,1],[74,99,1]]
  ]:[
    [top,[71.5,109,88],[68.1,86,76],[66,73,67]],
    [[75,132,81],[73,108,74],[70,87,68],[67,71,57]],
    [[74,134,54],[74,109,53],[72,85,46],[69.6,65,33]],
    [[72,135,26],[73,108,28],[72,84,21],[70,62,15]],
    [[70,134,1],[70,113,1],[71,99,1],[71,92,1]]
  ];
  const inner=guard.map(row=>row.map(([x,y,z])=>[x-4,y,z]));
  patch(h,m.armor,guard,.42,6);
  patch(h,m.inlay,inner,.42,6);
  for(const t of [0,3])patch(h,m.edging,[guard.map(row=>row[t]),inner.map(row=>row[t])],.46,5);
  patch(h,m.edging,[guard[0],inner[0]],.42,6);
  if(!k) {
    patch(h,m.armor,[guard.slice(0,4).map(row=>row[0]),[front.at(-1),[74,134,79],[72,135,49],back.at(-1)]].map((r,i)=>r.map(([x,y,z])=>[x-(i?.35:0),y,z])),.55);
    surface(h,m.armor,40,4,(u,v)=>{
      const a=u*Math.PI*.57+Math.PI*.43;
      return [Math.sin(a)*(70-v*2),103+v*33,Math.cos(a)*(80-v*2)-1.5];
    });
    surface(h,m.inlay,36,3,(u,v)=>{
      const a=1.39+u*1.75;
      return [(63+v*7)*Math.sin(a),101+v*2,-2+(74+v*6)*Math.cos(a)];
    });
  }
  const pivot=group(h,'Peak fastener',[k?72:70,111,4],[0,Math.PI/2,0]);
  cylinder(pivot,k?m.gasket:m.edging,[0,0,0],k?9:11.6,9,'z');
  cylinder(pivot,k?m.graphite:m.inlay,[0,0,5.1],k?7.1:9.4,2.4,'z');
  insetScrew(pivot,m,[0,0,6.1],'z',3.8);
}

function glass(h,m,k) {
  const outer=k?[[0,92.5,96],[14,91,95],[25,86,92],[37,81,86],[47,80,77],[54,84,68],[58,94,59],[59,106,53],[57,114,52],[54,117,53]]:
    [[0,103,92],[10,100,91],[22,94,88],[31,91,83],[39,89,78],[45,90,72],[49,96,68],[50.6,104,65],[49.3,111,64],[47.4,115,64.5]];
  const z=k?91.8:87.6;
  const high=outer.map((p,i)=>[i*outer.at(-1)[0]/9,119-.56*i*i/10,z-(z-p[2]-1.4)*i*i/81]);
  const depth=(x,y)=>z+(.15*(119-y))-(k?.00456:.00519)*x*x-.00000241*x**4;
  high.forEach(p=>p[2]=depth(p[0],p[1]));
  outer.forEach(p=>p[2]=depth(p[0],p[1]));
  const bright=outer.map(([x,y,z],i)=>[x+i*.16,y-.38,z+3.53]);
  surface(h,m.tinted,63,18,(u,v)=>{
    const p=through(outer,u,.86), b=through(high,u,.86);
    const x=mix(p[0],b[0],v), y=mix(p[1],b[1],v);
    return [x,y,depth(x,y)];
  });
  patch(h,m.gasket,[bright,outer],.86,5);
  const base=high.map(([x,y,z])=>[x,y,z+3.17]);
  patch(h,m.edging,[high,base],.86);
  patch(h,m.armor,[base,base.map(([x,y,z])=>[x,y+9,z-5]),base.map(([x,y,z])=>[x,y+19,z-18])],.93,6);
  const outerEnd=[64,81,35];
  const port=[...bright.slice(5),base.at(-1),[base.at(-1)[0],base.at(-1)[1]+9,base.at(-1)[2]-5],[base.at(-1)[0],base.at(-1)[1]+19,base.at(-1)[2]-18]];
  patch(h,m.armor,[port,port.map(([x,y,z],i)=>[x+(63-x)*.68,y-1,z-10]),
    port.map(([x,y,z],i)=>[64,81+7.42*i,35])],.54,5);
  return [...bright.slice(0,6),[bright[5][0]+(63-bright[5][0])*.68,bright[5][1]-1,bright[5][2]-10],outerEnd];
}

function arfMuzzle(h,m,start,wet) {
  const top=[[0,96,101],[6.4,93,100],[12,89,98],[20,81,93],[26,73,85],[39,68,76],[52,65,59],[63,64,36]];
  patch(h,m.armor,[top,start],.78,6);
  const mid=[[0,84,110],[5,83,109.2],[11,77,105],[17,69,98],[21,62,93],[36,56,82],[51,55,63],[63,54,36]];
  patch(h,m.edging,[mid,top],.78,6);
  const door=[[0,76,113],[7,73,111.6],[13,61,110],[16,41,109],[17,23,108],[17.5,7,107]];
  const inner=door.map(([x,y,z],i)=>[x*.94,y+1,z-6-i*.77]);
  const border=[[0,82,111],[10,78,110],[17,64,109],[20,42,108],[21,21,107],[21.6,6,107]];
  patch(h,m.edging,[inner,door],.86,6);
  patch(h,m.armor,[door,border],.91,6);
  const nose=[[0,84,110],[9,82,107],[16.4,73,103],[21,62,93],[22,38,96],[22,11,95]];
  patch(h,m.shell,[border,nose],.8,6);
  patch(h,m.moulding,[inner,[[0,76,102],[.8,69,101],[1,56,100],[1,41,99],[1,22,98],[1,10,98]]],.64,5);
  const cheeks=[
    [[22,11,95],[32,14,89],[40,18,79],[46,20,67],[56,22,46],[60,23,29]],
    [[22,38,96],[32,35,89],[42,33,79],[47,35,69],[58,37,46],[64,37,28]],
    [[21,62,93],[31,58,87],[39,57,77],[47,57,68],[57,55,50],[63,54,36]],
    [[17,69,98],[25.2,64.3,90],[36,56,82],[44,56,73],[51,55,63],[63,54.5,36.4]]
  ];
  patch(h,m.armor,cheeks,.43,6);
  patch(h,m.inlay,[cheeks[0],cheeks[0].map(([x,y,z])=>[x*.64,y+2,z*.58])],.61,5);
  patch(h,m.armor,[
    [[22.5,13.3,95.1],[33,16,89],[40.8,19,79.5]],
    [[22.5,47.3,96],[32,42,90],[41.2,38.4,79.6]]
  ],.5,5);
  const side=group(h,'ARF side intake',[0,0,0]);
  const profiles=[[54,34,66,14],[57,35,61,16],[60,35,47,18],[62,35,28,18],[62,35,7,18],[58,35,-18,18],[50,35,-33,17]];
  surface(side,m.armor,40,30,(u,v)=>{
    const [x,y,z,r]=through(profiles,v,.94);
    return [x+r*Math.sin(u*tau),y+r*Math.cos(u*tau),z];
  },{wrap:true,caps:true});
  const screen=group(side,'Air tube grille',[55,34,66],[.05,.12,0]);
  cylinder(screen,m.edging,[0,0,0],14,3,'z',13.6);
  cylinder(screen,m.recess,[0,0,2],11.3,2,'z');
  for(let j=-4;j<=4;j++) box(screen,m.gun,[j*2.1,0,3.4],[.9,Math.sqrt(114-(j*2.1)**2)*2,1],.33);
  box(h,m.edging,[75,35,3],[10,22,36],3);
  for(let i=0;i<2;i++) box(h,m.gun,[80.1,35,-6+i*13],[1.5,9,7],.74);
  if(wet) {
    // Flexible side aprons hanging outboard of the rigid air tubes.
    const cloth=[
      [[28,-20,91],[46,-12,89],[65,-3,68],[78,12,46],[78,19,39]],
      [[22,2,101],[45,5,93],[65,11,76],[77.4,19,63],[74.7,20,53]],
      [[20,28,108],[44,28.5,100],[65,30,84],[75,33,66],[76,33,44]],
      [[19,53,106],[43,54,90],[60,54,71],[70,51,58],[69,47.5,40]],
      [[17,67,106],[34,67,87],[52,66,69],[62,67,51],[65,69,38]]
    ];
    patch(h,m.canvas,cloth,.83,7);
    for(const edge of [cloth[0],cloth.at(-1)])tube(h,m.canvas,edge,1.4);
    for (const [x,y,z] of [[22,61,103],[48,61,77],[28,-11,98]]) {
      const pivot=group(h,'Stud',[x,y,z],[0,.41,0]);
      cylinder(pivot,m.alloy,[0,0,-1],2.31,6,'z');
    }
  }
}

function scoutMuzzle(h,m,start) {
  const seam=[[0,76,109],[14,73,107],[20,65,103],[24,58,99],[33,56,93],[48,55,80],[58,64,59],[66,75,33]];
  patch(h,m.armor,[seam,start],.78,7);
  const inner=[[0,69,110],[9,65,109],[13,56,108],[14,38,108],[14,22,109],[14,10,110]];
  const edge=inner.map(([x,y,z])=>[x*.97,y-1,z-5.71]);
  patch(h,m.edging,[edge,inner],.85,6);
  patch(h,m.gasket,[edge,edge.map(([x,y,z])=>[.2,y-1,z-1])],.89,6);
  const surround=[[0,76,109],[14,73,107],[20,65,103],[24,58,99],[30,21,95],[35,9,91]];
  patch(h,m.armor,[inner,surround],.79,5);
  const base=[[35,9,91],[39,12,87],[47,21,76],[59,27,52],[69,38,34]];
  patch(h,m.armor,[base,[[30,21,95],[38,23,88],[49,31,77],[60,41,58],[68,46,34]],
    [[24,58,99],[33,56,93],[48,55,80],[58,64,59],[66,75,33]]],.84,6);
  patch(h,m.edging,[base,base.map(([x,y,z])=>[.6*x,12,.5*z])],.88,4);
  patch(h,m.edging,[[inner[5],surround[5]],[edge[5],[32,9,63]],[[12,9,65],[33,13,51]]],.7,6);
  const plug=group(h,'Breathing filter',[14,11,110],[.19,.36,0]);
  cylinder(plug,m.gun,[0,0,-4],10,15,'z',9.2);
  cylinder(plug,m.stock,[0,0,5],8,5,'z');
  cylinder(plug,m.recess,[0,0,7],6.5,1.4,'z');
  for(let i=0;i<12;i++) {
    const a=i*tau/12;
    box(plug,m.gasket,[7.3*Math.sin(a),7.3*Math.cos(a),5],[2,3.8,8],.57,[0,0,-a]);
  }
  ring(plug,m.gun,[0,0,8],5.3,.84,'z',24);
  cylinder(plug,m.graphite,[0,0,8.2],2.55,1.6,'z');
  const lower=[seam.slice(2),start.slice(2)];
  const position=(u,v)=>{
    const p=through(lower[0],u,.78),q=through(lower[1],u,.78);
    return p.map((a,i)=>mix(a,q[i],v)+(i===0?.38:i===2?.51:0));
  };
  for(let i=0;i<12;i++) {
    surface(h,m.gun,2,5,(u,v)=>position(.25+.043*i+u*.019,v*.142+.47-.17*Math.sin(i*.31)));
  }
  const side=group(h,'Rear shield',[63,85,-37],[0,2.13,0]);
  panel(side,m.graphite,[[-13,-9],[14,-11],[12,8],[-9,12]],4,.83);
  for(let j=-4;j<=4;j++) {
    const a=2.49+j*.071;
    box(h,m.gun,[75*Math.sin(a),45,81.5*Math.cos(a)-4],[2.68,17,4.5],.7,[0,a,.16]);
  }
}

export function recon(g,m,type) {
  const k=type==='scout',wet=type==='arf2';
  if(k)g.scale.set(.95,.93,.985);
  g.position.y+=wet?14:k?9:2;
  loft(g,m.gasket,[[4,45,53],[7,51,58],[19,59,62],[58,59,66],[112,61,70]],null,68);
  if(k) {
    loft(g,m.armor,[[16,51,57],[19,56,66],[26,66,70],[38,76,80],[49,76,83],
      [61,72.5,80],[69,71,77],[95,68,79],[118,68,81],[124,68,79],[128,63,75],
      [131,61,73],[153,56,64],[158,53,61],[161,47,56],[163,40,49],[164,24,30],[164.4,4,5]],([x,y,z],{j,c})=>[
        x,y,z-4-10*clamp(c)*clamp(1-j/12)],84);
    box(g,m.gasket,[0,46,108],[26,41,9],7);
    for(let i=-2;i<=2;i++) {
      box(g,m.recess,[i*5.6,32,114],[2.8,28,6],.94);
      box(g,m.gun,[i*5.6,35,117],[1,13,1],.5);
    }
    box(g,m.gun,[0,61,110],[9,2,1],.57);
    box(g,m.inlay,[0,137,104],[27,4,1.48],.47);
    box(g,m.gasket,[0,137,105],[25,1.74,1.4],.47);
  } else {
    loft(g,m.armor,[[13,58,66],[16,67,73],[21,71,78],[28,75,80],[36,76,81],[46,73,79],
      [50,66,74],[54,65,73],[63,66,74],[92,65,74],[99,63,72],[101,63.4,73],[109,65,74],[137,63,73]],null,72);
    const ribs=[[125,63,72],[139,61,70],[152,57,65],[162,51,58],[171,43,50],[178,34,41],[184,24,33],[188,12,19],[190,.62,.74]];
    surface(g,m.armor,96,40,(u,v)=>{
      const a=tau*u,s=Math.sin(a),c=Math.cos(a);
      const [y,w,z]=through(ribs,v,.88);
      return [s*w,y+3.9*Math.pow(Math.abs(c),4),z*c-4];
    },{wrap:true,caps:true});
    const scoop=group(g,'Aft inlet',[0,0,-74],[0,Math.PI,0]);
    panel(scoop,m.armor,[[-30,137],[-18,154],[0,165],[18,154],[30,137]],53,1.3,[0,0,-13]);
    panel(scoop,m.gasket,[[-26,138],[-16,151],[0,160],[16,151],[26,138]],2,.6,[0,0,14.8]);
    for(let i=0;i<4;i++) box(scoop,m.gun,[0,140+5*i,16],[43-9*i,1.86,4],.55);
    panel(scoop,m.edging,[[-19,132],[19,132],[0,105]],3,.72,[0,0,8.7]);
    // The peak continues into the air scoop in a ridge down the top.
    for(const sign of sides) {
      const ridge=group(g,'ARF crown ridge');
      ridge.scale.x=sign;
      patch(ridge,m.armor,[
        [[0,165,-88],[12,158,-88],[23,147,-88],[30,137,-88]],
        [[0,171,-66],[13,165,-66],[22,153,-66],[30,138,-66]],
        [[0,186,-35],[14,182,-35],[23,174,-35],[34,159,-35]],
        [[0,195,0],[15,190,0],[26,185,0],[39,174,0]],
        [[0,186,37],[13,182,37],[24,172,37],[37,154,37]],
        [[0,162,61],[11,159,61],[22,150,61],[31,138,61]],
        [[0,142,71],[10,142,71],[21,141,71],[31,140,71]]
      ],.86,7);
    }
    const snout=group(g,'ARF respirator',[0,0,103]);
    panel(snout,m.gun,[[-14,13],[-13,43],[0,46],[13,43],[14,13]],5,.69);
    box(snout,m.graphite,[0,35,4],[1.61,21,2],.53);
    for(const s of sides)cylinder(snout,m.recess,[4.25*s,41,3],1.3,2,'z');
    cylinder(snout,m.graphite,[0,22,4],10,8,'z');
    cylinder(snout,m.moulding,[0,22,8],8.5,2,'z');
    cylinder(snout,m.gun,[0,22,9],7.1,1.3,'z');
  }
  for(const s of sides) {
    const h=group(g,'Sun guard');h.scale.x=s;
    canopy(h,m,k);
    const lower=glass(h,m,k);
    if(k) scoutMuzzle(h,m,lower);
    else arfMuzzle(h,m,lower,wet);
  }
}
