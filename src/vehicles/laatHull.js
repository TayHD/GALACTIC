import {group,box,surface,cylinder,ellipsoid,ring,tube,sides,through,tau} from '../model/geometry.js';
import {axial,shaft} from '../machines/hardware.js';

import {bowHalf,mount} from './laatShell.js';

export function fairing(g,m,at=mount,reach=1) {
  const shroud=group(g,'Chin fairing',at,[0,.617,0]);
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
    fairing(h,m);
  }
  const blade=group(part,'Nose splitter',[0,0,789]);
  // Continue the keel radius up the centre of the bow. A straight
  // splitter would float over the plating below the chin guns.
  const point=(u,v)=>{
    const [y,z,w]=through([[13.5,-75,8],[14,-52,9],[18,-26,10],[25,-9,11],[44,1,11],
      [88,6,12],[133,7,13],[175,9,13],[217,9,14]],v);
    return [u*w,y,z-u*u*2.1];
  };
  surface(blade,m.olive,12,48,(u,v)=>point(2*u-1,v));
  for(const s of sides) {
    tube(blade,m.edge,Array.from({length:40},(_,j)=>point(s,j/39)),1.88,false,7,1);
  }
  box(blade,m.edge,[0,228,3],[37,63,16],2.5);
  box(blade,m.under,[0,207,9],[23,31,9],2);
  for(let j=0;j<5;j++)box(blade,m.edge,[0,196+j*5,14],[21,2.43,4]);
  box(blade,m.bearing,[0,253,12],[66,12,9],2.2);
  box(blade,m.window,[0,253,17],[48,6,7],1.51);
  for(const s of sides) {
    cylinder(blade,m.pin,[s*29,250,16],4.26,19,'y',4.26,12);
    cylinder(blade,m.bearing,[s*26,159,9],2.13,29,'x',2.13,14);
    const sensor=group(blade,'Air data probe',[s*41,229,2],[0,s*.125,0]);
    shaft(sensor,m.edge,[0,0,-19],[0,0,2],7,5);
    shaft(sensor,m.pin,[0,0,2],[0,0,37],3.4,2.9);
    cylinder(sensor,m.bearing,[0,0,12],4,3,'z',4,12);
    cylinder(sensor,m.black,[0,0,38],2.3,5,'z',2.3,12);
  }
  return part;
}
