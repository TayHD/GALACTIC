// Sealed BARC respirator and raised engineering optics. The curved
// cut-outs use the same side and rear seams as the Phase II skull.
import {group,box,panel,patch,cylinder,ring,tube,surface,through,sides,mix,loft,insetScrew,coons} from './geometry.js';

export function barcFace(g,m,kind,outline,hollow) {
  const deep=kind==='engineer';
  const top=[[0,114.5,79],[8,114.5,78.5],[17,114.5,77.1],[25,114.5,74.8],[33,114.5,71],[42,114.5,65.6],[48,114.5,59.7],[51.4,114.5,54],[52.3,114.5,51],[53,114.5,48]];
  const inner=[[0,105.8,80.2],[6.6,103.4,80.2],[13.7,96,79],[20,93.5,77],
    [28,93.6,74],[36,95.4,70],[43,98,64],[48,102.5,58.8],[51.4,107,54],[53,112,48.5]];
  if(deep) {
    for(const p of inner)p[1]-=6.1;
    inner.at(-1)[1]=108;
  } else {
    // The rider's lens narrows in a straight line to the temple. Keep a
    // tight bend at the nose instead of borrowing the deep engineer cups.
    inner.splice(0,inner.length,[0,107,80.2],[4,106,80.2],[13.6,93,79],
      [15,92,78.6],[24,94.5,75.6],[34,98,71],[43,101.5,64],
      [48,104,58.8],[51.4,106.5,54],[53,109,48.5]);
  }
  const shield=(u,v)=>{
    const p=through(inner,u,deep?.98:.45), q=through(top,u,.98);
    return p.map((k,j)=>mix(k,q[j],v)+(j===2?.32*Math.sin(Math.PI*v):0));
  };
  const guard=inner.map(([x,y,z],i)=>[x,y-.52,z+(i<7?4.4:3.5)]);
  const lip=guard.map(([x,y,z],i)=>[x+.2*i,y-6.7+i*.28,z+1.98-i*.13]);
  lip[0][0]=0;
  surface(g,m.tinted,63,15,shield);
  patch(g,m.gasket,[guard,inner],.79);
  patch(g,m.armor,[lip,guard],.87);
  const base=lip.map(([x,y,z],i)=>[x,y-.74,z-1.91]);
  patch(g,m.edging,[base,lip],.8);
  // The eye cowling ends forward of the ear; a dark insert fills the corner.
  patch(g,m.armor,[
    [base[9],[57,104,42],[59,101,29],[60,100,22]],
    [guard[9],[57,111,41],[59,109,29],[60,109,22]],
    [top[9],[57,114,41],[59,114,29],[60,114,22]]
  ],.78);
  const edge=[[40.5,47.75,68],[38.9,53.7,67],[38.7,64,65],[40.1,74,64],
    [41.3,83,63.3],[44.7,86.5,61],[49,91,58],[53,97,54],base[9]];
  const ridge=[outline[0],[0,78.5,89.4],[0,87.3,88.2],base[0]];
  const face=coons(u=>through(outline,u,.9),u=>through(base,u,.93),v=>through(ridge,v,.84),v=>through(edge,v,.8),.28);
  surface(g,m.armor,54,40,face);
  patch(g,m.edging,[
    [edge[0],[49.5,54.6,56],[55.2,60.7,39],[60,64,22]],
    [edge[1],[47.7,57,53],[55.1,63,38],[60,67,22]],
    [edge[2],[46.5,65,51],[54,68,37],[60,72,22]],
    [edge[3],[45.8,73,50],[53.3,74,36],[60,75,22]],
    [edge[4],[47.7,79,48],[54,81,36],[60,79,22]],
    [edge[5],[50.7,82.3,51],[56,84,35],[60,81,22]],
    [edge[6],[54.6,88.4,49],[57,91,33],[60,88,22]],
    [edge[7],[56.4,95,47],[58,97,31],[60,95,22]],
    [edge[8],[57,104,42],[59,101,29],[60,100,22]]
  ],.48,5);
  if(deep)return; // Smooth cheek plane on the engineering mask.
  const port=group(g,'Recessed cheek microphone',[44,68,55],[.07,1.06,-.06]);
  port.scale.set(.73,.88,.65);
  cylinder(port,m.inlay,[0,0,0],6.7,11,'z',5.6);
  cylinder(port,m.gun,[0,0,5.7],4.58,1.6,'z');
  cylinder(port,m.recess,[0,0,6.6],3.3,.76,'z');
  ring(port,m.metal,[0,0,6.9],3.65,.45,'z',20);
  panel(g,m.gun,[[-6,93.5],[0,94.2],[6,93.5],[3.3,95],[0,95.6],[-3.3,95]],.91,.3,[0,0,87.9]);
}

