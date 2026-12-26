import {group,panel,ellipsoid,loft,box,cylinder,ring,tube,sides,surface,V,through,clamp,bell,tau,mix} from '../model/geometry.js';
import {port,linkage,pivot,bar,strut,shaft,axial,vent,barrel,tooling,metal} from './hardware.js';
import {formed,facing} from './sheet.js';

// Aqua droid: the forward-pointing keel, the twin pectoral wings and the
// separate moving head all share the same width at the front notch.
function thorax(g,m,compact) {
  const t=group(g,'Pressure hull',[0,compact?740:829,0]);
  loft(t,m.under,[[0,63,91,0,-13,.62],[4,60,81,0,-12,.63],[80,83,111,0,9,.73],
    [97,106,152,0,28,.75],[112,106,154,0,32,.76]],null,40);
  const sections=[[5,60,85,0,-12,.79],[10,71,98,0,-13,.78],[56,89,114,0,-4,.77],
    [67,97,123,0,1,.74],[82,105,143,0,12,.77],[102,108,153,0,22,.73]];
  const bell=loft(t,m.edge,sections,([x,y,z],{j,c})=>[x,y+Math.min(1,j/3)*(12*(1-c)),z],52);
  for(const s of sides) {
    facing(t,m.rim,bell,52,1,4,u=>s*5.12+(u-.5)*.62,1.7);
    facing(t,m.under,bell,52,1,4,u=>s*2+(u-.5)*.174,1.4);
  }
  const rim=(x,y,z,j)=>{
    const u=Math.abs(x);
    const rise=clamp((u-36)/111);
    return [x,y+rise*(j<3?41:23)+clamp((u-131)/112)*14, z-29*rise];
  };
  // A broad overhanging lip around the optical alcove. Rear portions end
  // on a short flat trailing edge, the leading edge sweeps out to a point.
  const wing=loft(t,m.skin,[[59,93,116,0,14,.72],[67,105,123,0,18,.72],[74,126,133,0,27,.71],
    [77,185,139,0,28,.83],[84,234,152,0,36,.86],[100,246,160,0,40,.88],
    [104,244,158,0,38,.88],[113,174,141,0,31,.91],[126,113,119,0,15,.9],[127,63,83,0,6,.87]],
    ([x,y,z],{j,c})=>rim(x,y+(j<6?0:6*clamp(c)),z,j),88);
  // Recess behind the optical slit.
  loft(t,m.black,[[116,39,46,0,85,.65],[123,55,65,0,69,.75],[141,44,54,0,69,.72],[152,24,38,0,64,.69]],null,38);
  for(const s of sides) {
    pivot(t,m,[s*122,116,-8],36,43,m.edge,1);
    facing(t,m.rim,wing,88,1,9,(u,v)=>s*(5.12+3.32*(v-.5)**2)+(u-.5)*.97,1.68);
    facing(t,m.under,wing,88,1,9,(u,v)=>s*(2.61+3.6*(v-.5)**2)+(u-.5)*.19,1.27);
    facing(t,m.under,wing,88,2,8,(u,v)=>s*(8.66+3.7*(v-.4)**2)+(u-.5)*.18,1.36);
  }
  box(t,m.edge,[0,90,-98],[95,47,27],3.9);
  vent(t,m,[0,91,-112],76,31,6,[0,Math.PI,0]);
  return t;
}

function head(g,m,compact) {
  const h=group(g,'Manta sensor hood',[0,compact?850:969,1],[compact?.069:.004,compact?0:-.098,0]);
  cylinder(h,m.bearing,[0,16,5],45,57);
  cylinder(h,m.black,[0,26,6],54,11);
  const plates=[[7,64,86,0,-8,.79],[14,84,114,0,13,.89],[31,118,129,0,19,.94],
    [42,143,133,0,18,.91],[51,145,131,0,16,.91],[69,111,99,0,8,.96],
    [82,69,72,0,2,.94],[87,36,51,0,2,.92],[90,6,39,0,3,.9]];
  const shape=([x,y,z],{c,j})=>[x,y+11*clamp((Math.abs(x)-40)/73)*(1-j/10)-11*c*c*(j/8),z];
  loft(h,m.under,plates.slice(0,5).map(([y,...a])=>[y-4,...a]),shape,64);
  const hood=loft(h,m.skin,plates.slice(2),shape,64);
  facing(h,m.edge,hood,64,0,6,u=>(u-.5)*.6,1.2);
  for(const s of sides) {
    ellipsoid(h,m.black,[s*40,21,95],[40,22,34],undefined,24);
    facing(h,m.under,hood,64,0,4,(u,v)=>s*(9.1-4.16*v)+(u-.5)*.24,1.35);
    port(h,m,[s*104,33,-23],19,m.under,s>0?'x':'-x',m.bearing);
  }
  const ey=group(h,'Retractable sensor',[0,11,compact?155:137]);
  ellipsoid(ey,m.under,[0,0,0],[38,35,33]);
  ellipsoid(ey,m.lens,[0,0,12],[32,28,26]);
  box(ey,m.hot,[0,4,36],[13,36,7],3.48);
  box(ey,m.beam,[0,5,40],[4,29,3],1.26);
  tube(ey,m.bearing,[[-29,0,24],[-22,20,24],[0,30,24],[22,20,24],[29,0,24]],2.21);
  return h;
}

