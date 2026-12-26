// Light reconnaissance equipment. These parts take the same joint
// coordinates as the standard kit, including for seated vehicle crews.
import {group,loft,box,panel,patch,cylinder,ellipsoid,ring,tube,surface,span,sides,tau,clamp,bell,mix,through} from './geometry.js';

// A short breastplate over the webbed waist. The open armhole curves away
// from the deltoid and the front lip sits higher than its outer ends.
function bib(core,m) {
  const plate=group(core,'Scout breastplate');
  for(const s of sides) {
    const h=group(plate,'Wing');
    h.scale.x=s;
    const edge=[[0,799,110],[11,798,105],[52,792,99],[89,783,80],[114,778,53],[121,777,3]];
    const neck=[[0,887,62],[12,887,61],[37,891,54],[54,899,44],[59,915,31],[60,923,1]];
    const rows=[
      edge,
      [[0,805,115],[11,804,110],[54,798,104],[90,789,85],[117,784,54],[124,783,3]],
      [[0,829,113],[11,828,109],[50,823,105],[83,813,88],[104,802,61],[119,799,4]],
      [[0,860,98],[10,861,94],[44,858,88],[71,850,81],[81,837,65],[86,826,54]],
      [[0,883,69],[12,884,68],[40,887,62],[63,893,53],[74,903,44],[82,913,25]],
      neck
    ];
    patch(h,m.armor,rows,.66,6);
    const inner=rows.map(row=>row.map(([x,y,z])=>[x*.953,y+1,z*.936]));
    patch(h,m.inlay,inner,.66,5,true);
    for(const i of [0,5])patch(h,m.edging,[rows[i],inner[i]],.6);
    patch(h,m.edging,[rows.map(r=>r[5]),inner.map(r=>r[5])],.71);
    const bridge=group(h,'Yoke',[70,916,-4],[0,0,-.14]);
    // The arc runs over the shoulder from the front plate to the rear.
    surface(bridge,m.shell,32,18,(u,v)=>{
      const a=u*tau,z=mix(-52,52,v);
      return [16*Math.sin(a),3+6*Math.cos(a)-.009*z*z,z];
    },{wrap:true,caps:true});
    tube(bridge,m.edging,[[13,-6,-39],[14,1,-20],[14,6,0],[14,2,24],[13,-12,43]],1.4);
    patch(h,m.armor,[
      [[0,799,-96],[41,797,-92],[77,790,-77],[110,776,-53],[121,777,3]],
      [[0,806,-100],[41,803,-98],[81,797,-83],[114,783,-55],[124,783,3]],
      [[0,840,-99],[41,837,-93],[74,829,-82],[105,821,-58],[121,803,5]],
      [[0,888,-81],[37,887,-79],[63,889,-65],[79,878,-58],[86,864,-49]],
      [[0,907,-45],[33,909,-46],[53,916,-31],[68,918,-27],[82,913,-25]]
    ],.68,6,true);
  }
  tube(plate,m.edging,[[0,801,111],[0,809,115],[0,829,113],[0,860,98],[0,882,70]],1.45);
}

function satchel(g,m,p,rot,w,h,d,canvas=m.insulated) {
  const bag=group(g,'Web pouch',p,rot);
  box(bag,canvas,[0,0,0],[w,h,d],4.6);
  const y=h*.5,x=w*.5,z=d*.5;
  panel(bag,canvas,[[-x+1,y-2],[x-1,y-2],[x-3,y-17],[x-8,y-22],[-x+8,y-22],[-x+3,y-17]],
    4,1.04,[0,0,z+.7],null,(x,y,z)=>[x,y,z-.0016*x*x]);
  tube(bag,m.inlay,[[-x+3,y-17,z+2],[-x+7,y-21,z+2.7],[x-7,y-21,z+2.7],[x-3,y-17,z+2]],.76);
  tube(bag,canvas,[[-x+2,-y+5,z-1],[0,-y+3,z],[x-2,-y+5,z-1]],.92);
}

