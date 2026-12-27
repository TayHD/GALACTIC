import {group,box,cylinder,ring,sides} from '../model/geometry.js';
import {displayScale} from '../model/vehicleScale.js';
import {bar,barrel,shaft,pivot,strut} from '../machines/hardware.js';
import {chine,flange} from './chassis.js';
import {flightFinish} from './flight.js';
import {arcPlane} from './arcWing.js';
import {arcEngine} from './arcDrive.js';
import {arcHull} from './arcHull.js';

export function gearAngles(rear) {
  const pad=rear?-.099:.436;
  return {pad,link:pad+(rear?-1:1)*Math.PI/2};
}
// An offset trunnion above each skid leaves room for the shock body
// when it folds parallel to the pad. The prow recess follows its rake.
function gear(g,m,c,s) {
  const rear=!!s;
  const [x,y,z]=rear?[s*33,157,-149]:[0,115,600];
  const {link,pad:inclination}=gearAngles(rear);
  const angle=c.gear==='land'?0:link;
  const socket=group(g,rear?'Main gear bay':'Nose gear bay',[x,y,z]);
  for(const d of sides)box(socket,m.under,[d*21,10,0],[6,45,38],2.23);
  pivot(socket,m,[0,0,0],10.5,42,m.bearing,1);
  const h=group(socket,'Gear hinge',[0,0,0],[angle,0,0]);
  const length=y-27;
  strut(h,m,[0,0,0],[0,-length,0],8.24,.42,m.edge);
  ring(h,m.black,[0,-length*.5,0],9.1,1.78);
  const dir=rear?1:-1;
  for(const d of sides) {
    shaft(h,m.bearing,[12*d,0,0],[12*d,-length,0],2.86);
    bar(h,m.under,[11*d,-length+33,0],[11*d,-length,-dir*11],4.4,5.7,1.33);
  }
  bar(h,m.bearing,[0,0,0],[0,0,-dir*20],11,9,1.66);
  bar(h,m.bearing,[0,-length,0],[0,-length,-dir*11],10,9,1.31);
  strut(h,m,[0,0,-dir*20],[0,-length,-dir*11],3.86,.61,m.bearing);
  const pin=group(h,'Landing skid',[0,-length,0],[angle===0?0:inclination-angle,0,0]);
  cylinder(pin,m.bearing,[0,0,0],7,38,'x');
  const shoe=group(pin,'Shoe',[0,-18,0]);
  const front=rear?152:91,aft=rear?-129:-78;
  chine(shoe,m.edge,[[aft,0,-7,-4,11,1,1],[aft+27,0,-9,-2,19,2,1],[0,0,-9,1,21,4,2],
    [front-23,0,-9,-3,19,2,2],[front,0,rear?-8:2,rear?-4:7,13,1,1]]);
  box(shoe,m.under,[0,-8,1],[36,2,rear?162:81],.46);
  for(const d of sides) {
    bar(shoe,m.bearing,[d*15,-4,-41],[d*16,18,-4],4,7,1.33);
    bar(shoe,m.bearing,[d*16,18,-4],[d*15,-4,41],4,7,1.33);
  }
}
function tailGun(g,m,c,upper) {
  const base=group(g,upper?'Dorsal gun base':'Ventral gun base',upper?[0,382,-499]:[0,331,-558],[0,Math.PI,0]);
  const sign=upper?1:-1;
  if(upper) {
    cylinder(base,m.edge,[0,-11,0],33,24,'y',37,36);
    ring(base,m.bearing,[0,-3,0],33,1.63);
    for(const s of sides)box(base,m.bearing,[s*34,-12,0],[5,12,29],2.4);
  }
  flange(base,m,[0,sign*8,0],34,19,upper?'y':'-y',m.bearing);
  const turret=group(base,'Rear traverse',[0,sign*17,0],[0,c.turret==='turn'?(upper?.614:-.412):0,0]);
  cylinder(turret,m.edge,[0,0,0],29,19);
  for(const s of sides) {
    bar(turret,m.skin,[s*19,0,-7],[s*18,sign*23,10],9.4,18,2.29);
    cylinder(turret,m.under,[s*19,sign*20,12],11,11,'x');
    cylinder(turret,m.trim,[s*27,sign*20,12],8,6,'x');
  }
  const gun=group(turret,'Rear cannon',[0,sign*20,12],[upper?-.073:.015,0,0]);
  box(gun,m.bearing,[0,0,21],[28,24,87],2.46);
  cylinder(gun,m.edge,[0,0,38],16,43,'z');
  cylinder(gun,m.bearing,[0,0,66],12,31,'z');
  barrel(gun,m,[0,0,68],upper?159:101,5.7,m.bearing,1.37);
  for(const z of [54,67,73])ring(gun,m.alloy,[0,0,z],13,1.83,'z');
  box(gun,m.window,[0,11,34],[18,6,31],.85);
  cylinder(gun,m.under,[0,16,48],4,28,'z');
  return gun;
}

export function arc170(root,m,c) {
  flightFinish(m);
  const display=.836;
  const offset=c.gear==='land'?0:116;
  const frame=group(root,'ARC-170',[0,offset,0]);
  frame.scale.setScalar(display);
  displayScale(root,.01,display,frame.position.toArray());
  const head=arcHull(frame,m,c);
  for(const s of sides){
    const bank=group(frame,'Fighter bank');
    bank.scale.x=s;
    arcEngine(bank,m,c);
    arcPlane(bank,m,c);
  }
  for(const leg of [0,...sides])gear(frame,m,c,leg);
  const weapon=tailGun(frame,m,c,true);
  tailGun(frame,m,c,false);
  return {head,weapon};
}
