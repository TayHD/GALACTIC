import {group,panel,box,cylinder,ring,sides,mix,surface,V} from '../model/geometry.js';
import {bar,metal,tooling} from './hardware.js';
import {mountWeapon,handle} from './droidWeapons.js';
import {bxHead,bxBody} from './bxBody.js';
import {bxArm,bxLeg} from './bxLimbs.js';

function blade(g,m,guard=false) {
  const h=group(g,'Vibrosword',guard?[-176,697,155]:[-116,730,193],guard?[.425,.054,.488]:[.135,-.106,-.882]);
  cylinder(h,m.stock,[0,0,0],12,151);
  for(let j=0;j<12;j++) ring(h,m.edge,[0,-55+10*j,0],12.49,1.81,'y',20);
  cylinder(h,m.metal,[0,-69,0],16,17);
  cylinder(h,m.bearing,[0,67,0],19,18);
  panel(h,m.gun,[[-42,62],[-19,62],[8,53],[45,67],[34,81],[-40,78]],32,2.21);
  const shape=[[-19,74],[13,74],[16,101],[31,109],[17,443],[-17,489],[-28,469],[-16,428]];
  panel(h,m.pin,shape,7,1.44);
  panel(h,m.gun,[[-19,74],[9,74],[13,109],[22,114],[9,438],[-19,481],[-27,469],[-15,427]],10,1.24);
  for(const s of sides) {
    const blade=group(h,'Fuller',[0,0,s*6.16]);
    panel(blade,m.edge,[[-6,101],[11,127],[1,415],[-12,453]],1.22,.34);
    for(let i=0;i<6;i++) box(blade,m.under,[0,154+i*36,s*1.08],[12,3.8,1.57],.61,[0,0,.52]);
  }
  handle(h,m,[0,0,0]);
  return {weapon:h,right:V(-32,0,17).applyQuaternion(h.quaternion).add(h.position).toArray()};
}

function shield(g,m) {
  // Citadel shield. Six transparent faces rise to a shallow boss at
  // the gripper. The diagonal braces terminate on the hexagonal rim.
  const h=group(g,'Deflector shield',[214,675,245],[.092,.809,-.204]);
  const rim=[[-64,405,0],[64,405,0],[165,0,0],[64,-405,0],[-64,-405,0],[-165,0,0]];
  const inner=[[-31,39,82],[31,39,82],[54,0,82],[31,-39,82],[-31,-39,82],[-54,0,82]];
  const shell=metal('Amber energy field',0xeabc60,.41,.14,.016,0xf3a438);
  shell.emissiveIntensity=.71;
  shell.transparent=true; shell.opacity=.455; shell.depthWrite=false;
  const interpolate=(a,b,t)=>a.map((x,i)=>mix(x,b[i],t));
  for(let i=0;i<6;i++) {
    const j=(i+1)%6;
    const p=rim[i],q=rim[j],a=inner[i],b=inner[j];
    surface(h,shell,3,5,(u,v)=>interpolate(interpolate(p,q,u),interpolate(a,b,u),v));
    bar(h,m.gun,p,q,14,16,2);
    bar(h,m.bearing,a,b,14,17,1.85);
    bar(h,m.black,p,a,10,10,1.6);
    const f=i%3===0?m.bearing:m.under;
    bar(h,f,[p[0],p[1],8],[q[0],q[1],8],9,3,1.15);
    const pin=group(h,'Frame fastener',p);
    cylinder(pin,m.gun,[0,0,0],8,18,'z',8,8);
    cylinder(pin,m.pin,[0,0,9],3.7,2,'z',3.7,8);
  }
  for(const s of sides) {
    bar(h,m.under,[s*34,0,2],[s*50,0,81],17,19,1.9,[0,1,0]);
    bar(h,m.bearing,[s*39,0,-44],[s*39,0,9],19,19,2,[0,1,0]);
  }
  box(h,m.gun,[0,0,-36],[92,18,21],1.73);
  box(h,m.skin,[0,0,-44],[48,43,46],2.4);
  for(let j=-1;j<2;j++)box(h,m.edge,[j*16,9,-30],[12,35,25],1.48);
  box(h,m.gun,[0,0,4],[77,29,26],2.12);
  box(h,m.black,[0,0,52],[65,21,74],2.3);
  box(h,m.edge,[0,0,85],[88,19,11],1.77);
  box(h,m.amber,[0,0,91],[64,6,2],.88);
  return V(0,0,-67).applyQuaternion(h.quaternion).add(h.position).toArray();
}

export function bx(g,m,config) {
  tooling(m,0x56565c,0x474850,0x34343a,.48);
  m.skin.roughness=.54; m.edge.roughness=.51;
  m.gun.roughness=.404; m.metal.roughness=.389;
  m.copper=metal('BX ball joint',0xb0693b,.374,.52,1.04);
  const top=bxHead(g,m);
  bxBody(g,m);
  for(const s of sides) bxLeg(g,m,s);
  const guard=config.offhand==='shield';
  const sword=config.weapon==='blade';
  // The long open stock passes inside the right elbow in a one-hand hold.
  const aim=guard?[0,config.weapon==='e5s'?-1.5:-1.26,.038]:[.05,-.391,-.226];
  const {weapon,left,right}=sword?blade(g,m,guard):
    mountWeapon(g,m,config.weapon,guard?[-171,854,247]:[-64,805,176],aim,guard);
  bxArm(g,m,-1,right);
  bxArm(g,m,1,guard?shield(g,m):sword?[175,596,75]:left,sword&&!guard);
  return {head:top,weapon};
}
