// Enclosed aircrew masks. The eyebrow projects past the glass. A separate
// cheek recess meets the side of a forward-tilted respirator under it.
import {group,loft,box,cylinder,ring,panel,surface,tube,patch,through,sides,mix,clamp} from './geometry.js';

function crown(g,m,stealth) {
  // The lower rear cup is relieved under the overlapping dome.
  loft(g,m.gasket,[[16,41,47],[25,55,59],[44,62,65],[85,65,67],[126,65,65]],null,72);
  loft(g,m.shell,[[21,49,57],[29,58,63],[53,63,70],[78,65,72],[110,66,73]],
    ([x,y,z],{j,c})=>[x,y+Math.max(0,-c)*(7-j),z-5],76);
  loft(g,m.inlay,[[102,65,70,0,-6],[119,65,73,0,-6],[140,62,69,0,-5]]);
  loft(g,m.armor,[[116,69,77,0,-5],[120,69.5,77,0,-5],[131,69,76,0,-5],[150,63,70,0,-4],
    [167,51,57,0,-3],[179,36,40],[187,16,18],[189,2,3]],null,80);
  const shield=group(g,'Pilot brow');
  const point=(angle,v,lift)=>{
    const s=Math.sin(angle),c=Math.cos(angle);
    const ridge=clamp((.53-Math.abs(angle))/.12);
    const t=v*1.555;
    const start=stealth?113:103;
    const r=Math.cos(t);
    const w=(73+lift+ridge)*r;
    const z=(89+lift+ridge*2)*r;
    const top=(stealth?194:191)+lift+ridge*5;
    const y=start+(top-start)*Math.sin(t);
    return [s*w,y+14*s*s*r*r,c*z+2*r];
  };
  const stop=v=>1.49+.95*v;
  for(const s of sides) {
    const h=group(shield,'Peak plate');h.scale.x=s;
    const face=(u,v,d)=>point(u*stop(v),v,d);
    surface(h,m.inlay,34,24,(u,v)=>face(u,v,0));
    // Close the visible overhang down to the rear cup. The edge runs
    // from the temple to the crown and is visible from behind.
    surface(h,m.edging,9,36,(u,v)=>{
      const [x,y,z]=face(1,v,2.94);
      return [x*(1-u*.21),y-u*(4+19*v),z*(1-u*.21)];
    });
    const sections=stealth?[0,.86,1]:[0,.35,.87,1];
    for(let i=0;i<sections.length-1;i++) {
      const lo=sections[i]+(i?.005:0),hi=sections[i+1]-.005;
      const sector=(u,v,d)=>face(mix(lo,hi,u),v,d);
      surface(h,m.shell,24,26,(u,v)=>sector(u,v,3));
      for(const t of [0,1]) {
        surface(h,m.edging,24,3,(u,v)=>sector(u,t,3*v));
        if(t===1||i)surface(h,m.edging,3,26,(u,v)=>sector(t,v,3*u));
      }
    }
    surface(h,m.stock,42,5,(u,v)=>face(u,0,-12*v));
    surface(h,m.edging,42,4,(u,v)=>face(u,.07*v,3.8));
    surface(h,m.edging,42,2,(u,v)=>face(u,0,mix(3.8,-2,v)));
    tube(h,m.inlay,Array.from({length:19},(_,j)=>face(j/18,.071,3.7)),.51);
  }
  // Extend the central bar over the crown. Its vents face forward, so
  // the ridges along its length stay visible from above.
  const top=group(g,'Crown duct');
  const z=[-65,-53,-31,-11,13,34,56,72,85,91,94];
  const y=stealth?[174,188,199,201,201,197,183,168,151,137,128]:
    [158,177,190,198,199,193,180,166,146,120,112];
  const run=z.map((depth,i)=>[depth,y[i]]);
  panel(top,m.armor,[...run,[68,117],[31,156],[0,172],[-40,155],[-62,149]],stealth?36:20,1.27,[0,0,0],[0,-Math.PI/2,0]);
  if(stealth) {
    patch(top,m.edging,run.map(([d,h])=>[[-11,h+1.34,d],[11,h+1.34,d]]),.1);
    tube(top,m.inlay,run.map(([d,h])=>[-10,h+1.43,d]),.56);
    tube(top,m.inlay,run.map(([d,h])=>[10,h+1.43,d]),.56);
    const port=group(top,'Forehead breather',[0,129,95],[.22,0,0]);
    panel(port,m.gun,[[-18,-5],[-13,6],[13,6],[18,-5]],4,1);
    for(let j=-1;j<=1;j++)box(port,m.recess,[9*j,0,2.7],[6,9,3],.86,[0,0,-.19*j]);
  }
  // A saddle over the headset continues the plates down to the jaw.
  for(const s of sides) {
    const h=group(g,'Pilot ear pad');h.scale.x=s;
    const cup=group(h,'Comms fairing',[65,88,-7],[0,Math.PI/2,0]);
    panel(cup,m.inlay,[[-33,-46],[-29,21],[-14,39],[20,32],[29,-38],[11,-55]],17,2,[0,0,-12]);
    if(stealth) {
      const shape=[[-43,-75],[-41,16],[-28,44],[-8,55],[19,55],[37,31],[42,-69]];
      panel(cup,m.inlay,shape,14,1.44);
      panel(cup,m.shell,shape.map(([x,y])=>[x*.95,y*.98]),11,1.49,[0,0,10]);
      cylinder(cup,m.edging,[1,22,16],22,6,'z');
      cylinder(cup,m.armor,[1,22,20],17,5,'z');
      cylinder(cup,m.moulding,[1,22,23],11,4,'z');
      ring(cup,m.gun,[1,22,24],11.4,.87,'z');
      for(let j=0;j<3;j++) {
        const slot=group(cup,'Side inlet',[-40,-34+9*j,7],[0,-Math.PI/2,0]);
        box(slot,m.graphite,[0,0,0],[17,5,3],.77);
        box(slot,m.edging,[0,0,1.8],[15,2.1,1.2],.4);
      }
    } else {
      const outer=[[-39,-23],[-31,18],[-25,34],[-14,43],[3,46],[15,41],[24,33],[33,11],[38,-37],[36,-49],[25,-54],[-31,-53],[-39,-48]];
      panel(cup,m.edging,outer,18,3);
      panel(cup,m.shell,outer.map(([x,y])=>[x*.97,y*.95]),6,2,[0,0,10]);
      const insert=[[-22,-42],[-16,12],[-10,24],[-3,27],[5,25],[11,19],[16,6],[21,-42]];
      panel(cup,m.inlay,insert,2,1.5,[0,0,13]);
      panel(cup,m.armor,insert.map(([x,y])=>[x*.83,y*.97]),3,1.1,[0,0,14.5]);
      tube(cup,m.edging,[[-40,-38,14],[-16,-39,14],[13,-39,14],[34,-38,14]],1.3);
    }
  }
}

