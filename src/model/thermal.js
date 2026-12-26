import {bell,box,clamp,cylinder,group,loft,mix,panel,signedPow,sides,surface,tau,through,tube} from './geometry.js';

const run=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n));

// The insulated front ends at the hip cases. Its raised access panel
// follows the front curvature, from the belt up to the rounded crown.
export function thermalVest(core,m) {
  const shell=group(core,'Thermal vest');
  const rows=[[594,93,86],[602,109,90],[619,112,91],[701,112,97],[817,122,102],
    [858,117,97],[881,109,89],[905,92,79],[926,62,57]];
  const at=(a,t,d=0)=>{
    const [y,r,b]=through(rows,t,.72);
    const s=Math.sin(a),c=Math.cos(a),relief=clamp(1-2.6*t);
    return [signedPow(s,.802)*(r+d),y+relief*(29*clamp(c)**2-5*s*s)+
      t*t*(4*c-9*s*s),signedPow(c,.859)*(b+d)-3*(1-c)];
  };
  surface(shell,m.armor,88,34,(u,v)=>at(u*tau,v),{wrap:true,caps:true});
  for(const t of [.046,.958])tube(shell,m.edging,run(94,u=>at(u*tau,t,1)),1.82,false,7,1);
  const opening=(u,t,d)=>{
    const x=u*2-1;
    return at(.233*x,.065+t*(.482+.114*Math.sqrt(1-x*x)),d);
  };
  const cover=group(shell,'Heater cover');
  surface(cover,m.shell,38,24,(u,v)=>opening(u,v,6));
  for(const i of [0,1]) {
    surface(cover,m.edging,38,3,(u,v)=>opening(u,i,6*v));
    surface(cover,m.edging,4,24,(u,v)=>opening(i,v,6*u));
    tube(cover,m.edging,run(37,t=>opening(t,i,5.27)),.93,false,5,1);
    tube(cover,m.edging,run(24,t=>opening(i,t,5.27)),.99,false,5,1);
  }
  const lights=group(shell,'Heater switches',[36,659,95],[-.067,.218,0]);
  box(lights,m.inlay,[0,0,0],[16,55,9],2.1);
  box(lights,m.graphite,[0,0,4],[13,52,4],1.11);
  for(const i of [-1,0,1]){
    box(lights,m.moulding,[0,i*15,7],[12,13.5,4],1.44);
    box(lights,i===-1?m.red:m.aqua,[0,i*15,9],[9,11,3],1.43);
  }
  for(const s of sides) {
    const strip=(u,t,d)=>at(s*(1.48+.31*u-.233*t*t),t,d);
    surface(shell,m.insulated,9,23,(u,t)=>strip(u,t,1.6));
    for(const i of [0,1])tube(shell,m.edging,run(31,t=>strip(i,t,1.48)),2.33,false,6,1);
    for(const t of [.31,.426,.55]) {
      surface(shell,m.edging,9,4,(u,v)=>strip(u,t+.05*v,3.16));
      surface(shell,m.inlay,8,3,(u,v)=>strip(.2+.6*u,t+.013+.024*v,3.81));
    }
  }
  const belt=group(core,'Equipment belt');
  loft(belt,m.insulated,[[561,99,74],[566,107,75],[601,107,76],[629,103,73]],null,54);
  for(const s of sides) {
    const item=group(belt,'Outer case',[s*109,561,42],[.21,s*.631,s*.23]);
    box(item,m.insulated,[0,38,-12],[41,51,28],5.65);
    box(item,m.lining,[0,0,0],[48,84,36],5.13);
    box(item,m.edging,[0,0,17],[44,82,12],3.43);
    box(item,m.armor,[0,0,22],[40,74,11],3);
    box(item,m.inlay,[0,12,28],[19,32,4],1.83);
    box(item,m.edging,[0,2,30],[9,26,6],1.28);
    cylinder(item,m.moulding,[0,-5,33],2.03,2,'z',2.03,12);
  }
}

