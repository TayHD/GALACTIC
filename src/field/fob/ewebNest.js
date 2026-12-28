import {group,mix,sides,surface,tau} from '../../model/geometry.js';
import {hinge,slide} from '../hardware.js';
import {around,buildSite,burst,debris,enamel,fobFinish,kit,rest,sandbags,weather} from './kit.js';

// The Clone Wars E-Web: a finned-collar barrel in a cheek yoke, a flared
// receiver with two bail grips, four folding legs and a slatted power case.
// It stands in a horseshoe of five armor plates behind a bank of sandbags.
export const bore=960;
const seat=bore-438,legPin=[208,450],legReach=690;
const legAngle=Math.acos((48-legPin[1])/legReach)*180/Math.PI;
const wingFold={ready:0,sweep:0,fire:0,fold:-112};

function legs(g,k,only=[0,1,2,3]) {
  const {m}=k;
  for(const i of only){
    const st=group(g,'Gun leg station',undefined,[0,(i+.5)*tau/4,0]);
    const angles={ready:legAngle,sweep:legAngle,fire:legAngle,fold:4};
    const leg=hinge(st,'Gun leg',[0,legPin[1],legPin[0]],'leg_'+(i+1),'x',legAngle,angles);
    k.box(leg,m.edge,[0,110,0],[70,250,96],9);
    k.box(leg,m.paint,[0,150,34],[54,230,34],6);
    k.cyl(leg,m.cover,[0,350,0],34,290,'y',28,14);
    k.cyl(leg,m.dark,[0,570,0],22,240,'y',22,12);
    k.fine(1,()=>{k.cyl(leg,m.bearing,[0,0,0],40,110,'x',40,16);k.hoop(leg,m.brick,480,28,10,26,14);});
    const pad=hinge(leg,'Gun foot',[0,legReach,0],'foot_'+(i+1),'x',-legAngle,
      Object.fromEntries(Object.entries(angles).map(([p,a])=>[p,-a])));
    if(k.lod===3)k.box(pad,m.frame,[0,-22,0],[184,52,184]);
    else k.turned(pad,m.frame,[[-48,20],[-48,92],[-30,92],[4,44],[10,10]],20);
  }
}

function ringBase(g,k) {
  const {m}=k;
  k.turned(g,m.dark,[[400,40],[400,120],[438,200]],24);
  k.facet(g,m.frame,[[430,60],[430,236],[490,252],[522,252],[522,60]],12);
  k.fine(1,()=>around(k.lod?6:12,(i,a)=>k.box(group(g,'Ring lug',undefined,[0,a,0]),m.edge,[0,476,250],[62,54,18],k.lod?0:4),.5));
}

function barrel(g,k) {
  const {m}=k;
  // Rows run along +Z from the trunnion. The recoil slide owns the tube.
  // Ahead of the flare the tube is drawn in to the length of the study.
  const z=v=>v>590?590+(v-590)*.86:v;
  const tube=(mat,rows,n=28)=>{
    const o=k.turned(g,mat,rows.map(([y,r])=>[z(y),r]),n);o.rotation.x=tau/4;return o;
  };
  // A slim barrel in a slotted jacket. The flared collar throws off the heat.
  tube(m.frame,[[170,56],[170,88],[232,88],[246,74]]);
  tube(m.cover,[[240,50],[240,74],[474,70],[486,56]]);
  tube(m.dark,[[450,70],[540,112],[572,112],[590,58]]);
  tube(m.edge,[[580,30],[580,44],[1010,42],[1020,30]]);
  tube(m.frame,[[1000,42],[1008,66],[1046,66],[1056,44]]);
  tube(m.dark,[[1050,26],[1050,46],[1136,50],[1232,36],[1240,24],[1150,16]]);
  // Two rods brace the muzzle against the collar.
  k.fine(1,()=>{for(const e of sides)k.box(g,m.edge,[e*66,-26,z(790)],[16,16,410]);});
  k.fine(1,()=>{for(let i=0;i<(k.lod?3:6);i++){const y=z(270+i*(k.lod?74:35));for(const e of sides)k.box(g,m.dark,[e*68,14,y],[14,26,k.lod?44:20]);}});
  k.fine(1,()=>{for(let i=0;i<(k.lod?3:7);i++){
    const y=(k.lod?690:650)+i*(k.lod?120:50);
    tube(m.frame,[[y,40],[y,62],[y+16,62],[y+16,40]],22);
  }});
  k.fine(0,()=>around(6,(i,a)=>{
    const slot=group(g,'Muzzle port',undefined,[0,0,a]);
    k.box(slot,m.cover,[0,44,z(1172)],[12,8,58],2,[.14,0,0]);
  }));
}