function maskHalf(g,m,stealth) {
  const glass=group(g,'Pilot eye');
  // The two panes meet in a narrow key over the respirator. The sides
  // are cut considerably higher on the low-observable helmet.
  const brow=[[0,114,84],[6,114,84],[17,114,82],[31,114,80],[43,114,74],[50,114,70],[54,114,66]];
  const lip=stealth?
    [[0,108,86],[7,107,86],[17,104,85],[31,101,80],[45,99,76],[49,99,70],[52,101,65]]:
    [[0,72,92],[4,72,92],[9,94,85],[27,89,83],[42,85,76],[48,84,71],[52,85,65]];
  patch(glass,m.tinted,[lip,brow],.64,6);
  const top=lip.map(([x,y,z])=>[x,y-.9,z+2]);
  patch(glass,m.stock,[lip,top],.61);
  const sill=stealth?
    [[0,102,90],[7,101,90],[17,98,88],[32,90,85],[45,87,76],[55,93,66],[60,103,48]]:
    [[0,71,93],[5,71,93],[13,86,91],[26,79,85],[40,72,79],[50,73,68],[56,83,59]];
  patch(g,m.shell,[top,sill],.35,6);
  const base=stealth?
    [[0,95,94],[8,94,93],[17,90,92],[27,79,89],[38,70,83],[50,78,69],[60,91,47]]:
    [[0,69,95],[6,69,95],[12,67,94],[18,61,93],[24,55,91],[41,62,80],[55,71,63]];
  patch(g,stealth?m.edging:m.shell,[sill,base],.35,6);
  if(stealth) {
    const border=sill.map(([x,y,z])=>[x,y-2,z+1]);
    patch(g,m.gun,[sill,border],.48);
  }
  const rail=stealth?[[38,65,82],[51,73,65],[63,89,37],[65,99,23]]:
    [[24,55,91],[41,62,80],[55,71,63],[65,91,31]];
  const edge=[[25,18,97],[40,25,86],[57,32,59],[63,35,23]];
  const lower=[[22,8,99],[35,13,83],[54,19,59],[63,23,23]];
  if(!stealth)patch(g,m.edging,[lower,edge],.38,7);
  patch(g,m.inlay,[lower,lower.map(([x,y,z])=>[x*.82,y+8,z*.47])],.44);
  const cheek=(u,v,d)=>{
    const p=through(edge,u,.42),q=through(rail,u,.42);
    const recess=clamp(Math.min(u,1-u,v,1-v)*8);
    return [mix(p[0],q[0],v)-recess*d,mix(p[1],q[1],v),mix(p[2],q[2],v)-recess*d*.6];
  };
  if(!stealth) {
    surface(g,m.inlay,27,15,(u,v)=>cheek(u,v,4.8));
    surface(g,m.edging,22,13,(u,v)=>cheek(.14+.74*u,.14+.72*v,3.8));
  }
  patch(g,m.shell,[
    [rail[2],rail[3],[66,91,14]],
    [sill[6],[63,96,32],[68,97,14]],
    [top[6],[63,97,42],[69,101,14]],
    [brow[6],[64,115,45],[70,115,14]]
  ],.21,6);
  if(stealth) {
    patch(g,m.edging,[
      [[34,64,88],[46,64,78],[58,65,56],[66,64,30]],
      [[36,72,86],[48,76,74],[60,81,55],[66,84,29]],
      [[40,81,81],[52,84,70],[61,93,52],[67,94,29]]
    ],.31,6);
  } else {
    const surround=[[13,89,92],[24,85,89],[41,79,80],[51,77,69]];
    patch(g,m.armor,[base.slice(2,6),surround],.4);
    for(let j=0;j<3;j++) {
      const y=65+j*5;
      const vent=group(g,'Pilot exhaust',[16+2.8*j,y,94.1-1.23*j],[.24,.47,-.79]);
      box(vent,m.gun,[0,0,-1],[8.3,2.1,2.8],.97);
      box(vent,m.recess,[0,0,.23],[6.4,1.33,1.3],.59);
    }
  }
}

