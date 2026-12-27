import {group,sides,tau} from '../../model/geometry.js';
import {hinge,slide} from '../hardware.js';
import {around,buildSite,debris,fobFinish,kit,rest} from './kit.js';

// The Clone Wars E-Web: a finned-collar barrel in a cheek yoke, a flared
// receiver with two bail grips, four folding legs and a slatted power case.
// It stands in a horseshoe of five locked cover plates.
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
    k.turned(pad,m.frame,[[-48,20],[-48,92],[-30,92],[4,44],[10,10]],20);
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
  tube(m.cover,[[170,60],[170,98],[470,90],[490,70]]);
  tube(m.dark,[[450,84],[548,124],[584,124],[596,64]]);
  tube(m.edge,[[590,40],[590,64],[1010,62],[1020,40]]);
  tube(m.frame,[[1000,60],[1008,86],[1052,86],[1060,62]]);
  tube(m.dark,[[1060,30],[1060,68],[1130,72],[1240,34],[1240,22],[1150,18]]);
  k.fine(1,()=>{for(let i=0;i<(k.lod?3:7);i++){
    const y=(k.lod?690:650)+i*(k.lod?120:50);
    tube(m.dark,[[y,60],[y,76],[y+16,76],[y+16,60]],22);
  }});
  k.fine(0,()=>around(6,(i,a)=>{
    const slot=group(g,'Muzzle port',undefined,[0,0,a]);
    k.box(slot,m.cover,[0,58,z(1172)],[16,10,58],2,[.33,0,0]);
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
  k.box(box,m.lamp,[0,207,88],[190,8,62],2);
  k.fine(2,()=>{for(const s of sides)k.box(box,hurt&&s>0?m.char:m.brick,[s*184,20,40],[8,240,46],0,[0,0,-s*.104]);});
  k.fine(1,()=>{for(let i=0;i<(k.lod?2:4);i++)k.box(box,i?m.cover:m.caution,[-66+i*44,207,-30],[28,8,30]);});
  // Sight bridge and feed cover on top.
  k.box(shell,m.frame,[0,140,240],[54,44,760],8);
  k.box(shell,m.cover,[0,176,-40],[86,40,220],8);
  k.fine(1,()=>{
    k.box(shell,m.dark,[0,220,-90],[52,56,110],k.lod?0:6);
    k.box(shell,m.lamp,[0,220,-148],[34,34,6]);
    for(const z of [150,520])k.box(shell,m.dark,[0,112,z],[36,40,44]);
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

function plate(g,k,{low=false,burnt=false,bare=false}={}) {
  const {m}=k,h=low?640:800,skin=burnt?m.char:bare?m.primer:m.paint;
  // Section matches the portable cover: broad foot, raked outer face.
  const wall=group(g,'Cover plate');
  const web=group(wall,'Plate web',undefined,[0,tau/4,0]);
  k.slab(web,m.frame,[[-190,0],[170,0],[170,70],[30,h],[-56,h],[-190,60]],940,4);
  const front=group(wall,'Outer face',[0,h*.5+18,128],[-Math.atan2(140,h-70),0,0]);
  if(!bare){
    const run=Math.hypot(140,h-70);
    for(const s of sides)k.box(front,skin,[s*244,0,4],[440,run*.92,34],10);
    k.fine(2,()=>k.box(front,burnt?m.char:m.brick,[-244,run*.3,24],[330,34,8]));
    k.fine(1,()=>{
      k.box(front,m.dark,[244,-run*.12,24],[250,run*.4,8]);
      for(let i=0;i<(k.lod?2:4);i++)k.box(front,m.cover,[244,-run*.12-run*.13+i*run*(k.lod?.2:.088),30],[230,run*(k.lod?.09:.05),12],k.lod?0:3);
    });
    k.fine(0,()=>{for(const s of sides)for(const x of [-180,180])for(const y of [-1,1])k.screw(front,[s*244+x,y*run*.4,22],11,x+y);});
  }
  k.box(wall,m.edge,[0,h+8,13],[900,26,96],7);
  k.box(wall,m.seal,[0,8,10],[944,16,380],4);
  k.fine(2,()=>{
    // Inner footing rail, brace and stowage loop on the crew side.
    k.box(wall,m.edge,[0,130,-150],[820,40,40],k.lod?0:6);
    for(const s of sides)k.box(wall,m.cover,[s*330,h*.52,-126],[60,h*.72,46],k.lod?0:6,[.19,0,0]);
  });
}

function parapet(g,k) {
  const {state,m}=k,R=1330,pitch=.72;
  const lay=(name,a)=>group(g,name,[R*Math.sin(a),0,R*Math.cos(a)],[0,a,0]);
  plate(lay('Center cover',0),k,{low:true,burnt:state==='wreck'});
  for(const s of sides){
    const near=lay('Side cover',s*pitch);
    if(state==='wreck'&&s>0){
      const flat=group(near,'Toppled cover',[60,215,230],[1.4,.12,.0]);
      plate(flat,k,{burnt:true});rest(flat);continue;
    }
    plate(near,k,{burnt:state==='hurt'&&s>0||state==='wreck',bare:state==='build'&&s>0});
    if(state==='build'&&s>0)continue;
    if(state==='wreck')continue;
    // Outer wings turn on a hinge post at the plate joint and fold inside.
    const wing=hinge(near,'Cover wing',[s*484,0,-40],s>0?'wing_l':'wing_r','y',s*41,
      Object.fromEntries(Object.entries(wingFold).map(([p,a])=>[p,s*(41-a)])));
    k.cyl(wing,m.edge,[0,400,0],34,800,'y',34,14);
    k.fine(2,()=>k.cyl(wing,m.brick,[0,812,0],38,26,'y',30,14));
    plate(group(wing,'Wing mount',[s*484,0,40]),k,{burnt:state==='hurt'&&s<0});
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
  k.cyl(c,m.lamp,[0,402,-60],40,18,'y',34,14);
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
  if(state==='hurt')debris(g,k,[[900,640,150,110,.5],[-980,-260,110,130,1.1],[520,-700,100,90,.2]]);
}
