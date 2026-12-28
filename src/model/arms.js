import {scoutBell,scoutSleeve,scoutGlove} from './scoutArmor.js';
import {katarnBell,katarnBicep,katarnForearm} from './katarnArms.js';
import {sidearm} from './rifle.js';
import {gauntletCuff,wand,workGloves} from './deckCrew.js';
import {groove,latch,over,raised,studs} from './plates.js';
import {group,loft,box,ellipsoid,panel,patch,cylinder,ring,tube,surface,span,sides,bell,clamp,signedPow,mix,insetScrew,V,tau} from './geometry.js';

export function shoulder(g,m) {
  const bellSections=[
    [60,66,0],[62,68,1],[62,68,3],[59,65,16],[53,59,32],
    [44,51,46],[32,39,56],[19,25,61],[7,9,64],[.3,.3,64.4]
  ];
  const shape=(a,j,offset=0)=>{
    const [r,d,h]=bellSections[j],c=Math.cos(a),s=Math.sin(a);
    const t=h/64.4;
    const x=(r+offset)*s;
    // Round the leading edge and pull the trailing point down and aft.
    const y=866+h-(1-t)*(27*s+3*Math.abs(c)-11*c+9*c*c);
    return [x+126-24*t,y,(d+offset)*c*(.80+.10*t)-6*(1-t)];
  };
  const bellForm=over(surface(g,m.armor,68,bellSections.length-1,(u,v,i,j)=>shape(tau*u,j),{wrap:true}),68);
  // A joint inside the hem, and a second lame lapped over the point.
  groove(g,m,bellForm,t=>[t*tau,2.55],44);
  raised(g,m.armor,bellForm,[.62,2.5],[3.15,5.2],{height:2.1,nu:16,nv:5,bevel:.1,cut:.24});
  studs(g,m,bellForm,[[.85,3.4],[2.28,3.4],[1.56,4.9],[-.5,2.9],[-2.6,2.9]],2.4,[.03,.12]);
  surface(g,m.edging,68,2,(u,v,i,j)=>{
    const p=shape(tau*u,Math.min(1,j),j===0?-6:j===1?-2.5:0);
    p[1]+=(1-v)*3;
    return p;
  },{wrap:true});
}

export function upperArm(g,m,l) {
  loft(g,m.fabric,[[-12,30,34],[15,36,38],[62,36,38],[l-34,36.5,38],[l,36,38],[l+33,26,27]]);
  for (let j=0;j<19;j++) {
    const y=j*8+4;
    // The plate hides these folds. Leave the sleeve smooth beneath it.
    if(y>36&&y<88)continue;
    const r=36.4;
    loft(g,m.gasket,[[y-3,r-1,r+1],[y-1.5,r+1,r+3],[y+1.5,r+1,r+3],[y+4,r-1,r+1]],null,32);
  }
  const cuff=loft(g,m.armor,[[20,41,42],[21,44,45],[25,44.8,46],[45,46.5,48],[70,47.4,48.5],
      [87,45,47],[98,42.5,45],[100,41,44],[100,39,42]],
    ([x,y,z],{s,c,j})=>[x,y+clamp(1-j/3)*(c*9+s*4)-clamp((j-4)/3)*c*7,z],56);
  const band=over(cuff,56);
  for(const row of [3.35,5.6])groove(g,m,band,t=>[t*tau,row],36);
  raised(g,m.armor,band,[.85,2.3],[3.5,5.45],{height:1.9,nu:12,nv:5,bevel:.12,cut:.2});
  studs(g,m,band,[[1,3.75],[2.15,3.75],[1,5.2],[2.15,5.2]],2.2,[.03,.12]);
  latch(g,m,band,-1.57,4.4,{w:15,h:10,options:[.03,.12]});
  for(const h of [23,95]) {
    const r=h===23?44:43;
    tube(g,m.inlay,[[r*.78,h-3,-r*.63],[r*.7,h-2,-r*.73],[r*.3,h+2,-r*.95]],.72);
  }
}

