import {BufferGeometry,Float32BufferAttribute} from 'three';
import {box,cylinder,group,mesh,panel,sides,tau} from '../../model/geometry.js';
import {metal} from '../../machines/hardware.js';
import {hinge,slide} from '../hardware.js';
import {kit} from './kit.js';

// An R-series astromech, 1.09 m tall on two legs, in worn service colors.
// Blue and white belongs to one famous droid, so it is not offered.
// Every casting is laid out in millimeters from the floor in that stance.
// The body then leans on the shoulder axis while the middle leg runs out.
const R=228,shoulder=663,ankle=205,strut=shoulder-ankle;
const neck=833,brow=876,crown=1092,lean=18,footTop=150;
const deg=Math.PI/180;
// Distance from the shoulder axis to the middle ankle along the body.
const out=(ankle+strut*Math.cos(lean*deg)-footTop)/Math.cos(lean*deg),stowed=300;

const liveries={ochre:[0xa67a34,0xbdbcb5],green:[0x2f5139,0xb4b5ae]};
function finish(m,livery) {
  const [accent,panel]=liveries[livery]??liveries.ochre;
  const coat=(name,color,rough,kind='paint',metalness=.1,wear=1)=>{
    const mat=metal(name,color,rough,metalness,wear);
    mat.userData.matter=kind;
    return mat;
  };
  m.paint=coat('Astromech grey enamel',panel,.5,'paint',.1,1.6);
  m.accent=coat('Astromech livery',accent,.5,'paint',.1,1.8);
  m.plate=coat('Astromech slate enamel',0x5f6466,.55,'paint',.1,1.5);
  m.dome=coat('Spun dome aluminium',0xb7babd,.33,'alloy',.8);
  m.gap=coat('Panel gap',0x7d8083,.8);
  m.steel=coat('Astromech grey casting',0x8d9195,.5,'cast',.45);
  m.dark=coat('Astromech dark casting',0x3a3d41,.55,'cast',.35);
  m.hose=coat('Copper lead',0x9c5b37,.36,'bronze',.8);
  m.eye=metal('Astromech lens',0x05070a,.1,.3,.1);
  m.eye.userData.matter='glass';
  const lamp=(name,color,glow,power)=>{const mat=metal(name,color,.3,.05,.05,glow);mat.emissiveIntensity=power;return mat;};
  m.redLamp=lamp('State lamp red',0xd23a26,0xff3015,1.3);
  m.blueLamp=lamp('State lamp blue',0x7fc4ea,0x3f9fe0,1.1);
  return m;
}

const barrel=(a,y,off)=>[(R+off)*Math.sin(a),y,(R+off)*Math.cos(a)];
// Tapered skirt below the barrel.
const skirt=(a,y,off)=>{const r=165+(y-170)*(R-165)/73+off;return [r*Math.sin(a),y-off*.6,r*Math.cos(a)];};
const domeAt=(a,y,off)=>{
  const t=Math.min(1,Math.max(0,(y-brow)/(crown-brow))),r=Math.sqrt(1-t*t),lift=t*.98;
  const q=R*r+off*Math.sqrt(1-lift*lift);
  return [q*Math.sin(a),y+off*lift,q*Math.cos(a)];
};

