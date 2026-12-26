import {V,bell,box,clamp,cylinder,group,hose,loft,mix,panel,patch,ring,sides,signedPow,surface,tau,through,tube} from './geometry.js';

const line=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n));

// Keep the Phase I dome. On the diving model the glass extends almost
// to the regulator and the lower cheek is a recessed pressure seal.
export function diveMask(head,m) {
  const face=group(head,'Dive mask');
  loft(face,m.gasket,[[3,43,55],[12,57,69],[24,66,74],[39,66,73],[73,58,68],[109,60,66]],null,64);
  const back=group(face,'Rear flow cover',[0,57,-70],[0,Math.PI,0]);
  panel(back,m.edging,[[-18,54],[-13,23],[-7,-39],[0,-52],[8,-40],[14,26],[18,54]],11,1.35);
  panel(back,m.armor,[[-14,50],[-10,30],[-4,-36],[0,-45],[5,-33],[10,31],[14,50]],9,1.31,[0,0,4.3]);
  cylinder(back,m.edging,[0,47,2],17,14,'z');
  cylinder(back,m.gun,[0,47,9],13.78,5,'z',13.54,28);
  cylinder(back,m.lens,[0,47,12],11.78,4,'z');
  ring(back,m.alloy,[0,47,14],9.48,.94,'z',27);
  for(const i of [-1,0,1])box(back,i?m.moulding:m.aqua,[i*4.5,47,14],[2.8,6,2.3],.63);
  for(const s of sides) {
    const h=group(face,'Mask wing');h.scale.x=s;
    const lip=[[0,30,106],[2.9,57,99],[7.7,80,91],[14,92,84],[26,99,80],[42,104,68],[54,108,51],[61,111,33]];
const top=[[0,116,78],[5,116,78],[11,116,78],[19,116,76.7],[30,116,71],[43,116,61],[55,116,47],[62,116,32]];
    const valley=lip.map(([x,y,z],i)=>[mix(x,top[i][0],.38),mix(y,116,.43),mix(z,top[i][2],.43)+1.05]);
    patch(h,m.tinted,[lip,valley,top],.67,7);
    const fold=[[33,7,89],[26,32,98],[33,52,94],[38,64,84],[47,81,75],[57,91,57],[62,96,45],[66,105,25]];
    const rim=lip.map(([x,y,z])=>[x,y,z+2.6]);
    patch(h,m.edging,[lip,rim],.54,5);
    patch(h,m.armor,[rim,rim.map(([x,y,z],i)=>[
      mix(x,fold[i][0],.48),mix(y,fold[i][1],.43),mix(z,fold[i][2],.44)+2.5]),fold],.59,5);
    patch(h,m.edging,[fold,fold.map(([x,y,z])=>[x-1.3,y,z-5.6])],.67,4);
    const low=[[26,30,98],[42,42,86],[50,66,72],[57,78,51],[65,86,25]];
    patch(h,m.glove,[low,[[50,12,81],[58,15,72],[64,36,51],[66,54,34],[65,83,16]]],.47,5);
    patch(h,m.gasket,[fold.slice(1),[
      [34,22,92],[44,36,88],[53,52,75],[55,68,60],[58,83,42],[62,89,37],[65,94,22]
    ]],.53,5);
    const cheek=group(h,'Pressure bladder',[0,0,-3]);
    patch(cheek,m.glove,[
      [[43,12,82],[60,13,55],[67,14,8],[57,11,-38],[36,13,-64],[0,13,-72]],
      [[51,27,81],[65,33,59],[71,34,7],[62,27,-41],[39,25,-67],[0,24,-75]],
      [[56,44,65],[64,54,44],[66,71,9],[52,63,-42],[32,71,-63],[0,71,-71]],
      [[55,100,46],[58,114,33],[62,118,7],[51,117,-43],[31,118,-61],[0,114,-71]]
    ],.53,5);
    const ear=group(h,'Pressure cap',[64,94,0],[0,1.57,0]);
    panel(ear,m.shell,[[-19,-28],[-18,27],[-7,32],[14,28],[19,-17],[8,-27]],10,2);
    cylinder(ear,m.edging,[0,9,5],13.5,7,'z',13.4,28);
    cylinder(ear,m.inlay,[0,9,9],10.42,4,'z');
    ring(ear,m.armor,[0,9,11],8.49,1.27,'z',24);
    for(const y of [-11,-15])box(ear,m.inlay,[0,y,6],[15,1.7,1.5],.62);
    const socket=group(h,'Intake',[35,15,87],[0,.25,-.15]);
    cylinder(socket,m.gasket,[0,0,0],13,22,'x');
    for(const x of [6,12])cylinder(socket,m.moulding,[x,0,0],11.71,4,'x',11.32,24);
  }
  const nose=group(face,'Dive regulator',[0,15,99],[.3,0,0]);
  panel(nose,m.gasket,[[-30,-9],[-4,13],[4,13],[30,-9],[17,-15],[-16,-15]],15,1.72);
  for(let j=-4;j<=4;j++)box(nose,m.graphite,[j*5,-5-1.26*Math.abs(j),8.5],[2.7,15-3*Math.abs(j),2.24],.59);
}

