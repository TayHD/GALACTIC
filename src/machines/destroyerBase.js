import {group,panel,ellipsoid,loft,box,cylinder,ring,tube,sides,clamp,mix,tau,surface,V} from '../model/geometry.js';
import {bolts,lead,port,linkage,pivot,bar,strut,shaft,rimmed} from './hardware.js';

import {groove,raised,studs} from '../model/plates.js';

// Longitude about the drive axis and latitude toward each side.
const orb=(a,l,d=0)=>[(159+d)*Math.sin(l),(149+d)*Math.cos(l)*Math.cos(a),(159+d)*Math.cos(l)*Math.sin(a)];

function generator(g,m,s) {
  const h=group(g,'Deflector array',[s*137,98,-104],[-.262,s*.27,-s*.064]);
  h.scale.x=s;
  const frame=[[-26,-54],[-31,76],[32,119],[88,87],[116,58],[114,2],[37,-59]];
  const warp=(x,y,z)=>[x,y,z-x*x*.00182];
  // Thin perforated plate with a dark backing sheet.
  panel(h,m.under,frame,8,2,[0,0,9],null,warp);
  panel(h,m.copper,frame,11,2.11,[0,0,22],null,warp);
  for(const [x,y] of [[-19,-44],[-23,72],[32,107],[80,79],[103,56],[104,6],[36,-49]])
    cylinder(h,m.graphite,[x,y,29.4-x*x*.00182],2.3,1.8,'z',2,8);
  for(let i=0;i<3;i++) {
    for(let j=0;j<3;j++) {
      if(i===2&&j===0) continue;
      const x=4+33*i,y=-15+40*j;
      const aperture=group(h,'Emitter',[x,y,31-x*x*.00182],[0,.00364*x,0]);
      cylinder(aperture,m.under,[0,0,0],12.6,7,'z',12.6,22);
      cylinder(aperture,m.black,[0,0,3.25],9,2.2,'z',9,20);
      ring(aperture,m.copper,[0,0,3.6],11,1.8,'z',22);
    }
  }
  // One bent stay carries it from the crown of the sphere.
  box(h,m.edge,[18,14,-6],[34,86,16],2.2);
  box(h,m.bearing,[46,10,-3],[60,20,12],2);
  for(const y of [-18,46])cylinder(h,m.under,[18,y,-15],7,6,'z',7,16);
}

