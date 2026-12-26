import {group,loft,tube,patch,sides} from '../model/geometry.js';
import {tooling,metal} from '../machines/hardware.js';
import {republicFinish} from './chassis.js';
import {launcher,tail,keel} from './laatDrive.js';
import {liftingPlane} from './laatWing.js';
import {glazing,outrigger} from './laatSystems.js';
import {cockpit} from './laatCockpit.js';
import {nose} from './laatHull.js';
import {troopBay} from './laatBay.js';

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
  // Tapering dorsal truss over the bay.
  section(parent,m.skin,[[-678,96,337,512],[-584,118,337,551],[-435,128,337,579],
    [-196,134,337,582],[-96,134,337,567],[0,132,337,544],[131,124,337,498],[217,103,337,469]]);
  section(parent,m.edge,[[-532,132,29,52],[-516,142,23,59],
    [212,153,19,58],[289,149,18,56]]);
  troopBay(parent,m,c);
  tail(parent,m);
  keel(parent,m);
  cockpit(pod,m,c);
  for(const s of sides) {
    const h=group(parent,'Dorsal transition');h.scale.x=s;
    patch(h,m.skin,[
      [[0,558,-24],[74,553,-24],[114,519,-24],[130,475,-24],[133,414,-24]],
      [[0,535,91],[72,523,96],[105,504,105],[126,453,116],[134,401,127]],
      [[0,489,207],[64,480,207],[90,458,230],[117,415,286],[132,373,322]],
      [[0,448,278],[54,448,278],[63,439,300],[113,364,359],[121,350,373]]
    ],.42,12);
    for(const t of [.3,.63]) {
      tube(h,m.edge,[[t*104,559,-11],[t*103,529,96],[t*89,485,207],[t*79,450,277]],1.34);
    }
  }
  return pod;
}

export function laat(root,m,c) {
  republicFinish(tooling(m,0xd1d3cb,0xb1b4b1,0x575a5a,.19));
  m.olive=metal('Nose fairing',0x828154,.49,.31,1);
  glazing(m);
  const frame=group(root,'LAAT/i',[0,67,0]);
  frame.scale.setScalar(.967);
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
