import {group,box,cylinder,ring,ellipsoid,tube,loft,sides,panel,through,surface,tau,mix,clamp,signedPow} from '../model/geometry.js';
import {metal,linkage,pivot,bar,port,vent} from './hardware.js';

export function magnaHead(g,m,config) {
  const neck=group(g,'IG-100 neck',[0,888,-7],[.224,0,0]);
  cylinder(neck,m.black,[0,37,0],32,83);
  for(let j=0;j<5;j++) ring(neck,m.bearing,[0,13*j,0],32,4,'y',28);
  const h=group(g,'MagnaGuard head',[0,1021,21],[.022,-.132,0]);
  const shrouded=config.mantle!=='bare';
  loft(h,m.under,[[-83,18,18,0,21],[-71,31,35,0,21],[-46,43,53,0,10],[-24,55,60,0,4],[7,58,60],[38,58,60],[66,48,53],[81,35,46],[90,12,27]],null,42);
  loft(h,m.edge,[[17,61,66,0,-2],[27,63,67,0,-1],[48,61,64,0,-1],[68,52,57,0,-2],[80,44,50],[89,32,41],[95,18,28],[96,11,16]],null,56);
  // Central polished strip and closely spaced cuts across the crown.
  const cap=[[0,37,65],[0,59,61],[0,79,51],[0,92,35],[0,96,15],[0,96,-12],[0,84,-47],[0,61,-61]];
  surface(h,m.skin,12,29,(u,v)=>{
    const [x,y,z]=through(cap,v);
    return [x+(u-.5)*29,y+2-(u-.5)**2*6,z+(v<.48?2:-2)];
  });
  for(let i=0;i<6;i++) {
    const p=through(cap,.047+i*.036);
    box(h,m.under,[0,p[1],p[2]+1.81],[19,6,5],1.24,[-.25,0,0]);
  }
  cylinder(h,m.under,[0,10,-2],27.5,128,'x');
  for(const s of sides) {
    cylinder(h,m.bearing,[s*63,10,-2],23,8,'x');
    cylinder(h,m.skin,[s*67,10,-2],18,4,'x');
    const eye=group(h,'Retinal assembly',[s*24,5,57],[0,s*.217,s*.12]);
    cylinder(eye,m.black,[0,0,0],22.1,20,'z');
    cylinder(eye,m.edge,[0,0,9],20,9,'z',19,10);
    cylinder(eye,m.black,[0,0,14],16.7,3.2,'z',16.7,28);
    cylinder(eye,m.bearing,[0,0,16],15.3,2.7,'z',14.4,14);
    cylinder(eye,m.under,[0,0,18],12.3,3.5,'z');
    ring(eye,m.bearing,[0,0,20],11.17,1.53,'z',22);
    ellipsoid(eye,m.redGlass,[0,0,20],[9.94,9.94,3.8],null,26);
    ellipsoid(eye,m.hot,[0,0,23],[6.1,6.1,1.24],null,22);
    for(let i=0;i<6;i++) {
      const a=i*tau/6;
      box(eye,m.bearing,[17*Math.cos(a),17*Math.sin(a),15],[5,3.27,3.8],.42,[0,0,a]);
    }
    const jaw=group(h,'Exposed jaw');jaw.scale.x=s;
    tube(jaw,m.edge,[[8,23,66],[38,22,61],[48,13,46],[44,-16,49],[30,-51,53],[13,-61,58]],4.64,false,10);
    tube(jaw,m.bearing,[[9,-4,66],[15,-19,69],[34,-21,59],[44,-5,51]],2.61);
    tube(jaw,m.black,[[17,-51,60],[36,-44,58],[48,-20,38]],3.78);
    for(let i=0;i<3;i++) {
      bar(jaw,m.edge,[13,-23-i*10,65],[38-i*4,-17-i*12,51],4,5.2,.78);
      cylinder(jaw,m.bearing,[33-i*4,-25-i*10,57],3.82,5,'z',4,8);
    }
  }
  const mouth=group(h,'Vocoder',[0,-40,65],[.071,0,0]);
  const grille=[[-9,-41],[8,-41],[13,-36],[17,27],[9,34],[0,36],[-13,31],[-17,27],[-13,-35]];
  panel(mouth,m.edge,grille,16,2.21);
  panel(mouth,m.black,grille.map(([x,y])=>[x*.784,y*.902]),4,1.82,[0,0,10]);
  for(let i=-2;i<=2;i++) box(mouth,m.under,[i*4.55,7,14],[2.55,42-Math.abs(i)*2,2.34],.53,[0,0,-i*.025]);
  port(mouth,m,[0,-24,13],7,m.bearing,'z',m.edge);
  if(shrouded) {
    const fabric=group(h,'Head wrapping');
    surface(fabric,m.cloak,78,34,(u,v)=>{
      const a=u*tau,c=Math.cos(a),s=Math.sin(a);
      const open=mix(.46,1.27,v);
      const theta=open+(tau-2*open)*u;
      const y=mix(-131,21,v);
      const width=through([[99],[74],[57],[62],[65]],v)[0];
      const d=through([[91],[76],[68],[65]],v)[0];
      const fold=2.6*Math.cos(a*7+1.5*v)*(1-v);
      return [(width+fold)*Math.sin(theta),y+6*Math.sin(2*a)*v,(d+fold)*Math.cos(theta)-3];
    });
    const band=(u,v)=>{
      const a=u*tau,s=Math.sin(a),c=Math.cos(a);
      const rise=2.1*Math.cos(v*8+Math.sin(u*tau));
      return [(64+rise)*s,24+27*v-s*6-9*(1-c),c*(76+rise)+4.3];
    };
    surface(fabric,m.cloak,72,12,band,{wrap:true});
    for(const t of [0,1]) tube(fabric,m.hem,Array.from({length:73},(_,i)=>band(i/72,t)),1.68);
  }
  return h;
}

