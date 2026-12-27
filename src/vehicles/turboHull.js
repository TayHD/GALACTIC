import {group,box,panel,cylinder,tube,ring,sides} from '../model/geometry.js';
import {bar,port,vent} from '../machines/hardware.js';
import {rivet,fasteners,flange,hatch} from './chassis.js';
import {plating,sheet,rect,breach,halo,noise} from './turboPlate.js';

// Cabin breaks: [z, x, underside, roof, half width, upper bevel, lower bevel, lean].
export const bow=[[403,0,387,790,236,23,13],[584,0,387,704,236,18,13],[731,0,386,632,206,14,13],[875,0,384,574,156,9,12]];
export const waist=[[-315,0,382,673,211,19,15],[-194,0,383,733,229,21,12],[-72,0,384,791,236,17,17]];
export const neck=[[-537,0,384,650,186,17,14],[-315,0,384,664,186,17,14]];
export const stern=[[-516,0,372,679,203,16,19],[-637,0,372,679,207,16,23],[-866,0,373,679,207,16,21,.17]];
export const doorway={z0:-50,z1:184,y0:410,y1:584};
const podSlot={z0:229,z1:389,y0:584,y1:716};

// A folded handrail with two standoffs. Boots and gloves polish these.
export function rail(g,m,a,b,out,r=3){
  const p=a.map((x,i)=>x+out[i]),q=b.map((x,i)=>x+out[i]);
  tube(g,m.scuffed,[a,p,q,b],r,false,6,2);
}
function lamp(g,m,p,axis='z'){
  port(g,m,p,9,m.lamp,axis,m.under);
}