function webbing(core,m,upperOnly,seated) {
  const wrap=group(core,'Scout cummerbund');
  loft(wrap,m.duck,[[660,106,82],[666,111,87],[713,113,88],[767,112,86],[810,106,83]],null,64);
  surface(wrap,m.duck,160,21,(u,v)=>{
    const a=tau*u,b=tau*v;
    const fold=1.55*Math.sin(32*a)+.84*Math.cos(6*b+.2*Math.cos(9*a));
    return [(112+fold)*Math.sin(a),661+144*v,(89+fold)*Math.cos(a)];
  },{wrap:true});
  for(let i=-2;i<=2;i++) {
    const a=.187*i;
    box(wrap,m.duck,[113*Math.sin(a),731,89*Math.cos(a)],[14,126,5],1.5,[0,a,0]);
  }
  for(const y of [677,719,758]){
    loft(wrap,m.duck,[[y-4,112,89],[y-2,115,92],[y+2,115,92],[y+4,113,90]],null,64);
  }
  for(const s of sides) {
    const h=group(wrap,'Flank');
    h.scale.x=s;
    satchel(h,m,[73,731,77],[0,.51,.02],55,42,33,m.duck);
    satchel(h,m,[74,669,81],[.03,.51,-.038],54,79,38);
    satchel(h,m,[112,712,28],[0,1.28,0],46,83,36,m.duck);
    satchel(h,m,[115,711,-32],[0,1.82,0],52,84,34,m.duck);
    satchel(h,m,[76,708,-78],[0,2.52,.03],48,92,36,m.insulated);
  }
  const lumbar=group(wrap,'Lumbar closure',[0,712,-97],[0,Math.PI,0]);
  box(lumbar,m.shell,[0,0,0],[98,91,28],5);
  for(const y of [-20,17]) {
    box(lumbar,m.edging,[0,y,14],[81,29,8],3.4);
    box(lumbar,m.inlay,[0,y,18],[61,15,3],1.4);
  }
  if(upperOnly)return;
  const belt=group(core,'Scout belt');
  loft(belt,m.lining,[[639,107,84],[641,111,86],[658,111,87],[660,108,86]],null,56);
  for(const y of [641,658])loft(belt,m.inlay,[[y,111,87],[y+2,111.7,87.6]],null,56);
  for(let i=0;i<24;i++) {
    const a=tau*i/24;
    box(belt,m.graphite,[111*Math.sin(a),650,87*Math.cos(a)],[6,16,3],.7,[0,a,0]);
  }
  box(belt,m.alloy,[0,650,89],[30,15,6],2.3);
  box(belt,m.gasket,[0,650,92],[20,9,2],1.7);
  loft(core,m.fabric,[[508,78,46],[543,115,69],[578,123,79],[610,115,82],[646,105,81],[671,104,80]],null,56);
  if(seated)return;
  patch(core,m.duck,[
    [[-14,519,46],[0,511,50],[14,519,46]],
    [[-33,551,68],[0,544,80],[33,551,68]],
    [[-49,602,80],[0,600,91],[49,602,80]],
    [[-55,642,76],[0,642,88],[55,642,76]]
  ],.84,6);
  for(const s of sides) {
    const carrier=group(core,'Suspended thigh pouch');
    carrier.scale.x=s;
    for(const p of [
      [[13,647,95],[37,616,95],[62,590,100],[79,574,105]],
      [[106,641,36],[121,613,48],[125,602,67],[128,588,83]]
    ])tube(carrier,m.glove,p,4.4);
    satchel(carrier,m,[97,558,91],[-.12,.37,.28],63,69,34,s===1?m.insulated:m.duck);
    for(const [x,y,z] of [[75,581,106],[126,587,84]])ring(carrier,m.alloy,[x,y,z],5.6,1.25,'z',20);
  }
}