export function closedValve(h,m,type,muzzle,jaw) {
  const engineering=type==='engineer';
  const c=group(h,'Sealed respirator');
  const frown=(u,v,offset)=>{
    const bottom=through(muzzle,u,.89), top=through(jaw,u,.89);
    return bottom.map((n,j)=>mix(n,top[j],v)+(j===2?offset:0));
  };
  surface(c,m.armor,56,9,(u,v)=>frown(u,v,0));
  surface(c,m.inlay,56,2,(u,v)=>frown(u,.79+.10*v,.17));
  if(engineering) {
    for(const [a,b] of [[.001,.27],[.41,.77]]) surface(c,m.graphite,18,5,(u,v)=>frown(mix(a,b,u),.71+v*.22,.24));
  }
}

export function chinSections(type) {
  const engineer=type==='engineer';
  const lower=[
    [[0,6.4,96.2],[6,6.6,96.1],[13.1,7.6,95.3],[18.3,8.6,94.5],[24.1,9.5,92.8],[31.1,10.8,90.4],[38.4,11.7,87.1],[43.8,12.7,84]],
    [[0,10.6,102.4],[6,10.8,102.2],[12.7,11,101.5],[18,11.6,100],[24.5,12,97.7],[32.4,12.7,95.1],[41.3,14.2,91.1],[48.2,15.7,87.3]],
    [[0,18,107],[5,18.5,106.5],[11.2,18.6,106.2],[17,18.6,104.7],[23,19.3,102.4],[30.7,19.6,99.2],[39,20.9,94.6],[46.8,23.9,89.6]],
    [[0,37,105],[5,37,104.1],[10.4,37,103.5],[16,37,102.3],[22,37,99.9],[29,37.7,96.2],[36,38.6,91.8],[43.9,39,85.8]],
    [[0,55,98],[4,54.8,97.8],[10,54,96.6],[16,52,94.1],[22,50.4,91],[28.3,48,86.4],[34.7,47.3,79.8],[41.8,46.6,70.7]]
  ];
  if(engineer) for(const row of lower) for(const p of row) p[2]+=Math.max(0,1-p[0]/46)*5.5;
  return lower;
}

export function fieldChin(g,m,type) {
  const tech=type==='engineer';
  const valve=group(g,'Vocoder shroud',[0,0,tech?110.9:105.4],[-.11,0,0]);
  const outline=tech?[[-30,10],[-30,18],[-16,31],[-6,43],[0,46],[6,43],[16,31],[30,18],[30,10],[23,6],[-23,6]]:
    [[-15,9],[-14,17],[-8,34],[-6,36],[0,37],[6,36],[8,34],[14,17],[15,9],[12,7],[-12,7]];
  const warp=(x,y,z)=>[x,y,z-.011*x*x];
  panel(valve,m.gasket,outline,8,1.27,[0,0,-1],null,warp);
  panel(valve,m.recess,outline.map(([x,y])=>[x*.91,(y-20)*.9+20]),3,1.11,[0,0,2.6],null,warp);
  for(let j=-3;j<=3;j++) {
    const h=(tech?30:25)-Math.abs(j)**2*1.38;
    const x=j*3;
    const fin=group(valve,'Intake rib',[x,7.6+h*.5,4.2-.012*x*x],[.02,0,.05*j]);
    box(fin,m.graphite,[0,0,0],[1.8,h,3],.64);
    box(fin,m.gun,[0,-h*.15,1.54],[.75,h*.62,1],.22);
  }
  if(tech) for(const side of sides) {
    const filter=group(valve,'Auxiliary filter',[side*20.5,15,2.4],[0,side*.38,0]);
    cylinder(filter,m.metal,[0,0,0],8.8,5,'z');
    cylinder(filter,m.recess,[0,0,2.2],6.7,2,'z');
    ring(filter,m.edging,[0,0,3.25],7.3,.86,'z');
    ring(filter,m.gun,[0,0,3.25],4.6,1.1,'z');
  }
  // The flat neck seat meets the flared lower shell at the rear.
  for(const s of sides){
    const h=group(g,'Chin closure');h.scale.x=s;
    const outer=[...chinSections(type)[0],[47.8,13.5,81],[55,14.7,72]];
    patch(h,m.edging,[outer,outer.map(([x,y,z])=>[x*.8,9+y*.3,z*.56])],.85,5);
  }
}

