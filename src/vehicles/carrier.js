import {group} from '../model/geometry.js';
import {metal,tooling} from '../machines/hardware.js';
import {carrierHull} from './carrierHull.js';
import {carrierPilots} from './carrierPilots.js';
import {carrierRack} from './carrierRack.js';

export function carrier(g,m,c) {
  tooling(m,0x98774e,0x705138,0x473933,.33);
  m.plate=metal('Rack alloy',0x656a71,.423,.62,1.14);
  m.insert=metal('Rack liner',0x78513c,.499,.44,1.29);
  m.light=metal('Floodlight lens',0xe3d5ae,.218,.29,.09,0xdec082);
  const body=group(g,'Platoon attack craft');
  carrierHull(body,m);
  const head=carrierPilots(body,m,c);
  const weapon=c.load==='clear'?null:carrierRack(body,m,c);
  return {head,weapon};
}
