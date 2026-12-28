import {gate,hangar} from './hall.js';
import {stapRow} from './staps.js';
import {crateSizes,crateStack} from './stores.js';
import {half,shuttle} from './shuttle.js';
import {lander,wingAt,wings} from './lander.js';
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
const crates=()=>crateStack.map(([form,x,y,z,a])=>{const [w,h,d]=crateSizes[form]??[1.2,.9,1.0];return [x,y+h/2,z,w,h,d,a*180/Math.PI];});
const crate=form=>{const [w,h,d]=crateSizes[form];return [[0,h/2,0,w,h,d]];};
// The ship stands on two legs. The way between them stays free. Spine and
// wings hang above 28 m: they stop shots and flyers, and shade the ground.
const ship=()=>{
  const list=[],{deck,rampTop,back}=lander;
  for(const e of [-1,1]) {
    list.push([e*17.2,8,-2,17.2,16,70],[e*27.3,5,44,3,10,40,e*15.5]);
    for(const [i,[z,w,y,h]] of [[60,42,43,15.5],[-61,46,46,17]].entries()) {
      list.push([e*(i?40:45),y+.6,z,i?36:42,h,w]);
      // The wing in three lengths, since it sinks and thins out.
      for(const [a,b] of [[.2,.45],[.45,.72],[.72,.985]]) {
        const p=(v,k,up)=>wingAt(wings[i],1,v,k,up),hi=p(a,0,1)[1],low=p(Math.min(b,.87),0,-1)[1],f=p(a,.5,1)[2],r=p(a,-.5,1)[2];
        const x0=p(a,0,1)[0],x1=p(b,0,1)[0];list.push([e*(x0+x1)/2,(hi+low)/2,(f+r)/2,x1-x0,hi-low,f-r]);
      }
    }
  }
  list.push([0,8,back-6,20,16,11.4],[0,deck/2,(rampTop+back)/2,17.6,deck,rampTop-back]);
  list.push([0,27,3,46,18,66],[0,45,0,46,19,190],[0,45,87.3,60,20,34.6],[0,55,62,36,10,52]);
  return list;
};
// Three boxes make the hexagon of the deck, with a body on every corner post.
const landed=deck=>{
  const list=[],up=deck?shuttle.top-.02:0,rad=Math.PI/180,[long,wide]=shuttle.deck;
  if(deck) {
    for(const yaw of [30,-30])list.push([0,shuttle.top/2,0,long/2,shuttle.top,wide,yaw]);
    list.push([0,shuttle.top/2,0,wide,shuttle.top,long/2]);
    for(let i=0;i<6;i++)list.push([11.55*Math.sin(i*60*rad),.74,11.55*Math.cos(i*60*rad),.8,1.48,.8,i*60]);
  }
  for(const [x,y,z,w,h,d,yaw=0] of [
    [0,1.6,-2.7,3.9,1.8,8.1],[0,2.85,-2.7,5.8,1.5,8.1],[0,2.6,2.9,5.2,1.9,3.4],[0,3.75,-2.4,8.4,1.2,9.5],[0,3.75,4.3,6.2,1.2,3.9],
    [0,5,2.8,4.4,1.3,3.4],[0,4.8,-.2,2.2,1,3.4],[0,8,-4.2,.9,7,4.2],[0,.8,4.6,2.1,1.5,2.4]
  ])list.push([x,y+up,z,w,h,d,yaw]);
  for(const e of [1,-1])for(const [z,turn] of [[2.9,.42],[-5.1,-.3]]) {
    const a=e*(Math.PI/2-turn),r=2.05;
    list.push([e*(half(z)-.5)+r*Math.sin(a),1.7+up,z+r*Math.cos(a),.5,3.4,.9,a/rad]);
  }
  return list;
};
const parked=row=>row.flatMap(([x,yaw])=>{const a=yaw*180/Math.PI;return [[x,.95,-.1,.8,1.7,.75,a],[x,2,-.05,.55,.55,1.5,a]];});
export const droidBoxes={
  // One body per STAP: the keel with the footrests, and the head above it.
  sepStaps:{one:parked([[0,0,0]]),row:parked(stapRow)},
  sepShuttle:{tiled:landed(true),none:landed(false)},
  sepLander:{one:ship()},
  // The projector is knee-high. A body walks round it, a shot passes over.
  sepHologram:{one:[[0,.24,0,1.1,.48,1.1]]},
  sepCrate:{stack:crates(),cube:crate('cube'),long:crate('long'),flat:crate('flat')},
  sepTower:{one:tower()},
  sepHall:{open:hall('open'),closed:hall('closed')},
  sepPerch:{one:perch()},
  sepShield:{one:shield()}
};