export function scoutTorso(core,m,pack,upperOnly,seated=false) {
  loft(core,m.fabric,[[697,102,78],[759,109,84],[837,117,83],[884,110,66],[902,77,58],[916,51,49]],null,56);
  bib(core,m);
  if(!pack||pack==='none') {
    const unit=group(core,'Scout dorsal shell',[0,0,-83],[0,Math.PI,0]);
    loft(unit,m.shell,[[793,21,14],[803,46,33],[823,56,47],[879,62,53],[892,63,52],[896,62,51],[898,60,48]],
      ([x,y,z])=>[x,y,z+5],64);
    loft(unit,m.gasket,[[896,49,36],[899,49,36],[900,46,34]],null,40);
    for(const x of [-24,24])cylinder(unit,m.gun,[x,901,9],8,6);
    cylinder(unit,m.graphite,[0,901,23],13,5);
    ring(unit,m.moulding,[0,904,23],9,1.4);
  }
  webbing(core,m,upperOnly,seated);
}

export function scoutRadio(g,m) {
  const unit=group(g,'Scout field transmitter');
  loft(unit,m.shell,[[-86,35,17],[-81,56,31],[-55,68,45],[58,68,45],[64,66,44],[66,63,43]],
    ([x,y,z])=>[x,y,z+18],58);
  const shield=(u,v,r=0)=>{
    const a=mix(-1.08,1.08,u);
    return [(68+r)*Math.sin(a),-44+103*v+6*Math.cos(a),18+(45+r)*Math.cos(a)];
  };
  surface(unit,m.graphite,44,9,(u,v)=>shield(u,v,3));
  for(const v of [0,1])surface(unit,m.edging,44,3,(u,t)=>shield(u,v,4*t));
  for(const s of sides) {
    const x=s*72;
    loft(unit,m.edging,[[-50,17,21],[-48,23,24],[-36,25,26],[63,27,29],[67,25,27]],
      ([u,y,z])=>[u+x,y,z],42);
    box(unit,m.gasket,[s*61,16,35],[7,94,10],1.3);
    cylinder(unit,m.alloy,[s*47,38,54],2.6,6,'z');
    cylinder(unit,m.alloy,[s*47,-23,54],2.6,6,'z');
    cylinder(unit,m.gasket,[s*46,69,17],7.1,8);
  }
  box(unit,m.gun,[0,67,24],[68,6,33],1.7);
  box(unit,m.aqua,[0,70,27],[56,2,18],.7);
  for(let i=0;i<9;i++)box(unit,m.alloy,[-28+7*i,71,11],[2,2,6],.54);
  cylinder(unit,m.graphite,[46,85,17],4.3,31);
  cylinder(unit,m.alloy,[46,137,17],1.42,82);
  cylinder(unit,m.red,[46,176,17],2.63,8);
  tube(unit,m.gun,[[-53,27,-27],[-54,71,-28],[-48,78,-28],[48,78,-28],[54,71,-28],[53,27,-27]],2.7);
}

export function scoutBell(g,m) {
  // A half shell, open on the inside of the arm.
  ellipsoid(g,m.fabric,[128,866,0],[46,60,48],[0,0,.48],32);
  const strip=[[90,918,10,9],[99,919,29,38],[119,911,40,53],[143,892,45,55],[156,865,43,55],[160,842,38,48],[161,837,35,43]];
  const cap=(u,v,d)=>{
    const [x,y,w,r]=through(strip,v,.84),a=mix(-1.47,1.47,u);
    return [x+(w*.58-d)*Math.cos(a)-19*(1-Math.cos(a)),y+(10-6*v-d*.42)*Math.cos(a)-14*Math.sin(a)**2,(r-d)*Math.sin(a)];
  };
  for(const d of [0,6])surface(g,d?m.inlay:m.shell,28,28,(u,v)=>cap(u,v,d));
  for(const t of [0,1]){
    surface(g,m.edging,28,2,(u,v)=>cap(u,t,6*v));
    surface(g,m.edging,28,2,(u,v)=>cap(t,u,6*v));
  }
}