// Both endpoints are in model coordinates. Re-evaluate after the
// mannequin fit takes the display yaw out of the head.
export function airLines(gear,head,m,pack) {
  for(const s of sides) {
    const end=V(46*s,14,84).applyQuaternion(head.quaternion).add(head.position);
    const start=pack?[56.34*s,919,-144]:[53*s,891,-82];
    const points=[start,[s*64,936,pack?-139:-87],[s*88,954,-67],[s*92,946,-21],
      [s*94,931,37],[s*82,925,76],[end.x+s*15,930,end.z-3],end.toArray()];
    hose(gear,m.gasket,points,8.05,4.21).name='Breathing hose';
    cylinder(gear,m.gun,start,11.41,18);
    cylinder(gear,m.inlay,[start[0],start[1]+6,start[2]],10.2,5);
  }
}

export function diveSuit(core,m) {
  const seal=group(core,'Pressure suit');
  loft(seal,m.gasket,[[508,38,34],[563,72,53],[609,91,67],[663,91,72],[749,97,76],
    [824,110,80],[879,94,69],[908,59,54]],null,62);
  const hips=group(core,'Hip protection');
  loft(hips,m.armor,[[491,24,33,0,11],[508,47,64,0,5],[550,80,76],
    [578,93,76,0,2],[616,100,78],[631,99,76]],([x,y,z],{s,c,j})=>{
      const delta=clamp(1-j/4);
      return [x,y+(33*s*s-5*c)*delta,z+5*clamp(c)*delta];
    },64);
  for(const s of sides) {
    const leg=group(hips,'Flexible hip coupling',[56*s,549,0],[0,0,-.473*s]);
    loft(leg,m.glove,[[-54,41,42],[-20,47,51],[14,46,55],[31,35,46]],null,43);
  }
  const breast=group(core,'Dive cuirass');
  const at=(a,t,d=0)=>{
    const [y,w,b]=through([[746,97,78],[751,111,91],[814,116,102],
      [872,109,91],[901,89,72],[920,70,56],[924,57,50]],t);
    const s=Math.sin(a),c=Math.cos(a),f=clamp(c);
    const low=clamp(1-t*2.51),slot=bell(s,.022);
    return [s*(w+d),y+low*(f**2*39+slot*5*f+14*clamp(-c))-15*f*t*t-12*s*s*t*t,
      (b+d)*signedPow(c,.934)-slot*4*f+8*f*low];
  };
  surface(breast,m.armor,114,31,(u,v)=>at(u*tau,v),{wrap:true,caps:true});
  for(const s of sides) {
    const lineAt=(u,v,d=0)=>at(s*(.88+.18*u-.26*v),v,d);
    surface(breast,m.edging,8,26,(u,v)=>lineAt(u,v,1.34));
    for(const u of [0,1])tube(breast,m.inlay,line(28,v=>lineAt(u,v,1.45)),.83,false,6,1);
    const g=group(breast,'Collar bridge',[s*66,913,-5],[0,0,-s*.14]);
    loft(g,m.edging,[[-8,19,56],[2,18,57],[8,15,50]],null,36);
    for(let j=0;j<6;j++)box(g,m.inlay,[0,7,39-j*8],[22,2.34,3.28],.72);
  }
  surface(breast,m.edging,98,3,(u,v)=>at(u*tau,.126+.041*v,1.21),{wrap:true});
  const middle=group(core,'Abdominal plates');
  loft(middle,m.shell,[[638,95,77],[649,97,83],[707,104,90],[758,109,90],[796,108,89],[818,99,85]],
    ([x,y,z],{c,j})=>[x,y-17*clamp(c)**3*clamp((j-3)/2),z+5*clamp(c)],64);
  for(const s of sides) {
    tube(middle,m.inlay,[[s*31,639,81],[s*32,702,90],[s*38,735,92]],1.04,false,6,4);
    for(let i=0;i<5;i++)box(middle,m.inlay,[s*28,699-i*5.5,91-i*.49],[6.2,2,1.8],.69,[0,s*.25,0]);
  }
  const belt=group(core,'Equipment belt',[0,634,0]);
  loft(belt,m.inlay,[[-21,100,78],[-15,106,82],[13,106,82],[22,100,78]],null,56);
  for(let i=0;i<12;i++) {
    const a=i*tau/12;
    const part=group(belt,'Seal segment',[105*Math.sin(a),0,82*Math.cos(a)],[0,a,0]);
    box(part,m.armor,[0,0,0],[i%6?46:57,38,10],2.6);
    if(i%6===0)box(part,m.edging,[0,0,5],[39,34,5],1.41);
  }
}
