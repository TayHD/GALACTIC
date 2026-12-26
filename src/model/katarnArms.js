import {group,loft,box,ellipsoid,panel,patch,cylinder,ring,tube,surface,span,sides,bell,clamp,mix,tau,through} from './geometry.js';

// The saddle and raised band share one ellipsoidal coordinate system.
// This keeps the buckle flush on the shoulder as it curves outwards.
export function katarnBell(root,m) {
  const g=group(root,'Katarn shoulder',[152,854,0],[0,0,-.775]);
  g.scale.set(.99,.73,.93);
  const shell=(a,b,lift=0)=>[
    (79+lift)*Math.sin(a)*Math.cos(b),
    (62+lift)*Math.cos(a)*Math.cos(b)-12*Math.sin(b)**2+4*Math.sin(a)**2,
    (73+lift)*Math.sin(b)
  ];
  const apex=1.572;
  const cut=(u,v,r=0)=>shell(mix(-1.485,apex,u),mix(-1.569,1.569,v),r);
  surface(g,m.armor,44,42,(u,v)=>cut(u,v));
  for(const s of sides) {
    surface(g,m.edging,40,3,(u,v)=>{
      const p=cut(s<0?0:1,u,-6.2*v);return [p[0],p[1]+3*v,p[2]];
    });
  }
  function band(u,v,lift=5) {
    const a=mix(-1.34,1.55,u),b=(v-.5)*(1.23-.24*u);
    return shell(a,b,lift);
  }
  surface(g,m.armor,48,22,(u,v)=>band(u,v));
  for(const s of [0,1]) {
    surface(g,m.edging,48,3,(u,v)=>band(u,s,v*5));
    surface(g,m.edging,3,22,(u,v)=>band(s,v,u*5));
    tube(g,m.inlay,Array.from({length:20},(_,j)=>band(j/19,s,.07)),.7);
    const groove=Array.from({length:14},(_,j)=>band(.175+.1*s+.43*j/13,s+(1-s*2)*(.45*j/13),5.15));
    tube(g,m.inlay,groove,.65);
  }
  const buckle=group(g,'Recessed shoulder clasp');
  function strip(a,b,w,l,h,mat) {
    surface(buckle,mat,20,5,(u,v)=>shell(mix(a,b,u),mix(-w,w,v),h));
    for(const f of [-1,1]) {
      surface(buckle,mat,20,1,(u,v)=>shell(mix(a,b,u),f*w,mix(l,h,v)));
      surface(buckle,mat,1,6,(u,v)=>shell(f===-1?a:b,mix(-w,w,v),mix(l,h,u)));
    }
  }
  strip(.095,1.41,.143,4.8,6.2,m.edging);
  strip(.123,1.38,.114,6.1,6.8,m.recess);
  strip(.173,.45,.081,6.7,8.4,m.gasket);
  strip(.22,.398,.06,8.25,9.2,m.stock);
  strip(.493,.839,.055,6.4,8.55,m.gun);
  for(let j=0;j<4;j++) strip(.512+j*.087,.56+j*.087,.079,7.25,9.38,m.gasket);
  strip(.854,1.31,.092,6.6,9.1,m.gasket);
  strip(.957,1.18,.065,9,9.85,m.recess);
  strip(.981,1.153,.05,9.7,10.4,m.graphite);
}

export function katarnBicep(g,m,length,s) {
  const sleeve=group(g,'Shield sleeve');sleeve.scale.x=s;
  loft(sleeve,m.fabric,[[-19,35,35],[20,42,43],[length-33,47,47],[length+23,39,42]],null,46);
  const cut=(a,u)=>{
    const c=Math.cos(a),x=Math.sin(a);
    return u<.44?clamp((.42-u)/.36)*(
      10+7*c-19*bell(x-.91,.211)-23*bell(x+.91,.19)-6*c*c +
      13*bell(c,.149)*x*x) : Math.max(0,u-.58)*(-19*c+16*x);
  };
  const rows=[[35,45,46],[37,48,49],[42,48.4,49.4],[53,51,52],[83,52,53],[116,51,52],[121,48,50]];
  loft(sleeve,m.armor,rows,([x,y,z],{a,v,s,c})=>{
    const e=clamp((y-76)/35)*clamp(c);
    return [x,y+cut(a,v),z+e*1.8];
  },80);
  // Pointed recess, below the shoulder, follows the bicep curvature.
  const crest=group(sleeve,'Bicep recess',[0,0,0],[0,1.13,0]);
  function warp(x,y,z) {
    return [x,y,z+Math.sqrt((49.2+y*.038)**2-x*x)];
  }
  const shield=[[-15.8,92],[16.2,92],[13,58],[0,43],[-12.6,58]];
  panel(crest,m.inlay,shield,1.38,.82,[0,0,.9],null,warp);
  panel(crest,m.gasket,shield.map(([x,y])=>[x*.88,70+(y-70)*.91]),1.16,.63,[0,0,1.76],null,warp);
}

