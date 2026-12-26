import {bell,box,clamp,cylinder,group,loft,mix,panel,patch,ring,signedPow,sides,surface,tau,through,tube} from './geometry.js';

const line=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n));

// A short flared cuirass and two soft cases. The dark pressure suit
// remains visible between the lower edge and the tube belt.
export function desertVest(core,m) {
  const suit=group(core,'Pressure suit');
  loft(suit,m.fabric,[[468,19,21],[496,56,51],[530,89,66],[579,99,75],[644,97,71],[724,102,76],[814,103,84],[878,83,64],[897,53,46]],
    ([x,y,z],{s,c,a})=>{
      const fold=1.84*Math.cos(7*a+y*.035)+.96*Math.cos(a*12-y*.031);
      return [x+s*fold,y+1.34*Math.cos(a*4+y),z+c*fold];
    },68);
  const breast=group(core,'Desert cuirass');
  const at=(a,t,d=0)=>{
    const [y,w,r]=through([[660,99,92],[662,107,99],[689,109,103],[763,118,107],[811,118,103],
      [872,106,93],[896,95,75],[917,79,61],[921,62,52]],t,.654);
    const s=Math.sin(a),c=Math.cos(a),f=clamp(c);
    const notch=43*f**6*clamp(1-t*2.31);
    const yoke=clamp(1-Math.abs(t-.491)*7);
    const z=signedPow(c,.887)*(r+d)+
      f*(yoke*6-bell(s,.021)*4*clamp((t-.48)*9));
    return [signedPow(s,.89)*(w+d),y+notch-12*s*s*t-16*f*f*t*t*t,z];
  };
  surface(breast,m.armor,108,43,(u,t)=>at(u*tau,t),{wrap:true,caps:true});
  for(const t of [.075,.457,.932])tube(breast,m.edging,line(88,u=>at(u*tau,t,1)),1.33,false,6,1);
  for(const s of sides) {
    const strap=group(breast,'Desert harness');strap.scale.x=s;
    const path=(u,t,d=0)=>{
      const x=u*2-1;
      const [a,b,c]=through([[62,805,91],[69,886,69],[72,912,34],[72,922,-3],
        [71,917,-45],[66,879,-84],[60,824,-92]],t);
      return [a+21*x,b+Math.sin(Math.PI*t)*d-3*x*x,c+Math.cos(Math.PI*t)*(d-11*x)];
    };
    surface(strap,m.duck,9,28,(u,v)=>path(u,v,1));
    for(const u of [.046,.954])tube(strap,m.canvas,line(27,t=>path(u,t,2)),1.15,false,6,1);
    const bag=group(strap,'Chest pouch',[66,846,76],[-.344,.446,-.05]);
    box(bag,m.duck,[0,0,5],[57,94,33],7.12);
    box(bag,m.canvas,[0,-3,13],[56,84,28],5.11);
    const flap=[[-28,48],[-28,16],[-22,9],[0,5],[22,9],[28,16],[28,48]];
    const curl=(x,y,z)=>[x,y,z-.0024*x*x-4*clamp((y-37)/11)**2];
    panel(bag,m.duck,flap,6,1.75,[0,0,27],null,curl);
    panel(bag,m.canvas,flap.map(([x,y])=>[.978*x,.966*y+1]),5,1.51,[0,0,29],null,curl);
    tube(bag,m.duck,flap.slice(1,6).map(([x,y])=>curl(.81*x,y+4,32)),.72,true,6,3);
    cylinder(bag,m.moulding,[0,26,31],10.8,5,'z',10.8,24);
    ring(bag,m.duck,[0,26,34],8.4,1.71,'z',24);
    cylinder(bag,m.alloy,[0,26,34],5.22,3,'z',5.7,18);
    for(const u of [-1,1])tube(bag,m.duck,[[22*u,12,25],[23*u,5,27],[23*u,-27,27],[20*u,-41,25]],.96,true,5,3);
  }
  const belt=group(core,'Equipment belt',[0,597,0]);
  loft(belt,m.edging,[[-17,103,79],[-14,110,83],[15,110,83],[18,104,79]],null,60);
  for(const s of sides) {
    const half=group(belt,'Belt coupling');half.scale.x=s;
    box(half,m.armor,[15,-1,85],[26,39,15],1.98);
    box(half,m.inlay,[9,-1,93],[8,17,2],.93);
    const unit=group(half,'Front cartridge',[79,1,71],[0,.508,0]);
    cylinder(unit,m.armor,[0,0,0],13,82,'x',12,28);
    for(const x of [-37,-28,34])ring(unit,m.edging,[x,0,0],12.72,1.94,'x',24);
    cylinder(unit,m.edging,[-43,0,0],15,7,'x');
    cylinder(unit,m.gun,[-47,0,0],10,2,'x');
    cylinder(unit,m.moulding,[-49,0,0],6.4,4,'x');
    for(const a of [1.54,1.92,2.46,2.84])box(half,m.armor,[109*Math.sin(a),0,83*Math.cos(a)],[32,42,18],2.33,[0,a,0]);
  }
}