function respirator(g,m,stealth) {
  const part=group(g,'Respirator shroud');
  const y=stealth?86:70;
  const arch=(w,h)=>{
    const a=[];
    for(let i=0;i<=12;i++)a.push([w*Math.cos(Math.PI*i/12),h-w+w*Math.sin(Math.PI*i/12)]);
    return [...a,[-w,2],[w,2]];
  };
  const face=(outline,mat,depth,bevel,z)=>
    panel(part,mat,outline,depth,bevel,[0,0,z],undefined,(x,y,d)=>[x,y,d-y*.256]);
  face(arch(stealth?29:21,y+2),m.shell,29,2.5,97).name='Intake shell';
  face(arch(stealth?17:16,y-11),m.edging,7,1.49,112);
  face(arch(stealth?14:13,y-15),m.gun,4,1.28,116);
  face(arch(stealth?11:10,y-18),m.recess,3,.95,118);
  if(stealth) {
    const socket=group(g,'Center hose coupling',[0,53,106],[.34,0,0]);
    cylinder(socket,m.gun,[0,0,0],12.88,13,'z');
    cylinder(socket,m.recess,[0,0,6],10,2,'z');
    ring(socket,m.moulding,[0,0,6],10.23,1.2,'z');
  } else {
    face(arch(6,47),m.graphite,2,.89,120);
    face(arch(3,43),m.stock,1.4,.66,121.4);
  }
  for(const s of sides) {
    const lip=group(part,'Respirator edge');lip.scale.x=s;
    if(stealth) {
      patch(lip,m.armor,[
        [[18,3,108],[30,7,104],[44,16,90],[56,19,58],[67,21,24]],
        [[18,48,99],[29,47,97],[39,44,86],[51,46,67],[66,51,29]],
        [[8,79,91],[22,74,92],[34,69,87],[45,70,76],[65,86,25]],
        [[0,95,94],[17,90,92],[33,75,86],[47,74,73],[64,92,24]]
      ],.54,6);
      patch(lip,m.edging,[
        [[18,3,108],[30,7,104],[44,16,90],[56,19,58],[67,21,24]],
        [[18,2,83],[30,7,82],[43,13,67],[55,18,55],[64,21,17]],
        [[8,15,44],[18,14,45],[29,18,43],[40,22,31],[52,23,14]]
      ],.61);
      for(let i=0;i<3;i++) {
        const x=31+i*5.13;
        const filter=group(lip,'Chin filter',[x,25+1.87*i,103.1-i*3.84],[.21,.68,.22]);
        box(filter,m.inlay,[0,-1,-4],[5.6,29,7.9],1.1);
        box(filter,m.gun,[0,0,.46],[3.27,24,1.1],.46);
        box(filter,m.stock,[0,0,1],[1.33,22,1.3],.5);
      }
    } else {
      patch(lip,m.shell,[
        [[15,4,111],[19,6,102],[25,8,97],[37,14,82]],
        [[16,32,105],[22,32,100],[26,32,96],[27,35,91]],
        [[12,65,94],[17,59,95],[23,55,94],[29,55,89]]
      ],.61,6);
      const socket=group(lip,'Front hose coupling',[23,21,99],[.29,1.36,-.26]);
      cylinder(socket,m.edging,[0,0,-3],12.25,12,'z');
      cylinder(socket,m.gun,[0,0,1],11,6,'z');
      ring(socket,m.graphite,[0,0,4],9.46,.99,'z');
    }
  }
}

export function pressureHelmet(g,m,stealth) {
  g.scale.set(stealth?.992:.964,1,stealth?.95:.835);
  crown(g,m,stealth);
  for(const s of sides) {
    const mask=group(g,'Half mask');mask.scale.x=s;
    maskHalf(mask,m,stealth);
  }
  respirator(g,m,stealth);
}
