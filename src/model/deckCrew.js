// Work clothes for the clones who service gunships in a hangar. Everything
// is worn over the plain white armor, so the figure stays a clone first.
import {group,box,cylinder,ellipsoid,loft,panel,ring,surface,tube,sides,clamp,mix,through} from './geometry.js';
import {metal} from '../machines/hardware.js';

const deg=Math.PI/180;
const ease=(x,a,b)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t);};

export function workFinish(m) {
  if(m.vest)return m;
  const cloth=(name,from,color,matter)=>{
    const mat=from.clone();
    mat.name=name;mat.color.setHex(color);
    mat.userData={...from.userData,matter};
    return mat;
  };
  m.vest=cloth('Work vest twill',m.duck,0x919aa3,'cloth');
  m.vestTrim=cloth('Work vest binding',m.duck,0x3c4145,'cloth');
  m.hide=cloth('Work belt leather',m.glove,0x5d554b,'leather');
  // Sewn-on light tape. Dim enough to keep its pale color in the shade.
  m.tape=metal('Vest light strip',0xc9d6da,.34,.02,.2,0xb9d3dc);
  m.tape.emissiveIntensity=.3;
  m.tape.userData.matter='lamp';
  m.wand=metal('Wand lamp',0xf2b06a,.3,.02,.1,0xff8a24);
  m.wand.emissiveIntensity=1.1;
  m.wand.userData.matter='lamp';
  return m;
}

// Thick hide over the same finger joints. The white hand plate goes.
export function workGloves(m) {
  const leather=(name,color)=>{const mat=m.glove.clone();mat.name=name;mat.color.setHex(color);return mat;};
  m.gauntlet??=leather('Work glove leather',0x817464);
  m.gauntletPad??=leather('Work glove leather pad',0x5a5044);
  return {...m,bulk:1.15,glove:m.gauntlet,armor:m.gauntletPad,edging:m.gauntletPad};
}
export function gauntletCuff(arm,m) {
  loft(arm,m.glove,[[-17,21,24],[-13,25,28],[2,32.5,34],[14,37,38.5],[24,39.6,41],[28,40,41.4],[29.6,38.4,39.8],[26,35,36]],
    ([x,y,z],{c,a})=>[x,y+c*2+1.2*Math.sin(5*a),z],36).name='Work gauntlet';
  tube(arm,m.armor,Array.from({length:25},(_,i)=>{const a=i*Math.PI/12;return [33.6*Math.sin(a),4+2*Math.cos(a),35*Math.cos(a)];}),1.5,false,6,1).userData.relief=null;
}

// Radii of the worn armor plus ease, every 22.5 degrees from the front
// (+Z) to the back. The cloth hangs from the chest and clears the belt.
const chest=[
  [686,[92,101,115,125,127,123,124,132,131]],
  [715,[93,99,112,123,126,123,124,130,129]],
  [745,[98,102,113,122,124,121,121,124,121]],
  [785,[108,109,115,122,123,121,133,133,127]],
  [825,[119,124,125,125,122,121,142,145,132]],
  [862,[123,124,121,115,111,115,143,147,134]],
  [900,[108,111,112,104,97,106,140,142,131]]
];
const hips=[[580,[90,97,119,124,125,118,106,98,92]],[614,[92,106,122,125,125,121,114,108,98]]];
const formOf=rows=>(a,y,offset=0)=>{
  const t=Math.abs(a)/Math.PI,last=rows.length-1;
  let j=0;
  while(j<last-1&&y>rows[j+1][0])j++;
  const v=clamp((y-rows[j][0])/(rows[j+1][0]-rows[j][0]));
  const at=row=>through(row[1].map(r=>[r]),t,.9)[0];
  const r=mix(at(rows[j]),at(rows[j+1]),v)+offset;
  return [r*Math.sin(a),y,r*Math.cos(a)];
};
const body=formOf(chest),hip=formOf(hips);