// The three outriggers have the same socket, arched casting, hinge and
// blade in both forms. Only the joint angles and attachment points change.
function claw(g,m,a,b,c,guide) {
  const [upper,len]=linkage(g,'Coxa',a,b,guide);
  const link=group(upper,'Curved spar');
  // Deep at the hip, one smooth arch, slim at the ankle.
  const outline=[[4,-30],[27,-35],[len*.2,-30],[len*.34,-18],[len*.48,-10],[len*.62,-9],[len*.76,-13],[len-20,-21],
    [len+7,-13],[len+8,25],[len-14,31],[len*.8,44],[len*.67,56],[len*.54,64],[len*.4,69],[len*.26,69],[len*.13,61],[17,49]];
  // Local XY profile mapped to length (+Y) and height (+Z).
  const cast=(shape,d,bev,mat,x=0)=>panel(link,mat,shape,d,bev,[x,0,0],null,(u,v,w)=>[w,u,v]);
  cast(outline,48,2.81,m.edge);
  // Side joints, screws along both rails and a hydraulic line underneath.
  for(const s of sides) {
    const at=(v,z,x=29.8)=>[s*x,v,z];
    tube(link,m.gasket,[at(len*.27,28),at(len*.42,37),at(len*.6,31),at(len*.74,21)],.9,false,5,2);
    for(const [v,z] of [[.27,-2],[.42,8],[.58,13],[.74,9],[.3,47],[.5,52],[.7,40]])
      cylinder(link,m.graphite,[s*28,len*v,z],2.4,2.4,'x',2.4,8);
    lead(link,m,[[s*11,30,-37],[s*12,len*.32,-24],[s*12,len*.6,-15],[s*10,len-34,-23]],4);
  }
  for(const v of [.3,.52])box(link,m.bearing,[0,len*v,v<.4?-22:-14],[34,9,9],1.6);
  for(const v of [.32,.5,.66])cylinder(link,m.graphite,[0,len*v,[84,87,75][[.32,.5,.66].indexOf(v)]-(v===.32?9:v===.66?6:5)],2.6,3,'z',2.3,8);
  for(const s of sides) {
    cast([[25,-12],[len*.52,1],[len-12,-10],[len-12,12],[len*.67,39],[len*.42,47],[len*.22,41],[26,31]],4,1.68,m.under,s*25);
    cast([[34,-4],[len*.62,8],[len-32,3],[len-36,14],[len*.6,35],[len*.35,38],[32,23]],2,1.34,m.skin,s*28);
  }
  cast([[23,47],[len*.21,64],[len*.41,69],[len*.69,61],[len-13,36],[len*.76,61],[len*.47,81],[len*.38,82]],11,1.56,m.skin);
  const hip=pivot(upper,m,[0,0,0],45,72,m.edge,0);
  for(const s of sides)rimmed(hip,m,s*38,45);
  pivot(upper,m,[0,len,0],31,73,m.skin,1);
  for(const s of sides) {
    bolts(upper,m,s*40.8,37.4,10,2.4);
    bolts(upper,m,s*38.4,20.5,6,2.1,[len,0]);
  }
  const [shin,h]=linkage(g,'Talon',b,c,guide);
  shin.userData.tip=c;
  // The y-axis points down, so project the outward direction to Z.
  strut(shin,m,[0,17,-2],[0,h*.518,0],12,.55,m.bearing);
  for(const s of sides) {
    bar(shin,m.edge,[s*19,6,0],[s*19,59,0],14,31,2.23);
  }
  loft(shin,m.skin,[[46,25,32,0,-1,.3],[56,25,34,0,1,.32],[75,20,33,0,10,.37],
    [h*.58,16,29,0,19,.41],[h-28,12,19,0,11,.51],[h-7,10,14,0,2,.61],[h,9,11,0,0,.63]],null,28);
  tube(shin,m.edge,[[0,72,41],[0,h*.6,48],[0,h-28,30],[0,h-5,13]],2.99,false,8);
  box(shin,m.under,[0,52,-1],[53,11,70],2.42);
  // Collar screws, wear joints and the return line of the ankle ram.
  for(const s of sides) {
    for(const z of [-24,0,24])cylinder(shin,m.graphite,[s*26.8,52,z],2.4,1.8,'x',2.4,8);
    lead(shin,m,[[s*9,8,-19],[s*10,28,-27],[s*9,46,-25]],3.4);
  }
  tube(shin,m.gasket,[[-17.6,92,-17],[-17.6,92,8],[-12.3,92,39],[0,92,43.6],[12.3,92,39],[17.6,92,8],[17.6,92,-17]],.9,false,5,1);
  // A dark inset follows the concave edge behind each ground spike.
  for(const s of sides)panel(shin,m.under,[[63,-21],[74,-21],[h*.56,-3],[h-31,-2],
    [h-16,6],[h-39,12],[h*.54,13],[80,-3]],3,1.1,[0,0,0],null,
    (u,v,w)=>[w+s*(21.7-11*(u-60)/(h-60)),u,v]);
}

// The leg seats in a turned cup on the drive sphere. A flange, gaiter and
// yoke step out from the casting to the hip bearing.
function collar(axle,m,skin,length) {
  const ringed=(y,h,r,r2,mat)=>cylinder(axle,mat,[0,y+h/2,0],r,h,'y',r2,32);
  ringed(skin-14,20,56,52,m.under);
  ringed(skin+4,8,51,48,m.edge);
  ringed(skin+11,3,45,45,m.black);
  ringed(skin+14,Math.max(8,length-skin-20),45,40,m.edge);
  for(let i=0;i<8;i++) {
    const a=(i+.5)*tau/8;
    cylinder(axle,m.bearing,[Math.sin(a)*47,skin+7,Math.cos(a)*47],3.4,10,'y',3.4,8);
  }
}

