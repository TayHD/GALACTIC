import {Vector3} from 'three';
import {vehicleViews} from './vehicleViews.js';

function cubeChecks({box,one,parts,pos,at,camera,scale,rows},c) {
  // Republic crate at 898 x 763. Recover the square footprint from
  // the two foreshortened spans sqrt(580² + 290²) in the long-lens view.
  const unit='% of case width';
  const check=scale(one('Stacking cap').getSize(new Vector3()).x,649,'cubeMain',unit);
  const upper=one('Quarter plate',1),lower=one('Quarter plate');
  const hub=one('Hub bevel'),grip=one('Carry handle');
  check('Panel height',upper.max.y-upper.min.y,304,8);
  check('Wall height',upper.max.y-lower.min.y,625,8);
  check('Center groove',upper.min.y-lower.max.y,13,5);
  check('Center bevel',hub.max.y-hub.min.y,246,6);
  check('Lift brackets',grip.max.x-grip.min.x,237,15);
  check('Handle above hub',pos('Bail').y-pos('Hub cover').y,263,6);
  const view=camera('cubeMain','handle side',new Vector3(0,326,0),
    [-.46365,.002,1,454,410,449,381.5]);
  view('End panel',at(parts('Hub bevel')[3]),155,405,9);
  view('Center boss',pos('Hub bevel'),605,410,7);
  if(c.handles==='out')view('Grip',pos('Bail',0,0,44),623,147,13);
  if(c.lid==='closed'){
    const h=box('Supply lid').max.y;
    check('Closed height',h,705,7);
    check('Top margin',h-upper.max.y,66,6);
    view('Front lip',new Vector3(0,h,325.5),601,32,6);
  }
  return {unit,rows};
}

const checks={cube:cubeChecks};
export function fieldChecks(model,c,extent) {
  const inspect=checks[c.machine];
  return inspect?.(vehicleViews(model,c.machine,extent),c);
}
