import {UNIT} from '../model/materials.js';
import {reconChain} from '../vehicles/reconLeg.js';
import {vehicle} from './vehicle.js';

const name='AT-RT walker controls';
export const reconRig={
  name,build:config=>vehicle(config,name,setup),
  poses:[['bind','Bind pose'],['stand','Aligned'],['step','Step up'],['target','Traverse']],
  hint:'Two three-link legs and independent center toes. The cradle turns at the gun post. Elevation and recoil use the pins below the lamp.'
};

function setup({find,model,config,bind,all,xyz,rig}) {
  const frame=find(model,'AT-RT');
  const body=bind(frame,'chassis','root',xyz(frame,0,640,0));
  const base=find(frame,'Gun turntable'),chamber=find(base,'Chin gun');
  const yaw=bind(base,'gun_yaw',body);
  const pitch=bind(chamber,'gun_pitch',yaw);
  const tubes=all(chamber,'Gun tube').map(t=>{
    const x=t.parent.position.x;
    return bind(t,x===0?'recoil':x>0?'recoil_l':'recoil_r',pitch);
  });
  const legs=all(frame,'Limb bank').map(g=>{
    const s=g.scale.x,id=s>0?'l':'r';
    const hip=bind(find(g,'Upper cantilever'),'hip_'+id,body);
    const hock=bind(find(g,'Lower strut'),'hock_'+id,hip);
    const knee=bind(find(g,'Pastern'),'knee_'+id,hock);
    const ankle=bind(find(g,'Pedal'),'ankle_'+id,knee);
    const toe=bind(find(g,'Middle toe'),'toe_'+id,ankle);
    return {s,chain:[hip,hock,knee],ankle,toe,rest:reconChain(config.stance==='stride'?s:0)};
  });
  const deg=180/Math.PI;
  const angle=(p,q)=>Math.atan2(q[2]-p[2],q[1]-p[1]);
  return (key,{turn})=>{
    if(!['stand','step','target'].includes(key))throw Error('Unknown AT-RT pose '+key);
    const fire=key==='target';
    for(const {s,chain,ankle,toe,rest} of legs) {
      const lift=key==='step'&&s>0;
      const end=key==='stand'?reconChain():reconChain(s,lift?115:0);
      let parent=0;
      for(const [i,joint] of chain.entries()){
        const delta=angle(end[i],end[i+1])-angle(rest[i],rest[i+1]);
        turn(joint,[1,0,0],(delta-parent)*deg);
        parent=delta;
      }
      turn(ankle,[1,0,0],-parent*deg-(lift?8:0));
      if(lift)turn(toe,[1,0,0],14);
    }
    const direction=fire?.486:0;
    const elevation=fire?-.113:-.019;
    turn(yaw,[0,1,0],direction*deg);
    turn(pitch,[Math.cos(direction),0,-Math.sin(direction)],(elevation-chamber.rotation.x)*deg);
    if(fire)for(const key of tubes){
      // Bone axes start in component space. Slide along the bore in
      // that bind orientation before applying the two parent rotations.
      const p=rig.bone(key).position;
      p.y+=14*UNIT*Math.sin(chamber.rotation.x);
      p.z-=14*UNIT*Math.cos(chamber.rotation.x);
    }
  };
}
