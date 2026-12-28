import {domePitch,domeSets} from './domes.js';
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
export const baseBoxes={
  baseTower:{full:tower(towerSizes.full),small:tower(towerSizes.small)},
  baseDomes:{ten:domes('ten'),three:domes('three')}
};
