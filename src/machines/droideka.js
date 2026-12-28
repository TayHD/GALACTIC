import {blasterArm,sniperMount} from './destroyerArms.js';
import {group,panel,ellipsoid,loft,box,cylinder,ring,tube,sides,clamp,mix,tau,surface,V,through} from '../model/geometry.js';
import {port,linkage,pivot,bar,strut,shaft,axial,vent,barrel,tooling,metal} from './hardware.js';
import {destroyerBase} from './destroyerBase.js';
import {destroyerTop,cowl} from './destroyerShell.js';

export function droideka(g,m,config) {
  const fold=config.posture==='roll';
  const sniper=config.machine==='ddkSniper';
  m.fine=true;
  tooling(m,0x919298,0x696971,0x484245,.65);
  m.copper=metal('Bronzium shell',0x965942,.34,.62,1.21);
  destroyerBase(g,m,fold);
  cowl(g,m,fold,sniper);
  const head=destroyerTop(g,m,fold,sniper);
  let weapon;
  if(sniper) weapon=sniperMount(g,m,config.armor==='open');
  else for(const s of sides) weapon=blasterArm(g,m,s,fold);
  return {head,weapon};
}