// A curved cover with a flat rim. The front keeps one smooth normal across
// its width and each of the four sides has its own. Angles in degrees.
function skin(g,k,mat,at,[a0,a1],[y0,y1],t,name) {
  // A coarse chord cuts inside the circle, so distant covers stand higher.
  if(k.lod>1)t+=at===domeAt?6:3;
  const step=[7,14,19,19][k.lod],nu=Math.max(1,Math.ceil((a1-a0)/step-.01));
  const nv=at===domeAt?Math.max(1,Math.ceil((y1-y0)/[24,42,46,60][k.lod])):1;
  const e=k.lod>1?0:Math.min(2.4,t*.7),da=e/R/deg;
  const p=[],index=[],cut=[];
  const add=(u,v,off,inset)=>{
    const a=a0+(a1-a0)*u+(inset?da*(1-2*u):0),y=y0+(y1-y0)*v+(inset?e*(1-2*v):0);
    p.push(...at(a*deg,y,off));
    cut.push(off===t?Math.min(u,1-u)*(a1-a0)*deg*R:0,off===t?Math.min(v,1-v)*(y1-y0):0);
    return p.length/3-1;
  };
  for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++)add(i/nu,j/nv,t,true);
  const w=nu+1;
  for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const q=j*w+i;index.push(q,q+1,q+w,q+w,q+1,q+w+1);}
  if(k.lod<3) {
    const edge=(n,f)=>{
      for(let i=0;i<n;i++){
        const [u,v]=f(i/n),[x,y]=f((i+1)/n);
        const q=add(u,v,-1,false);add(x,y,-1,false);add(u,v,t,true);add(x,y,t,true);
        index.push(q,q+1,q+2,q+2,q+1,q+3);
      }
    };
    edge(nu,x=>[x,0]);edge(nu,x=>[1-x,1]);edge(nv,y=>[1,y]);edge(nv,y=>[0,1-y]);
  }
  const geo=new BufferGeometry();
  geo.setAttribute('position',new Float32BufferAttribute(p,3));
  geo.setAttribute('cut',new Float32BufferAttribute(cut,2));
  geo.setIndex(index);
  geo.computeVertexNormals();
  const part=mesh(g,geo,mat);
  if(name)part.name=name;
  return part;
}
// A frame on the barrel or dome with +Z facing out.
const seat=(g,name,at,a,y,off=0,pitch=0)=>{
  const h=group(g,name,at(a*deg,y,off));
  h.rotation.set(pitch,a*deg,0,'YXZ');
  return h;
};
const bolt=(g,k,p,r)=>k.fine(0,()=>cylinder(g,k.m.dark,p,r,2.4,'z',r*.8,10));