function spine(g,m,fold) {
  const h=group(g,'Telescoping spine',[0,632,0]);
  const length=fold?107:197;
  cylinder(h,m.black,[0,length*.5,0],31,length);
  for(let i=0;i<6;i++) cylinder(h,m.bearing,[0,37+i*12,0],36,5);
  for(let i=0;i<3;i++) {
    const d=fold?31:56, y=length-27-i*d,w=64-5*i;
    loft(h,m.edge,[[y-23,w,70,0,0,.65],[y-18,w+2,72,0,0,.66],[y+13,w+12,78,0,0,.65],[y+16,w+13,79,0,0,.65]],null,34);
    if(fold)continue;
    for(const s of sides)bar(h,m.skin,[s*w*.61,y-19,59],[s*w*.71,y+9,67],9,5,1);
    box(h,m.under,[0,y-1,74],[29,36,4],1,[.19,0,0]);
  }
  const hips=group(g,'Hip yoke',[0,632,-8]);
  loft(hips,m.edge,[[-41,24,47,0,8,.6],[-36,30,53,0,8,.61],[-11,58,67,0,0,.63],[17,76,78,0,0,.68],[43,90,84,0,0,.73]],null,40);
  pivot(hips,m,[0,0,0],29,119,m.under,1);
  panel(hips,m.skin,[[-17,-34],[17,-34],[49,32],[-49,32]],8,1.65,[0,0,74],[.31,0,0]);
  for(const s of sides) {
    const fin=group(hips,'Lateral guard',[s*53,29,0],[0,0,s*(fold?.86:-.052)]);
    formed(fin,m.skin,[[0,11],[0,-13],[14,-11],[36,6],[46,23],[42,45],[31,58],[21,45],[27,33],[25,18],[18,13]].map(([x,y])=>[s*x,y]),62,
      (x,y,z)=>[x,y,z*(1-.004*y)]);
  }
}

