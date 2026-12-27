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
      const joint=rig.bone(parent);
      if(motion.slide){
        // Express the vector in the assembled display frame. This also
        // handles props facing a different direction in a field layout.
        const initial=xyz(part,...motion.bind);
        actions.push(pose=>{
          if(poses[pose])joint.position.addScaledVector(xyz(part,...poses[pose]).sub(initial),UNIT);
        });
      }else{
        // Reflected carriers reverse the handedness of a hinge.
        const delta=xyz(part,+(axis==='x'),+(axis==='y'),+(axis==='z')).sub(xyz(part));
        delta.normalize().multiplyScalar(Math.sign(part.matrixWorld.determinant()));
        actions.push(pose=>{
          if(poses[pose]!==undefined)joint.rotateOnAxis(delta,(poses[pose]-motion.bind)*Math.PI/180);
        });
      }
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