export function desertSuit(leg,arm,m) {
  const thigh=leg.getObjectByName('Thigh'),pad=leg.getObjectByName('Knee'),shin=leg.getObjectByName('Greave');
  for(const part of [thigh,shin,pad])for(const child of part.children)child.visible=false;
  const trousers=(a,t,d=0)=>{
    const s=Math.sin(a),c=Math.cos(a),f=t+.044*c+.079*Math.sin(3*a+t*3);
    const loose=3.2*bell(f-.221,.031)-2.7*bell(f-.261,.022)+1.46*Math.sin(8*a-t*6)+1.72*Math.sin(19*f+a);
    const w=through([[35],[46],[49],[52],[54],[52],[50]],t)[0]+loose+d;
    return [w*s-8*t*t,-22+280*t,1.083*w*c];
  };
  surface(thigh,m.fabric,68,38,(u,v)=>trousers(u*tau,v),{wrap:true,caps:true});
  for(const a of [1.53,1.63,-1.6])tube(thigh,m.glove,line(38,t=>trousers(a,t,.76)),1.23,false,6,1);
  const padHolder=group(pad,'Knee cover',[0,-21,5]);
  loft(padHolder,m.fabric,[[-51,32,34],[-34,38,36],[12,39,38],[55,38,39]],null,44);
  for(const y of [-27,24])loft(padHolder,m.glove,[[y-7,41,38],[y-5,42,40],[y+7,42,40],[y+9,41,38]],null,48);
  const plate=[[-37,-13],[-39,21],[-32,34],[0,43],[31,35],[38,21],[37,-16],[19,-29],[0,-35],[-21,-29]];
  for(const [mat,r,z] of [[m.edging,1.08,50],[m.armor,1,55]]) {
    panel(padHolder,mat,plate.map(([x,y])=>[x*r,y*r]),10,2.22,[0,0,z],null,
      (x,y,z)=>[x,y,z-8*Math.abs(x)/37-.0045*x*x-.0027*y*y]);
  }
  const shape=[[0,30,34],[15,30,34],[51,31,39],[99,36,43],[137,40,48],[173,41,46],[204,39,41],[218,37,38]];
  const guard=(a,t,d=0)=>{
    const [y,w,r]=through(shape,t);
    const rib=bell(Math.sin(a),.25)*clamp(Math.cos(a));
    return [(w+d)*Math.sin(a),y,(r+d)*Math.cos(a)+6.12*rib];
  };
  surface(shin,m.armor,64,30,(u,v)=>guard(u*tau,v),{wrap:true,caps:true});
  for(const t of [.414,.671]){
    // The straps pass under the central ridge of the shin plate.
    surface(shin,m.lining,51,6,(u,v)=>guard(mix(.348,tau-.348,u),t+.097*v,2.12));
    for(const v of [0,.097])tube(shin,m.gasket,line(49,u=>guard(mix(.348,tau-.348,u),t+v,2.2)),1.22,false,6,1);
    for(const s of sides)box(shin,m.inlay,guard(s*.344,t+.05,2.43),[4,23,5],1.21,[0,s*.41,0]);
  }
  for(const s of sides)tube(shin,m.edging,line(25,t=>guard(s*.291,.08+.88*t,1.11)),1.27,false,6,1);
  const upper=arm.getObjectByName('Upper arm');
  loft(upper,m.armor,[[13,41,42],[16,43,44],[31,44,45],[34,41,42]],
    ([x,y,z],{s,c})=>[x,y+5*s-3*c,z],48);
}

export function sandPanels(g,m) {
  const coat=group(g,'Kama');
  for(const s of sides) {
    const half=group(coat,'Side panel');half.scale.x=s;
    const sweep=(u,t,d=0)=>{
      const a=mix(.389+.691*t+.19*Math.sin(Math.PI*t),Math.PI-.163*t*t,u),c=Math.cos(a);
      const ease=1-Math.exp(-11*t);
      const fold=1.52*Math.sin(13*a+t)+1.12*Math.cos(21*a-3*t);
      return [signedPow(Math.sin(a),.887)*(105+28*ease+25*t+d+fold),
        601-t*(381-23*c-39*clamp(-c)**4+3.1*Math.sin(4*a+2*t)),
        signedPow(c,.82)*(79+30*ease+16*t+d+fold)-14*t];
    };
    surface(half,m.canvas,54,32,(u,v)=>sweep(u,1-v));
    for(const u of [.023,.984])tube(half,m.duck,line(31,t=>sweep(u,t,1.23)),1.08,false,6,1);
    tube(half,m.duck,line(52,u=>sweep(u,.981,1.34)),1.15,false,6,1);
    const tie=group(half,'Skirt attachment',[62,571,77],[0,.66,-.23]);
    box(tie,m.canvas,[0,8,0],[33,30,15],2.3);
    cylinder(tie,m.duck,[0,5,7],6.23,3,'z',6,16);
    cylinder(tie,m.alloy,[0,5,9],3.24,3,'z',3,12);
  }
  const apron=group(coat,'Desert apron');
  const front=(u,t,d=0)=>{
    const x=2*u-1;
    const w=59-19*t+2.11*Math.sin(4*t);
    return [w*x,594-t*(255+2.4*Math.cos(4*x+t)),84+31*(1-Math.exp(-8*t))+
      6*t+3.87*Math.sin(x*6+.53*t)+1.46*Math.cos(x*14-t)-4*x*x+d];
  };
  surface(apron,m.canvas,32,29,(u,v)=>front(u,1-v));
  for(const u of [.035,.96])tube(apron,m.duck,line(30,t=>front(u,t,1.09)),.88,false,6,1);
  tube(apron,m.duck,line(34,u=>front(u,.968,1.17)),1.01,false,6,1);
}
