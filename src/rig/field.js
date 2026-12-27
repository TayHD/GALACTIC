import {UNIT} from '../model/materials.js';
import {vehicle} from './vehicle.js';

function setup({model,bind,rig,xyz}) {
  const actions=[];
  function walk(part,parent,prefix) {
    const motion=part.userData.motion;
    if(part.userData.fieldId) {
      prefix=part.userData.fieldId;
      parent=bind(part,prefix,parent);
    }
    if(motion) {
      const {axis,key,poses}=motion;
      parent=bind(part,prefix+'_'+key,parent);
      const delta=xyz(part,+(axis==='x'),+(axis==='y'),+(axis==='z')).sub(xyz(part));
      const joint=rig.bone(parent);
      // Reflected carriers reverse the handedness of a hinge. A sliding
      // part only needs the vector and its scale in the display frame.
      if(motion.slide)delta.multiplyScalar(UNIT);
      else delta.normalize().multiplyScalar(Math.sign(part.matrixWorld.determinant()));
      actions.push(pose=>{
        if(poses[pose]===undefined)return;
        const travel=poses[pose]-motion.bind;
        if(motion.slide)joint.position.addScaledVector(delta,travel);
        else joint.rotateOnAxis(delta,travel*Math.PI/180);
      });
    }
    for(const child of part.children)if(child.isGroup)walk(child,parent,prefix);
  }
  walk(model,'root','');
  return key=>actions.forEach(apply=>apply(key));
}

export function fieldRig(name,poses,hint) {
  return {name,poses:[['bind','Bind pose'],...poses],hint,
    build:config=>vehicle(config,name,setup)};
}
