import {createMachine} from '../machines/index.js';
import {Binding,xyz} from './skin.js';
import {controls} from './pose.js';

// One rigid carrier per moving assembly. The children of the source
// assembly can override their carrier at any depth. A driver may have
// no geometry, as with two rotations about the center of a gimbal.
export function vehicle(config,name,setup) {
  const subject=createMachine(config);
  const {model}=subject;
  const rig=new Binding(model,name);
  const bind=(part,joint,parent,at=part)=>{
    const key=rig.add(joint,parent,at);
    rig.attach(part,key);
    return key;
  };
  const find=(root,label)=>{
    const target=root.getObjectByName(label);
    if(!target)throw Error(name+' missing '+label+' under '+root.name);
    return target;
  };
  const all=(root,label)=>root.getObjectsByProperty('name',label);
  const pose=setup({rig,model,config:subject.config,find,all,bind,xyz});
  if(!pose)throw Error('Missing check pose for '+name);
  rig.testPose=key=>pose(key,controls(rig));
  return {...subject,rig};
}
