import {UNIT} from '../model/materials.js';
import {blend} from './skin.js';
import {vehicle} from './vehicle.js';

function setup({model,bind,rig,xyz}) {
  const actions=[];
  function walk(part,parent,prefix,select) {
    const motion=part.userData.motion;
    if(part.userData.fieldId) {
      prefix=part.userData.fieldId;
      const map=part.userData.poseMap;
      if(map)select=pose=>map[pose];
      parent=bind(part,prefix,parent);
    }
    if(part.userData.flex) {
      const {key,points,poses}=part.userData.flex;
      const names=points.map((p,j)=>{
        parent=rig.add(prefix+'_'+key+'_'+j,parent,xyz(part,...p));
        return parent;
      });
      const tube=part.getObjectByName('Flexible lead'),end=part.getObjectByName('Free connector');
      // TubeGeometry stores normalized arc length in the U coordinate.
      // All points around one ring share the same two influences.
      rig.attach(tube,(_,o,i)=>{
        const t=o.geometry.attributes.uv.getX(i)*(names.length-1);
        const j=Math.min(Math.floor(t),names.length-2);
        return blend(names[j],names[j+1],t-j);
      });
      rig.attach(end,parent);
      const axis=xyz(part,0,1,0).sub(xyz(part)).normalize();
      actions.push(key=>{
        const pose=select(key);
        for(const [j,degrees] of poses[pose]??[])
          rig.bone(names[j]).rotateOnAxis(axis,degrees*Math.PI/180);
      });
    }
    if(motion) {
      const {axis,key,poses}=motion;
      parent=bind(part,prefix+'_'+key,parent);
      const joint=rig.bone(parent);
      if(motion.slide){
        // Express the vector in the assembled display frame. This also
        // handles props facing a different direction in a field layout.
        const initial=xyz(part,...motion.bind);
        actions.push(key=>{
          const pose=select(key);
          if(poses[pose])joint.position.addScaledVector(xyz(part,...poses[pose]).sub(initial),UNIT);
        });
      }else{
        // Reflected carriers reverse the handedness of a hinge.
        const delta=xyz(part,+(axis==='x'),+(axis==='y'),+(axis==='z')).sub(xyz(part));
        delta.normalize().multiplyScalar(Math.sign(part.matrixWorld.determinant()));
        actions.push(key=>{
          const pose=select(key);
          if(poses[pose]!==undefined)joint.rotateOnAxis(delta,(poses[pose]-motion.bind)*Math.PI/180);
        });
      }
    }
    for(const child of part.children)if(child.isGroup)walk(child,parent,prefix,select);
  }
  walk(model,'root','',pose=>pose);
  return key=>actions.forEach(apply=>apply(key));
}

export function fieldRig(name,poses,hint) {
  return {name,poses:[['bind','Bind pose'],...poses],hint,
    build:config=>vehicle(config,name,setup)};
}