function casing(g,k) {
  const {m,lod}=k,c=group(g,'Droid body',[0,-shoulder,0]),core=lod>1?R-8:R-1;
  const cover=(mat,[a,b],[y0,y1],t=5,name)=>{
    // White covers meet with a gap of about four millimeters.
    const e=mat===m.paint&&t===5?1:0;
    return skin(c,k,mat,barrel,[a-e*.5,b+e*.5],[y0-e*3,y1+e*3],t,name);
  };
  // The dark core shows only in the gaps between covers.
  k.cyl(c,lod>1?m.paint:m.gap,[0,(243+neck)/2,0],core,neck-243,'y',core,56).name='Droid barrel';
  k.cyl(c,m.steel,[0,neck-3,0],R+4,10,'y',R+4,56);
  // Two arrow slots at the top of the chest.
  cover(m.paint,[-47,47],[796,822]);
  cover(m.paint,[-47,47],[678,788]);
  for(const [y,s] of [[762,-1],[708,1]]) {
    cover(m.plate,[-31,31],[y-17,y+17],7);
    cover(m.plate,[s<0?-44:31,s<0?-31:44],[y-10,y+10],6.5);
    k.fine(1,()=>{
      cover(m.plate,[s<0?-45:36,s<0?-36:45],[y-18,y+18],7);
      cover(m.plate,[s<0?31:-40,s<0?40:-31],[y-12,y+12],7);
      for(const a of [-18,18])cover(m.dark,[a-1,a+1],[y-15,y+15],9);
    });
  }
  // Center column: two louvered ovals over a slate plate.
  cover(m.plate,[-13,17],[388,668],3.4,'Vent column');
  for(const y of [590,462]) {
    const v=seat(c,'Droid vent',barrel,2,y,3);
    if(lod<2) {
      const bend=x=>Math.sign(x)*Math.abs(x)**.62;
      const oval=(w,h,n)=>Array.from({length:4*n},(_,i)=>{const a=(i+.5)/n*tau/4;return [w/2*bend(Math.cos(a)),h/2*bend(Math.sin(a))];});
      panel(v,m.steel,oval(94,112,lod?3:6),9,lod?0:1.6,[0,0,3]);
      panel(v,m.dark,oval(76,94,lod?3:6),2,0,[0,0,8.6]);
      for(let i=0;i<5;i++)box(v,m.steel,[0,(i-2)*17,9.6],[i%4?72:52,6.4,6],0,[.5,0,0]);
    } else box(v,m.steel,[0,0,2],[84,102,8]);
  }
  // Left of the vents: a square hatch, then the coin returns and a ladder
  // of small lamps. Right: the long tool door.
  cover(m.paint,[-46,-16],[556,668]);
  cover(m.paint,[-46,-33],[388,544]);
  cover(m.paint,[-31,-16],[388,544]);
  cover(m.paint,[19,30],[388,668]);
  cover(m.paint,[32,46],[388,668]);
  k.fine(1,()=>{
    for(let i=0;i<6;i++)cover(i%2?m.steel:m.dark,[-44,-36],[404+i*21,414+i*21],8);
    cover(m.paint,[-42,-20],[574,650],8);
    cover(m.paint,[34.4,43.6],[404,652],8);
  });
  k.fine(0,()=>{
    cover(m.steel,[-19,-17.6],[596,628],11);
    cover(m.steel,[41,42.4],[506,550],11);
    cover(m.paint,[21,28],[404,520],8);
  });
  // Low row of instrument faces.
  cover(m.paint,[-46,46],[354,378]);
  cover(m.steel,[-46,-31],[252,344],4);
  cover(m.accent,[-28,-14],[266,344],4);
  cover(m.paint,[-11,15],[252,344],4);
  cover(m.steel,[18,30],[266,344],4);
  cover(m.accent,[33,46],[252,344],4);
  k.fine(1,()=>{
    const dial=seat(c,'Droid dial',barrel,2,298,4);
    k.cyl(dial,m.steel,[0,0,3],38,10,'z',36,26);
    k.cyl(dial,m.dark,[0,0,8],28,3,'z',28,24);
    for(let i=0;i<4;i++)box(dial,m.steel,[Math.cos(i*tau/4+.6)*14,Math.sin(i*tau/4+.6)*14,10],[21,9,4],0,[0,0,i*tau/4+.6]);
    for(let i=0;i<4;i++)cover(m.dark,[-44+i*3.4,-42.2+i*3.4],[264,332],7);
    cover(m.dark,[20,28],[286,330],6);cover(m.steel,[35,44],[300,332],7);cover(m.steel,[-26,-16],[276,300],7);
  });
  // Flanks behind the legs and the plain back with three doors.
  for(const s of sides) {
    const side=(mat,[a,b],y,t)=>cover(mat,s>0?[a,b]:[-b,-a],y,t);
    side(m.paint,[49,64],[252,822]);
    side(m.paint,[66,114],[252,822],3);
    side(m.paint,[116,131],[252,822]);
    k.fine(1,()=>{side(m.paint,[52,61],[430,790],8);side(m.steel,[52,61],[268,392],8);side(m.paint,[119,128],[300,780],8);});
    side(m.paint,[133,155],[600,822]);
    side(m.paint,[133,155],[404,590]);
  }
  cover(m.paint,[157,203],[660,822]);
  cover(m.paint,[157,203],[430,650]);
  cover(m.paint,[133,227],[354,394]);
  cover(m.paint,[133,178],[252,344]);
  cover(m.paint,[182,227],[252,344]);
  cover(m.accent,[157,203],[404,420],4);
  k.fine(1,()=>{
    cover(m.paint,[162,198],[676,806],9);cover(m.paint,[166,194],[448,632],9);
    cover(m.accent,[139,149],[618,700],8);cover(m.accent,[211,221],[618,700],8);
    for(let i=0;i<5;i++)cover(m.dark,[137,152],[424+i*30,436+i*30],7);
    for(let i=0;i<3;i++)cover(m.steel,[188,220],[268+i*24,280+i*24],7);
  });
  k.fine(0,()=>{for(const a of [170,190])for(const y of [690,792])bolt(seat(c,'Droid bolt',barrel,a,y,9),k,[0,0,0],4);});
  // Skirt with eight facets of trim, closed below.
  k.cyl(c,m.steel,[0,206.5,0],R-1,73,'y',165,56).rotation.x=Math.PI;
  for(let i=0;i<8;i++)skin(c,k,m.paint,skirt,[i*45+2.5,i*45+42.5],[180,239],4);
  k.fine(1,()=>{for(let i=0;i<8;i++)skin(c,k,i%2?m.dark:m.steel,skirt,[i*45+15,i*45+30],[192,226],7);});
  k.cyl(c,m.dark,[0,164,0],150,14,'y',158,40);
  // Shoulder axle.
  for(const s of sides)k.cyl(c,m.steel,[s*(R+6),shoulder,0],74,26,'x',74,28);
}