function receiver(g,k) {
  const {m}=k,hurt=k.state==='hurt';
  const shell=group(g,'Receiver',[0,18,0]);
  k.turned(shell,m.frame,[[-150,60],[-150,104],[190,100],[190,60]],28).rotation.x=tau/4;
  // The control box flares aft and overhangs the hands.
  const box=group(shell,'Control box',[0,16,-360],[-tau/4,0,0]);
  k.box(box,m.paint,[0,0,0],[312,390,318],16,undefined,[1.26,1.16]).name='Receiver casing';
  k.box(box,m.dark,[0,198,0],[330,14,300],3);
  k.box(box,m.glass,[0,206,84],[214,8,92],2);
  k.fine(1,()=>{for(let i=0;i<3;i++)k.box(box,m.lamp,[-30,211,58+i*24],[[120,74,96][i],4,8]);});
  // Steel frames clasp the casing. A cooler and a feed drum hang on it.
  k.fine(2,()=>{for(const y of [-150,120])k.box(box,m.frame,[0,y,0],[y<0?300:366,34,y<0?310:346],k.lod?0:6);});
  k.fine(1,()=>{for(const e of sides)k.box(box,m.dark,[e*170,-24,-64],[10,150,120]);});
  k.fine(0,()=>{for(const e of sides)for(let i=0;i<5;i++)k.box(box,m.cover,[e*176,-80+i*28,-64],[12,10,112],2,[0,0,e*.4]);});
  k.fine(2,()=>{for(const s of sides)k.box(box,hurt&&s>0?m.char:m.brick,[s*180,34,96],[8,120,26],0,[0,0,-s*.104]);});
  k.fine(1,()=>{for(let i=0;i<(k.lod?2:4);i++)k.box(box,i?m.cover:m.caution,[-66+i*44,207,-30],[28,8,30]);});
  // Sight bridge and feed cover on top.
  k.box(shell,m.frame,[0,128,150],[46,36,560],8);
  k.box(shell,m.cover,[0,170,-60],[120,50,250],10);
  k.fine(1,()=>{for(let i=0;i<(k.lod?3:7);i++)k.box(shell,m.dark,[0,200,-150+i*(k.lod?80:30)],[130,24,k.lod?26:10]);});
  const drum=k.cyl(shell,m.paint,[262,-66,-300],84,170,'z',84,20);drum.name='Feed drum';
  k.fine(2,()=>{k.cyl(shell,m.dark,[262,-66,-208],56,22,'z',44,14);k.box(shell,m.frame,[190,20,-300],[90,46,110]);});
  k.fine(1,()=>{
    // The telescope stands beside the bore on its own bracket.
    k.box(shell,m.frame,[-112,170,-60],[40,120,60]);
    k.cyl(shell,m.dark,[-112,244,-40],34,300,'z',34,14);
    k.cyl(shell,m.edge,[-112,244,122],42,40,'z',42,14);
    k.cyl(shell,m.glass,[-112,244,144],32,6,'z',32,12);
    for(const z of [40,380])k.box(shell,m.dark,[0,104,z],[60,40,44]);
  });
}