const low=686;
// Half the front opening, and the top edge with its armhole.
const front=y=>(8+22*ease(y,785,893))*deg;
const rise=a=>768+126*ease(a>91*deg?(a/deg-91)*.76:91-a/deg,12,41)-9*ease(a/deg,150,180);
const fold=(a,y)=>ease(y,830,700)*(1.7*Math.sin(a*13+y*.021)+1.2*Math.sin(a*5.2+y*.09))+1.1*Math.sin(a*7-y*.05);
const hem=a=>low+3*Math.cos(3*a);
const vestAt=(a,y,offset=0)=>body(a,y,offset+fold(a,y));

function seatOn(parent,name,at,a,y,offset=0) {
  const p=at(a,y,offset),d=.05,l=at(a-d,y),r=at(a+d,y);
  return group(parent,name,p,[0,Math.atan2(r[0]-l[0],r[2]-l[2])-Math.PI/2,0]);
}
const run=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n));
const piping=(g,m,points,r=2.4)=>{tube(g,m.vestTrim,points,r,false,6,1).userData.relief=null;};
// A sewn band stands off the cloth by its own thickness.
function band(g,mat,path,n,lift=2.2) {
  return surface(g,mat,3,n,(u,v,i,j)=>path([0,.06,.94,1][i],j/n,[-.6,lift,lift,-.6][i]));
}

function pocket(g,m,[w,h,d],flap=m.vest) {
  box(g,m.vest,[0,0,d*.5-2],[w,h,d],2.5);
  box(g,flap,[0,h*.36,d*.5+1],[w+4,h*.36,d+1.5],2.5);
  box(g,m.vestTrim,[0,h*.18-1,d*.5+1],[w+3,2,d+1.8],.6);
  cylinder(g,m.alloy,[0,h*.26,d+2],2.9,2.4,'z',2.4,12);
}