export function forearm(elbow,wrist,root,m,detailed) {
  const [arm,l]=span(root,'Forearm',wrist,elbow,[0,1,0]);
  loft(arm,m.gasket,[[-20,23,23],[1,26,26],[45,27,27],[l-14,33,34],[l+20,27,29]]);
  for(let i=0;i<4;i++) ring(arm,m.fabric,[0,i*5,0],26,1.7);
  const sections=[
    [10,28,29],[11,30,30],[14,30.4,30.5],[l*.33,32,33],[l*.56,36,37],
    [l*.79,39.7,40],[l-27,40.6,40.4],[l-17,40,39.4],[l-14,38.6,38],[l-14,35,34]
  ];
  const cut=([x,y,z],{j,c,s})=>[x,y-(j<3?c*7:0)+(j>5?-6*c:0),
    z+clamp(c)*3*bell(x,9)];
  const bracer=over(loft(arm,m.armor,sections,cut,60),60);
  // Wrist and elbow bands, a clamshell joint on each side with a latch.
  for(const row of [2.45,6.25])groove(arm,m,bracer,t=>[t*tau,row],36);
  for(const s of sides) {
    groove(arm,m,bracer,t=>[s*1.57,2.6+3.5*t],10);
    latch(arm,m,bracer,s*1.57,3.35,{w:14,h:9,options:[.03,.12]});
    latch(arm,m,bracer,s*1.57,5.2,{w:14,h:9,options:[.03,.12]});
  }
  raised(arm,m.armor,bracer,[Math.PI-.95,Math.PI+.95],[2.75,5.9],{height:2,nu:14,nv:8,bevel:.09,cut:.16});
  studs(arm,m,bracer,[[Math.PI-.75,3],[Math.PI+.75,3],[Math.PI-.75,5.7],[Math.PI+.75,5.7]],2.2,[.03,.12]);
  if(!detailed) {
    // The arm without the comm carries a plain spare cell rack.
    raised(arm,m.edging,bracer,[-.5,.5],[2.9,4.7],{height:3.2,nu:8,nv:6,bevel:.12,cut:.12});
    for(let i=0;i<3;i++)raised(arm,m.gasket,bracer,[-.33+i*.25,-.17+i*.25],[3.15,4.45],{height:4.4,nu:2,nv:4,bevel:.2,cut:.1});
  }
  if(detailed) {
    const pad=group(arm,'Wrist comm',[3,l*.39,35],[.08,0,0]);
    box(pad,m.edging,[0,0,0],[27,68,6.6],1.5);
    box(pad,m.inlay,[0,-1,3.1],[23,62,2.4],.85);
    for(let x of [-5,5]) for(let i=0;i<4;i++) {
      const key=box(pad,m.armor,[x,-24+i*9,5.3],[8.75,7.75,3.2],.62);
      key.name='Key';
    }
    box(pad,m.armor,[0,14.6,5.2],[20,12,3.5],.7);
    box(pad,m.gasket,[0,17,7.1],[14,1.9,.59],.24);
    box(pad,m.armor,[0,26.1,5.1],[18,8,3],.66);
    box(pad,m.edging,[-14.5,4,.6],[3.4,52,3.2],.75);
    box(pad,m.alloy,[-14.6,19,2.3],[1.4,25,1.5],.34);
  }
  for(let i=0;i<3;i++)loft(arm,m.gasket,[[l-18+i*8,35,35],[l-16+i*8,37.4,37.4],[l-12+i*8,37.4,37.4],[l-10+i*8,35,35]],null,36);
  // Flared endcap covering the elbow without pinching the inner joint.
  loft(arm,m.edging,[[l+5,39,39],[l+6,42.6,42.6],[l+9,43.4,43.4],[l+17,42,42],[l+28,35,35],[l+38,19,19],[l+41,3,3]],
    ([x,y,z],{c,j})=>[x,y+c*(j<2?-6:2),z+2],48);
}

export function finger(g,m,pts,size) {
  const r=size*(m.bulk??1);
  const joint=group(g,'Finger');
  tube(joint,m.glove,pts,r,true,12);
  for(let j=1;j<pts.length-1;j++) {
    const a=V(...pts[j-1]), b=V(...pts[j+1]), p=V(...pts[j]);
    const tangent=b.sub(a).normalize();
    const crease=ring(joint,m.gasket,p.toArray(),r*.96,.66,'y',16);
    crease.quaternion.setFromUnitVectors(V(0,1,0),tangent);
    ellipsoid(joint,m.glove,p.addScaledVector(tangent,-2.5).toArray(),[r*1.04,r*1.04,r*1.04],undefined,12);
  }
}