// Hand sockets. Each grip carries its own joint, with +Y along the bar and
// +Z to the muzzle. Attach the gunner's palms at the group origin.
export const gripAt=[176,-16,-640];
function grips(g,k) {
  const {m}=k;
  for(const s of sides){
    const hand=hinge(g,'Grip socket',[s*gripAt[0],gripAt[1],gripAt[2]],s>0?'grip_l':'grip_r','z',-s*8,
      {ready:-s*8,sweep:-s*8,fire:-s*8,fold:-s*8});
    k.cyl(hand,m.seal,[0,0,0],21,150,'y',21,14);
    k.fine(0,()=>{for(let i=-2;i<=2;i++)k.hoop(hand,m.dark,i*26,19,5,8,14);});
    for(const y of sides)k.box(hand,m.edge,[0,y*88,54],[30,24,138],5);
    // Thumb trigger sits forward of the web of the hand.
    const key=hinge(hand,'Thumb trigger',[0,62,30],s>0?'trigger_l':'trigger_r','x',0,{ready:0,sweep:0,fold:0,fire:16});
    k.box(key,m.brick,[0,-22,8],[20,46,14],3);
  }
}

function gun(g,k,tilt=0) {
  const {m}=k;
  const yaw=hinge(g,'Gun traverse',[0,seat,0],'yaw','y',0,{ready:0,sweep:34,fire:0,fold:0});
  k.cyl(yaw,m.dark,[0,60,0],96,130,'y',118,24);
  k.box(yaw,m.frame,[0,140,0],[330,48,230],9);
  for(const s of sides){
    // Trapezoid cheeks carry the trunnion between them.
    const cheek=group(yaw,'Yoke cheek',[s*158,0,0],[0,tau/4,0]);
    k.slab(cheek,k.state==='hurt'&&s>0?m.char:m.paint,[[-148,128],[148,128],[74,600],[-74,600]],34,5);
    k.fine(1,()=>k.slab(cheek,m.cover,[[-92,176],[92,176],[46,380],[-46,380]],10,3,[0,0,s*24]));
    k.fine(2,()=>k.box(cheek,m.brick,[0,562,s*22],[104,28,8],2));
    k.cyl(yaw,m.edge,[s*184,438,0],54,24,'x',46,20);
    k.fine(1,()=>k.cyl(yaw,m.dark,[s*199,438,0],26,10,'x',26,14));
  }
  const pitch=hinge(yaw,'Gun elevation',[0,438,0],'pitch','x',tilt,{ready:0,sweep:9,fire:-4,fold:0});
  receiver(pitch,k);
  const recoil=slide(pitch,'Barrel recoil',[0,0,0],'recoil','z',0,{ready:0,sweep:0,fire:-86,fold:0});
  barrel(recoil,k);
  grips(pitch,k);
}