export function workVest(root,m,lit) {
  workFinish(m);
  const vest=group(root,'Work vest');
  const strap=[ // inner and outer edge from the chest over the shoulder
    [[56,890,96],[82,890,76]],[[60,912,75],[89,908,62]],[[63,934,40],[94,926,36]],
    [[63,940,2],[95,931,0]],[[61,930,-42],[93,921,-42]],[[56,908,-92],[88,901,-84]],[[50,886,-128],[84,884,-113]]
  ];
  for(const s of sides) {
    const half=group(vest,'Vest half');half.scale.x=s;
    // One sheet from the zip to the middle of the back.
    const angle=(u,y)=>u<.3?mix(front(y),50*deg,u/.3):u<.72?mix(50,132,(u-.3)/.42)*deg:mix(132,180,(u-.72)/.28)*deg;
    const sheet=(u,v,offset=0)=>{
      const top=rise(angle(u,893)),y0=mix(hem(angle(u,low)),top,v);
      return vestAt(angle(u,y0),y0,offset);
    };
    surface(half,m.vest,48,20,(u,v)=>sheet(u,v));
    // The lining closes the cut edge, so the cloth has a thickness.
    surface(half,m.vestTrim,36,5,(u,v)=>sheet(u,v,-3.4),{reverse:true});
    const shoulder=(u,v,offset=0)=>{
      const p=through(strap.map(row=>row[0].map((x,i)=>mix(x,row[1][i],u))),v,.95);
      p[1]+=offset+2.5*Math.sin(Math.PI*u)*Math.sin(Math.PI*v);
      p[2]+=(v<.5?1:-1)*offset*Math.abs(2*v-1);
      return p;
    };
    surface(half,m.vest,8,24,(u,v)=>shoulder(u,v));
    surface(half,m.vestTrim,2,16,(u,v)=>shoulder(u,v,-3),{reverse:true});
    for(const u of [0,1])piping(half,m,run(24,v=>shoulder(u,v)));
    piping(half,m,run(18,v=>sheet(0,v)));
    piping(half,m,run(48,u=>sheet(u,0)));
    piping(half,m,run(34,t=>sheet(mix(.29,.735,t),1)));
    piping(half,m,run(8,t=>sheet(mix(.88,1,t),1)));
    // A seam divides the front and the side panel.
    piping(half,m,run(14,v=>{const y=mix(low,784,v);return vestAt(62*deg,y,.4);}),1.1);
    const lower=seatOn(half,'Vest pocket',vestAt,33*deg,722);
    pocket(lower,m,[47,50,15]);
    const side=seatOn(half,'Vest pocket',vestAt,79*deg,722);
    pocket(side,m,[32,46,11]);
    const mat=lit?m.tape:m.vestTrim,width=lit?13:8;
    // Tape climbs the chest, crosses the shoulder and runs down the back.
    const col=36*deg,wide=y=>width/(2*Math.max(80,Math.hypot(...[0,2].map(i=>vestAt(col,y)[i]))));
    band(half,mat,(u,v,h)=>{const y=mix(754,888,v);return vestAt(col+(u-.5)*2*wide(y),y,h);},12);
    band(half,mat,(u,v,h)=>shoulder(.5+(u-.5)*width/29,v,h),20);
    band(half,mat,(u,v,h)=>{
      const y=mix(882,lit?748:700,v),c=mix(149,158,v)*deg;return vestAt(c-(u-.5)*width/138,y,h);},14);
    if(lit) {
      // One hoop at the ribs reads from every side, and from above.
      band(half,mat,(u,v,h)=>{const y=744-(u-.5)*13;return vestAt(mix(front(y)+.02,Math.PI,v),y,h);},44);
    } else band(half,m.vestTrim,(u,v,h)=>{const y=764-(u-.5)*7;return vestAt(mix(112,180,v)*deg,y,h);},16,1.6);
  }
  // Zip pull and one closed clasp low on the chest.
  const clasp=group(vest,'Vest clasp',[0,716,97]);
  box(clasp,m.vestTrim,[0,0,0],[34,11,4],1.4);
  box(clasp,m.gun,[0,0,3],[17,14,5],1.6);
  // Left chest: a service radio with a stub aerial. Right chest: hand tools.
  const set=seatOn(vest,'Vest radio',vestAt,lit?49*deg:47*deg,824,1);
  box(set,m.vestTrim,[0,-4,5],[29,40,13],2.4);
  box(set,m.gun,[0,8,8],[24,34,14],2);
  box(set,m.graphite,[0,14,15.4],[17,11,2],.7);
  for(let i=0;i<3;i++)box(set,m.stock,[0,3-i*4,15.4],[17,1.7,1.6],.4);
  cylinder(set,m.stock,[8,37,8],2.6,26,'y',2.1,10);
  cylinder(set,m.alloy,[-6,27,8],3.6,6,'y',3.6,12);
  const tools=seatOn(vest,'Vest tool loop',vestAt,-48*deg,822,1);
  box(tools,m.vestTrim,[0,-6,5],[31,32,11],2.2);
  for(const [x,mat,h] of [[-9,m.alloy,34],[0,m.stock,40],[9,m.gun,30]]) {
    cylinder(tools,mat,[x,h*.5-6,6],3.3,h,'y',3.3,12);
    cylinder(tools,m.alloy,[x,h-5,6],2.2,5,'y',1.4,10);
  }
  // Drag handle below the collar.
  tube(vest,m.vestTrim,[[-24,874,-133],[-20,882,-146],[20,882,-146],[24,874,-133]],4,true,8).userData.relief=null;
}