function domeCasting(g,k) {
  const {m,lod}=k,d=group(g,'Droid dome',[0,-neck,0]);
  const cover=(mat,a,y,t=4)=>skin(d,k,mat,domeAt,a,y,t);
  const rows=[14,9,6,5][lod],n=[56,28,18,13][lod];
  // Shell of revolution with exact ellipse normals.
  const p=[],q=[],index=[];
  for(let j=0;j<=rows;j++)for(let i=0;i<=n;i++){
    const t=j/rows*Math.PI/2,a=i/n*tau,c=Math.cos(t),s=Math.sin(t),nx=c/R,ny=s/(crown-brow),l=Math.hypot(nx,ny);
    p.push(R*c*Math.sin(a),brow+(crown-brow)*s,R*c*Math.cos(a));
    q.push(nx/l*Math.sin(a),ny/l,nx/l*Math.cos(a));
    if(j<rows&&i<n){const v=j*(n+1)+i;index.push(v,v+1,v+n+1);if(j<rows-1)index.push(v+n+1,v+1,v+n+2);}
  }
  const geo=new BufferGeometry();
  geo.setAttribute('position',new Float32BufferAttribute(p,3));
  geo.setAttribute('normal',new Float32BufferAttribute(q,3));
  geo.setAttribute('cut',new Float32BufferAttribute(new Float32Array(p.length/3*2).fill(32),2));
  geo.setIndex(index);
  mesh(d,geo,m.dome).name='Dome shell';
  k.cyl(d,m.dome,[0,(neck+6+brow)/2,0],R,brow-neck-6,'y',R,56).name='Dome ring';
  k.cyl(d,m.dark,[0,neck+3,0],R-9,8,'y',R-9,40);
  k.hoop(d,m.accent,858,R-2,5,14,56);
  // Belt of colored covers. The front leaves room for the logic windows.
  for(const [a,b] of [[-13,13],[24,43],[47,64],[68,104],[108,120],[124,160],[164,172],[188,196],[200,236],[240,252],[256,292],[296,312],[332,343]])
    cover(m.accent,[a,b],[884,944]);
  // The eye sits in a tall plate that runs on to the crown.
  cover(m.accent,[-17,17],[952,1050],5);
  const eye=seat(d,'Droid eye',domeAt,0,1000,4,-.52);
  k.cyl(eye,m.dark,[0,0,3],47,14,'z',43,28);
  k.fine(1,()=>k.cyl(eye,m.steel,[0,0,8],41,8,'z',38,28));
  k.cyl(eye,m.eye,[0,0,13],35,16,'z',lod>1?26:31,28);
  k.fine(1,()=>k.cyl(eye,m.eye,[0,0,25],31,9,'z',19,28));
  const lampAt=(a,y,r,mat,pitch=-.2)=>{
    const h=seat(d,'Droid lamp',domeAt,a,y,4,pitch);
    k.cyl(h,m.dome,[0,0,2],r+6,9,'z',r+4,20);
    k.cyl(h,mat,[0,0,7],r,6,'z',r*.8,18);
  };
  lampAt(0,914,17,m.redLamp);
  lampAt(180,914,17,m.blueLamp);
  // Holographic projectors: front right, back and near the crown.
  const projector=(a,y,pitch)=>{
    const h=seat(d,'Droid projector',domeAt,a,y,0,pitch);
    k.cyl(h,m.dome,[0,0,4],31,16,'z',27,24);
    k.cyl(h,m.steel,[0,0,22],17,30,'z',15,18);
    k.fine(1,()=>{k.cyl(h,m.dark,[0,0,38],18,8,'z',18,18);k.cyl(h,m.eye,[0,0,43],12,3,'z',11,16);});
  };
  projector(18.5,922,-.25);projector(214,962,-.5);
  k.fine(2,()=>projector(140,1054,-1));
  // Logic windows: two small ones ahead, one long one behind.
  for(const [a,b,y] of [[-37,-19,926],[-37,-19,897],[172.5,187.5,948]]) {
    cover(m.dome,[a,b],[y-13,y+13],6);
    k.fine(2,()=>cover(m.eye,[a+1.6,b-1.6],[y-9,y+9],7));
    k.fine(0,()=>{for(let i=0;i<6;i++)cover((i*7+a)%3?m.blueLamp:m.paint,[a+2.6+i*(b-a-5)/6,a+2.6+(i+.62)*(b-a-5)/6],[y-5,y+5],8);});
  }
  // Pie covers round the cap, colored and bare in turn.
  for(let i=0;i<8;i++){
    const a=i*45+22.5;
    if(i===7||i===0)continue;
    cover(i%2?m.accent:m.dome,[a+3,a+42],[1008,1072],4);
  }
  k.fine(1,()=>{for(const a of [40,85,130,175,220,265,310])cover(m.dome,[a+3,a+30],[956,1000],3);});
  k.cyl(d,m.dome,[0,crown-1,0],56,8,'y',50,32);
  k.fine(1,()=>k.cyl(d,m.accent,[0,crown+3,0],33,4,'y',31,28));
}