export function engineerVisor(g,m) {
  g.scale.set(1.064,1,.939);
  const brim=group(g,'Engineering brow');
  loft(brim,m.edging,[[106,60,75],[109,63,79],[129,63,76],[137,62,74]],([x,y,z],{c,j})=>
    [x,y+Math.min(0,c)*[4,4,1,1][j],z],96);
  const spine=group(g,'Engineering back',[0,83,-73],[0,Math.PI,0]);
  cylinder(spine,m.inlay,[0,22,2],12,6,'z');
  cylinder(spine,m.armor,[0,22,5],10,2,'z');
  // Twin armored blocks straddle the shielded central camera.
  for(const s of sides) {
    const h=group(g,'Blast guard');h.scale.x=s;
    const rows=[
      [[7.6,106,93],[16,106,92.1],[27,106,88],[39,106,79],[49,106,65],[59,106,45],[65,110,25]],
      [[10,137,89],[20,136,87.7],[32,133.5,82.5],[43,131,72],[54,127,57],[62,125,42],[66,124,22]],
      [[11,161,79],[22,160,77.5],[34,157,72.6],[47,155,60.5],[55,151,48.4],[60,148,34],[62.5,145,17]],
      [[16,181,59],[25,180,57],[35,178,52],[44,173,43],[49,169,36],[52,167,24],[54,164,13]],
      [[19,190,25],[24,189,24],[30,186,21],[37,181,19],[43,177,16],[47,174,13],[48,173,8]],
      [[19,187,-9],[23,187,-9],[30,185,-9],[36,181,-9],[42,176,-9],[46,172,-9],[47,170,-9]]
    ];
    const face=(u,v,d=0)=>{
      const [x,y,z]=through(rows.map(row=>through(row,u,.95)),v,.93);
      return [x+d*u*.63,y+d*v,z+d*(1-u)*(1-v)];
    };
    surface(h,m.armor,36,30,(u,v)=>face(u,v)).name='Brow shell';
    for(const e of [0,1]) {
      surface(h,m.edging,30,4,(u,v)=>face(u,e,-18*v));
      surface(h,m.edging,4,30,(u,v)=>face(e,v,-23*u));
    }
    for(const t of [.112,.6,.83])surface(h,m.inlay,2,30,(u,v)=>face(t+u*.012,v,.31));
    const sensor=group(h,'Sensor',[29.3,128,86],[-.28,.43,-.08]);
    cylinder(sensor,m.edging,[0,0,-1],11.4,4.7,'z');
    cylinder(sensor,m.inlay,[0,0,1],10.6,2,'z');
    ring(sensor,m.edging,[0,0,2],9.7,.54,'z');
    for(const i of [-1,1]) insetScrew(sensor,m,[i*8,0,2.1],'z',1.27);
    // Raised crescent around the ear, terminating in a dark rear return.
    const ear=group(h,'Engineering headset',[60,98,2],[0,-Math.PI/2,0]);
    panel(ear,m.edging,[[-31,-38],[-26,5],[-22,18],[-17,25],[-7,30],
      [8,28],[19,23],[25,13],[28,2],[27,-27],[22,-41],[-4,-49]],6,1.39);
    panel(ear,m.armor,[[-24,-33],[-22,3],[-18,17],[-7,23],
      [4,23],[16,16],[22,3],[19,-31],[10,-37],[-11,-39]],5,1.2,[0,0,-3.7]);
    tube(ear,m.inlay,[[-26,-25,-5],[-25,3,-5],[-20,19,-5],[-8,26,-5],[8,25,-5],
      [21,15,-5],[25,3,-5],[24,-19,-5]],1.51);
    const well=group(h,'Engineering vent',[55.2,45,-50],[0,2.89,0]);
    loft(well,m.armor,[[-18,20.2],[-7,20.4],[6,19.6],[8,19],[9,18],[8,16.6],[7,16.4]],null,60,false).rotation.x=Math.PI/2;
    loft(well,m.stock,[[7,16.42],[4,16.24],[-2,15.83],[-5,15.4]],null,60,false).rotation.x=Math.PI/2;
    cylinder(well,m.recess,[0,0,-4],15.9,2,'z');
    for(let i=-3;i<=3;i++)box(well,m.graphite,[0,4.1*i,-2.6],[Math.sqrt(235-16.8*i*i)*2,1,.83],.27);
    const hatch=group(h,'Engineering hatch',[29,76,-66],[0,2.77,0]);
    panel(hatch,m.edging,[[-13,-6],[-13,4],[12,7],[11,-6]],3,.75);
    panel(hatch,m.armor,[[-11,-5],[-11,3],[11,6],[10,-5]],2,.61,[0,0,1.6]);
  }
  const camera=group(g,'Engineering optics',[0,0,0]);
  panel(camera,m.edging,[[-7,107],[7,107],[16,167],[-16,167]],17,1.5,[0,0,-8],null,
    (x,y,z)=>[x,y,z+90-.0043*(y-107)**2]);
  const lens=group(camera,'Scanner',[0,154,82],[-.421,0,0]);
  const frame=[[-9,-8],[9,-8],[11,8],[6,10],[-6,10],[-11,8]];
  panel(lens,m.inlay,frame,4,.91);
  panel(lens,m.gasket,frame.map(([x,y])=>[x*.95,y*.95]),3,.62,[0,0,1.7]);
  panel(lens,m.tinted,frame.map(([x,y])=>[x*.85,y*.85]),2,.54,[0,0,2.72]);
  box(camera,m.inlay,[0,125,88],[14,22,3],1.43,[-.17,0,0]);
  box(camera,m.armor,[0,125,89.6],[12,18,2],.93,[-.17,0,0]);
}

