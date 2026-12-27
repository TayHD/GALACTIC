import {displayScale} from '../model/vehicleScale.js';
import {group,loft,sides} from '../model/geometry.js';
import {tooling,metal} from '../machines/hardware.js';
import {republicFinish,working} from './chassis.js';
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

  section(parent,m.edge,[[rampStation-5,106,41,52],[rampStation+33,136,37,59],
    [-179,141,16,58],[212,144,19,58],[274,139,18,56]]);
  troopBay(parent,m,c);
  tail(parent,m);
  keel(parent,m);
  cockpit(pod,m,c);

  return pod;
}

export function laat(root,m,c) {
  // Light ceramic fleet finish and the color breaks on the flight deck,
  // wing root, launch barrels and nose. Keep this stock local to the /i.
  republicFinish(tooling(m,0xd9d7cc,0xbebdb4,0x525556,.15));
  m.panel=metal('Republic red',0x78323d,.438,.224,1.23);
  m.oxide=metal('Red shell edge',0x55232d,.453,.303,1.09);
  m.trim=metal('Ceramic edges',0xe4e2d8,.418,.19,.92);
  m.olive=metal('Nose fairing',0x515539,.476,.142,1.14);
  m.exchanger=metal('Burnished exchanger',0x956f5e,.49,.535,1.14);
  // Service bays are a cooler grey than the fleet white around them.
  m.patch=metal('Grey service panel',0x8f918d,.47,.21,1.2);
  m.bolt=m.edge;
  m.warning=metal('Caution enamel',0xc97331,.49,.24,1.19);
  glazing(m);
  m.shield.color.setHex(0x151f25);
  m.shield.opacity=.455;
  m.hood.color.setHex(0x10181d);
  m.hood.opacity=.733;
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
  working(frame,'Hand grip','Access console','Threshold beam','Door hydraulics','Pilot station',
    'Vertical arch','Stiffening rib','Sight hood','Ball frame','Air data probe','Wing rocket');
  return {head,weapon:frame};
}