// Outer legs point along +X and mirror as a whole.
function outerLeg(g,k,s) {
  const {m,lod}=k,h=group(g,'Droid leg',[s*284,-ankle,0]);h.scale.x=s;
  const turn=[0,Math.PI/2,0],n=[18,9,6,4][lod],b=lod?0:3;
  const arc=(r,from=0,to=Math.PI,c=n)=>Array.from({length:c+1},(_,i)=>{const a=from+(to-from)*i/c;return [r*Math.cos(a),shoulder+r*Math.sin(a)];});
  panel(h,m.paint,[[155,478],...arc(155),[-155,478],[-128,452],[-66,430],[-60,262],[60,262],[66,430],[128,452]],70,b,[-10,0,0],turn).name='Shoulder casting';
  // Raised horseshoe with the hub in its bay.
  panel(h,m.paint,[[155,482],...arc(155),[-155,482],[-93,482],...arc(93,Math.PI,0),[93,482]],15,b,[33,0,0],turn);
  k.cyl(h,m.steel,[30,shoulder,0],80,10,'x',78,30).name='Shoulder hub';
  k.cyl(h,m.paint,[36,shoulder,0],64,10,'x',61,28);
  k.fine(1,()=>{
    k.cyl(h,m.dark,[41,shoulder,0],40,4,'x',40,24);
    k.cyl(h,m.steel,[44,shoulder,0],33,6,'x',31,8);
    for(const y of [548,512])box(h,m.steel,[41,y,-124],[4,24,30],0);
    box(h,m.dark,[41,540,124],[4,82,16],0);
  });
  // Colored inserts step down to the strut.
  panel(h,m.accent,[[-78,548],[-52,572],[52,572],[78,548],[70,440],[-70,440]],15,b,[32,0,0],turn);
  k.fine(1,()=>panel(h,m.dark,[[-30,548],[30,548],[24,520],[-24,520]],4,0,[41,0,0],turn));
  for(const z of sides)box(h,m.accent,[28,372,z*40],[12,124,28],lod?0:2);
  k.fine(2,()=>{
    k.cyl(h,m.steel,[30,358,0],13,148,'y',13,16);
    k.fine(0,()=>{for(const y of [310,340,404])cylinder(h,m.dark,[30,y,0],15.5,9,'y',15.5,16);});
    for(const z of sides)k.cyl(h,m.steel,[27,290,z*40],9,40,'y',9,12);
  });
  // Ankle: a wide collar and the cross pin of the joint.
  box(h,m.steel,[0,268,0],[96,30,160],lod?0:4);
  box(h,m.paint,[0,236,0],[88,46,128],lod?0:5);
  k.cyl(h,m.steel,[0,ankle,0],34,112,'x',34,22);
}

