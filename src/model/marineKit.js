import {bell,box,clamp,cylinder,group,loft,mix,panel,patch,ring,sides,signedPow,surface,tau,through,tube} from './geometry.js';

const run=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n));

// A single draped sheet from the underside of the visor to the breast.
// No exposed junction between a face plate and a second neck tube.
export function veil(head,m) {
  const veil=group(head,'Marine veil');
  const point=(a,t,lift=0)=>{
    const c=Math.cos(a),s=Math.sin(a);
    const f=clamp(c),nose=f**9;
    const eye=105.5-7.48*bell(Math.abs(s)-.434,.244)+9*clamp(-c);
    const hem=-6-68*f**1.13+3*Math.sin(a*5)-5*Math.sin(8*a+.21);
    const drape=t*t*(.2+.8*t);
    const rx=56+3*t+54*drape*t*t;
    const rz=77+10*t+36*drape;
    const soft=clamp(t*5);
    const flutes=(3.1*Math.sin(9*a+3*t)+1.2*Math.sin(14*a-7*t)+1.03*Math.cos(23*a+t)+
      2.44*Math.sin(7*a-.73*Math.cos(8*t)))*soft;
    const pleat=(6*bell(Math.abs(s)-.37-.146*Math.sin(4*t),.153)
      -3*bell(Math.abs(s)-.49,.111))*Math.sin(Math.PI*t)*f;
    const roll=soft*(2.41*Math.sin(22*t+5*c)+1.38*Math.sin(36*t-3*s))*(1-.871*nose);
    const fold=flutes+pleat+roll+lift;
    const ridge=(10+14*Math.sin(t*Math.PI))*nose;
    return [s*(rx+fold),mix(eye,hem,t)+t*(2.4*Math.cos(6*a+5*t)+2*Math.sin(9*a+1.31)),c*(rz+fold)+ridge+2];
  };
  surface(head,m.tinted,56,7,(u,v)=>{
    const a=(u-.5)*1.977;
    const [x,y,z]=point(a,0);
    return [mix(x,69*Math.sin(a),v),mix(y-1.81,110,v),mix(z-1.35,84*Math.cos(a)-2,v)];
  });
  surface(veil,m.insulated,114,50,(u,v)=>point(tau*u,v),{wrap:true});
  for(const v of [0,1])tube(veil,m.insulated,run(114,u=>point(tau*u,v)),v?1.66:1.19,false,6,1);
  for(const s of sides) {
    const a=t=>s*(1.086-.17*t+.058*Math.sin(4*t));
    tube(veil,m.insulated,run(45,t=>point(a(t),t,1)),.97,false,6,1);
    tube(veil,m.inlay,run(45,t=>point(a(t)+s*.04,t,.49)),.42,false,5,1);
  }
  surface(veil,m.insulated,114,3,(u,v)=>point(tau*u,.97+.03*v,.54),{wrap:true});
}

function chestUnit(g,m) {
  const panelBox=group(g,'Vest regulator',[0,753,94],[-.052,0,0]);
  const profile=[[-43,-62],[-43,40],[-35,55],[-22,61],[21,61],[36,54],[43,40],[43,-62]];
  const shape=n=>profile.map(([x,y])=>[n*x,n*y]);
  const plate=(mat,n,thick,z)=>panel(panelBox,mat,shape(n),thick,1.65,[0,0,z],null,(x,y,z)=>[x,y,z-.002*x*x]);
  plate(m.gasket,1.07,14,0);
  plate(m.inlay,1,14,4);
  plate(m.armor,.937,11,8);
  box(panelBox,m.gasket,[0,-28,14],[75,43,3],2.8);
  box(panelBox,m.edging,[0,-28,16.5],[71,39,3],2.36);
  box(panelBox,m.graphite,[-11,-26,18],[33,10,3],1.61);
  for(let j=-1;j<=1;j++)box(panelBox,j?m.alloy:m.aqua,[-11+j*9,-26,20],[5.6,6.6,2],.85);
  for(const y of [-42,-12])box(panelBox,m.moulding,[-13,y,18],[31,1.55,3],.44);
  cylinder(panelBox,m.gun,[16,-28,19],13,5,'z',13,28);
  cylinder(panelBox,m.shell,[16,-28,22],10,4,'z',10,28);
  ring(panelBox,m.alloy,[16,-28,24],7,.96,'z',24);
  for(const s of sides) {
    box(panelBox,m.inlay,[s*51,-16,3],[16,34,10],2.23);
    for(const j of [-1,0,1])box(panelBox,m.edging,[s*52,j*10-16,8],[14,5,5],1.18);
    for(const y of [27,-52])cylinder(panelBox,m.alloy,[s*35,y,11],2.02,4,'z',2.02,10);
  }
}