function triggerHand(g,m,rc=false) {
  const hand=group(g,'Trigger hand');
  ellipsoid(hand,m.glove,[-51,-45,7],[35,31,22],[.24,0,.12]);
  ellipsoid(hand,m.glove,[-65,-51,3],[24,26,25]);
  finger(hand,m,[[-45,-25,-4],[-35,-22,-18],[-17,-21,-21],[-10,-22,-17]],8.5);
  finger(hand,m,[[-41,-26,21],[-24,-23,24],[-11,-20,19],[1,-18,16],[7,-20,12]],7.6);
  for(let i=0;i<3;i++) {
    const x=-27-i*3.7,y=-36-i*13;
    finger(hand,m,[[x-19,y-1,21],[x+1,y,22],[x+12,y,17],[x+17,y,8],[x+16,y,-5]],7.35-i*.24);
  }
  const plate=group(hand,'Dorsal glove plate',[-57,-44,34],[.08,-.08,.2]);
  panel(plate,m.armor,[[-30,-15],[-24,-22],[18,-28],[25,-20],[27,20],[17,27],[-23,21],[-31,12]],6,1.75,[0,0,0],null,
    (x,y,z)=>[x,y,z-x*x*.006-y*y*.005]);
  if(rc) {
    box(plate,m.edging,[0,14,3.6],[44,11,5.4],1.46);
    box(plate,m.inlay,[0,12,6],[29,1.3,1],.35);
  }
}

function supportingHand(g,m,rc=false) {
  const hand=group(g,'Support hand');
  ellipsoid(hand,m.glove,[158,-50,-16],[36,23,26],[.09,0,.18]);
  ellipsoid(hand,m.glove,[169,-30,-34],[26,30,22]);
  finger(hand,m,[[182,-44,-23],[189,-31,-17],[196,-16,-16],[208,-11,-14]],8.4);
  for(let i=0;i<4;i++) {
    const x=134+i*13.2,y=2.5*Math.abs(i-1.5);
    finger(hand,m,[[x+1,-53,-18],[x,-60,-1],[x-1,-56,10],[x-1,-47,19],[x+1,-36-y,18]],7.2-.1*i);
  }
  panel(hand,m.armor,[[-21,-13],[10,-20],[21,-16],[24,11],[14,21],[-15,19],[-23,8]],6,1.6,
    [161,-55,-38],[.4,Math.PI,.18],(x,y,z)=>[x,y,z-x*x*.013-y*y*.015]);
  if(rc) {
    const plate=group(hand,'Dorsal glove plate',[161,-55,-38],[.4,Math.PI,.18]);
    panel(plate,m.edging,[[-21,16],[-21,8],[-10,6],[-5,1],[-4,-13],[4,-13],[5,1],[10,6],[21,8],[21,16]],5,1.06,[0,0,4]);
    box(plate,m.gun,[0,-1,7],[2.1,19,1],.33);
    box(plate,m.aqua,[0,-10,7.5],[6,5,2],1);
    for(const x of [-11,11]) cylinder(plate,m.inlay,[x,-11,1],2.3,3,'z');
  }
}

// The Z-6 hangs from an angled rear handle and an overhand bridge grip.
// Both hands are authored around the same landmarks as the detached prop.
function rotaryHands(g,m,{grip,support}) {
  const rear=group(g,'Trigger hand',grip,[0,0,.55]);
  ellipsoid(rear,m.glove,[-23,0,3],[19,31,19]);
  ellipsoid(rear,m.glove,[-39,18,4],[24,26,24],[0,0,-.29]);
  finger(rear,m,[[-26,21,-5],[-11,28,-15],[8,27,-14],[12,16,-10]],8.1);
  for(let i=0;i<4;i++) {
    const y=20-i*13.17;
    finger(rear,m,[[-19,y,14],[3,y,16],[15,y,10],[17,y,-2],[11,y,-13]],7.35-i*.26);
  }
  box(rear,m.armor,[-26,2,23],[27,44,6],2,[.075,-.17,.04]);
  const bar=group(g,'Support hand',support);
  ellipsoid(bar,m.glove,[3,21,-4],[22,14,32],[.06,.09,.07]);
  ellipsoid(bar,m.glove,[4,31,-31],[26,22,27],[.32,0,.16]);
  for(let i=0;i<4;i++) {
    const z=-23+13.8*i;
    finger(bar,m,[[10,23,z],[17,10,z],[17,-4,z],[9,-14,z],[0,-17,z]],7.35-i*.23);
  }
  finger(bar,m,[[-11,18,-22],[-16,4,-29],[-16,-8,-26],[-11,-12,-13]],8.7);
  box(bar,m.armor,[4,36,2],[38,6,42],2.91,[.11,.1,.13]);
}

function relaxed(g,m) {
  ellipsoid(g,m.glove,[0,-30,0],[23,36,32]);
  panel(g,m.armor,[[-22,-8],[-12,-5],[19,-10],[21,-48],[10,-56],[-20,-53]],5,1.8,
    [22,0,0],[0,Math.PI/2,0]);
  finger(g,m,[[-6,-21,25],[-17,-38,33],[-19,-61,23]],8.6);
  for(let i=0;i<4;i++) {
    const z=-21+14*i, dy=5*Math.abs(i-2);
    finger(g,m,[[6,-41,z],[6,-65+dy,z],[-1,-85+dy,z],[-15,-91+dy,z]],7.4);
  }
}