export function forward(g,m,{damaged,wreck}){
  const h=group(g,'Forward cabin');
  const parts=plating(h,m,bow,{tag:'Bow',
    finish:{upper:m.edge,lower:m.edge,'0:roof':m.skin,'1:roof':m.skin},
    skip:wreck?['1:upper:l','1:roof']:[],
    holes:wreck?{'0:side:l':[{x:-10,y:-20,r:92,seed:4}],'1:side:r':[{x:2,y:-4,r:62,seed:9}],'2:roof':[{r:66,seed:12}],'0:side:r':[{x:20,y:-62,r:59,seed:8}]}:
      damaged?{'1:side:l':[{x:4,y:-6,r:48,seed:3}],'0:roof':[{x:97,y:22,r:51,seed:6}],'0:side:r':[{x:-24,y:-72,r:58,seed:8}]}:{}});
  if(wreck)for(let i=0;i<4;i++)bar(h,m.rib,[-190,700-i*21,598+i*36],[190,700-i*21+(i-1)*9,598+i*36+i*7],11,14,.8);
  const nose=group(h,'Bow plate',[0,473,878]);
  sheet(nose,m.skin,[[-150,-76],[150,-76],[150,18],[-150,18]],[[[-60,-73],[60,-73],[42,-20],[-42,-20]]],11,1.4);
  // The recessed louver doubles as the intake for the forward cabin.
  box(nose,m.black,[0,-46,-7],[128,62,6]);
  panel(nose,m.panel,[[-58,-72],[58,-72],[39,-22],[-39,-22]],5,1.2,[0,0,1]);
  for(let i=-3;i<=3;i++)box(nose,m.oxide,[i*13,-48,6],[2,42,4]);
  for(const s of sides){
    panel(nose,m.trim,[[s*78,-66],[s*143,-66],[s*143,-22],[s*92,-22]],5,1.1,[0,0,7]);
    box(nose,m.under,[s*117,-4,7],[51,15,5],1.4);
    for(const x of [101,117,133])lamp(nose,m,[s*x,-4,11]);
    rivet(nose,m,[s*137,-59,11],4.2);
    rivet(nose,m,[s*94,-59,11],4.2);
    flange(nose,m,[s*118,-83,-8],15,14,'z',m.bearing,6);
  }
  box(nose,m.edge,[0,53,-4],[316,67,16],2.1);
  box(nose,m.window,[0,52,5],[300,43,6],2);
  box(nose,m.trim,[0,85,5],[322,9,24],2);
  box(nose,m.trim,[0,25,7],[318,8,17],2);
  for(const x of [-103,-51,0,51,103])box(nose,m.under,[x,52,7],[3,43,4]);
  for(const s of sides){
    const p=group(h,'Cheek');p.scale.x=s;
    // The visor band wraps on to the second and third side plates.
    for(const [id,z0,z1,x0,x1] of [[1,602,725,232.4,207.2],[2,737,866,204,159]]){
      const dx=x1-x0,dz=z1-z0,d=Math.hypot(dx,dz),yaw=Math.PI/2+Math.atan2(dx,dz);
      const frame=group(p,'Transparisteel',[.5*(x0+x1),525,.5*(z0+z1)],[0,yaw,0]);
      box(frame,m.trim,[0,0,1],[d,58,9],1.4);
      box(frame,m.window,[0,0,5],[d-9,41,5],1.1);
      if(wreck&&s>0)box(frame,m.char,[0,0,7],[d-12,38,4]);
      box(frame,m.trim,[0,32,5],[d+4,6,15],1.4);
      if(id===1)box(frame,m.trim,[-d*.17,0,6],[5,50,6],1);
    }
    // Upswept stripe and the three grip rails ahead of the door.
    const strip=group(p,'Side stripe',[236,452,487],[0,Math.PI/2,0]);
    panel(strip,m.panel,[[-92,-11],[92,-11],[92,11],[-92,11]],3,.8,[0,0,2]);
    const cheek=group(p,'Forward repeater mount',[186,440,802],[0,1.24,0]);
    panel(cheek,m.edge,[[-61,-38],[60,-38],[60,33],[-61,33]],7,1.4);
    cylinder(cheek,m.under,[-14,-4,8],25,14,'z',22,28);
    cylinder(cheek,m.bearing,[-14,-4,30],17,36,'z',12,24);
    cylinder(cheek,m.gun,[-14,-4,53],13,18,'z',13,20);
    cylinder(cheek,m.black,[-14,-4,62],7,2,'z',7,16);
    fasteners(cheek,m,[42,-28,4],[42,24,4],4,2.6);
    rail(p,m,[232,662,604],[226,632,664],[12,5,3]);
    for(const z of [420,561])for(const y of [411,556])rivet(p,m,[236,y,z],3.7,'x',m.bearing);
    if(!wreck){
      const plate=group(p,'Service plate',[235,628,493],[0,Math.PI/2,0]);
      panel(plate,m.edge,[[-67,-30],[61,-30],[61,58],[37,83],[-67,58]].map(([x,y])=>[x*.9,y*.72]),4,1.1,[0,0,2]);
      vent(plate,m,[0,-3,5],78,25,5);
    }
  }
  roofLine(h,m,wreck);
  return h;
}

// Grip strips and tie downs where the crew actually walks.
function roofLine(h,m,wreck){
  const slope=group(h,'Sloped roof',[0,747,493],[Math.atan2(86,181),0,0]);
  for(const x of [-164,164]){
    box(slope,m.deck,[x,4,0],[31,3,162],.6);
    for(let i=0;i<5;i++)box(slope,m.scuffed,[x,6,-64+i*32],[27,2,7],.4);
  }
  if(!wreck){
    const lower=group(h,'Glacis',[0,668,658],[Math.atan2(72,147),0,0]);
    panel(lower,m.edge,[[-122,-59],[122,-59],[104,57],[-104,57]],5,1.4,[0,4,0],[Math.PI/2,0,0]);
    vent(lower,m,[-52,9,2],69,55,7,[-Math.PI/2,0,0],m.under);
    vent(lower,m,[52,9,2],69,55,7,[-Math.PI/2,0,0],m.under);
    for(const x of [-111,111])fasteners(lower,m,[x*.95,8,-45],[x*.95,8,45],4,3,'y');
  }
}

