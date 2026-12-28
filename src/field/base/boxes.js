import {domePitch,domeSets} from './domes.js';
import {arch,archSpans,hoopAt} from './arch.js';
import {blockHeight,blockSets,modulePitch,passage,passageX} from './barracks.js';
import {frameHigh,frameSets,wallRun} from './street.js';
import {dockSize} from './works.js';
import {hutArm,padPost,padSizes} from './yard.js';
import {towerRadius,towerSizes} from './tower.js';

// What stops a body, in metres: the middle, full sizes and a turn in degrees
// about Y. +Z is the front and Y starts at the ground. Knee-high parts, lamps
// and soft edges a person can brush past have none.
const tower=s=>[0,45,90,135].map(yaw=>[0,5.4*s,0,2*towerRadius*s+.1,10.8*s,2*towerRadius*s*.4142,yaw]);
const domes=set=>{
  const [nx,nz]=domeSets[set],w=nx*domePitch,d=nz*domePitch,front=d/2+1.1;
  const list=[[0,1.2,0,w+1.4,2.4,d+1.4],[0,2.85,0,w-1.6,.9,d-1.6]];
  for(let i=0;i<nx;i+=2)list.push([(i-(nx-1)/2)*domePitch,1.2,front+.35,3,2.4,1.1]);
  return list;
};
// The passage stays free, so a squad can walk through the block.
const barracks=set=>{
  const [nx,nz]=blockSets[set],W=nx*modulePitch+.4,D=nz*modulePitch+.4,x=passageX(nx),h=passage.half,top=blockHeight;
  const block=(a,b,y,t)=>[(a+b)/2,(y+t)/2,0,b-a,t-y,D];
  return [block(-W/2,x-h,0,top),block(x+h,W/2,0,top),block(x-h,x+h,passage.high,top)];
};
// Stacked steps follow the hoop. The space below it is free.
const hoop=span=>{
  const {thick,rise,deep,sill}=arch,s=archSpans[span],top=s.high+thick/2+rise,list=[];
  // Distance of the inner or outer line from the middle at height Y.
  const at=(d,y)=>{let last=hoopAt(s,0,d);for(let i=1;i<=400;i++){const p=hoopAt(s,i/400*Math.PI/2,d);if(p[1]>=y-rise)return last[0]+(p[0]-last[0])*Math.max(0,(y-rise-last[1])/(p[1]-last[1]||1));last=p;}return 0;};
  const steps=[1.1,3.1,4.6,6.05,7.3,8.3,...span==='wide'?[9.1]:[]];
  for(const e of [-1,1]) {
    list.push([e*s.half,.55,0,sill,1.1,4.4]);
    for(let i=1;i<steps.length;i++){const a=steps[i-1],b=steps[i],lo=at(-thick/2,b),hi=at(thick/2,a);list.push([e*(lo+hi)/2,(a+b)/2,0,hi-lo,b-a,deep]);}
  }
  const low=steps.at(-1);list.push([0,(low+top)/2,0,2*at(thick/2,low),top-low,deep]);
  return list;
};
// The pad itself is a floor 0.3 m high. Only its service post stops a body.
const pad=size=>{const r=padSizes[size]+padPost.out;return [[Math.sin(padPost.turn)*r,1.2,Math.cos(padPost.turn)*r,.9,2.4,.7,padPost.turn*180/Math.PI]];};
// The hut and the pedestals always stand. The last box is the arm when down.
const hut=arm=>{
  const [x,y,z]=hutArm.pivot,l=hutArm.length;
  return [[0,1.5,0,3.7,3,3.7],[x-.1,.65,z,1.4,1.3,.8],[x+l-.15,.55,z,.5,1.1,.5],...arm==='closed'?[[x+l/2,y,z,l,.3,.3]]:[]];
};
const frame=set=>{const w=frameSets[set];return [...[-1,1].map(e=>[e*(w/2+1.1),4.5,0,2.6,9,3]),[0,frameHigh+.5,0,w,.8,1]];};
// The floor of the dock is no box. Its posts and stores are.
const dock=()=>{
  const [w,d]=dockSize,list=[];
  for(const x of [-1,1])for(const z of [.35-d/2,d/2-1.55])list.push([x*(w/2-.5),2.05,z,.5,4.1,.5]);
  list.push([0,4.2,-.62,w,.6,5]);
  list.push([-3.65,1.2,-2,1.6,1.8,1.2],[-2.05,.75,-2.05,1.3,.9,1.1],[3.55,.9,-2,1.8,1.2,1.2],[3.9,.7,-.6,1.2,.8,1.2]);
  list.push([-3.75,.75,1.85,1.4,.9,1.2],[3.7,.65,1.9,1.3,.7,1.1],[2.35,.9,1.9,.4,1.2,.3]);
  return list;
};
export const baseBoxes={
  baseComms:{one:[[0,1.15,0,5.3,2.3,4.3],[0,3.2,0,1.6,1.9,1.4]]},
  baseGenerator:{one:[[0,1.5,0,6,3,4]]},
  baseDock:{one:dock()},
  basePallet:{full:[[.05,.8,0,2.8,1.6,1.8]],empty:[[-1.45,.65,0,.4,1.1,1]]},
  baseBarracks:{fifteen:barracks('fifteen'),four:barracks('four')},
  baseArch:{one:hoop('one'),wide:hoop('wide')},
  baseLamp:{one:[[0,3,0,.4,6,.4]]},
  baseWall:{run:[[0,1,0,wallRun,2,1.7]],end:[[0,1.2,0,2.1,2.4,2.1]]},
  baseLightFrame:{wide:frame('wide'),narrow:frame('narrow')},
  basePad:{gunship:pad('gunship'),fighter:pad('fighter')},
  baseHut:{closed:hut('closed'),open:hut('open')},
  baseBowser:{one:[[0,1.4,-.35,2.3,2.7,5.5],[0,.6,3.1,.9,.8,1.4]]},
  baseTower:{full:tower(towerSizes.full),small:tower(towerSizes.small)},
  baseDomes:{ten:domes('ten'),three:domes('three')}
};