export function scoutSleeve(g,m,l,s) {
  const rows=Array.from({length:22},(_,j)=>{
    const v=j/21,r=35+8*Math.sin(Math.PI*v)+1.7*Math.sin(j*1.91);
    return [-13+(l+36)*v,r,r*1.04];
  });
  loft(g,m.fabric,rows,([x,y,z],{a,j})=>[x,y+3.7*Math.cos(a*2-j*.4),z],40);
  loft(g,m.edging,[[22,43,44],[25,45,46],[34,45,46],[78,46,47],[82,44,45]],null,42);
  const band=group(g,'Upper arm strap',[0,52,0]);
  loft(band,m.lining,[[-9,45,46],[-8,48,49],[9,48,49],[10,46,47]],null,40);
  const clasp=group(band,'Bicep clasp',[s*47,0,5],[0,s*1.45,0]);
  box(clasp,m.graphite,[0,0,0],[34,52,12],2.4);
  box(clasp,m.moulding,[0,1,6],[22,32,4],1);
  for(let j=-2;j<=2;j++)box(clasp,m.gun,[0,j*6,9],[17,2,1.3],.45);
}

export function scoutGlove(root,m,wrist,elbow,s) {
  const [arm,l]=span(root,'Forearm',wrist,elbow,[0,1,0]);
  loft(arm,m.glove,[[-19,22,24],[0,26,27],[13,27,29],[41,33,34],[58,36,36],[85,39,39],
    [l*.75,42,43],[l-14,43,44],[l-9,41,43],[l-6,37,39],[l+23,30,32]],null,48);
  for(const [y,r] of [[6,29],[27,32],[52,37],[l-25,44],[l-14,44]]){
    loft(arm,m.gasket,[[y-4,r-1,r],[y-3,r+1,r+2],[y+2,r+1,r+2],[y+4,r-1,r]],null,40);
  }
  loft(arm,m.lining,[[68,38,39],[70,41,42],[89,42,43],[91,40,41]],null,40);
  box(arm,m.moulding,[s*31,80,27],[15,19,5],2,[0,s*.82,0]);
  box(arm,m.lining,[s*33,80,29],[10,14,4],1,[0,s*.82,0]);
  surface(arm,m.graphite,22,10,(u,v)=>{
    const a=(u-.5)*1.1, y=mix(48,l-32,v),r=mix(39,46,v);
    return [r*Math.sin(a),y+7*Math.sin(Math.PI*u),(r+.24)*Math.cos(a)];
  });
  for(const d of [0,1,2])tube(arm,m.gasket,[[-16,61+6*d,37],[0,61+6*d,41+d*.61],[16,61+6*d,37]],1.57);
}

// Trouser folds bunch just above the knee. A side pocket sits on the
// outer seam, clear of the separate pouches suspended from the belt.
export function scoutThigh(g,m,l) {
  const rows=Array.from({length:38},(_,j)=>{
    const v=j/37,y=-36+(l+84)*v;
    const r=46+13*Math.sin(Math.PI*v*.91)+1.5*Math.sin(j*2.3);
    return [y,r,r*1.05];
  });
  loft(g,m.fabric,rows,([x,y,z],{s,c,a,j})=>{
    const r=2.33*Math.sin(a*9+j*.34)+3*Math.cos(2*a+j*1.3)*bell(y-23,43);
    return [x+s*r,y+5*Math.sin(2*a-j*.62),z+c*r];
  },48);
  satchel(g,m,[53,l*.52,4],[0,1.38,.02],74,96,24,m.duck);
}

