import {group,box,panel,loft,cylinder,ellipsoid,ring,tube,sides,tau,through,surface,mix} from '../model/geometry.js';
import {bar,barrel,shaft,axial,strut,port,tooling,metal,vent,pivot,mast} from '../machines/hardware.js';
import {rivet,fasteners,flange,chine,republicFinish} from './chassis.js';
import {plating} from './panels.js';
import {controls} from './cloneCrew.js';

// CK-6 dimensions taken in a common grid from the front, top, rear
// and side elevations of the Orto Plutonia Freeco design.
function nacelle(g,m,s,power){
  const h=group(g,'Outboard turbine',[s*72,54,-79]);
  h.scale.x=s;
  const rows=[[-48,11],[-45,14],[-31,16],[-7,17],[13,17],[25,16.5],[32,15],[37,12],[39,10],[38,8.2],[31,7]];
  const shell=(u,v)=>{
    const [z,r]=through(rows,v,.616);
    return [Math.cos(u*tau)*r,Math.sin(u*tau)*r,z];
  };
  surface(h,m.skin,48,42,shell,{wrap:true,caps:true});
  const skin=plating(h,shell);
  for(const v of [.14,.243,.431,.614])skin.line(m.edge,.084,v,.919,v,.07,.244,30);
  for(const u of [0,.5]) {
    const line=(a,b,v,t)=>skin.tile(m.panel,u+a,u+b,v,t,.283,5,17);
    for(const [a,b] of u===0?[[0,.025],[.975,1]]:[[-.025,.025]]){
      line(a,b,.105,.328);line(a,b,.447,.67);
    }
  }
  const badge=group(h,'Trim',[17.16,0,-4],[0,Math.PI/2,0]);
  panel(badge,m.panel,[[0,-4.7],[6,-2.4],[6,2.4],[0,4.7],[-6,2.4],[-6,-2.4]],.42);
  for(const y of [-1.42,1.42])box(badge,m.trim,[0,y,.31],[8,1,.46]);
  for(const d of sides) {
    const fin=group(h,'Inlet vane',[0,d*7,31],[0,0,d===1?0:Math.PI]);
    panel(fin,m.edge,[[5,8],[-4,8],[-12,5],[-19,-2],[-5,-2],[8,1]],.69,.33,[0,0,0],[0,Math.PI*.5,0]);
    bar(fin,m.skin,[0,6,-8],[0,0,17],1.73,2.11,.31);
  }
  cylinder(h,m.black,[0,0,32],9,2,'z');
  for(let j=-2;j<=2;j++)box(h,m.bearing,[j*2.51,0,33],[1,13-1.13*Math.abs(j),1.2]);
  ring(h,m.edge,[0,0,39],9,.84,'z',29);
  axial(h,m.under,[[-51,9],[-47,12],[-41,14]],27);
  port(h,m,[0,0,-53],10,power?m.jet:m.gun,'-z',m.bearing);
  ring(h,m.gun,[0,0,-56.74],3.1,.621,'z',24);
  cylinder(h,m.bearing,[0,0,-57],1.91,1.8,'z',1.27,16);
  ring(h,m.gun,[0,0,-49],11.7,.82,'z');
  for(let j=0;j<4;j++){
    const q=group(h,'Exhaust baffle',[0,0,-46],[0,0,j*Math.PI/2]);
    box(q,m.bearing,[0,12,0],[8,1.8,14],.3,[-.211,0,0]);
  }
  return h;
}

