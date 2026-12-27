import {box,cylinder,group,loft,ring,sides,tau,tube,V} from '../model/geometry.js';
import {bar,metal} from './hardware.js';
import {digit} from './droidWeapons.js';

export const spacing=228;

export function staffMaterials(m) {
  m.arc=metal('Ionized plasma',0xaa26ff,.21,.17,0,0x8e1aff);
  m.arc.emissiveIntensity=3.4;
  m.spark=metal('Arc core',0xe3b9ff,.11,0,0,0xe2beff);
  m.spark.emissiveIntensity=4.4;
}

function discharge(g,m) {
  // Each branch terminates on both emitters. Keep a dark gap at
  // the shaft and an unlit tapered tip beyond the outer collar.
  const arc=group(g,'Arc discharge');
  for(let i=0;i<4;i++) {
    const points=[];
    for(let j=0;j<=16;j++) {
      const t=j/16,f=Math.sin(Math.PI*t);
      const a=t*4.64+i*tau/4+.35*Math.sin(i*36+j*4.3);
      const r=14+f*(17+9*Math.sin(t*21+i*3.7)+10*Math.sin(13.8*j+i*.71));
      points.push([Math.sin(a)*r,342+110*t+f*7*Math.sin(j*15),Math.cos(a)*r]);
    }
    tube(arc,m.arc,points,1.53,false,6);
    if(i%2===0)tube(arc,m.spark,points.map(([x,y,z])=>[x*1.04,y,z*1.04]),.91,false,6);
    for(const k of [5,11]){
      const [x,y,z]=points[k];
      tube(arc,m.arc,[points[k],[x*1.19,y-8,z*1.27],[x*1.29,y-7,z*1.39],points[k-2]],.92,false,6);
    }
  }
}

export function buildStaff(g,m,active) {
  const staff=group(g,'Electrostaff');
  const rod=group(staff,'Central shaft');
  cylinder(rod,m.gun,[0,0,0],10.47,690,'y',10.47,36);
  for(let i=0;i<6;i++) {
    const rib=group(rod,'Longitudinal rib',[0,0,0],[0,i*tau/6,0]);
    box(rib,m.bearing,[0,0,10.23],[3.1,660,1.26],.44);
  }
  for(const s of sides) {
    const e=group(staff,'Emitter',[0,0,0],[0,0,s<0?Math.PI:0]);
    const contact=group(e,'Electrode collar',[0,338,0]);
    cylinder(contact,m.bearing,[0,0,0],14.6,15);
    for(let i=0;i<10;i++) {
      const tab=group(contact,'Contact',[0,0,0],[0,tau*i/10,0]);
      box(tab,m.metal,[0,1,14.35],[3.8,12,3],.73);
    }
    for(const [y,r,l,mat] of [[176,11,6,m.under],[285,11,6,m.under],[320,12,9,m.metal],
      [400,10.5,117,m.metal],[458,15.8,9,m.bearing],[472,12,16,m.pin]]) {
      cylinder(e,mat,[0,y,0],r,l,'y',r,28);
    }
    for(const y of [317,324,345,423,453,467])ring(e,m.gun,[0,y,0],11.1,1.35,'y',26);
    loft(group(e,'Tapered ferrule'),m.metal,[[455,11],[462,15.2],[469,15],[480,11],
      [513,10.4],[551,8.5],[582,5.4],[584,4.3]],null,22);
    for(let i=0;i<6;i++){
      const tab=group(e,'Tip facet',[0,0,0],[0,tau*i/6,0]);
      bar(tab,m.gun,[0,466,14.6],[0,480,11],3.8,1.7,.44);
      bar(tab,m.bearing,[0,480,10.7],[0,573,6],2.74,1.5,.47);
    }
    if(active)discharge(e,m);
  }
  return staff;
}

function grip(g,m,s) {
  const hand=group(g,'Staff grip',[0,s*spacing,0],[0,s<0?.55:-.18,0]);
  box(hand,m.edge,[0,0,s<0?-17.68:-18.1],[36,51,14],3.1);
  bar(hand,m.bearing,[0,0,-21],[0,0,-39],24,33,2,[1,0,0]);
  for(const d of [-1,0,1]) {
    const y=d*16;
    digit(hand,m,[[s*11,y,-18.4],[s*17,y,-8],[s*17,y,8],[s*9,y,17],[-s*6,y,17]],5.05,m.edge);
  }
  digit(hand,m,[[-s*13,12,-20],[-s*17,9,-11],[-s*18,3,6],[-s*14,0,11]],5.21,m.edge);
  return V(0,0,-46).applyQuaternion(hand.quaternion).add(hand.position)
    .applyQuaternion(g.quaternion).add(g.position).toArray();
}

export function electrostaff(g,m,active) {
  const weapon=buildStaff(g,m,active);
  weapon.position.set(2,732,199);
  weapon.rotation.set(.045,-.082,-1.023);
  const wrists=sides.map(s=>grip(weapon,m,s));
  return {weapon,wrists};
}