// One armor plate on a broad foot, raked outward. KIND picks the fittings:
// 'slot' has a vision block, 'vent' a cooler. CANS stand on the crew side.
function plate(g,k,{kind='slot',cans=false,low=false,burnt=false,bare=false,turn=1,hits=[],marks=[]}={}) {
  const {m}=k,h=low?610:790,skin=burnt?m.char:bare?m.primer:m.paint;
  const wall=group(g,'Cover plate');
  const web=group(wall,'Plate web',undefined,[0,tau/4,0]);
  k.slab(web,burnt?m.frame:m.paint,[[-150,0],[150,0],[150,56],[22,h],[-34,h],[-150,56]],900,4);
  const run=Math.hypot(128,h-56),front=group(wall,'Outer face',[0,h*.5+18,108],[-Math.atan2(128,h-56),0,0]);
  if(!bare){
    // The shell is one thick plate with cut corners and a second one over it.
    const y=run*.47,cut=90;
    k.slab(front,skin,[[-446,-y],[446,-y],[446,y-cut],[446-cut,y],[cut-446,y],[-446,y-cut]],44,7,[0,0,6]);
    const w=turn>0?[-470,60]:[-60,470];
    k.slab(front,skin,[[w[0],-y*.92],[w[1]-70,-y*.92],[w[1],-y*.5],[w[1],y*.34],[w[1]-70,y*.62],[w[0],y*.62]],30,5,[0,0,36]);
    k.fine(marks.length?1:2,()=>k.box(front,burnt?m.char:m.brick,[0,y*.76,32],[840,64,8]));
    if(kind==='slot')k.fine(2,()=>{
      k.box(front,m.edge,[turn*250,y*.3,36],[300,104,34],k.lod?0:8);
      k.box(front,m.glass,[turn*250,y*.3,54],[230,40,8]);
    });
    if(kind==='vent'){
      k.fine(2,()=>k.box(front,m.dark,[turn*256,-y*.12,30],[290,y*.86,12]));
      k.fine(1,()=>{const n=k.lod?3:6;for(let i=0;i<n;i++)k.box(front,m.cover,[turn*256,-y*.5+(i+.5)*y*.8/n,42],[270,y*.8/n*.55,12],0,[.5,0,0]);});
    }
    k.fine(0,()=>{
      for(const x of [-400,-200,0,200,400])for(const e of sides)k.screw(front,[x,e*y*.86,e<0&&x*turn<0?53:30],14,x+e);
      for(const x of sides)k.box(front,m.edge,[x*330,-y*.98,36],[80,50,30],5);
    });
  }
  // Hits stand on the outer shell or the second plate over it. MARKS lie on
  // the crew side, where the same shots came through.
  const over=x=>turn>0?x<20:x>-20;
  for(const [x,y,r,o] of hits)burst(front,k,[x,y*run*.5,over(x)?57:36],[0,0,0],r,{on:skin,...o});
  for(const [x,y,r,o] of marks){
    const back=group(wall,'Crew side',[x,h*.5+28,-88],[0,tau/2,0]);
    burst(group(back,'Crew face',undefined,[-Math.atan2(128,h-56),0,0]),k,[0,y*run*.5,0],[0,0,0],r,{on:burnt?m.frame:m.paint,...o});
  }
  // A worn steel cap runs along the top between two lifting lugs.
  k.box(wall,m.edge,[0,h+6,8],[880,28,84],7);
  k.fine(1,()=>{for(const e of sides)k.box(wall,m.dark,[e*300,h+26,8],[70,28,40],k.lod?0:6);});
  k.box(wall,m.dark,[0,16,0],[930,32,330],k.lod>1?0:6);
  k.fine(2,()=>{
    // Two struts and a rail carry the plate on the crew side.
    for(const e of sides){
      const strut=group(wall,'Plate strut',[e*330,0,0],[0,tau/4,0]);
      k.slab(strut,m.frame,[[130,30],[205,30],[205,60],[58,h*.8],[20,h*.8]],46,4);
    }
    k.box(wall,m.edge,[0,h*.62,-74],[620,40,40],k.lod?0:6);
  });
  if(cans&&!burnt&&!bare)k.fine(2,()=>{
    for(const [i,x] of [-130,20,170].entries()){
      const can=group(wall,'Ammunition can',[x,34,-206],[0,.1*(i-1),0]);
      k.box(can,i===1?m.brick:m.paint,[0,120,0],[118,240,190],k.lod?0:12);
      k.fine(1,()=>{k.box(can,m.dark,[0,250,0],[96,20,150]);k.box(can,m.edge,[0,272,0],[24,26,110]);});
    }
  });
}