function foot(g,k,{len,wide,high,outer}) {
  const {m,lod}=k;
  k.box(g,m.steel,[0,13,0],[wide+8,26,len+10],4);
  k.box(g,m.paint,[0,26+(high-26)/2,0],[wide,high-26,len],6,undefined,[.66,.44]).name='Droid foot shell';
  k.box(g,m.paint,[0,high+4,0],[wide*.62,18,len*.42],4);
  // Half-round boss on the sloping side.
  const tilt=Math.atan(wide*.17/(high-26));
  for(const s of outer?[1]:sides) {
    const f=group(g,'Foot boss',[s*wide*.47,30,0],[0,0,s*tilt]);f.scale.x=s;
    const arch=r=>Array.from({length:(lod?6:14)+1},(_,i)=>{const a=Math.PI*i/(lod?6:14);return [r*Math.cos(a),r*Math.sin(a)];});
    panel(f,m.paint,arch(len*.235),10,lod?0:2,[0,0,0],[0,Math.PI/2,0]);
    k.fine(1,()=>panel(f,m.steel,arch(len*.15),6,0,[6,0,0],[0,Math.PI/2,0]));
  }
  k.fine(1,()=>{for(const s of sides)k.cyl(g,m.dark,[0,12,s*(len/2-22)],15,wide*.8,'x',15,14);});
}

function outerFoot(g,k,s) {
  const {m}=k,f=group(g,'Droid foot',[s*284,0,0]);f.scale.x=s;
  foot(f,k,{len:392,wide:166,high:176,outer:true});
  // Ankle cheeks hold the pin.
  for(const x of sides)k.box(f,m.paint,[x*50,184,0],[16,72,84],4);
  // Battery box on the instep, with two copper leads into the shell.
  k.box(f,m.steel,[16,150,116],[104,44,46],5,[.62,0,0]);
  k.fine(1,()=>k.box(f,m.accent,[16,166,122],[60,16,34],0,[.62,0,0]));
  k.fine(1,()=>{for(const x of [-24,18])k.tube(f,m.hose,[[x,170,100],[x+6,176,150],[x+22,128,188],[x+30,66,190],[x+20,52,166]],6.4,10,7);});
}

export function astromech(g,m,c) {
  finish(m,c.livery);
  const k=kit(m,c),stand=c.stance==='stand';
  const a=stand?0:lean,set=(roll,extra={})=>({stand:0,roll,look:roll,...extra});
  for(const s of sides)outerFoot(g,k,s);
  const legs=hinge(g,'Droid legs',[0,ankle,0],'legs','x',a,set(lean));
  for(const s of sides)outerLeg(legs,k,s);
  const body=hinge(legs,'Droid tilt',[0,strut,0],'body','x',-2*a,set(-2*lean));
  casing(body,k);
  const dome=hinge(body,'Droid neck',[0,neck-shoulder,0],'dome','y',0,{stand:0,roll:0,look:55});
  domeCasting(dome,k);
  const middle=slide(body,'Middle leg',[0,-stowed,0],'leg','y',stand?0:stowed-out,set(stowed-out));
  k.box(middle,m.paint,[0,72,0],[92,150,104],5);
  k.fine(1,()=>{for(const s of sides)k.box(middle,m.steel,[s*48,86,0],[6,118,56],0);});
  k.cyl(middle,m.steel,[0,0,0],30,104,'x',30,20);
  const toe=hinge(middle,'Middle foot',[0,0,0],'foot','x',a,set(lean));
  const base=group(toe,'Middle foot casting',[0,-footTop,0]);
  foot(base,k,{len:310,wide:150,high:128});
  for(const x of sides)k.box(base,m.paint,[x*46,136,0],[14,54,70],3);
}