export function arms(root,m,weapon,config,bindPose=null) {
  const wands=config.weapon==='unarmed'&&config.extras.includes('wands'),pistols=config.weapon==='pistols'||wands,bare=config.weapon==='unarmed', free=pistols||bare;
  const rc=config.body==='katarn',scout=config.body==='scout',modular=['dc17m','dc17mSniper'].includes(config.weapon);
  const work=config.extras.includes('workGloves');
  const gloves=work?workGloves(m):scout?{...m,armor:m.glove}:m;
  const {pose,trigger}=weapon.userData;
  const launcher=pose==='shoulder',rotary=config.weapon==='rotary';
  const grip=(x,y,z)=>V(x,y,z).applyQuaternion(weapon.quaternion).add(weapon.position).toArray();
  for(const s of sides) {
    const shoulderJoint=[s*(rc?146:120),867,s*12];
    const rest=free||(launcher&&s>0);
    const elbow=rest?[s*(rc?196:175),717,s*10]:launcher?[-207,748,99]:rc?(s<0?[-197,717,4]:[193,719,57]):s<0?[-195,739,-1]:[175,732,40];
    const wrist=rest?[s*(rc?216:193),566,60]:launcher?grip(trigger[0]-75,trigger[1]-49,0):modular?(s<0?grip(-77,-50,1):grip(165,-71,-35)):(s<0?[-143,745,weapon.position.z+2]:[98,665,weapon.position.z-37]);
    if(!bindPose&&s>0&&config.weapon==='westar')wrist.splice(0,3,...grip(145,-28,-36));
    if(!bindPose&&s>0&&config.weapon==='rifle')wrist.splice(0,3,...grip(161,-69,-35));
    if(!bindPose&&rotary) {
      V(s<0?-211:199,s<0?755:766,s<0?0:26).toArray(elbow);
      const offset=s<0?[-78,8,3]:[163,112,-43];
      wrist.splice(0,3,...grip(...offset));
    }
    if(bindPose) {
      const pose=bindPose.arm(s);
      pose.shoulder.toArray(shoulderJoint);
      pose.elbow.toArray(elbow);
      pose.wrist.toArray(wrist);
      bindPose.glove(root,gloves,s,rc);
    } else if(rest&&s>0&&config.extras.includes('bag')) {
      V(207,717,32).toArray(elbow);
      V(241,566,75).toArray(wrist);
    }
    if(!bindPose&&rest) {
      const pose=group(launcher?root:weapon,'Wrist',wrist);
      pose.scale.x=s;
      if(!pistols) relaxed(pose,gloves);
      else {
        const aim=group(pose,'Sidearm angle');
        aim.rotation.set(0,wands?-1.42:-1.06,-.895,'YXZ');
        const grip=group(aim,'Grip',[72,50,0]);
        grip.scale.z=-1;
        triggerHand(grip,gloves);
        if(wands)wand(group(grip,'Signal wand',[-32,-44,0],[0,0,-.33]),m);
        else sidearm(grip,m);
      }
    }
    const g=group(root,s<0?'Right arm':'Left arm');
    const sh=group(g,'Pauldron',[0,0,bindPose?shoulderJoint[2]:s*12]);
    sh.scale.x=s;
    if(rc)katarnBell(sh,m);
    else if(scout)scoutBell(sh,m);
    else shoulder(sh,m);
    const [upper,length]=span(g,'Upper arm',elbow,shoulderJoint);
    if(rc)katarnBicep(upper,m,length,s);
    else if(scout)scoutSleeve(upper,m,length,s);
    else upperArm(upper,m,length);
    ellipsoid(g,m.gasket,elbow,[35,35,35]);
    if(rc)katarnForearm(g,m,wrist,elbow,s);
    else if(scout)scoutGlove(g,m,wrist,elbow,s);
    else forearm(elbow,wrist,g,m,s<0);
    if(work)gauntletCuff(g.getObjectByName('Forearm'),gloves);
  }
  if(bindPose||free) return;
  const hands=group(root,'Gloves');
  hands.position.copy(weapon.position);
  hands.quaternion.copy(weapon.quaternion);
  if(rotary)return rotaryHands(hands,gloves,weapon.userData);
  triggerHand(trigger?group(hands,'Primary grip',trigger):hands,gloves,rc);
  if(launcher)return;
  const support=modular?group(hands,'Lowered handguard',[0,-37,0]):
    config.weapon==='rifle'?group(hands,'Optic support',[9,-14,0]):
    config.weapon==='westar'?group(hands,'Shroud grip',[-7,25,0]):hands;
  supportingHand(support,gloves,rc);
}