// A canvas sheet thrown over the top of a plate, in folds.
function tarpaulin(g,k,h) {
  const n=[14,7,5,3][k.lod];
  const sheet=surface(g,k.m.canvas,n,k.lod>1?3:7,(u,v)=>{
    const fold=Math.sin(u*19)*14+Math.sin(u*7+v*3)*16,drop=v<.36?(.36-v)/.36:v>.5?(v-.5)/.5:0,out=v<.43;
    const len=out?250+60*Math.sin(u*5):390+80*Math.sin(u*6+1),x=mix(-330,210,u)+(out?0:30*Math.sin(v*9));
    return [x,h+44-drop*len+(drop?0:Math.abs(fold)*.4),out?66+drop*70+fold*drop:-62-drop*60+fold*drop];
  });
  sheet.name='Canvas sheet';sheet.material.side=2;
}

const left={hole:0,to:enamel};
const nearHits={
  1:{hits:[[-160,.25,270],[330,.55,130]],marks:[[160,.25,230]]},
  [-1]:{hits:[[120,-.1,170]],marks:[[-120,-.1,150]]}
};
const wingHits={
  1:{hits:[[160,.2,210]],marks:[[-160,.2,190]]},
  [-1]:{hits:[[-190,.1,260]],marks:[[190,.1,260]]}
};
const nearScars={hits:[[-150,.2,190],[200,-.2,180,left]],marks:[[150,.2,220]]};
function parapet(g,k) {
  const {state,m}=k,R=1330,pitch=.72;
  const lay=(name,a)=>group(g,name,[R*Math.sin(a),0,R*Math.cos(a)],[0,a,0]);
  const center=lay('Center cover',0);
  plate(center,k,{low:true,burnt:state==='wreck',cans:state==='work',...(state==='hurt'?{hits:[[250,.1,190,{hole:0}]],marks:[[-120,.2,170]]}:state==='wreck'?{hits:[[-240,.1,150],[200,.2,170,left]],marks:[[240,.1,170]]}:{})});
  // Two courses of sandbags lean on the outside of the fixed plates.
  const course=(at,rows)=>sandbags(at,k,rows.map(([x,y,z,a])=>[x,y,z,a]),[232,84,124]);
  if(state!=='build'){
    course(center,[[-330,56,262,.06],[118,56,272,-.05],[-120,176,236,.03],[322,172,226,-.08]].slice(0,state==='hurt'?3:4));
  }
  for(const s of sides){
    const near=lay('Side cover',s*pitch);
    if(state==='wreck'&&s>0){
      const flat=group(near,'Toppled cover',[60,215,230],[1.4,.12,.0]);
      plate(flat,k,{burnt:true,hits:[[-180,.1,210,left],[250,-.3,160,left]],marks:[[180,.2,230],[-230,-.3,150]]});rest(flat);continue;
    }
    plate(near,k,{burnt:state==='wreck',...(state==='hurt'?nearHits[s]:state==='wreck'?nearScars:{}),bare:state==='build'&&s>0,kind:s>0?'vent':'slot',turn:s});
    if(state==='build'&&s>0)continue;
    if(state!=='build'){
      course(near,[[-s*462,56,254,s*.36],[-s*30,56,276,.07],[s*390,58,258,-.1],[-s*250,176,238,-.04],[s*176,178,240,.09]].slice(0,state==='hurt'&&s>0?3:5));
      if(s<0&&state!=='wreck')tarpaulin(near,k,790);
    }
    if(state==='wreck')continue;
    // Outer wings turn on a hinge post at the plate joint and fold inside.
    const wing=hinge(near,'Cover wing',[s*484,0,-40],s>0?'wing_l':'wing_r','y',s*41,
      Object.fromEntries(Object.entries(wingFold).map(([p,a])=>[p,s*(41-a)])));
    k.cyl(wing,m.edge,[0,400,0],34,800,'y',34,14);
    k.fine(1,()=>{for(const y of [150,410,670])k.hoop(wing,m.dark,y,32,12,70,14);});
    plate(group(wing,'Wing mount',[s*484,0,40]),k,{...(state==='hurt'?wingHits[s]:{}),kind:s>0?'slot':'vent',turn:-s});
  }
}