function tail(g,m,c){
  const h=group(g,'Tail plane');
  const shell=axial(h,m.skin,[[-122,6,4,0,54],[-108,14,9,0,56],[-91,21,16,0,57],[-73,25,26,0,57],[-62,27,34,0,56],[-46,28,41,0,54]],52);
  axial(h,m.edge,[[-168,3,1,0,54],[-163,12,3,0,54],[-155,19,4,0,54],[-117,33,6,0,54],[-92,33,8,0,54],[-64,30,8,0,54]],42);
  for(const s of sides){
    const side=group(h,'Aerofoil');side.scale.x=s;
    const foil=(u,v)=>{
      const [x,back,front,y]=through([[2,-168,-52,4],[12,-164,-47,6],[34,-142,-41,7],[52,-118,-55,5],[68,-104,-67,5.3]],u);
      return [x,54+y*Math.sin(v*3.14)**.546,mix(front,back,v)];
    };
    surface(side,m.skin,40,28,foil);
    surface(side,m.edge,40,28,(u,v)=>{const [x,y,z]=foil(u,v);return[x,108-y,z]},{reverse:true});
    const wing=plating(side,foil);
    wing.tile(m.panel,.665,.777,.052,.963,.48,8,24);
    wing.tile(m.panel,.804,.852,.053,.962,.55,4,24);
    wing.line(m.edge,.431,.057,.431,.971,.14,.244,15);
    for(const u of [.619,.907]){
      for(let i=0;i<9;i++)rivet(wing.at('Clamp',u,.132+i*.094,.163),m,[0,0,0],.484,'z',m.under);
    }
    tube(side,m.edge,Array.from({length:16},(_,j)=>foil(j/15,.002)),1.22);
    tube(side,m.under,Array.from({length:16},(_,j)=>foil(j/15,.999)),.86);
    bar(side,m.edge,[15,43,-38],[67,52,-76],9,8,1.33,[0,1,0]);
    bar(side,m.under,[15,46,-44],[59,51,-97],4.5,6,1.02,[0,1,0]);
    nacelle(h,m,s,c.drive==='active');
  }
  return h;
}

function cockpit(g,m,c){
  const h=group(g,'Cockpit');
  const sections=[[-46,28,54,13],[-38,28,48,12],[-28,28,44,11],[-12,27.7,43,11],[7,27,46,11],[16,26,43,11],[26,25,28,11],[37,24,17,11],[46,22,15,11],[58,21,16,11]];
  const boat=(u,v)=>{
    const [z,w,r,b]=through(sections,v);
    const a=(u-.5)*Math.PI;
    return [w*Math.sin(a),r-(r-b)*Math.cos(a)**.663,z];
  };
  surface(h,m.under,34,40,boat,{reverse:false});
  surface(h,m.bearing,34,40,(u,v)=>{const [x,y,z]=boat(u,v);return [.93*x,y+2,z]},{reverse:true});
  const shell=plating(h,boat);
  shell.tile(m.skin,0,1,0,.981,.94,46,42);
  for(const d of [0,1]){
    const points=Array.from({length:28},(_,j)=>boat(d,j/27));
    tube(h,m.edge,points,1.34);
    tube(h,m.under,points.map(([x,y,z])=>[x*.936,y+1,z]),1.15);
  }
  // A rear pressure bulkhead and a second, smaller insert support the seat.
  axial(h,m.skin,[[-57,27,38,0,54],[-46,28,41,0,54],[-44,27,40,0,54]],46);
  axial(h,m.under,[[-45,26,39,0,54],[-42,26,39,0,54]],48);
  axial(h,m.bearing,[[-43,24,36,0,54],[-41,24,36,0,54]],48);
  box(h,m.gun,[0,18,-7],[28,11,38],2.4);
  box(h,m.seat,[0,24,-7],[31,8,33],3.87);
  const pad=group(h,'Heated support',[0,46,-33],[-.302,0,0]);
  box(pad,m.under,[0,0,0],[34,49,9],4.42);
  box(pad,m.seat,[0,.4,3],[31,46,8],4.25);
  for(const y of [-16,-6,4,14])box(pad,m.under,[0,y,6.84],[24,.48,.36]);
  const pilot=group(h,'Cold weather pilot');
  pilot.scale.setScalar(.193);
  controls(pilot,m,c,{position:[0,163,-96],scale:.457,lean:-.148,look:-.081,grip:[113,193,252],
    knee:[103,-15,199],foot:[112,-199,378],rake:-.307,toe:.042},[0,238,144]);
  for(const s of sides) {
    box(h,m.bearing,[s*11,17,22],[10,3,19],1.13,[-.154,0,0]);
    cylinder(h,m.under,[s*13,23,29],2.87,9,'x',2.46,18);
  }
  for(const d of sides) {
    box(h,m.bearing,[d*20.6,21,37],[3.88,17.61,21],.826);
    vent(h,m,[d*22.7,24,38],14,7,3,[0,d*Math.PI/2,Math.PI*.5],m.edge);
  }
  const board=group(h,'Instruments',[0,47,31],[-.535,0,0]);
  box(board,m.bearing,[0,0,0],[27,15,14],2.51);
  box(board,m.black,[0,0,-7],[24,11,3],.843);
  port(board,m,[0,.26,-9],4,m.glowDial,'-z',m.edge);
  for(const d of sides)box(board,m.glowDial,[d*8.16,.63,-9],[5,1.9,.5]);
  return h;
}