export function destroyerBase(g,m,fold) {
  const center=fold?[0,411,-205]:[0,350,-20];
  const hub=group(g,'Drive sphere',center);
  hub.scale.set(.85,.88,.85);
  ellipsoid(hub,m.copper,[0,0,0],[159,149,159],null,56);
  // The sphere is spun in halves and closed by riveted segments.
  for(const s of sides) {
    for(const l of [.32,.74])groove(hub,m,orb,t=>[t*tau,s*l],40,.95);
    for(let i=0;i<6;i++) {
      const a=i*tau/6+.25;
      groove(hub,m,orb,t=>[a,s*(.33+.4*t)],6,.95);
      studs(hub,m,orb,[[a+.1,s*.4],[a+.1,s*.66],[a-.1,s*.4],[a-.1,s*.66]],2.3,[.03,.03]);
    }
    for(const a of [Math.PI*.5+.52,Math.PI*1.5-.3])
      raised(hub,m.copper,(u,l,d)=>orb(s>0?u:-u,s*l,d),s>0?[a-.3,a+.3]:[-a-.3,-a+.3],[.4,.67],{height:2.4,nu:6,nv:4,bevel:.12,cut:.14});
  }
  const band=group(hub,'Index band',[0,0,0],[0,0,Math.PI/2]);
  cylinder(band,m.under,[0,0,0],160,42,'y',160,54);
  band.scale.x=.94;
  for(let i=0;i<33;i++) {
    const rim=group(band,'Tooth',[0,0,0],[0,i*tau/33,0]);
    box(rim,m.edge,[0,0,161],[17,31,5.5],1.74);
  }
  for(const s of sides) {
    const panelGroup=group(hub,'Axle',[s*129,0,-2]);
    cylinder(panelGroup,m.under,[0,0,0],80,23,'x');
    cylinder(panelGroup,m.copper,[s*12,0,0],74,18,'x');
    port(panelGroup,m,[s*23,0,0],47,m.bearing,s>0?'x':'-x',m.under);
    generator(hub,m,s);
    bar(hub,m.under,[s*66,108,-44],[s*182,117,-119],31,44,2.24);
  }
  ring(hub,m.under,[0,-5,0],159,2.42,'y');
  // The neck seats on a round lip that stands clear of the sphere.
  loft(hub,m.under,[[97,122.5,122.5],[103,122.5,121],[113,118,105],[159,93,91]],null,44);
  box(hub,m.edge,[0,105,48],[174,65,122],3);
  box(hub,m.under,[0,110,110],[121,47,9],1.83);
  box(hub,m.skin,[0,116,116],[93,31,6],1.83);
  for(const s of sides) {
    for(const y of [104,128])cylinder(hub,m.graphite,[s*41,y,119.4],2.2,1.8,'z',2,8);
    for(const y of [88,132])cylinder(hub,m.graphite,[s*76,y,109.4],2.6,2,'z',2.3,8);
    lead(hub,m,[[s*70,116,104],[s*84,132,82],[s*78,150,42],[s*60,164,10]],4.6);
  }
  for(let i=0;i<5;i++)box(hub,m.under,[-22+i*11,116,119.4],[5,18,1.4],.5);
  for(let i=0;i<3;i++) {
    const a=i===0?Math.PI:i===1?-Math.PI/3:Math.PI/3;
    const x=Math.sin(a),z=Math.cos(a);
    if(!fold) {
      const c=[x*436,1.88,z*436-20];
      const knee=[x*472,217,z*472-20];
      const socket=[x*188,346,z*188-20];
      collar(shaft(g,m.edge,[x*99,346,z*99-20],socket,36),m,33,89);
      claw(g,m,socket,knee,c,[x,0,z]);
    } else {
      const q=i===0?0:i===1?-1:1;
      const socket=[q*119,337-q*q*6,-268];
      // Center the curved bearing surface under the roll axis. Leave
      // space above the outer claws for the stowed blaster muzzles.
      const knee=[q*161,66.9+25*q*q,-120];
      const toe=[q*110,39.9+30*q*q,91];
      collar(shaft(g,m.edge,[q*81,372,-219],socket,36),m,18,72);
      claw(g,m,socket,knee,toe,[0,-1,-1]);
    }
  }
  return hub;
}