export function thermalLeg(leg,m) {
  const thigh=leg.getObjectByName('Thigh'),pad=leg.getObjectByName('Knee'),shin=leg.getObjectByName('Greave');
  for(const piece of [thigh,shin,pad]) for(const child of piece.children)child.visible=false;
  const baffle=(a,t,d=0)=>{
    const s=Math.sin(a),c=Math.cos(a);
    const phase=16*a+.29*Math.sin(8*t+2*a);
    const seam=2.7*bell(Math.sin(phase*.5),.24);
    const radius=through([[37],[40],[43],[46],[48],[52],[52],[48]],t)[0]
      +d-seam+1.12*Math.cos(5*a+5*t)+Math.sin(3*a-27*t)*1.01;
    return [radius*s-9*t*t,mix(-24,242,t)+3*Math.cos(3*a-8*t),1.067*radius*c];
  };
  surface(thigh,m.insulated,112,36,(u,v)=>baffle(u*tau,v),{wrap:true,caps:true}).name='Quilted leg';
  for(const a of [1.55,-1.53])tube(thigh,m.insulated,run(27,t=>baffle(a,t,1.3)),1.88,false,6,1);
  loft(pad,m.insulated,[[-48,35,40],[-29,42,44],[21,42,43],[47,39,41]],
    ([x,y,z],{c,s,a})=>[x+1.32*s*Math.sin(9*a+y*.06),y,z+.87*c*Math.sin(13*a-y*.065)]);
  const shape=[[-29,-38],[-32,27],[-23,39],[18,39],[29,30],[32,-38],[21,-43],[-18,-43]];
  for(const [mat,r,z] of [[m.inlay,1.06,43],[m.edging,1,47],[m.shell,.819,50]]) {
    panel(pad,mat,shape.map(([x,y])=>[x*r,y*r]),8,2.3,[0,0,z],null,(x,y,z)=>[x,y,z-.01*x*x-.003*y*y]);
  }
  for(const y of [-28,29])box(pad,m.inlay,[0,y,52],[36,1.66,1.9],.78);
  // Pleats carry on down into the boot. The fastening bands are
  // raised cloth with a buckle on the outer edge of the calf.
  const boot=(a,t,d=0)=>{
    const [y,r,z]=through([[-35,32,38],[-4,31,37],[32,32,38],[75,35,43],[125,40,46],[168,42,46],[207,39,41],[229,39,41]],t);
    const fold=t+.028*Math.cos(2*a+7*t)+.011*Math.sin(a*5-t);
    const warp=1.03*Math.sin(7*a+5*t)+.89*Math.sin(fold*46)+.85*Math.sin(21*t-6*a)+d;
    return [(r+warp)*Math.sin(a),y+1.3*Math.sin(3*a+7*t),(z+warp)*Math.cos(a)];
  };
  surface(shin,m.insulated,60,54,(u,v)=>boot(u*tau,v),{wrap:true,caps:true});
  for(const t of [.18,.312,.536,.654,.766]) {
    const cuff=(u,v,d)=>boot(tau*u,t+.082*v+.01*Math.cos(tau*u),d);
    surface(shin,m.edging,60,6,(u,v)=>cuff(u,v,2),{wrap:true});
    for(const v of [0,1])tube(shin,m.insulated,run(60,u=>cuff(u,v,2.1)),1.5,false,6,1);
    const clip=group(shin,'Thermal buckle',cuff(.189,.5,3),[0,1.144,0]);
    box(clip,m.inlay,[0,0,0],[14,13,4],1.59);
    box(clip,m.edging,[0,0,2],[9,9,5],1.57);
  }
}

export function thermalCoat(parent,m) {
  const g=group(parent,'Kama');
  for(const side of sides) {
    const skirt=group(g,'Side panel');skirt.scale.x=side;
    const point=(u,t,d=0)=>{
      const a=mix(.761+.398*t+.049*Math.sin(t*4),Math.PI,u);
      const c=Math.cos(a),s=Math.sin(a),ease=1-Math.exp(-12*t);
      const r=105+27*ease+28*t;
      const z=71+27*ease+23*t;
      const pleat=1.41*Math.cos(13*a+t)+2.38*Math.sin(6*a+2*t)+.79*Math.sin(23*a-2.6*t);
      const round=clamp((t-.885)/.115)**1.7;
      return [signedPow(s,.894)*(r+d+pleat-4*round),618-t*(359+18*s*s+8*c)+
        round*(16+14*Math.cos(2*a)+31*clamp(1-u*5)),signedPow(c,.881)*(z+pleat+d)-26*t];
    };
    surface(skirt,m.insulated,56,32,(u,v)=>point(u,1-v));
    for(const u of [.034,.284,.575,.954])tube(skirt,m.insulated,run(31,t=>point(u,t,.97)),1.43,false,6,1);
    surface(skirt,m.edging,4,32,(u,v)=>point(.023*u,v,1.48));
    surface(skirt,m.edging,50,4,(u,v)=>point(u,1-v*.025,1.48));
    tube(skirt,m.insulated,run(55,u=>point(u,.967,1.4)),1.53,false,6,1);
  }
}
