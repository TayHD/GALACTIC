import {createMachine} from '../machines/index.js';
import {Binding,children,xyz} from './skin.js';
import {orientation} from './manipulator.js';

export function barrierProfile(config) {
  const paired=config.layout!=='single';
  const poses=[['bind','Bind pose'],config.feet==='up'?['extend','Deploy braces']:['fold','Fold braces']];
  if(paired)poses.push(['bend','Half turn'],config.layout==='line'?['corner','Corner']:['line','Straighten']);
  return {name:'Blast barrier',build:rigBarrier,poses,
    hint:paired?'The second panel swings around the first panel’s vertical pin. Its two braces follow the joint.':
      'Turn both feet up into the rear frame. Choose a paired layout to check the end joint.'};
}

function rigBarrier(config) {
  const unit=createMachine(config),{model,head:first}=unit;
  const rig=new Binding(model,barrierProfile(config).name);
  const fixed=rig.add('panel_a','root',xyz(first,0,540,-168));
  const braces=[];
  function attach(wall,parent,suffix) {
    rig.attach(wall,parent);
    for(const mount of children(wall,'Brace hanger')) {
      const brace=mount.getObjectByName('Folding brace');
      const name='brace_'+suffix+(mount.position.x>0?'_l':'_r');
      rig.attach(brace,rig.add(name,parent,brace,orientation(brace)));
      braces.push(rig.bone(name));
    }
  }
  attach(first,fixed,'a');
  const pivot=model.getObjectByName('Corner pivot');
  if(pivot) {
    const pin=rig.add('panel_b',fixed,xyz(pivot,0,540,0),orientation(pivot));
    attach(pivot.getObjectByName('Wall panel'),pin,'b');
  }
  rig.testPose=pose=>{
    if(pose==='fold'||pose==='extend') {
      const angle=pose==='fold'?Math.PI/2:0;
      for(const foot of braces)foot.rotation.set(angle,0,0);
    } else if(pivot&&pose!=='bind') {
      const angle=pose==='bend'?Math.PI/4:pose==='corner'?Math.PI/2:0;
      rig.bone('panel_b').rotation.set(0,angle,0);
    }
    rig.bones[0].updateMatrixWorld(true);
  };
  return {...unit,rig};
}