export function toolBelt(root,m,light=false) {
  workFinish(m);
  const belt=group(root,'Tool belt');
  const n=88,rows=[[-13,-3],[-13,1],[-11,3],[11,3],[13,1],[13,-3]];
  surface(belt,m.hide,n,rows.length-1,(u,v,i,j)=>{
    const a=(u*2-1)*Math.PI,[y,d]=rows[j];
    return hip(a,598+y-9*Math.cos(a),d);
  },{wrap:true});
  const buckle=group(belt,'Tool belt buckle',[0,589,94]);
  box(buckle,m.metal,[0,0,0],[37,30,6],2);
  box(buckle,m.gun,[0,0,3],[24,18,3],1);
  const hang=(name,a,y,offset=2)=>seatOn(root,name,(b,h,o)=>hip(b,clamp(h,580,614),o).map((v,i)=>i===1?h:v),a*deg,y,offset);
  // Both sides keep a flat case behind the hand.
  const rear=hang('Tool pouch',light?-124:128,548,4);
  box(rear,m.hide,[0,38,3],[25,40,6],1.6);
  pocket(rear,{...m,vest:m.hide},[49,64,24],m.vestTrim);
  if(light) {
    // Two empty loops for the wands.
    const loops=hang('Tool pouch',118,556,4);
    box(loops,m.hide,[0,18,4],[56,50,7],2);
    for(const s of sides) {
      ring(loops,m.metal,[s*15,18,17],12.6,2.6,'y',22);
      ring(loops,m.hide,[s*15,-4,17],12,3.4,'y',22);
      box(loops,m.hide,[s*15,-15,14],[25,6,22],2);
    }
    return;
  }
  // Open pouch with the big tools standing in it.
  const bag=hang('Tool pouch',-112,535,3);
  box(bag,m.hide,[0,44,4],[34,52,7],1.8);
  loft(bag,m.hide,[[-49,27,12,0,18,.5],[-45,31,15,0,18,.5],[-20,34,18,0,19,.5],[27,36,20,0,20,.5],[30,36.6,20.6,0,20,.5],[30,33,17,0,20,.5],[12,31,15,0,20,.5]],null,40);
  loft(bag,m.hide,[[-41,20,6,-2,38,.5],[-39,22,8,-2,38,.5],[2,23,9,-2,40,.5],[4,23,9,-2,40,.5],[4,20,6,-2,40,.5]],null,32);
  for(const x of [-29,29])for(const y of [-36,20])cylinder(bag,m.bolt,[x,y,34],2.4,3,'z',2,10);
  // Ratchet, spanner, driver and a coil of line.
  const ratchet=group(bag,'Pouch tool',[-20,58,18],[-.08,0,.1]);
  cylinder(ratchet,m.alloy,[0,-8,0],4,66,'y',4,14);
  cylinder(ratchet,m.metal,[0,29,0],13,10,'z',13,22);
  cylinder(ratchet,m.gun,[0,29,6],7,5,'z',7,6);
  const spanner=group(bag,'Pouch tool',[4,52,14],[-.05,0,-.06]);
  box(spanner,m.alloy,[0,-6,0],[10,72,5],1.4);
  for(const s of sides)box(spanner,m.alloy,[s*8,41,0],[7,24,6],1.6,[0,0,-s*.24]);
  const driver=group(bag,'Pouch tool',[24,46,20],[.06,0,-.13]);
  cylinder(driver,m.stock,[0,6,0],7.6,46,'y',6.4,14);
  for(let i=0;i<3;i++)cylinder(driver,m.gun,[0,i*13-6,0],8.3,4,'y',8.3,14);
  cylinder(driver,m.alloy,[0,32,0],5,6,'y',3.4,12);
  const coil=hang('Tool pouch',88,543,8);
  box(coil,m.hide,[0,39,-3],[16,40,5],1.4);
  for(const [z,r] of [[0,25],[6.6,26.5],[13.2,25]])ring(coil,m.stock,[0,0,z],r,3.7,'z',30);
  for(const a of [.5,2.6,4.7])box(coil,m.hide,[25.5*Math.cos(a),25.5*Math.sin(a),6.6],[12,9,25],1.6,[0,0,a]);
}