function limb(g,m,s,fold) {
  const h=group(g,s<0?'Right leg':'Left leg');
  const a=[s*56,632,-8],b=[s*(fold?51:128),fold?596:548,-6];
  const knee=[s*(fold?54:155),fold?333:306,fold?4:48+s*52];
  const foot=[s*(fold?55:181),66,fold?0:-14+s*72];
  ellipsoid(h,m.under,a,[29,29,29]);
  shaft(h,m.bearing,a,b,16,24);
  shaft(h,m.black,a,V(...a).lerp(V(...b),.4).toArray(),20,20);
  ellipsoid(h,m.bearing,b,[41,41,41]);
  const [u,l]=linkage(h,'Blade thigh',knee,b);
  shaft(u,m.under,[0,0,0],[0,l-27,0],11,17);
  loft(u,m.edge,[[112,22,26,0,-23,.61],[129,24,40,0,-24,.64],[181,29,57,0,-6,.64],[203,22,42,0,0,.67]],null,26);
  const vane=group(u,'Femoral shield',[s*30,0,0]);
  loft(vane,m.skin,[[15,4,9,-29*s,0],[41,6,21,-27*s,0],
    [101,12,44,-16*s,0],[164,22,65,s*5,2],[196,25,64,s*9,3],
    [l+6,21,54,s*9,0],[l+44,17,43,s*6,0],[l+59,13,38,s*5,0]],null,38);
  const bearing=pivot(vane,m,[s*14,l-14,2],44,42,m.edge,0);
  cylinder(bearing,m.rim,[s*23.8,0,0],36,3,'x');
  cylinder(bearing,m.under,[s*26,0,0],32,4,'x');
  cylinder(bearing,m.bearing,[s*28,0,0],25,2.8,'x');
  tube(vane,m.rim,[[s*29,l+38,0],[s*25,l+4,0],[s*30,l-19,0],[s*27,155,0],[-s*4,97,0],[-s*22,45,0]],2.44);
  pivot(h,m,knee,26,66,m.edge,0);
  const [shank,n]=linkage(h,'Flared shin',foot,knee);
  shaft(shank,m.black,[0,-19,2],[0,n-8,0],15,18);
  // The shin is split at the front and cut higher over the pedal.
  for(const d of sides) {
    const profile=[[-1,91],[-1,148],[14,n-7],[31,n+5],[38,n+3],[44,n-94],[69,10]];
    const side=group(shank,'Flipper shield',[0,0,0],[0,0,0]);
    const curve=(x,y,z)=>[x,y,z+.034*y-.0089*x*x];
    formed(side,m.edge,profile.map(([x,y])=>[d*x,y]),36,curve,[0,0,16]);
    formed(side,m.rim,[[0,92],[0,146],[52,80],[68,13]].map(([x,y])=>[d*x,y]),5,curve,[0,0,36]);
    bar(side,m.skin,[d*35,n-11,26],[d*48,99,8],6,6,1);
  }
  const pedal=group(h,'Hydrofoil foot',foot,[0,s*(fold?.028:.199),0]);
  pivot(pedal,m,[0,1,0],24,45,m.bearing,1);
  loft(pedal,m.under,[[-64,33,84,0,32,.8],[-59,37,87,0,30,.8],[-39,36,75,0,28,.91],
    [-6,24,56,0,7,.83],[4,19,40]],null,40);
  loft(pedal,m.rim,[[-64,34,61,0,65,.88],[-57,35,63,0,64,.87],[-41,33,58,0,63,.76],[-28,26,48,0,62,.82],[-1,11,24,0,55,.87]],
    ([x,y,z],{c})=>[x,y+(y>-53?-4*Math.max(0,c):0),z],36);
  tube(pedal,m.edge,[[0,-63,127],[0,-47,123],[0,-33,111],[0,-6,80]],1.7);
  loft(pedal,m.black,[[-66,32,88,0,34,.79],[-60,36,87,0,32,.81]],null,38);
}

function gun(g,m,kind) {
  const w=group(g,kind==='heavy'?'Heavy blaster':'Telescoping laser cannon');
  if(kind==='heavy') {
    axial(w,m.skin,[[-46,25],[-25,43],[22,53],[71,53],[79,55],[89,51]],32);
    cylinder(w,m.black,[0,0,93],43,21,'z');
    cylinder(w,m.under,[0,0,103],39,14,'z');
    barrel(w,m,[0,0,103],172,28,m.bearing,1.18);
    for(let k=0;k<8;k++) {
      const f=group(w,'Cooling jacket',[0,0,0],[0,0,k*Math.PI/4]);
      box(f,m.black,[0,27,176],[12,6,114],1.6);
      for(let i=0;i<4;i++)box(f,m.gun,[0,31,i*25+139],[10,4,15],1.15);
    }
    for(const z of [153,206,247])ring(w,m.metal,[0,0,z],31,3.7,'z',22);
  } else {
    cylinder(w,m.bearing,[0,0,45],15,171,'z');
    box(w,m.gun,[0,0,46],[43,44,113],4.34);
    for(const s of sides) {
      box(w,m.under,[s*21,0,65],[12,21,116],1.48);
      for(let i=0;i<4;i++)box(w,m.bearing,[s*26,0,43+15*i],[8,27,6],1.1);
    }
    barrel(w,m,[0,0,103],232,9.3,m.metal,1.48);
    axial(w,m.black,[[263,10],[293,18],[308,15],[322,12]],24);
    cylinder(w,m.under,[0,27,49],13,98,'z');
    port(w,m,[0,27,99],13,m.lens,'z',m.bearing);
    box(w,m.edge,[0,-25,48],[18,11,67],1.24);
  }
  return w;
}