export function scoutKnee(g,m) {
  loft(g,m.fabric,[[-55,36,41],[-42,43,45],[0,46,49],[49,44,48],[61,39,42]],null,42);
  loft(g,m.glove,[[-15,47,49],[-13,49,52],[13,49,52],[15,47,49]],null,42);
  const outline=[[-42,28,61],[-40,34,62],[-33,39,64],[-26,42,65],[-8,43,65],
    [14,42,65],[24,36,63],[42,13,60],[44,10,59]];
  const shell=(u,v,d)=>{
    const [y,w,r]=through(outline,v,.45),x=(u*2-1)*w;
    return [x,y,r-.0108*x*x-.13*Math.abs(x)-d];
  };
  for(const d of [0,7])surface(g,d?m.inlay:m.shell,20,20,(u,v)=>shell(u,v,d));
  for(const t of [0,1]) {
    surface(g,m.edging,20,3,(u,v)=>shell(u,t,v*7));
    surface(g,m.edging,20,3,(u,v)=>shell(t,u,v*7));
  }
  for(const s of sides) {
    const wing=group(g,'Knee return');wing.scale.x=s;
    patch(wing,m.edging,[
      [[29,-39,45],[40,-26,39],[47,-18,27],[48,-13,0]],
      [[38,-10,42],[43,-9,38],[49,-7,24],[51,1,0]],
      [[34,23,43],[43,21,33],[48,18,22],[48,13,0]]
    ],.63);
    cylinder(wing,m.moulding,[49,0,3],4.6,4,'x');
  }
}

export function scoutGreave(g,m,l) {
  const sections=[[-24,31,36],[0,33,37],[15,34,38],[33,32,37],[64,34,38],
    [97,37,42],[l*.62,42,46],[l-51,44,48],[l-37,44,47],[l-34,43,46],[l-32,38,42]];
  loft(g,m.insulated,sections,([x,y,z],{j,a})=>[x,y+2.6*Math.cos(3*a+j),z],48);
  surface(g,m.shell,48,21,(u,v)=>{
    const [y,w,r]=through(sections.slice(1,-1),v,.66),a=mix(-1.35,1.35,u);
    return [(w+2.6)*Math.sin(a),y+(1-v)*Math.cos(a)*19,(r+3)*Math.cos(a)];
  });
  for(const v of [.36,.68]) {
    const y=l*v,w=mix(36,45,(v-.36)/.32);
    const band=group(g,'Gaiter strap',[0,y,0]);
    loft(band,m.glove,[[-9,w+2,w+6],[-7,w+4,w+8],[7,w+4,w+8],[9,w+3,w+7]],null,48);
    box(band,m.moulding,[w+3,0,0],[7,20,21],2);
    box(band,m.gasket,[w+6,0,0],[3,15,13],1);
  }
  loft(g,m.fabric,[[l-42,39,41],[l-28,43,46],[l-19,44,46],[l,42,45],[l+26,40,43]],null,40);
}

export function scoutBoot(g,m) {
  const profile=(y,w,r,d)=>[y,w,r,0,d,.68];
  const cut=([x,y,z])=>[x*(1-.12*bell(z-5,28)),y+clamp((z-59)/51)**2*6+clamp(1-y/18)*bell(z-8,23)*8,z];
  loft(g,m.tread,[profile(1,35,79,34),profile(5,38,81,34),profile(13,38,81,34),profile(16,37,80,34)],cut,52);
  for(let j=0;j<16;j++){
    const z=-36+9.4*j;
    box(g,m.tread,[0,2+bell(z-8,26)*8+clamp((z-59)/51)**2*6,z],[71-8*bell(z-8,26),4,6],1);
  }
  loft(g,m.insulated,[profile(13,36,79,34),profile(22,37,79,34),profile(38,34,73,30),
    profile(56,32,51,9),profile(70,32,40,0),profile(94,33,39,-1),profile(107,31,39,-1)],cut,48);
  loft(g,m.shell,[profile(14,36,50,66),profile(21,38,51,66),profile(31,37,51,65),
    profile(41,36,47,64),profile(52,35,41,57),profile(66,34,31,45),profile(72,32,28,33),profile(74,30,26,32)],
    ([x,y,z],{c})=>[x,y+4*c,z],52);
  for(const s of sides) {
    cylinder(g,m.moulding,[s*34,49,17],11.4,6,'x');
    cylinder(g,m.shell,[s*37,49,17],8.2,2,'x');
    ring(g,m.gun,[s*38,49,17],8.1,.94,'x');
  }
}
