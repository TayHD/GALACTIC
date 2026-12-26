import {displayScale} from '../model/vehicleScale.js';
import {group,loft,sides} from '../model/geometry.js';
import {tooling,metal} from '../machines/hardware.js';
import {republicFinish} from './chassis.js';
import {launcher,tail,keel} from './laatDrive.js';
import {liftingPlane} from './laatWing.js';
import {glazing,outrigger} from './laatSystems.js';
import {cockpit} from './laatCockpit.js';
import {nose} from './laatHull.js';
import {troopBay,rampStation,hoverHeight} from './laatBay.js';

// Centimeter stations. +Z points forward. Split the keel and roof at
// the bay so that the cargo compartment is really open on both sides.
function section(g,mat,rows) {
  const part=group(g,'Hull skin',[0,0,0],[Math.PI/2,0,0]);
  return loft(part,mat,rows.map(([z,width,bottom,top,p=.63])=>
    [z,width,(top-bottom)/2,0,-(bottom+top)/2,p]),undefined,72);
}

function airframe(root,m,c) {
  const parent=group(root,'Fuselage');
  const pod=nose(parent,m);

  section(parent,m.edge,[[rampStation-5,106,29,52],[rampStation+33,142,23,59],
    [212,153,19,58],[289,149,18,56]]);
  troopBay(parent,m,c);
  tail(parent,m);
  keel(parent,m);
  cockpit(pod,m,c);

  return pod;
}

export function laat(root,m,c) {
  republicFinish(tooling(m,0xd1d3cb,0xb1b4b1,0x575a5a,.19));
  m.olive=metal('Nose fairing',0x828154,.49,.31,1);
  glazing(m);
  const frame=group(root,'LAAT/i',[0,hoverHeight*.967,0]);
  frame.scale.setScalar(.967);
  displayScale(root,.01,frame.scale.x,frame.position.toArray());
  m.deck=metal('Non-slip deck',0x565956,.72,.27,1);
  m.cabinLight=metal('Cabin lamp',0xf0f3ff,.42,.18,0,0xcde9ff);
  const head=airframe(frame,m,c);
  for(const s of sides) {
    const bank=group(frame,'Outboard station');bank.scale.x=s;
    liftingPlane(bank,m,c);
    launcher(bank,m);
    if(c.pods==='four')outrigger(bank,m);
  }
  return {head,weapon:frame};
}