// The band passes over the crest of the helmet and both cups close on the
// ear housings. The boom ends short of the filter.
export function headset(g,m) {
  workFinish(m);
  const set=group(g,'Work headset');
  const arc=[[78,112],[73,139],[65,161],[52,181],[29,199],[0,207]];
  const over=[...arc.map(([x,y])=>[-x,y]),...arc.slice(0,-1).reverse()];
  const track=v=>through(over.map(([x,y])=>[x,y,0]),v,1);
  const rib=(mat,w,t,lift,a=0,b=1,n=36)=>surface(set,mat,8,n,(u,v,i)=>{
    const q=mix(a,b,v),p=track(q),e=.004,l=track(Math.max(0,q-e)),r=track(Math.min(1,q+e));
    const dx=r[0]-l[0],dy=r[1]-l[1],d=Math.hypot(dx,dy)||1,k=i*Math.PI/4+Math.PI/8;
    const out=lift+t*Math.sign(Math.sin(k))*(Math.abs(Math.sin(k))>.5?1:.55),z=w*Math.sign(Math.cos(k))*(Math.abs(Math.cos(k))>.5?1:.84);
    return [p[0]-dy/d*out,p[1]+dx/d*out,z-5];
  },{wrap:true,caps:true,reverse:true});
  rib(m.gun,7.5,1.8,1);
  rib(m.stock,12,3.6,2.4,.24,.76,26);
  for(const s of sides) {
    const cup=group(set,'Headset cup',[s*79,97,-5],[0,0,-s*.03]);cup.scale.x=s;
    cylinder(cup,m.stock,[-1,0,0],27,13,'x',29,32);
    cylinder(cup,m.gun,[9.6,0,0],26,9,'x',23,32);
    cylinder(cup,m.edging,[15,0,0],17,3.4,'x',15.4,28);
    cylinder(cup,m.graphite,[17,0,0],7,1.8,'x',6,18);
    box(cup,m.gun,[4,24,0],[9,22,17],2);
    cylinder(cup,m.alloy,[9,28,0],3.2,3,'x',2.8,10);
  }
  // Boom from the left cup.
  const boom=group(set,'Headset boom');
  cylinder(boom,m.gun,[95,90,7],8.6,8,'x',8,18);
  tube(boom,m.metal,[[96,90,8],[95,82,28],[89,68,55],[76,52,82],[61,41,101]],2.9,true,9,6).userData.relief=null;
  ellipsoid(boom,m.stock,[57,39,104],[9,8,8],[0,.7,0],18);
  cylinder(boom,m.gun,[66,44.6,95],4.6,6,'x',4.6,12);
  // Coiled lead to the vest.
  tube(set,m.stock,[[82,72,-14],[86,50,-20],[82,28,-24],[72,8,-30]],2.9,true,8,5).userData.relief=null;
}

// Signal wand. The palm closes on the origin and the lamp points up +Y.
export function wand(g,m) {
  workFinish(m);
  cylinder(g,m.stock,[0,-4,0],10.4,104,'y',10.4,22);
  for(let i=0;i<8;i++)cylinder(g,m.gun,[0,-46+i*12,0],11.6,5,'y',11.6,22);
  cylinder(g,m.gun,[0,-59,0],12,8,'y',10.8,22);
  ring(g,m.alloy,[0,-66,0],5,1.5,'x',16);
  loft(g,m.stock,[[48,10.4,10.4],[54,13,13],[64,18,18],[73,18.6,18.6],[76,17,17],[76,14,14]],null,28);
  box(g,m.red,[0,40,11.4],[7,12,4],1.4);
  loft(g,m.wand,[[74,13.6,13.6],[76,14,14],[226,11.6,11.6],[232,10,10]],null,26);
  for(const y of [118,164])cylinder(g,m.gun,[0,y,0],14.2-(y-76)*.016,4,'y',14.2-(y-76)*.016,26);
  loft(g,m.stock,[[226,12.6,12.6],[229,13.4,13.4],[239,13,13],[244,9.6,9.6]],null,26);
}