// Marine command cowl. The cheek fairing rolls backward into a skirt
// that shields the neck. A tiny external receiver sits over the left ear.
export function marineCommander(g,m) {
  const boot=group(g,'Command helmet seal');
  loft(boot,m.gasket,[[8,46,50],[12,50,54],[26,53,56],[55,58,63,0,-2],[111,61.5,69,0,-2]],null,84);
  for(const s of sides) {
    const h=group(g,s<0?'Starboard shield':'Port shield'); h.scale.x=s;
    const eye=[[0,72,88],[4,72,87.9],[6,86,86.4],[8.5,101,84.7],[12.2,105.4,83.2],
      [20,104.3,79.9],[31,99.7,74],[43,94,65],[49,91,57],[51,92,55],[52.2,99,53.4],[52.6,108,52.7],[52.2,114,52]];
    const top=[0,4,7,11,16,21,27,32,37,42,46,49,51.6].map(x=>[x,114.7,79.8-.00885*x*x-.00000071*x**4]);
    patch(h,m.tinted,[eye,top],.82,7);
    const high=eye.map(([x,y,z],i)=>[i>7?x+1:x,y,z+4.2]);
    patch(h,m.edging,[high,eye],.88);
    const nose=[[4,72,92.1],[9.7,71.4,91.3],[14.3,73.5,88.2],[23,76.2,83.5],[34.1,80.9,75.5],[45,86,67.4],[50,91,61.2]];
    const side=coons(u=>through(nose,u,.62),u=>through(high,(3+5*u)/12,.86),
      v=>through(high,(1+2*v)/12,.92),v=>[50+.32*v*(1-v),91+.1*v,61.2+.22*v],.35);
    surface(h,m.armor,39,26,side);
    patch(h,m.graphite,[
      [[0,61.6,93.8],[6.6,61.9,93.3],[13,61.8,92]],
      [[0,72.2,92.1],[4.1,72,92],[11,71.7,90]]
    ],.78);
    const fairing=[
      [[0,25,103.7],[8,24.9,102.9],[12,21,101.3],[19.7,23,99.7],[26.6,23.2,96.4],[32,20.6,92],[38,15,86.3]],
      [[0,31,104.9],[9,30.8,104],[15.5,30.8,102],[24,30.8,98],[31.1,30.6,94],[37.4,25.4,88.3],[41.2,20.4,82]],
      [[0,44,101.3],[6,43.9,100.4],[10.6,43.5,99.4],[16.7,42,97.6],[23.4,39,94.6],[29,34.2,91],[32.3,30.5,86.1]],
      [[0,57.8,96.4],[6,57.7,96],[9.2,57.6,95.3],[12,57.1,94.4],[14.3,55.4,93.6],[16.3,54,92.5],[18.6,52,90.5]],
      [[0,62,94.1],[5,62,93.7],[9,62,92.7],[11.7,62,92.1],[13,62,91],[14,62,90.2],[15.6,62,89.1]]
    ];
    patch(h,m.armor,fairing,.88,6);
    const plug=group(h,'Breathing nozzle',[26.4,16.7,94.6],[.48,.34,0]);
    cylinder(plug,m.armor,[0,0,-7],16,12,'z',14.9);
    cylinder(plug,m.gasket,[0,0,-1],12,4,'z');
    cylinder(plug,m.recess,[0,0,1],10,3,'z');
    ring(plug,m.gun,[0,0,2.3],8.6,1.43,'z');
    cylinder(plug,m.graphite,[0,0,2.2],6,1,'z');
    for(let k=-3;k<=3;k++) box(plug,m.gasket,[k*1.3,0,3],[.61,7.5,1.24],.24);
    // The cheek on this variant is deep, smooth and inset all the
    // way to the aerator. Grooves are part of its raised outline.
    const cheek=[
      [[28,6,84],[35,9,80],[41,15,75],[51,23,59],[59,26,42],[64,29,22],[65,31,11]],
      [[38,15,86.3],[44,18,81],[52,21,75],[59,26,62],[64.5,33,47],[68,39,27],[66,45,12]],
      [[41.2,20.4,82],[45,23,78],[53,27,71],[61,34,59],[67,41,46],[68.4,49,30],[65,56,13]],
      [[32.3,30.5,86.1],[35.8,31,82],[47,34.7,73],[60,42,60],[65,49.2,46],[66,58,31],[64,64,14]],
      [[18.6,52,90.5],[22.2,50,85],[35,51,74.1],[47,53,63],[58.6,59,50],[63,65,32],[63,71,14]],
      [[15.6,62,89.1],[18.2,60,83],[26,58,75.5],[41.7,62,65],[56,66,50],[62,73,33],[62,80,14]],
      [[15,73,89.4],[17.1,70,83],[23.6,69,77],[41,72,65.5],[54,76,52],[61,83,34],[62,92,16]],
      [[23,76.2,83.5],[24,73.6,80.8],[27.9,73.5,76],[41.2,76,65.9],[53.9,82.7,54],[60,88.8,37],[62.2,99,16]],
      [[34.1,80.9,75.5],[35,79.2,73],[40,79,68],[48.2,81.4,61],[54.6,86.6,52],[59.6,94,38],[63,103,17]],
      [[45,86,67.4],[45.5,84.3,66.5],[48,84.2,62.2],[52,86,59],[56,91,51],[60.2,98,40],[63,111,17]],
      [[50,91,61.2],[52,90.6,59],[53.6,91,56.4],[55,92,54.4],[57,96,50.3],[60.4,102,41],[63.2,114,17]]
    ];
    patch(h,m.edging,cheek,.85,5);
    const seam=[cheek[1][0],cheek[2][0],cheek[3][0],cheek[4][0],cheek[5][0],cheek[6][0],...nose.slice(3)];
    tube(h,m.moulding,seam,1.16);
    tube(h,m.armor,seam.map(([x,y,z])=>[x+.41,y+.41,z+.23]),.86);
    patch(h,m.armor,[
      [high[8],[55,92,55.5],[57,96,50.3],[60.4,102,41],[63.2,114,17]],
      [high[9],[56,95,55],[58,100,50],[60.3,104,41],[63.5,115,20]],
      [high[10],[56.2,100,54],[58.4,104,49],[60.6,107,41],[63.7,116,20]],
      [high[11],[56,108,54],[58.3,109,49],[60.7,110.4,41],[63.8,117,20]],
      [high[12],[55.8,114.6,54],[58.4,115,49],[61,115,41],[64,118,20]]
    ],.74,5);
    const point=(u,v,r)=>{
      const p=through(cheek.map(row=>through(row,u,.85)),v,.85);
      return [p[0]+r*.68,p[1],p[2]+r*.74];
    };
    for(let j=0;j<3;j++) {
      const t=.422+j*.072;
      surface(h,m.moulding,3,13,(u,v)=>point(t+.031*u,.501+.231*v,.32));
      surface(h,m.inlay,2,13,(u,v)=>point(t+.031+.016*u,.496+.245*v,.49));
    }
    patch(h,m.edging,[cheek[0],cheek[0].map(([x,y,z])=>[x*.72,10,z*.63])],.89);
    const sideShroud=[
      [[87,13,36],[87,16,25],[83,19,-10],[73,23,-42],[55,24,-67],[34,25,-80],[15,26,-86],[0,26,-87]],
      [[86,14,37],[85,17,26],[82.2,20,-9],[72,24,-42],[54,25,-67],[33,26,-80],[14,27,-86],[0,27,-87]],
      [[79,46,38],[79,47,25],[76,50,-7],[65.4,54,-39],[51,56,-65],[32,57,-76],[14,58,-82],[0,58,-82.5]],
      [[72,81,39],[72,82,23],[69,83,-9],[60,86,-37],[48.2,86.6,-61],[30,86,-72.3],[13,86,-76],[0,86,-77]],
      [[65,113,37],[67,113,24],[64,113,-10],[57.7,113,-37],[45.3,113,-56],[29,113,-67.6],[13,113,-72.6],[0,113,-73.5]],
      [[64,122,30],[65,122,19],[64,122,-9],[56,122,-36],[44,122,-56],[28,122,-66.5],[12,122,-72],[0,122,-73]]
    ];
    patch(h,m.armor,sideShroud,.91,7);
    const inside=sideShroud.map(row=>row.map(([x,y,z],i)=>[x*.942,y+.36,z*(i<2?1:.951)]));
    patch(h,m.inlay,inside,.91,6);
    patch(h,m.armor,[sideShroud[0],inside[0]],.74,5);
    patch(h,m.edging,[sideShroud.map(row=>row[0]),inside.map(row=>row[0])],.83,4);
    tube(h,m.shell,sideShroud.map(row=>row[0]),1.52);
    const flap=group(h,'Comlink flap',[67,110,-1],[0,1.55,-.16]);
    panel(flap,m.armor,[[-32,9],[29,9],[18,-16],[4,-33],[-5,-33],[-21,-17]],3,1.46);
    tube(flap,m.inlay,[[-31,9,1.6],[-24,-11,1.7],[-10,-30,1.7],[1,-34,1.66],[15,-23,1.64],[29,9,1.62]],1.41);
  }
  const mouth=group(g,'Vocoder',[0,15,99]);
  box(mouth,m.recess,[0,0,0],[20,22,10],3);
  for(let i=-3;i<=3;i++) box(mouth,m.graphite,[i*2.58,0,5.47],[1.4,20,1.87],.62);
  const com=group(g,'Cowl aerial',[66,119,7]);
  cylinder(com,m.gun,[0,6,0],4.5,13,'y',3);
  cylinder(com,m.gun,[0,46,0],1.1,81,'y',.79);
  cylinder(com,m.alloy,[0,87,0],1.41,3);
  cylinder(g,m.armor,[0,113,-75],16,10,'z');
  cylinder(g,m.edging,[0,113,-80],13.7,2.71,'z');
  box(g,m.inlay,[0,113,-81.6],[26,1.45,1.55],.36);
}
