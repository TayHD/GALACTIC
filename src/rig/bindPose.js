import {group,loft,ellipsoid,ring,box,span,clamp,V} from '../model/geometry.js';
import {formed} from '../machines/sheet.js';
import {basis,landmark,digits} from './mannequin.js';

const side=s=>s===1?'_l':'_r';

function glove(root,m,s,rc) {
  const end=side(s);
  const at=key=>landmark(key+end);
  const wrist=at('hand');
  const knuckles=at('middle_01').lerp(at('ring_01'),.48);
  const across=at('index_01').sub(at('pinky_01')).normalize();
  const g=group(root,s===1?'Left glove':'Right glove');
  const [palm,h]=span(g,'Palm',wrist.toArray(),knuckles.toArray(),across.toArray());
  palm.scale.x=-s;
  loft(palm,m.glove,[[-7,16,21],[0,17,22],[11,16,23],[h*.57,14,26],[h-4,12,27],
    [h+2,10,24],[h+6,6,19],[h+7,2,13]],null,30);
  // The shield covers the back of the hand and stops short of the cuff.
  const plate=group(palm,'Dorsal glove plate',[15,h*.48,0],[0,Math.PI/2,.067]);
  const bow=(x,y,z)=>[x,y,z-x*x*.0085-y*y*.004];
  formed(plate,m.armor,[[-20,-9],[-16,-13],[17,-13],[21,-9],[26,2],[24,15],[16,23],[-16,22],[-24,14],[-25,3]],
    5.4,bow,[0,0,0],null,6);
  formed(plate,m.edging,[[-13,-7],[14,-7],[18,1],[12,14],[-12,14],[-17,1]],2.2,bow,[0,0,3.4],null,5);
  if(rc) {
    box(plate,m.edging,[0,0,2.5],[31,15,4.6],1.25);
    box(plate,m.gun,[0,0,5.1],[22,3,1.2],.4);
  }
  // Heel of the thumb. The local -X side of the palm faces the grip.
  ellipsoid(palm,m.glove,[-9,h*.36,14],[10,19,11],[.32,0,0],16);
  const dorsal=V(-s,0,0).applyQuaternion(palm.quaternion).toArray();
  // The finger centers are the actual metacarpal and phalanx landmarks.
  // Rounded ends overlap at the pivots when a hand pose closes.
  for(const digit of digits) {
    const thumb=digit==='thumb';
    const names=(thumb?['01','02','03']:['metacarpal','01','02','03']).map(k=>digit+'_'+k+end);
    const points=names.map(landmark);
    const r=(thumb?7.7:digit==='pinky'?5.95:6.95)*(m.bulk??1);
    points.push(points.at(-1).clone().add(V(s*(thumb?13.5:11),0,0).applyQuaternion(basis(names.at(-1)))));
    for(let i=0;i<names.length;i++) {
      const from=points[i],to=points[i+1];
      const [piece,len]=span(g,'Glove segment',from.toArray(),to.toArray(),dorsal);
      piece.userData.joint=names[i];
      const thick=i===0;
      const cap=r*(thick?1.22:i===names.length-1?.87:1);
      // Local +Z is the back of the finger. The underside carries a soft pad
      // between two joints, and the back stays flat.
      loft(piece,m.glove,[[-1,cap*.86,cap*.89],[1,cap,cap],[len*.24,cap*.95,cap*.93],
        [len*.52,cap*.93,cap*.9],[len*.8,cap*.95,cap*.91],[len-1,cap*.93,cap*.92],[len,cap*.84,cap*.84]],
        ([x,y,z],{c})=>[x,y,z-cap*(c<0?.17:-.03)*Math.sin(Math.PI*clamp(y/len))],16);
      if(!thick&&i<names.length-1)
        box(piece,m.gasket,[0,len*.52,cap*.84],[cap*1.12,len*.56,cap*.4],1.1);
      ellipsoid(piece,m.glove,[0,0,0],[cap,cap,cap],null,14);
      if(i===names.length-1)ellipsoid(piece,m.glove,[0,len-.7,0],[cap*.94,cap,cap*.94],null,14);
      if(!thick)ring(piece,m.gasket,[0,2,0],cap*.985,.63,'y',16);
    }
  }
}

export const bindPose={
  arm(s) {
    const suffix=side(s);
    return {shoulder:landmark('upperarm'+suffix),elbow:landmark('lowerarm'+suffix),wrist:landmark('hand'+suffix)};
  },
  leg(s) {
    // Legs are constructed on mirrored parents in positive local X.
    const knee=landmark('calf'+side(s)),foot=landmark('foot'+side(s));
    knee.x*=s;
    foot.x*=s;
    return {knee,foot};
  },
  glove
};