// The continuous flak vest meets the top of the belt. The front follows
// the ribs, and the back presents a flatter face to the field pack.
export function marineVest(g,m) {
  const vest=group(g,'Marine vest');
  const rows=[[661,100,79],[673,105,86],[699,108,89],[777,116,95],[845,120,97],
    [884,112,89],[906,88,74],[922,63,61],[926,59,59]];
  const at=(a,v,d=0)=>{
    const [y,w,z]=through(rows,v,.56);
    const s=Math.sin(a),c=Math.cos(a);
    return [signedPow(s,.81)*(w+d),y-(11+8*Math.sin(2*a))*v*clamp(Math.abs(s)*1.3),
      signedPow(c,.82)*(z+d)+.59*Math.cos(4*a)*Math.sin(7*v)];
  };
  surface(vest,m.armor,96,38,(u,v)=>at(u*tau,v),{wrap:true,caps:true});
  for(const v of [.014,.093,.941])tube(vest,m.edging,run(72,t=>at(t*tau,v,1.2)),2.2,false,7,1);
  for(const s of sides) {
    const seam=(u,v,d)=>at(s*(.977+.243*u-.267*v*v),v,d);
    surface(vest,m.gasket,8,27,(u,v)=>seam(u,v,1.37));
    for(const t of [0,1])tube(vest,m.edging,run(32,v=>seam(t,v,2)),1.88,false,6,1);
    for(const v of [.222,.353,.44]) {
      surface(vest,m.graphite,8,4,(u,t)=>seam(.1+.8*u,v+.045*t,2));
      surface(vest,m.edging,8,3,(u,t)=>seam(.19+.62*u,v+.031*t,2.95));
    }
  }
  chestUnit(vest,m);
  const hips=group(g,'Hip protection');
  loft(hips,m.insulated,[[498,14,28],[520,52,51],[541,81,64],[579,103,73],[621,99,71],[671,96,71]],
    ([x,y,z],{a,c})=>[x,y+Math.sin(a*7+y*.07)*2,z+Math.cos(7*a+1.5)*c*2.7-9*clamp((551-y)/40)],60);
  // Slim belt and squared lids. The two hanging cases stay outside the
  // open coat on the sides of the hips.
  const belt=group(g,'Equipment belt');
  loft(belt,m.gasket,[[606,103,83],[608,111,85],[654,110,84],[659,103,82]],null,56).name='Web belt';
  for(const s of sides) {
    for(const [x,z,a] of [[31,86,.099],[75,72,.517],[112,14,1.43],[48,-83,2.78]]) {
      const bag=group(belt,'Insulated pouch',[s*x,631,z],[0,a*s,0]);
      box(bag,m.inlay,[0,0,0],[39,62,32],3.2);
      box(bag,m.shell,[0,-3,14],[36,56,11],2.94);
      box(bag,m.edging,[0,17,17],[37,15,9],1.75);
      box(bag,m.armor,[0,5,20],[11,26,6],1.41);
      cylinder(bag,m.moulding,[0,-2,24],2.51,2,'z',2.51,12);
    }
    const pouch=group(belt,'Outer case',[s*138,576,23],[.154,s*1.374,s*.146]);
    box(pouch,m.lining,[0,23,-4],[54,96,26],3.21);
    box(pouch,m.inlay,[0,-4,6],[58,84,25],4.63);
    box(pouch,m.armor,[0,-2,16],[52,77,14],3.68);
    box(pouch,m.edging,[0,24,22],[54,20,9],2.64);
    box(pouch,m.moulding,[0,16,27],[14,7,3],.81);
  }
}