export function reverse(g,m,{damaged,wreck}){
  const h=group(g,'Reverse cabin');
  plating(h,m,stern.toReversed(),{tag:'Stern',finish:{upper:m.edge,lower:m.edge},
    skip:wreck?['0:upper:r']:[],
    holes:wreck?{'0:roof':[{x:-44,y:20,r:58,seed:21}],'0:side:r':[{x:30,y:-12,r:76,seed:25}],'0:side:l':[{x:-22,y:-60,r:61,seed:26}]}:
      damaged?{'0:side:r':[{x:14,y:-58,r:57,seed:22}]}:{}});
  const rear=group(h,'Reverse face',[0,0,-868],[0,Math.PI,0]);
  // The glacis leans in above a wide sight slot.
  const face=group(rear,'Reverse visor',[0,527,-21],[-.1684,0,0]);
  sheet(face,m.skin,[[-198,-151],[198,-151],[198,150],[-198,150]],[rect(-183,183,43,91)],12,1.5);
  box(face,m.window,[0,67,-3],[374,51,8],1.7);
  for(const x of [-122,-41,41,122])box(face,m.edge,[x,67,5],[5,47,7],1);
  box(face,m.trim,[0,97,8],[389,8,15],1.5);
  panel(face,m.panel,[[-52,-141],[52,-141],[33,-87],[-33,-87]],4,1,[0,0,8]);
  for(const s of sides){
    panel(face,m.trim,[[s*71,-139],[s*181,-139],[s*181,-71],[s*51,-71]],5,1.2,[0,0,8]);
    panel(face,m.panel,[[s*96,9],[s*179,9],[s*179,26],[s*110,26]],3,.8,[0,0,8]);
    panel(face,m.edge,[[s*15,-59],[s*81,-59],[s*106,-29],[s*106,4],[s*15,4]],4,1.1,[0,0,8]);
    for(const y of [-131,-79])rivet(face,m,[s*171,y,12],3.8);
    for(const x of [82,98])lamp(face,m,[s*x,-154,12]);
    const p=group(h,'Rear flank');p.scale.x=s;
    const wall=group(p,'Side sight',[209,561,-744],[0,Math.PI/2,0]);
    box(wall,m.trim,[0,0,0],[222,47,8],1.4);
    box(wall,m.window,[8,0,4],[199,32,5],1);
    box(wall,m.trim,[0,26,5],[227,6,15],1.2);
    panel(p,m.panel,[[-131,-8],[91,-8],[91,8],[-114,8]],3,.8,[209,499,-722],[0,Math.PI/2,0]);
    box(p,m.edge,[209,438,-629],[7,58,83],1.6);
    vent(p,m,[213,438,-629],64,39,5,[0,Math.PI/2,0]);
    fasteners(p,m,[210,404,-690],[210,404,-840],5,3.2,'x');
    rail(p,m,[205,632,-570],[205,632,-640],[13,3,0]);
  }
  box(h,m.deck,[0,681,-590],[292,3,99],.7);
  if(!wreck)stowage(h,m,[118,681,-596]);
  return h;
}

// Tow cable reel and jerry cans held by a tray on the reverse cabin.
function stowage(g,m,p){
  const h=group(g,'Roof stowage',p);
  for(const x of [-42,42])box(h,m.under,[x,8,0],[4,15,86],1);
  for(const z of [-42,42])box(h,m.under,[0,8,z],[88,15,4],1);
  for(let i=0;i<3;i++){
    const x=-27+i*27;
    box(h,i===1?m.edge:m.webbing,[x,19,-13],[22,35,43],3);
    cylinder(h,m.black,[x,38,-25],4,5);
  }
  tube(h,m.webbing,[[-42,14,-12],[-38,39,-12],[38,39,-12],[42,14,-12]],1.8,false,6);
  for(let i=0;i<3;i++)ring(h,m.gun,[0,7+i*5,27],19-i*2,3,'y',24);
}