function powerCase(g,k,rot=[0,0,0],p=[-660,0,-420]) {
  const {m}=k,c=group(g,'Power case',p,rot);
  k.box(c,m.frame,[0,56,0],[390,112,700],12);
  k.box(c,m.dark,[0,190,0],[340,170,650]);
  const n=[11,6,4,0][k.lod];
  for(const s of sides)for(let i=0;i<n;i++)
    k.box(c,m.edge,[s*172,190,(i-(n-1)/2)*610/n],[24,160,[30,52,70,0][k.lod]],k.lod?0:4);
  k.box(c,m.paint,[0,334,0],[390,126,700],14).name='Power case lid';
  k.fine(2,()=>k.box(c,m.brick,[0,399,-230],[250,8,60]));
  k.cyl(c,m.dark,[0,420,170],86,50,'y',62,18);
  k.box(c,m.dark,[0,402,-60],[150,16,96]);
  k.fine(1,()=>{for(const x of [-40,0,40])k.box(c,x?m.lamp:m.cover,[x,412,-60],[20,8,40]);});
  if(k.state==='wreck')rest(c);
  k.fine(1,()=>{for(const s of sides){
    k.box(c,m.edge,[0,350,s*372],[200,28,26],k.lod?0:5);
    for(const x of sides)k.box(c,m.edge,[x*88,340,s*358],[26,26,30]);
  }});
}

export function ewebNest(g,m,c) {
  fobFinish(m,c.state);
  const k=kit(m,c),{state}=k;
  parapet(g,k);
  if(state==='wreck'){
    const ring=group(g,'Dropped ring',[60,0,0],[.1,0,-.14]);
    ringBase(ring,k);rest(ring);
    const fallen=group(g,'Fallen gun',[-180,0,-560],[.1,-.55,-1.36]);
    gun(fallen,k,14);rest(fallen);
    for(const [i,x,z,a] of [[0,-560,430,.7],[1,-420,-560,2.4]]){
      const leg=group(g,'Shed leg',[x,40,z],[tau/4,0,a]);
      k.cyl(leg,i?m.ash:m.char,[0,0,0],34,520,'y',22,12);
      k.box(leg,m.paint,[0,-200,0],[64,200,70],8);
      rest(leg);
    }
    powerCase(g,k,[0,.35,1.5],[-900,205,-560]);
    debris(g,k,[[500,540,180,120,.4],[-120,720,120,100,1],[720,-620,130,160,.2],[-700,120,100,110,.8]]);
    weather(g,m,.25);
    return;
  }
  const mount=group(g,'Gun mount');
  ringBase(mount,k);
  legs(mount,k);
  powerCase(g,k);
  if(state!=='build'){
    gun(mount,k);
    // Service lead from the case to the slip ring under the mount.
    k.tube(g,m.seal,[[-660,446,-250],[-650,520,-120],[-560,330,20],[-430,30,40],[-240,34,30],[-90,240,10],[0,412,0]],25,10,5);
  }else{
    // Yoke on its ring, with the barrel laid out ready to lift in.
    const yoke=group(mount,'Yoke unfitted',[0,seat,0]);
    k.cyl(yoke,m.dark,[0,60,0],96,130,'y',118,24);
    k.box(yoke,m.primer,[0,140,0],[330,48,230],9);
    for(const s of sides){
      const cheek=group(yoke,'Yoke cheek',[s*158,0,0],[0,tau/4,0]);
      k.slab(cheek,m.primer,[[-148,128],[148,128],[74,600],[-74,600]],34,5);
    }
    const loose=group(g,'Barrel on stand',[560,190,-820],[0,1.35,0]);
    barrel(loose,k);
    for(const at of [300,860])k.box(loose,m.caution,[0,-140,at],[190,100,60],5);
    buildSite(g,k,1500,1560);
  }
  if(state==='hurt')debris(g,k,[[900,640,150,110,.5],[-980,-260,110,130,1.1]]);
  weather(g,m);
}
