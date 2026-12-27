import {group,box,cylinder,ring,sides} from '../model/geometry.js';
import {displayScale} from '../model/vehicleScale.js';
import {bar,strut,pivot} from '../machines/hardware.js';
import {chine,rivet} from './chassis.js';
import {flightFinish} from './flight.js';
import {bomberHull,bomberStern} from './btlHull.js';
import {bomberCabin} from './btlGlass.js';
import {bomberEngine} from './btlDrive.js';

export const bomberLift=137;
// All skids fold aft. A transverse pivot above the runner leaves the
// ram parallel to the foot when it is stored in its shallow channel.
function runner(g,m,c,s){
  const pivotY=-26;
  const h=group(g,'Runner mount',[162.5*s,pivotY,s?-193:269]);
  const legLength=85+pivotY-9;
  const fold=c.gear==='land'?0:Math.PI/2;
  pivot(h,m,[0,0,0],4.8,21,m.bearing,1);
  for(const d of sides)box(h,m.under,[d*10,2,0],[3,12,13],.93);
  const arm=group(h,'Runner arm',[0,0,0],[fold,0,0]);
  strut(arm,m,[0,0,0],[0,-legLength,0],3.51,.48,m.edge);
  ring(arm,m.black,[0,-15,0],3.72,.61);
  for(const d of sides){
    bar(arm,m.under,[d*4.33,0,1],[d*4.33,-legLength,-1],2.61,3.4,.51);
    bar(arm,m.bearing,[d*4.33,-legLength*.15,1],[d*4.33,-legLength*.39,-9],1.72,2.34,.44);
    bar(arm,m.bearing,[d*4.33,-legLength*.39,-9],[d*4.33,-legLength*.76,0],1.72,2.34,.44);
    rivet(arm,m,[d*5,-legLength*.39,-9],1.9,'x');
  }
  const skid=group(arm,'Bomber pad',[0,-legLength,0],[-fold,0,0]);
  cylinder(skid,m.under,[0,0,0],2.74,17,'x');
  chine(skid,m.edge,[[-31,0,-8.4,-5.6,5,.87,.87],[-22,0,-9,-5,9,1,1],[0,0,-9,-4,10,2,2],
    [24,0,-9,-6,8,1,1],[32,0,-6,-3,7,1,1]]);
  box(skid,m.black,[0,-8,0],[16,2,44],.61);
  for(const d of sides) {
    bar(skid,m.bearing,[d*7,-6,-18],[d*7,0,0],2,2.78,.41);
    bar(skid,m.bearing,[d*7,0,0],[d*7,-6,17],2,2.78,.41);
  }
}

export function btlb(root,m,c) {
  flightFinish(m);
  m.panel.color.setHex(0xb68941);
  m.panel.metalness=.197;
  m.panel.roughness=.537;
  m.panel.name='Ochre enamel';
  m.oxide.color.setHex(0x845e32);
  m.oxide.name='Ochre edge';
  m.hood.color.setHex(0x28303a);
  m.hood.opacity=.795;
  const display=1.96;
  const frame=group(root,'BTL-B',[0,c.gear==='land'?0:bomberLift,0]);
  frame.scale.setScalar(display);
  // 952 plan units over the 23.8 m working envelope.
  displayScale(root,.025,display,frame.position.toArray());
  const body=group(frame,'Bomber',[0,85,0]);
  bomberHull(body,m);
  bomberStern(body,m);
  const head=bomberCabin(body,m,c);
  for(const s of sides) {
    const p=group(body,'Y-wing bank');
    p.scale.x=s;
    bomberEngine(p,m,c);
  }
  for(const s of [0,...sides])runner(body,m,c,s);
  return {head,weapon:body.getObjectByName('Forward blaster')};
}
