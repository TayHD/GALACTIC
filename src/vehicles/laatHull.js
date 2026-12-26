import {group,box,panel,cylinder,ellipsoid,ring,tube,sides} from '../model/geometry.js';
import {axial} from '../machines/hardware.js';

import {bowHalf,mount} from './laatShell.js';

function fairing(g,m) {
  const shroud=group(g,'Chin fairing',mount,[0,.617,0]);
  axial(shroud,m.under,[[-53,69],[-40,64],[-17,64],[-13,61]],60,null,false);
  cylinder(shroud,m.bearing,[0,0,-45],64,13,'z',64,40);
  ring(shroud,m.black,[0,0,-16],61,3.55,'z',48);
  ring(shroud,m.pin,[0,0,-12],62,1.16,'z',48);
  const ball=group(shroud,'Chin traverse',[0,0,0],[0,-.494,0]);
  const gun=group(ball,'Chin cannon');
  ellipsoid(gun,m.bearing,[0,0,0],[62,62,62],null,44);
  ring(gun,m.under,[0,0,23],57.91,1.6,'z',36);
  ring(gun,m.black,[0,0,46],41.72,1.9,'z',36);
  axial(gun,m.edge,[[56,19],[61,19],[66,14],[71,12],[80,9],[84,8]],32);
  cylinder(gun,m.under,[0,0,142],4.24,132,'z');
  for(const z of [85,96,119,124,156,182])cylinder(gun,m.pin,[0,0,z],6.4,4.6,'z');
  axial(gun,m.black,[[179,5],[195,5.6],[209,5.6],[209,4],[199,4]],18,null,false);
  for(let j=-1;j<=1;j++)box(gun,m.edge,[j*5,12,65],[2,5,13],.46);
}

export function nose(parent,m) {
  const part=group(parent,'Forward pressure hull');
  for(const s of sides) {
    const h=group(part,'Chine');h.scale.x=s;
    bowHalf(h,m);
    fairing(h,m);
  }
  const blade=group(part,'Nose splitter',[0,0,789]);
  panel(blade,m.olive,[[-10,26],[-12,108],[-11,198],[11,198],[12,108],[10,26]],13,2.6);
  for(const s of sides)tube(blade,m.edge,[[s*10,29,3],[s*13,129,6],[s*12,206,1]],1.82);
  box(blade,m.edge,[0,215,-4],[37,46,16],2.5);
  box(blade,m.under,[0,207,4],[23,31,9],2);
  for(let j=0;j<5;j++)box(blade,m.edge,[0,196+j*5,9],[21,2.43,4]);
  box(blade,m.bearing,[0,242,5],[66,12,9],2.2);
  box(blade,m.window,[0,242,11],[48,6,7],1.51);
  for(const s of sides) {
    cylinder(blade,m.pin,[s*29,236,10],4.26,23,'y',4.26,12);
    cylinder(blade,m.bearing,[s*26,159,9],2.13,29,'x',2.13,14);
  }
  return part;
}
