import {Vector3} from 'three';
import {soleDrop} from '../vehicles/stowedB1.js';
import {children} from './skin.js';
import {orientation} from './manipulator.js';

// A seat keeps its name as the load changes. The actual parent is always
// the rack. Only the inspection overlay follows neighboring seats.
export function bindPassengers(rig,rack,parent) {
  const forward=new Map();
  rig.overlayLinks=new Map();
  const seat=(s,j,i)=>'cargo_'+(s>0?'l':'r')+'_'+(j+1)+'_'+String(i+1).padStart(2,'0');
  for(const droid of children(rack,'Stowed B1')) {
    const {side,level,column}=droid.userData.seat;
    const name=seat(side,level,column);
    rig.attach(droid,rig.add(name,parent,droid,orientation(droid)));
    if(column)rig.overlayLinks.set(name,seat(side,level,column-1));
    if(level===0&&(!forward.has(side)||column>forward.get(side).column)){
      forward.set(side,{bone:rig.bone(name),column,scale:droid.matrixWorld.getMaxScaleOnAxis()});
    }
  }
  return forward;
}

// In the release check the rails are horizontal. Clear the outside
// ledge first, then put the entire folded chassis on the ground.
export function releasePair(pair) {
  for(const [side,{bone,scale}] of pair) {
    bone.position.x+=side*572*scale;
    bone.position.y+=soleDrop*scale-bone.getWorldPosition(new Vector3()).y;
  }
}
