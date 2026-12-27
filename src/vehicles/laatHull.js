import {group,box,surface,cylinder,ellipsoid,ring,tube,sides,through,tau} from '../model/geometry.js';
import {axial,shaft} from '../machines/hardware.js';

import {bowHalf,mount} from './laatShell.js';

export function fairing(g,m,at=mount,reach=1,radius=1) {
  const shroud=group(g,'Chin fairing',at,[0,.617,0]);
  shroud.scale.setScalar(radius);
  axial(shroud,m.under,[[-53,69],[-40,64],[-17,64],[-13,61]],60,null,false);
  cylinder(shroud,m.bearing,[0,0,-45],64,13,'z',64,40);
  ring(shroud,m.black,[0,0,-16],61,3.55,'z',48);
  ring(shroud,m.pin,[0,0,-12],62,1.16,'z',48);
  // Stepped gimbal seat inside the returned skin. The rotating ball and
  // barrel move independently of this fixed ring.
  axial(shroud,m.bearing,[[-19,65],[-7,69],[3,70],[9,68],[10,65],[7,64.2]],60,null,false);
  ring(shroud,m.pin,[0,0,9],66,.76,'z',56);
  for(let i=0;i<20;i++) {
    const a=tau*i/20;
    cylinder(shroud,m.under,[67*Math.sin(a),67*Math.cos(a),9.6],1.25,2,'z',1.11,8);
  }
  const ball=group(shroud,'Chin traverse',[0,0,0],[0,-.494,0]);
  const gun=group(ball,'Chin cannon');
  ellipsoid(gun,m.bearing,[0,0,0],[62,62,62],null,44);
  ring(gun,m.under,[0,0,23],57.91,1.6,'z',36);
  ring(gun,m.black,[0,0,46],41.72,1.9,'z',36);
  axial(gun,m.edge,[[56,19],[61,19],[66,14],[71,12],[80,9],[84,8]],32);
  const bore=z=>76+(z-76)*reach;
  cylinder(gun,m.under,[0,0,bore(134)],4.24,116*reach,'z');
  for(const z of [85,96,119,124,156,172])cylinder(gun,m.pin,[0,0,bore(z)],6.4,4.6,'z');
  axial(gun,m.black,[[168,5],[179,5.6],[194,5.6],[194,4],[184,4]].map(([z,r])=>[bore(z),r]),18,null,false);
  for(let j=-1;j<=1;j++)box(gun,m.edge,[j*5,12,65],[2,5,13],.46);
  return {ball,gun};
}

export function nose(parent,m) {
  const part=group(parent,'Forward pressure hull');
  for(const s of sides) {
    const h=group(part,'Chine');h.scale.x=s;
    bowHalf(h,m);
    const {ball}=fairing(h,m,mount,2.05,.62);
    ball.rotation.y=-.617;
  }
  const blade=group(part,'Nose splitter',[0,0,682]);
  // Continue the keel radius up the centre of the bow. A straight
  // splitter would float over the plating below the chin guns.
  const point=(u,v)=>{
    const [y,z,w]=through([[2.2,-54,6],[4.6,-37,6],[12,-17,7],[26,-5,7],[47,2,8],
      [71,4,8],[103,4,8],[146,4,8],[211,5,10]],v);
    return [u*w,y,z-u*u*2.1];
  };
  surface(blade,m.bearing,12,48,(u,v)=>point(2*u-1,v));
  for(const s of sides) {
    tube(blade,m.edge,Array.from({length:40},(_,j)=>point(s,j/39)),1.88,false,7,1);
  }
  const visor=group(blade,'Telemetry block',[0,232,2]);
  visor.scale.setScalar(.72);
  box(visor,m.edge,[0,-4,1],[37,63,16],2.5);
  box(visor,m.under,[0,-25,7],[23,31,9],2);
  for(let j=0;j<5;j++)box(visor,m.edge,[0,-36+j*5,12],[21,2.43,4]);
  box(visor,m.bearing,[0,21,10],[66,12,9],2.2);
  box(visor,m.window,[0,21,15],[48,6,7],1.51);
  for(const s of sides) {
    cylinder(visor,m.pin,[s*29,18,14],4.26,19,'y',4.26,12);
    cylinder(blade,m.bearing,[s*12,159,2.8],1.73,14,'x',2.13,14);
    const sensor=group(visor,'Air data probe',[s*41,-3,0],[0,s*.125,0]);
    sensor.scale.z=.6;
    shaft(sensor,m.edge,[0,0,-19],[0,0,2],7,5);
    shaft(sensor,m.pin,[0,0,2],[0,0,37],3.4,2.9);
    cylinder(sensor,m.bearing,[0,0,12],4,3,'z',4,12);
    cylinder(sensor,m.black,[0,0,38],2.3,5,'z',2.3,12);
  }
  return part;
}
