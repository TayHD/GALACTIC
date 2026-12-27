import {sides} from '../model/geometry.js';
import {chassisScale} from '../model/exportScale.js';
import {metal,tooling} from './hardware.js';
import {mountWeapon} from './droidWeapons.js';
import {bxHead,bxBody} from './bxBody.js';
import {bxArm,bxLeg} from './bxLimbs.js';
import {vibrosword,commandoShield} from './bxEquipment.js';

export function bxMaterials(m) {
  tooling(m,0x56565c,0x474850,0x34343a,.48);
  m.skin.roughness=.54; m.edge.roughness=.51;
  m.gun.roughness=.404; m.metal.roughness=.389;
  m.copper=metal('BX ball joint',0xb0693b,.374,.52,1.04);
}

export function bx(g,m,config) {
  bxMaterials(m);
  const top=bxHead(g,m);
  bxBody(g,m);
  for(const s of sides) bxLeg(g,m,s);
  const guard=config.offhand==='shield';
  const sword=config.weapon==='blade';
  // The long open stock passes inside the right elbow in a one-hand hold.
  const aim=guard?[0,config.weapon==='e5s'?-1.5:-1.26,.038]:[.05,-.391,-.226];
  const {weapon,left,right}=sword?vibrosword(g,m,guard):
    mountWeapon(g,m,config.weapon,guard?[-171,854,247]:[-64,805,176],aim,{
      single:guard,side:guard?1:-1,scale:chassisScale('b1')/chassisScale('bx')
    });
  bxArm(g,m,-1,right);
  bxArm(g,m,1,guard?commandoShield(g,m):sword?[175,596,75]:left,sword&&!guard);
  return {head:top,weapon};
}
