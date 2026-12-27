import {Quaternion,Vector3} from 'three';
import {group,box,cylinder,ellipsoid} from '../model/geometry.js';
import {linkage,bar} from './hardware.js';
import {commandWeapon,handleRake} from './commandWeapon.js';

function finger(hand,m,points,mat,r=6.6,pin='y') {
  const digit=group(hand,'Finger');
  for(let i=0;i<3;i++){
    const from=points[i],to=points[i+1];
    const axis=pin==='y'?[0,1,0]:[0,0,1];
    const [joint,sz]=linkage(digit,'Finger link',from,to,axis);
    const thickness=r-i*.42;
    box(joint,mat,[0,sz*.51,0],[thickness*2,sz-1.62,thickness*2.22],1.18);
    // Each pin is part of its outgoing link. Its axis is local Z.
    cylinder(joint,m.black,[0,0,0],r*.94,r*2.32,'z',r*.94,16);
    cylinder(joint,m.alloy,[0,0,0],r*.51,r*2.42,'z',r*.51,10);
  }
}

export function freeHand(g,m,s,wrist,point) {
  const h=group(g,'Manipulator',wrist,point?[-.074,.43,0]:[1.318,0,s*.062]);
  const mat=point?m.under:m.edge;
  box(h,mat,[0,0,25],[24,56,51],2.09);
  box(h,m.under,[9*s,0,25],[12,43,37],1.7);
  box(h,m.edge,[14*s,0,26],[4,29,29],.84);
  cylinder(h,m.gun,[15*s,0,27],10,6,'x',10,8);
  for(let i=1;i>=-1;i--) {
    const y=19*i;
    const straight=point&&i===1;
    const points=[[0,y,46],[s*(straight?1:-7),y,74],[s*(straight?2:point?-31:-20),y,straight?96:point?75:91],
      [s*(straight?3:point?-47:-34),y,straight?117:point?57:95]];
    finger(h,m,points,mat);
  }
  finger(h,m,[[-s*6,20,15],[-s*26,26,28],[-s*36,20,44],[-s*34,12,59]],mat,6.12,'z');
  return h;
}

export function equippedHand(g,m,wrist,config) {
  const staff=config.weapon==='staff';
  const weapon=commandWeapon(g,m,config);
  const hand=group(g,'Manipulator');
  const pitch=staff?.08:-.04;
  hand.rotation.set(pitch,staff?-1.31:config.machine==='tactical'?-2.23:-1.76,staff?.145:handleRake-.037,'YXZ');
  const coupling=new Vector3(-41,0,15);
  hand.position.fromArray(wrist).sub(coupling.applyQuaternion(hand.quaternion));
  weapon.position.copy(hand.position);
  const q=new Quaternion().setFromAxisAngle(new Vector3(0,0,1),staff?Math.PI/2:-handleRake);
  weapon.quaternion.copy(hand.quaternion).multiply(q);
  box(hand,m.edge,[-4,0,staff?16.88:17.36],[35,51,12],2.37);
  box(hand,m.under,[-6,0,23.25],[21,36,3],1.22);
  bar(hand,m.bearing,[-15,0,18],[-33,0,15],19,31,2,[0,1,0]);
  ellipsoid(hand,m.gun,[-30,0,15],[10,13,10],undefined,20);
  for(let i=1;i>=-1;i--){
    const y=i*16;
    if(!staff&&i===1) {
      finger(hand,m,[[8,y,18],[26,y,18],[31,y+1,10],[31,y+1,-5]],m.edge,5.13);
    } else {
      finger(hand,m,[[8,y,18],[20,y,12],[20,y,-13],[2,y,-19]],m.edge,5.31);
    }
  }
  finger(hand,m,[[-14,9,18],[-20,14,5],[-19,11,-12],[-10,9,-19]],m.edge,5.19);
  return weapon;
}
