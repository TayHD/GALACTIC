import {UNIT} from '../model/materials.js';
import {bracePose,rearPose} from '../vehicles/podLeg.js';
import {vehicle} from './vehicle.js';

const name='AT-AP tripod';
export const podRig={
  name,build:config=>vehicle(config,name,setup),
  poses:[['bind','Bind pose'],['brace','Tripod'],['lift','Half fold'],
    ['stow','Folded'],['step','Step up'],['fire','Cannon check']],
  hint:'Three separate legs with fixed link lengths. The center foot turns over as it folds under the pod. The gunner rides the upper turntable. All three tubes have slides.'
};

function setup({find,model,config,bind,all,xyz,rig}) {
  const h=find(model,'Assault walker');
  const body=bind(h,'chassis','root',xyz(h,0,248,-81));
  const rear=all(h,'Rear leg').map(g=>{
    const s=g.scale.x,id=s>0?'l':'r';
    const hip=bind(find(g,'Rear hip'),'hip_'+id,body);
    const knee=bind(find(g,'Rear knee'),'knee_'+id,hip);
    const ankle=bind(find(g,'Rear heel'),'ankle_'+id,knee);
    return {s,chain:[hip,knee,ankle],angles:rearPose(config.stance==='staggered'?10.5*s:0)};
  });
  const brace=bind(find(h,'Brace hip'),'brace_hip',body);
  const elbow=bind(find(h,'Brace elbow'),'brace_elbow',brace);
  const knee=bind(find(h,'Brace knee'),'brace_knee',elbow);
  const foot=bind(find(h,'Brace heel'),'brace_ankle',knee);
  const stabilizer={chain:[brace,elbow,knee,foot],angles:bracePose(config.support==='stowed'?1:0)};

  const battery=find(h,'Upper battery'),gun=find(h,'Pod gun elevation');
  const yaw=bind(battery,'turret_yaw',body);
  const pitch=bind(gun,'turret_pitch',yaw);
  const chin=bind(find(h,'Chin cannon'),'chin_pitch',body);
  const slides=[
    ['Axial tube','axial_recoil',body,12],
    ['Upper tube','turret_recoil',pitch,7],
    ['Chin tube','chin_recoil',chin,4]
  ].map(([part,id,parent,d])=>{
    const tube=find(h,part);
    return {id:bind(tube,id,parent),offset:xyz(tube,0,0,-d).sub(xyz(tube)).multiplyScalar(UNIT)};
  });

  const deg=180/Math.PI;
  return (key,{turn})=>{
    if(!['brace','lift','stow','step','fire'].includes(key))throw Error('Unknown AT-AP pose '+key);
    // Each carrier starts with axes in component space, even in a
    // reflected source group. Subtract the inherited joint rotation.
    const bend=({chain,angles},goal)=>{
      let inherited=0;
      for(const [i,joint] of chain.entries()) {
        const delta=angles[i]-goal[i];
        turn(joint,[1,0,0],(delta-inherited)*deg);
        inherited=delta;
      }
    };
    const step=key==='step',fire=key==='fire';
    bend(stabilizer,bracePose(step||key==='stow'?1:key==='lift'?.5:0));
    for(const leg of rear)bend(leg,step?rearPose(leg.s*10.5,leg.s>0?15:0):rearPose());
    const heading=fire?.52:0;
    turn(yaw,[0,1,0],(heading-battery.rotation.y)*deg);
    turn(pitch,[Math.cos(heading),0,-Math.sin(heading)],((fire?-.12:0)-gun.rotation.x)*deg);
    if(fire){
      turn(chin,[1,0,0],10);
      for(const {id,offset} of slides)rig.bone(id).position.add(offset);
    }
  };
}