export function katarnForearm(root,m,wrist,elbow,s) {
  const [arm,l]=span(root,'Forearm',wrist,elbow,[0,1,0]);
  const g=group(arm,'Vambrace',[0,0,0],[0,s*.89,0]);
  g.scale.x=s;
  loft(g,m.gasket,[[-15,26,26],[3,28,29],[55,30,30],[l-33,39,38],[l+19,34,32]],null,54);
  for(let j=0;j<4;j++)ring(g,m.stock,[0,3.3*j,0],27.6,1.34);
  const h=l-23;
  const profile=[[10,29,31],[12,32,33],[22,33,34],[33,34.8,35.8],[.35*h,38.6,40.3],
    [.59*h,43,44.6],[.86*h,45,46],[h-2,44.7,45.6],[h,43,44]];
  const curve=(a,v)=>{
    const [y,w,d]=through(profile,v,.67),c=Math.cos(a),r=Math.sin(a);
    return [w*r,y+clamp((29-y)/15)*(4*r+1.5*c)+clamp((y-.65*h)/(.35*h))*(4*c+3*r),d*c+2*clamp(c)*bell(r,.3)];
  };
  surface(g,m.armor,66,20,(u,v)=>curve(tau*u,v),{wrap:true,caps:true});
  const groove=(path,r=.82,mat=m.inlay)=>tube(g,mat,path.map(([a,v])=>curve(a,v)),r);
  for(const f of sides) {
    groove([[f*1.44,.99],[f*1.21,.85],[f*.96,.69],[f*.69,.63],[f*.52,.51],[f*.31,.34]]);
    groove([[f*1.58,.216],[f*1.37,.34],[f*1.11,.39],[f*.94,.35],[f*.73,.225]],.63);
    for(let j=0;j<2;j++) {
      const line=Array.from({length:22},(_,i)=>[f*(.399+i*.132),.123+j*.094]);
      groove(line,.69);
    }
  }
  const pad=[
    [[-13,11.6,30],[-7,11.6,35.6],[7,12,35.6],[13,14,30.7]],
    [[-15.2,35,33],[-8.5,33,41.2],[8.5,34,41.2],[15,39,34]],
    [[-19,.41*h,36],[-10,.37*h,47.2],[10,.37*h,47.2],[19,.41*h,36]],
    [[-18,.72*h,41],[-11,.7*h,51.2],[11,.7*h,51.2],[18,.72*h,41]],
    [[-14,h,42],[-9.7,h+3,54.1],[9.7,h+3,54.1],[14,h,42]]
  ];
  patch(g,m.armor,pad,.47,6);
  patch(g,m.edging,[pad.at(-1),pad.at(-1).map(([x,y,z])=>[x,y-1,z-15])],.36);
  tube(g,m.gasket,[[0,.37*h,47.69],[0,.7*h,51.85],[0,h+1,54.76]],2.4);
  tube(g,m.edging,[[0,.386*h,50.1],[0,.7*h,54.18],[0,h,57.2]],1.47);
  for(const t of sides) {
    const control=group(g,'Wrist lock',[t*20,24,26.6],[0,t*.628,0]);
    box(control,m.edging,[0,0,0],[14,19.8,6],1.65);
    box(control,m.gasket,[0,-1,3.1],[9.2,9.2,1],.92);
    cylinder(control,m.gun,[2,8,3.6],.95,.85,'z',.95,12);
  }
  loft(g,m.gasket,[[h-5,39,39],[h+15,42,41],[l+2,39,39]],null,46);
  const elbowCuff=group(arm,'Hinged elbow',[0,l,0]);
  loft(elbowCuff,m.edging,[[-10,40,41],[-8,45,46],[6,45,46],[10,43,44]],null,50);
  const guard=group(elbowCuff,'Elbow cap');guard.scale.x=s;
  loft(guard,m.armor,[[1,43,44],[6,46,47],[15,45,45],[30,37,37],[40,23,26],[46,5,13]],
    ([x,y,z],{s,c,j})=>[x+clamp(j/5)*5,y+(1-j/5)*(-.19*z+5*s),z+9*clamp(j/5)],50);
}