export function magnaFabric(g,m) {
  // The sling curves from the raised clasp to the opposite upper arm.
  // Each row follows a different cross-section around the shoulders.
  const h=group(g,'Shoulder wrap and cape');
  const curves=[
    [[-235,729,17],[-179,718,102],[-114,751,149],[-21,800,154],[72,847,129],[128,904,62],[165,913,-45]],
    [[-229,772,28],[-170,745,126],[-105,766,156],[-23,813,164],[73,855,132],[128,900,65],[156,910,-34]],
    [[-217,842,30],[-176,808,105],[-101,835,143],[-13,855,149],[77,878,105],[121,906,54],[125,918,-52]],
    [[-209,883,-18],[-181,875,92],[-111,876,128],[-18,884,131],[50,898,104],[103,923,57],[107,947,-41]],
    [[-175,906,-36],[-139,909,48],[-95,913,83],[-33,916,115],[48,921,102],[90,941,62],[91,957,-31]],
    [[-100,897,-77],[-91,926,-5],[-75,938,63],[-27,935,102],[42,938,87],[79,955,54],[73,972,-24]]
  ];
  const sling=(u,v)=>{
    const p=through(curves.map(c=>through(c,u)),v);
    const wrinkle=11.12*Math.sin(v*21+u*3.67)+4.76*Math.sin(24*u+7*v);
    p[2]+=wrinkle*(.67+.31*Math.cos(v*2))*Math.sin(u*Math.PI);
    p[0]-=wrinkle*(1-u)*.76;
    p[1]+=4*Math.sin(v*16+u*5.34)-33*clamp((u-.88)/.12);
    return p;
  };
  surface(h,m.cloak,62,48,sling);
  for(const v of [0,1]) tube(h,m.hem,Array.from({length:42},(_,j)=>sling(j/41,v)),2.12);
  for(const u of [.197,.227]) tube(h,m.braid,Array.from({length:36},(_,j)=>sling(u,j/35)),1.85);
  const cape=(u,v)=>{
    const a=(u-.5)*Math.PI;
    const base=62+190*(u-.45)**2+23*Math.sin(12*u);
    const y=mix(base,923-105*(2*u-1)**4,v)+Math.cos(u*22)*10*(1-v)+12*Math.sin(u*9+1.74);
    const drop=1-v;
    const w=176+139*drop;
    const x=-32-78*drop+w*Math.sin(a)+drop*17*Math.sin(u*8+4*drop);
    const d=111+drop*202;
    const fold=8+19*drop;
    const z=-(d+Math.cos(u*35-v*4)*fold+9*Math.sin(54*u+v*3.3))*(.43+.57*Math.cos(a))
      +Math.max(0,v-.8)*128+Math.max(0,.3-u)*140;
    return [x,y,z];
  };
  surface(h,m.cloak,98,44,cape);
  // Continuous rear yoke between the cape and the two ends of the sling.
  const yoke=(u,v)=>{
    const a=cape(u,1);
    const p=u<.5?sling(.984*u,1):sling(.492+1.016*(u-.5),1);
    const [x,y,z]=a.map((q,i)=>mix(q,p[i],v));
    const drape=Math.sin(v*Math.PI);
    return [x+(u-.56)*drape*51,y+18*drape,z-54*drape];
  };
  surface(h,m.cloak,76,16,yoke);
  for(const s of [0,1]) {
    surface(h,m.cloak,28,20,(u,v)=>{
      const a=cape(.045+u*.91*s,.793+.196*u);
      const b=sling(.034+s*.941,u*.944);
      const ripple=5.1*Math.sin(v*17+u*7)*Math.sin(v*Math.PI);
      const rise=Math.sin(v*Math.PI);
      const alt=s===1?cape(.97,.81+.19*u):a;
      return [mix(alt[0],b[0],v)+(s?1:-1)*(rise*34+ripple),
        mix(alt[1],b[1],v)+(25+u*16)*rise,
        mix(alt[2],b[2],v)+ripple];
    });
  }
  for(const u of [0,1]) tube(h,m.hem,Array.from({length:39},(_,j)=>cape(u,j/38)),1.9);
  tube(h,m.hem,Array.from({length:78},(_,j)=>cape(j/77,0)),2.62);
  for(const x of [.084,.101,.138]) tube(h,m.braid,Array.from({length:42},(_,j)=>cape(x,j/41)),1.43);
  const brooch=group(h,'Mantle clasp',[105,903,92],[-.32,.446,-.45]);
  cylinder(brooch,m.edge,[0,0,0],22,14,'z');
  cylinder(brooch,m.red,[0,0,8],18.7,4,'z');
  for(let i=0;i<4;i++) box(brooch,m.under,[-8+i*5,0,11],[2.43,27,2],.64);
  ring(brooch,m.brass,[0,0,11],17.8,1.8,'z');
}