// Between the two cabins the machinery is only partly covered. Two coolant
// bottles, a cross pipe and the grilles make the third shape in profile.
export function waistline(g,m,{damaged,wreck}){
  const h=group(g,'Power section');
  plating(h,m,neck,{tag:'Neck',thick:7,finish:{side:m.under,roof:m.edge,upper:m.under,lower:m.under},
    skip:wreck?['0:roof']:[],holes:{}});
  for(const s of sides){
    const a=group(h,'Coolant bank');a.scale.x=s;
    const gone=wreck&&s<0;
    if(!gone)for(const [z,r] of [[-398,22],[-349,22]]){
      cylinder(a,m.skin,[199,521,z],r,189,'y',r,28);
      for(const y of [427,467,573,615])ring(a,m.bearing,[199,y,z],r+1,3,'y',28);
      cylinder(a,m.under,[199,423,z],r*.8,13,'y',r,24);
      cylinder(a,m.gun,[199,622,z],r*.5,16,'y',r,24);
    }
    tube(a,gone?m.char:m.gun,[[201,626,-398],[206,642,-388],[206,642,-360],[201,626,-349]],7,false,8);
    const grille=group(a,'Radiator',[191,519,-459],[0,Math.PI/2,0]);
    box(grille,m.edge,[0,0,0],[74,221,12],3);
    vent(grille,m,[0,43,7],54,107,10,[0,0,0],gone?m.char:m.bearing);
    box(grille,m.under,[0,-55,7],[54,71,6],2);
    for(const y of [-76,-55,-34])box(grille,m.edge,[0,y,11],[46,12,4],1);
    tube(a,m.gun,[[193,396,-501],[204,391,-440],[204,391,-352],[196,401,-322]],8,false,8);
    // Exhausts leave the roof of the power section with soot around them.
    for(const z of [-476,-431]){
      cylinder(h,m.scorch,[s*117,662,z],27,2,'y',25,24);
      cylinder(h,m.gun,[s*117,670,z],16,27,'y',17,24);
      cylinder(h,m.black,[s*117,684,z],12,2,'y',12,20);
      ring(h,m.bearing,[s*117,682,z],16,2,'y',24);
    }
  }
  if(!wreck)vent(h,m,[0,667,-430],147,133,11,[-Math.PI/2,0,0],m.under);
  else for(let i=0;i<5;i++)cylinder(h,m.char,[-80+i*40,634+7*noise(i,3),-430],15,150,'z',15,18);
  return h;
}

