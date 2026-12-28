import {gate,hangar} from './hall.js';
import {stands} from './perch.js';
import {round} from './solid.js';

// What stops a body, in the form of ../base/boxes.js.
const tower=()=>[[0,1.3,0,8.4,2.6,5.2],[0,1.3,0,5.2,2.6,8.4],[0,1.3,0,8.1,2.6,4.4,45],[0,1.3,0,4.4,2.6,8.1,45],
  // Braces: low at the ground plate, higher toward the neck.
  ...[45,135,225,315].map(a=>{const t=a*Math.PI/180;return [Math.sin(t)*5.6,.9,Math.cos(t)*5.6,3.1,1.8,2.2,a];}),
  [0,3.8,0,4.4,2.4,4.4],[0,5.6,0,3.4,1.4,3.4],
  // The bowl hangs over everyone's head. It stops shots and flyers.
  ...round(5.4,6.6,10.4)];
const hall=doors=>{
  const {half,high}=gate,list=[];
  for(const e of [-1,1])list.push([e*7.35,3.75,-.55,9.3,7.5,4.0]);
  list.push([0,(high+8)/2,-.4,2*half,8-high,2.6],[0,high/2,-2.6,2*half+.1,high,.2]);
  const {half:w,deep,high:top,back}=hangar;
  list.push([0,top/2,back-deep/2,2*w-.5,top,deep]);
  if(doors==='closed')list.push([0,high/2,.05,2*half+.1,high,.5]);
  return list;
};
const perch=()=>[...[0,45,90,135].map(a=>[0,1.0,0,3.8,2.0,1.6,a]),...[0,45,90,135].map(a=>[0,3.8,0,4.1,3.6,1.7,a]),...[0,45,90,135].map(a=>[0,6.7,0,6.1,2.4,2.55,a]),
  ...stands.map(([x])=>[Math.sign(x)*6.6,8.5,0,5.2,1.8,2.8])];
const shield=()=>[...[0,45,90,135].map(a=>[0,1.4,0,5.3,2.8,2.2,a]),[0,.32,0,6.0,.64,3.2],[0,.32,0,3.2,.64,6.0],[0,4.1,0,1.5,2.6,1.5],[0,6.4,0,.7,2.6,.7],...[-1,1].map(e=>[e*3.35,2.9,0,1.8,2.2,2.6])];
export const droidBoxes={
  sepTower:{one:tower()},
  sepHall:{open:hall('open'),closed:hall('closed')},
  sepPerch:{one:perch()},
  sepShield:{one:shield()}
};