function canopy(g,m,c){
  if(c.canopy==='off')return;
  pivot(g,m,[0,32,58],2.94,43,m.edge,1);
  const hinge=group(g,'Canopy hinge',[0,32,58],[c.canopy==='up'?.858:0,0,0]);
  const h=group(hinge,'Canopy',[0,-32,-58]);
  for(const d of sides) {
    bar(h,m.edge,[d*20,32,58],[d*21,17,58],2.6,3.21,.31);
    bar(h,m.trim,[d*21,17,58],[d*14,16,58],2.4,2.51,.31);
  }
  const rows=[[-44,27,55,95],[-38,28,49,95],[-28,28,45,94],[-12,28,44,92],[7,27,47,87],
    [16,26,44,83],[26,25,29,79],[37,24,19,72],[46,22,17,67],[58,21,17,59]];
  const shape=(u,v)=>{
    const [z,r,y,top]=through(rows,v);
    const a=(u-.5)*Math.PI;
    return [r*Math.sin(-a),y+(top-y)*Math.cos(a)**.786,z];
  };
  surface(h,m.glass,58,54,shape);
  const trim=plating(h,shape);
  for(const end of [0,1]){
    const pts=Array.from({length:32},(_,i)=>shape(end,i/31));
    tube(h,m.gun,pts,1.07);
    const rim=Array.from({length:33},(_,i)=>shape(i/32,end));
    tube(h,m.edge,rim,1.34);
    trim.tile(m.trim,0,1,end?.993:.0,end?1:.009,.64,40,3);
  }
  // Seal the windscreen around the projecting instrument hood.
  surface(h,m.glass,43,8,(u,v)=>{
    const [x,y,z]=shape(1-u,1);
    return [x,mix(16.59,y,v),z];
  });
}
function cowling(g,m){
  const h=group(g,'Nose');
  const profile=[[58,16,58,13],[72,14.7,55,11],[93,14,52,12],[113,14,48,10],
    [133,14,44,9],[149,13.7,39,9],[158,12,34,11],[164,10,27,14],[169,7,21,18]];
  const sweep=(u,v)=>{
    const [z,r,y,b]=through(profile,v);
    const a=(u-.5)*2.35;
    const rise=Math.cos(a)**.446;
    return [-r*Math.sin(a)/.923,y-(1-rise)*(y-b)*.694,z];
  };
  surface(h,m.skin,28,39,sweep);
  const top=plating(h,sweep);
  top.tile(m.panel,.276,.721,.038,.988,.473,22,38);
  top.tile(m.trim,.464,.521,.036,.989,.624,6,32);
  top.tile(m.skin,.251,.753,.087,.218,.65,13,8);
  const badge=top.at('Hull badge',.5,.155,.8);
  cylinder(badge,m.panel,[0,0,0],5.96,.831,'z',5.66,6);
  for(const x of [-1.5,1.5])box(badge,m.trim,[x,0,.55],[1.37,7,.4]);
  axial(h,m.gun,[[47,13,16,0,32],[57,18,17,0,32],[65,15,13,0,29],[116,13,9,0,22],[132,8,8,0,23]],32);
  for(const z of [58,64,73,88,103])cylinder(h,m.bearing,[0,26,z],z<75?16:13,3,'z');
  for(const d of sides){
    const side=group(h,'Side light');side.scale.x=d;
    const wall=(u,v)=>{
      const [z,r,y,b]=through(profile,u);
      const [x,high]=sweep(0,u);
      const cut=Math.min(1,Math.max(0,(z-104)/10));
      const offset=(1-cut)*.46*(y-b);
      return [x*(.871+.129*Math.sin(v*Math.PI/2)),mix(b+offset,high,v),z];
    };
    surface(side,m.skin,43,16,wall,{reverse:true});
    const wing=plating(side,(u,v)=>wall(1-u,v));
    wing.tile(m.trim,.189,.379,.062,.943,.411,14,8);
    axial(side,m.edge,[[121,1,1,12,21],[135,5,4,13,21],[148,7,6,14,21],[154,6,5,13,21]],22);
    port(side,m,[14,21,153],4.94,m.glowDial,'z',m.bearing);
    const cylinderBay=group(side,'Exposed regulator',[12,23,88]);
    cylinder(cylinderBay,m.bearing,[0,0,0],6.36,42,'z');
    for(const dz of [-17,15])cylinder(cylinderBay,m.under,[0,0,dz],7.6,4.3,'z');
    for(const y of [-2.6,1.62,4.21])box(cylinderBay,m.under,[5,y,0],[2,1.37,28]);
    const liner=(u,v)=>{
      const [x,y,z]=wall(u,0);return [x*v,y,z];
    };
    surface(side,m.skin,48,5,liner,{reverse:true});
  }
  for(const v of [0,1]){
    const end=(u,t)=>{
      const [x,y,z]=sweep(1-u,v);
      return [x*(.871+.129*t),mix(profile[v?8:0][3],y,t),z];
    };
    surface(h,m.edge,24,6,end,{reverse:!v});
  }
  chine(h,m.skin,[[21,0,38,52,8,2,4],[34,0,32,57,13,4,4],[57,0,27,56,15,2,3]]);
  axial(h,m.edge,[[55,19,23,0,35,.418],[59,18,21,0,35,.44]],35);
  tube(h,m.edge,[[-13,14,57],[-17,19,57],[-17,44,57],[-13,54,57],[0,59,57],[13,54,57],[17,44,57],[17,19,57],[13,14,57]],2);
  return h;
}
function runners(g,m,c){
  for(const s of sides){
    const rail=group(g,'Twin front runners');rail.scale.x=s;
    const y=c.skid==='land'?2:9;
    const ski=group(rail,'Ski',[19,y,76]);
    panel(ski,m.bearing,[[11,-1],[-4,-1],[-11,0],[-19,3],[-21,5],[-10,2],[9,2]],9,.71,[0,0,0],[0,Math.PI/2,0]);
    const k=[19,16,83];
    bar(rail,m.bearing,[12,27,71],k,4,4,.61);
    bar(rail,m.bearing,k,[19,y+2,74],3,4,.53);
    strut(rail,m,[13,31,63],[20,16,82],1.62,.34,m.edge);
    pivot(rail,m,k,3.42,6,m.edge,1);
    if(c.skid==='land'){
      bar(rail,m.bearing,[11,16,-22],[18,3,-27],3,5,.65);
      box(rail,m.under,[18,1.81,-28],[11,3,26],.97);
    }
  }
}
export function freeco(g,m,c) {
  republicFinish(tooling(m,0xbdbeba,0x83858a,0x564949,.312));
  m.glass=metal('Canopy glass',0xa3ccdc,.111,.31,.074);
  m.glass.opacity=.169;m.glass.transparent=true;m.glass.depthWrite=false;
  m.glowDial=metal('Instrument light',0x84eff8,.215,.28,.108,0x258fad);
  m.jet=metal('Ion exhaust',0xfeac61,.242,.26,.058,0xff7714);
  m.seat=metal('Padded seat',0x754b42,.637,.14,1.16);
  const h=group(g,'Freeco',[0,c.skid==='land'?0:113,0]);
  h.scale.setScalar(5.68);
  tail(h,m,c);canopy(h,m,c);runners(h,m,c);
  return {head:cockpit(h,m,c),weapon:cowling(h,m)};
}