export function middle(g,m,{damaged,wreck}){
  const h=group(g,'Armored compartment');
  plating(h,m,waist,{tag:'Waist',finish:{upper:m.edge,lower:m.edge},
    skip:wreck?['0:upper:l']:[],
    holes:damaged?{'0:roof':[{x:-88,y:4,r:46,seed:44}]}:wreck?{'1:roof':[{x:60,y:0,r:58,seed:41}],'1:side:r':[{x:0,y:30,r:56,seed:43}]}:{}});
  // Wrap plates outside the shaft of the side doors and the missile rack.
  const outline=rect(-403,72,397,774);
  const holes=[rect(-doorway.z1,-doorway.z0,doorway.y0,doorway.y1),rect(-podSlot.z1,-podSlot.z0,podSlot.y0,podSlot.y1)];
  for(const s of sides){
    const a=group(h,'Port armor');a.scale.x=s;
    const torn=[];
    const wall=group(a,'Side wall',[231,0,0],[0,Math.PI/2,0]);
    const hits=wreck&&s<0?[{x:-306,y:492,r:78,seed:47},{x:-120,y:712,r:42,seed:49}]:
      damaged&&s>0?[{x:-306,y:492,r:61,seed:48}]:wreck?[{x:-296,y:486,r:67,seed:46}]:[];
    for(const hit of hits){
      halo(wall,m,rect(-402,-192,398,582).map(([x,y])=>hit.y>600?[x===-402?-222:20,y===398?588:772]:[x,y]),hit,7);
      torn.push(breach(wall,m,hit));
    }
    sheet(wall,m.skin,outline,[...holes,...torn],10,1.3);
    sheet(wall,m.frame,rect(-401,70,400,772),holes,5,0,[0,0,-15]);
    // Door jamb. The inner lining carries it into the troop bay.
    const {z0,z1,y0,y1}=doorway;
    for(const z of [z0,z1])box(a,m.under,[219,(y0+y1)/2,z],[37,y1-y0+14,9],1.2);
    box(a,m.under,[219,y1,(z0+z1)/2],[37,9,z1-z0+8],1.2);
    box(a,m.warning,[239,y1+9,(z0+z1)/2],[2,5,z1-z0-20]);
    for(const z of [z0-13,z1+13]){
      box(a,m.trim,[239,(y0+y1)/2,z],[5,y1-y0+8,12],1.2);
      lamp(a,m,[242,y1-17,z],'x');
    }
    for(const k of [z0+27,z1-27]){
      box(a,m.under,[239,401,k],[13,15,41],2);
      cylinder(a,m.bearing,[243,404,k],8,39,'z',8,18);
    }
    // Stripe on the fixed wall lines up with the one across the door.
    for(const [a0,b] of [[-191,-56],[191,397]]){
      const fixed=group(a,'Side stripe',[237,452,(a0+b)/2],[0,Math.PI/2,0]);
      panel(fixed,m.panel,rect(-(b-a0)/2,(b-a0)/2,-11,a0<0?21:11),3,.8,[0,0,a0<0?-3:1]);
    }
    panel(a,m.edge,[[-383,733],[-383,763],[62,763],[62,745],[-190,745],[-206,733]],4,1,[237,0,0],[0,Math.PI/2,0]);
    fasteners(a,m,[237,770,58],[237,770,-52],5,3,'x');
    // Pod frame.
    for(const y of [podSlot.y0-6,podSlot.y1+6])box(a,m.under,[238,y,309],[9,9,176],1.5);
    for(const z of [podSlot.z0-6,podSlot.z1+6])box(a,m.under,[238,650,z],[9,144,9],1.5);
    box(a,m.edge,[227,781,166],[14,14,466],3);
  }
  const roof=group(h,'Compartment roof');
  const hits=wreck?[{x:-105,y:-170,r:91,seed:51},{x:138,y:-272,r:58,seed:53}]:damaged?[{x:128,y:-118,r:57,seed:52}]:[];
  const upper=group(roof,'Roof breach',[0,790,0],[-Math.PI/2,0,0]);
  const scar=hits.map(hit=>{
    halo(upper,m,rect(-218,218,-402,71),hit,2);
    return breach(upper,m,hit);
  });
  sheet(roof,m.skin,rect(-219,219,-403,72),scar,10,1.3,[0,785,0],[-Math.PI/2,0,0]);
  roofDetail(roof,m,wreck,damaged);
  return h;
}

function roofDetail(h,m,wreck,damaged){
  // Raised walkways, vents, tie downs and an escape hatch over the bay.
  for(const s of sides){
    const gone=wreck&&s<0||damaged&&s>0;
    if(!gone)box(h,m.edge,[s*171,793,86],[72,7,216],2);
    for(let i=0;i<6;i++)if(!gone||i<2)box(h,m.deck,[s*171,798,2+i*33],[57,3,22],.6);
    for(const z of [-46,214])rail(h,m,[s*150,792,z],[s*194,792,z],[0,12,0]);
    fasteners(h,m,[s*204,792,-58],[s*204,792,390],9,3,'y');
  }
  box(h,m.edge,[98,793,293],[114,6,112],2);
  hatch(group(h,'Escape hatch',[98,801,293],[0,Math.PI,0]),m,41,wreck);
  vent(h,m,[-13,792,351],72,65,7,[-Math.PI/2,0,0],m.under);
  box(h,m.panel,[0,792,-61],[386,3,13],.7);
}

export function keelRails(h,m){
  for(const s of sides){
    tube(h,m.gun,[[s*169,276,-690],[s*171,268,-400],[s*171,268,300],[s*169,276,664]],7,false,8,4);
    tube(h,m.bearing,[[s*169,247,-690],[s*170,241,-300],[s*170,241,300],[s*169,247,664]],4,false,8,4);
  }
  return h;
}
