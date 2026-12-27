import {group,panel,ellipsoid,loft,box,cylinder,ring,tube,sides,clamp,mix,tau,surface,V} from '../model/geometry.js';
import {port,linkage,pivot,bar,strut,shaft,rimmed} from './hardware.js';

function generator(g,m,s) {
  const h=group(g,'Deflector array',[s*137,98,-104],[-.262,s*.27,-s*.064]);
  h.scale.x=s;
  const frame=[[-26,-54],[-31,76],[32,119],[88,87],[116,58],[114,2],[37,-59]];
  const warp=(x,y,z)=>[x,y,z-x*x*.00182];
  // Thin perforated plate with a dark backing sheet.
  panel(h,m.under,frame,8,2,[0,0,9],null,warp);
  panel(h,m.copper,frame,11,2.11,[0,0,22],null,warp);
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
  for(const s of sides) {
    cast([[25,-12],[len*.52,1],[len-12,-10],[len-12,12],[len*.67,39],[len*.42,47],[len*.22,41],[26,31]],4,1.68,m.under,s*25);
    cast([[34,-4],[len*.62,8],[len-32,3],[len-36,14],[len*.6,35],[len*.35,38],[32,23]],2,1.34,m.skin,s*28);
  }
  cast([[23,47],[len*.21,64],[len*.41,69],[len*.69,61],[len-13,36],[len*.76,61],[len*.47,81],[len*.38,82]],11,1.56,m.skin);
  const hip=pivot(upper,m,[0,0,0],45,72,m.edge,0);
  for(const s of sides)rimmed(hip,m,s*38,45);
  pivot(upper,m,[0,len,0],31,73,m.skin,1);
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
  loft(hub,m.under,[[74,142,118],[101,124,111],[113,120,105],[159,93,91]],null,44);
  box(hub,m.edge,[0,105,48],[174,65,122],3);
  box(hub,m.under,[0,110,110],[121,47,9],1.83);
  box(hub,m.skin,[0,116,116],[93,31,6],1.83);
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