// Soft trouser panels use a few deep, oblique compression creases concentrated
// at the flex points. The seam follows the cloth all the way to the boot.
export function marineLeg(leg,m) {
  const thigh=leg.getObjectByName('Thigh'),knee=leg.getObjectByName('Knee');
  const calf=leg.getObjectByName('Greave');
  for(const part of [thigh,knee,calf])for(const child of part.children)child.visible=false;
  const point=(a,t,d=0)=>{
    const y=mix(-28,254,t),c=Math.cos(a),s=Math.sin(a);
    const q=t+.055*Math.cos(a*2+.8)+.045*c*Math.sin(7*t);
    const fold=-3.4*bell(q-.219,.026)+2.4*bell(q-.183,.034)
      -2.51*bell(q-.636,.031)+1.86*bell(q-.679,.025)
      -2.9*bell(q-.791,.027)+2.1*bell(q-.82,.023)+1.3*Math.sin(7*a-6*t);
    const [w,z]=through([[38,38],[42,45],[46,46],[49,51],[51,51],[52,53],[53,59],[51,58]],t);
    const hip=clamp((t-.62)/.29);
    return [s*(w+fold+d)-hip*15,y+2*Math.sin(2*a+8*t),c*(z+fold+d)+5*hip];
  };
  surface(thigh,m.insulated,60,55,(u,v)=>point(tau*u,v),{wrap:true,caps:true}).name='Insulated trousers';
  for(const a of [1.537,1.648,-1.714])tube(thigh,m.insulated,run(32,t=>point(a,t,1.13)),1.35,false,6,1);
  loft(knee,m.insulated,[[-74,36,42],[-41,43,43],[-9,40,44],[13,42,42],[52,40,42]],
    ([x,y,z],{a})=>[x+1.72*Math.sin(8*a+y*.13),y+1.53*Math.sin(4*a),z]);
  for(const y of [-32,25])loft(knee,m.glove,[[y-6,42,46],[y-4,43,47],[y+5,43,47],[y+7,42,46]]);
  const pad=[[-38,-36],[-40,9],[-33,34],[-23,41],[0,44],[29,36],[38,23],[38,-39],[28,-47],[-28,-47]];
  for(const [mat,scale,z] of [[m.gasket,1,44],[m.edging,.957,48],[m.armor,.856,51]]) {
    panel(knee,mat,pad.map(([x,y])=>[scale*x,scale*y]),8,2.71,[0,0,z],null,
      (x,y,z)=>[x,y,z-.0118*x*x-.0047*y*y]);
  }
  for(const s of sides)cylinder(knee,m.inlay,[31*s,-34,43],2.42,3,'z',2.53,10);
  const welt=(t,a,d=0)=>{
    const [y,w,z]=through([[-47,32,38],[-13,36,42],[19,36,41],[56,34,43],[95,43,51],[164,45,49],[189,43,46],[211,40,44]],t);
    const r=d+1.6*Math.sin(8*a+t*4)+Math.cos(23*t+5*a)*1.31+1.4*Math.sin(41*t+3*Math.cos(a));
    return [Math.sin(a)*(w+r),y+2.5*Math.cos(a*3+t*3),Math.cos(a)*(z+r)];
  };
  surface(calf,m.insulated,64,52,(u,v)=>welt(v,tau*u),{wrap:true,caps:true});
  for(const [v,th] of [[.16,.117],[.401,.088],[.749,.097],[.836,.099]]) {
    surface(calf,m.glove,66,6,(u,r)=>welt(v+r*th,tau*u,2.67),{wrap:true});
    for(const t of [v,v+th])tube(calf,m.duck,run(62,u=>welt(t,u*tau,2.96)),1.25,false,6,1);
    const clip=group(calf,'Gaiter clip',welt(v+th*.52,.971,4.5),[0,.971,0]);
    box(clip,m.moulding,[0,0,0],[18,15,5],1.73);
    box(clip,m.glove,[0,0,2],[11,9,4],1.26);
    cylinder(clip,m.alloy,[0,0,4],2.36,3,'z',2.36,8);
  }
}

export function marineCoat(parent,m) {
  const g=group(parent,'Kama');
  for(const side of sides) {
    const skirt=group(g,'Side panel');skirt.scale.x=side;
    const point=(u,t,d=0)=>{
      const notch=.155*clamp((t-.552)/.448);
      const a=mix(.944+.263*t,Math.PI-notch,u);
      const c=Math.cos(a),s=Math.sin(a);
      const h=14*Math.sin(Math.PI*.7*t)+14*t*t;
      const pleat=1.96*Math.sin(a*14+t)+1.49*Math.sin(a*9+t*2)+1.19*Math.cos(21*a-2.6*t);
      const x=109+27*(1-Math.exp(-13*t))+h+15*t;
      const z=88+21*(1-Math.exp(-13*t))+18*t;
      return [signedPow(s,.905)*(x+d+pleat),629-t*(422-7*c+3.26*Math.cos(4*a+1)),
        signedPow(c,.804)*(z+pleat+d)-10*t];
    };
    surface(skirt,m.insulated,58,38,(u,v)=>point(u,1-v));
    for(const i of [0,1]) {
      const edge=(t,w)=>point(i+(i?-1:1)*w,t,1.91);
      surface(skirt,m.edging,4,38,(u,v)=>edge(v,u*.031));
      tube(skirt,m.insulated,run(38,v=>edge(v,.038)),1.01,false,6,1);
    }
    for(const u of [.139,.332,.744])tube(skirt,m.insulated,run(39,t=>point(u,t,1.25)),1.25,false,5,1);
    surface(skirt,m.edging,53,3,(u,v)=>point(u,1-v*.033,1.93));
    tube(skirt,m.insulated,run(53,u=>point(u,.957,1.4)),1.33,false,5,1);
    const path=[[0,556,88],[19,543,99],[41,516,106],[72,495,83],[106,484,71],point(0,.346,1.8)];
    const link=group(skirt,'Coat brace');
    patch(link,m.glove,path.map(([x,y,z])=>[[x,y-5,z],[x,y+6,z+1]]),.75,7);
    tube(link,m.duck,path.map(([x,y,z])=>[x,y+3,z+1.04]),.77,false,5,5);
  }
  const buckle=group(g,'Assault clasp',[0,559,91]);
  box(buckle,m.gasket,[0,0,0],[37,26,8],3.7);
  box(buckle,m.alloy,[0,0,5],[34,22,4],2);
  box(buckle,m.glove,[0,0,7],[21,15,4],1.6);
  box(buckle,m.alloy,[0,5,11],[16,4,3],.75);
}
