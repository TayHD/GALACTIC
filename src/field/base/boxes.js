import {domePitch,domeSets} from './domes.js';
import {arch} from './arch.js';
import {blockHeight,blockSets,modulePitch,passage,passageX} from './barracks.js';
import {frameHigh,frameSets,wallRun} from './street.js';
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
const hoop=()=>{
  const {outer,inner,rise,deep}=arch,at=(r,y)=>Math.sqrt(Math.max(0,r*r-Math.max(0,y-rise)**2)),list=[];
  const steps=[1.1,3.1,5.1,6.9,8.3];
  for(const e of [-1,1]) {
    list.push([e*(outer+inner)/2,.55,0,3.6,1.1,4.4]);
    for(let i=1;i<steps.length;i++){const a=steps[i-1],b=steps[i],lo=at(inner,b),hi=at(outer,a);list.push([e*(lo+hi)/2,(a+b)/2,0,hi-lo,b-a,deep]);}
  }
  const w=at(outer,8.3);list.push([0,(8.3+outer+rise)/2,0,2*w,outer+rise-8.3,deep]);
  return list;
};
const frame=set=>{const w=frameSets[set];return [...[-1,1].map(e=>[e*(w/2+1.1),4.5,0,2.6,9,3]),[0,frameHigh+.5,0,w,.8,1]];};
export const baseBoxes={
  baseBarracks:{fifteen:barracks('fifteen'),four:barracks('four')},
  baseArch:{one:hoop()},
  baseLamp:{one:[[0,3,0,.4,6,.4]]},
  baseWall:{run:[[0,1,0,wallRun,2,1.7]],end:[[0,1.2,0,2.1,2.4,2.1]]},
  baseLightFrame:{wide:frame('wide'),narrow:frame('narrow')},
  baseTower:{full:tower(towerSizes.full),small:tower(towerSizes.small)},
  baseDomes:{ten:domes('ten'),three:domes('three')}
};