// A technician's case, 0.55 m long. It hangs from the origin: the grip runs
// along Z, so it lines up with the stride of whoever carries it.
export function toolCase(g,m) {
  const skin=m.caseSkin??=metal('Case enamel, grey green',0x66705f,.5,.32,1.35);
  const dark=m.caseEdge??=metal('Case rail',0x474d45,.46,.5,1.2);
  const L=316;
  const cut=(w,top,bottom,c)=>[[-w+c,bottom],[w-c,bottom],[w,bottom+c],[w,top-c],[w-c,top],[-w+c,top],[-w,top-c],[-w,bottom+c]];
  const slab=(mat,z,w,top,bottom,c,depth,bevel)=>panel(g,mat,cut(w,top,bottom,c),depth,bevel,[0,0,z]);
  slab(skin,0,62,-49,-104,15,L-8,3);
  slab(skin,0,62,-112,-232,15,L-8,3);
  slab(dark,0,60,-90,-130,2,L-14,1);
  // Raised hoops guard the ends and the clamps.
  for(const z of [-151,-72,72,151]) {
    slab(dark,z,66.5,-45,-105,16,z*z>9e3?15:10,2);
    slab(dark,z,66.5,-111,-236,16,z*z>9e3?15:10,2);
  }
  // Pressed panels on both faces and the lid.
  for(const s of sides) {
    for(const [z,w] of [[0,118],[-111,54],[111,54]])box(g,skin,[s*64.5,-176,z],[5,74,w],2);
    for(const z of sides) {
      box(g,m.metal,[s*62,-229,z*151],[16,18,22],3);
      cylinder(g,m.gasket,[s*42,-239,z*132],9,8,'y',10,16);
    }
    for(const z of [-111,111])for(const y of [-146,-206])cylinder(g,m.graphite,[s*68,y,z],3.2,2,'x',2.8,8);
  }
  for(const [z,w] of [[-111,50],[111,50]])box(g,skin,[0,-47.5,z],[76,4,w],1.8);
  // Two over-center clamps in front, two hinges behind.
  for(const z of [-111,111]) {
    const clamp=group(g,'Case clamp',[66,-108,z]);
    box(clamp,m.gun,[1,-15,0],[8,34,34],1.6);
    box(clamp,m.alloy,[5,-3,0],[7,46,21],1.8,[0,0,-.03]);
    box(clamp,m.alloy,[9,-27,0],[6,9,27],2);
    cylinder(clamp,m.metal,[5,19,0],4.4,29,'z',4.4,14);
    box(clamp,m.gun,[1,22,0],[8,14,32],1.6);
    const pin=group(g,'Case hinge',[-66,-108,z]);
    cylinder(pin,m.metal,[-1,0,0],6,44,'z',6,16);
    for(const s of sides)box(pin,m.gun,[1,s*13,0],[6,20,34],1.6);
  }
  // Handle: two posts, a steel bar and a rubber grip.
  for(const s of sides) {
    box(g,m.gun,[0,-45,s*62],[34,8,24],2.4);
    box(g,m.metal,[0,-24,s*62],[13,48,10],3);
    cylinder(g,m.alloy,[0,0,s*62],7.6,14,'z',7.6,18);
  }
  cylinder(g,m.metal,[0,0,0],6.4,124,'z',6.4,16);
  cylinder(g,m.stock,[0,0,0],10.6,96,'z',10.6,22);
  for(let i=-3;i<=3;i++)cylinder(g,m.gasket,[0,0,i*13],11.6,5,'z',11.6,22);
  // Load plate and pressure valve on the lid, with nothing to read.
  box(g,m.edging,[64.5,-77,0],[3,15,54],1);
  cylinder(g,m.alloy,[-20,-46,111],7,6,'y',6,16);
}