function arm(g,m,s,c) {
  const fold=c.posture==='compact';
  const active=s<0&&c.posture==='aim';
  const long=c.weapon!=='retract'&&s<0;
  const y=fold?856:945;
  const h=group(g,s<0?'Right arm':'Left arm');
  const shoulder=[s*122,y,-8];
  const ball=[s*(fold?137:272),y-(fold?98:16),active?52:-18];
  const elbow=fold?[s*139,588,-4]:active?[-308,815,205]:[s*311,740,-67];
  const wrist=fold?[s*139,361,-11]:active?[-264,854,439]:[s*296,535,72];
  const [spindle,l]=linkage(h,'Extending shoulder',shoulder,ball);
  cylinder(spindle,m.black,[0,l/2,0],24,l);
  for(let j=0;j<7;j++)cylinder(spindle,j%3===0?m.bearing:m.under,[0,(j+.5)*l/7,0],29+2*Math.cos(j),l/9);
  ellipsoid(h,m.bearing,ball,[44,44,44]);
  const [cap,L]=linkage(h,'Spade shoulder',elbow,ball);
  shaft(cap,m.under,[0,0,0],[0,L-11,0],14,23);
  loft(cap,m.skin,[[9,14,29,9*s,0,.85],[36,19,35,11*s,0,.79],[81,22,43,15*s,0,.72],
    [L-52,27,53,15*s,-1,.8],[L-16,29,58,15*s,0],[L+36,27,53,11*s,0],[L+86,18,38,7*s,0],[L+132,6,19,2*s,0],[L+141,1.6,5,0,0]],null,40);
  const out=group(cap,'Shoulder bearing',[44*s,L-6,0],[0,s*1.571,0]);
  port(out,m,[0,0,0],43,m.bearing,'z',m.edge);
  ring(out,m.rim,[0,0,11],35,4.22,'z',36);
  cylinder(out,m.under,[0,0,13],26,8,'z');
  tube(cap,m.rim,[[s*41,L-33,0],[s*47,L,0],[s*41,L+44,0],[s*25,L+91,0],[s*11,L+125,0]],3);
  pivot(h,m,elbow,25,41,m.under,1);
  const [low,N]=linkage(h,'Forearm',elbow,wrist,[0,1,-.3]);
  shaft(low,m.under,[0,0,0],[0,N,0],14,12);
  cylinder(low,m.bearing,[0,34,0],21,38);
  loft(low,m.skin,[[44,21,15,0,9,.48],[56,33,25,0,8,.64],[111,42,27,0,10,.74],
    [N-66,36,22,0,8,.59],[N-38,26,16,0,5,.52],[N-20,18,12,0,6,.59]],null,30);
  pivot(low,m,[0,116,8],17,84,m.edge,0);
  const armMount=group(low,'Accessory mount',[0,86,-26],[-Math.PI/2,0,0]);
  const w=long?gun(armMount,m,c.weapon):null;
  // Folded state pulls the cannon rails close to the sleeve.
  if(w)w.position.set(0,c.weapon==='heavy'?17:3,fold?-24:0);
  if(!long||c.weapon!=='heavy') {
    const claw=group(low,'Grappler',[0,N,0],[0,0,s*-.07]);
    cylinder(claw,m.under,[0,20,0],17,52);
    box(claw,m.gun,[0,58,0],[43,53,26],1.84);
    for(let i=-1;i<=1;i++) {
      for(let j=0;j<3;j++) {
        box(claw,m.under,[i*14,95+23*j,j*j*2],[12-j,21,16-j],1.37,[j*.18,0,0]);
        cylinder(claw,m.black,[i*14,83+23*j,j*j*2],6,13,'x',6,12);
      }
    }
    bar(claw,m.under,[-13*s,46,0],[-45*s,81,6],14,16,1.75);
    bar(claw,m.bearing,[-45*s,81,6],[-42*s,111,11],13,14,1.88);
  } else {
    bar(low,m.under,[0,N,0],[0,N,-45],27,35,2,[0,1,0]);
  }
  return w;
}

export function aqua(g,m,c) {
  tooling(m,0xb8c5ca,0x72828d,0x343940,.49);
  m.beam=metal('Laser core',0xf3685c,.27,.2,0,0xff4b3d);
  m.beam.emissiveIntensity=2.8;
  m.rim=metal('Nickel edging',0xd1e8ec,.294,.48,.84);
  const compact=c.posture==='compact';
  thorax(g,m,compact);
  const helmet=head(g,m,compact);
  spine(g,m,compact);
  for(const s of sides)limb(g,m,s,compact);
  const weapon=arm(g,m,-1,c);
  arm(g,m,1,c);
  return {head:helmet,weapon};
}
