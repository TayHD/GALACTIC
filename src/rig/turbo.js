import {Quaternion,Vector3} from 'three';
import {UNIT} from '../model/materials.js';
import {cargoPlaces,deck,hold,ladderAngle,ladderTravel,rampAngle,seats,sideAngle} from '../vehicles/turboBay.js';
import {mastTravel,podTravel,podYaw} from '../vehicles/turboGuns.js';
import {steering} from '../vehicles/turboGear.js';
import {vehicle} from './vehicle.js';

const name='A6 Juggernaut chassis';
export const juggernaut={
  name,build:config=>vehicle(config,name,setup),
  poses:[['bind','Bind pose'],['drive','Drive over'],['aim','Track targets'],['unload','Unload'],['travel','Stowed']],
  hint:'Ten steered pillars with road springs and driven hubs, five gun mounts, a telescoping mast, three doors with ladders, 14 crate places and 24 seats. Every condition uses the same joints.'
};
const deg=180/Math.PI;
const code=s=>s>0?'l':'r';

function setup({find,all,bind,xyz,model,rig,config}) {
  const frame=find(model,'Hull frame');
  const unit=UNIT*model.getObjectByName('Juggernaut').scale.y;
  const upright=frame.getWorldQuaternion(new Quaternion());
  // Every offset is in hull axes. The wreck has a settled, rolled hull.
  const axis=(x,y,z)=>new Vector3(x,y,z).applyQuaternion(upright);
  const slide=(joint,x,y,z)=>rig.bone(joint).position.add(axis(x,y,z).multiplyScalar(unit));
  const hull=bind(frame,'hull','root');
  const debris=model.getObjectByName('Debris');
  if(debris)rig.attach(debris,'root');

  const gear=[];
  for(const side of [find(frame,'Left station'),find(frame,'Right station')]) {
    const s=side.scale.x,c=code(s);
    all(side,'Suspension station').forEach((mount,i)=>{
      const id=c+(i+1),carrier=find(mount,'Suspension carrier');
      const travel=bind(carrier,'travel_'+id,hull);
      const knuckle=find(carrier,'Steering knuckle');
      const steer=bind(knuckle,'steer_'+id,travel);
      // A lost wheel stays with its own joint, so the skeletons match.
      const road=mount.getObjectByName('Road wheel')??
        model.getObjectsByProperty('name','Road wheel').find(o=>o.userData.station===id);
      if(!road)throw Error('Missing wheel '+id);
      const spin=bind(road,'spin_'+id,steer);
      const ram=bind(find(mount,'Radius ram'),'ram_'+id,hull);
      const rod=bind(find(carrier,'Radius rod'),'rod_'+id,travel);
      const at=joint=>rig.bone(joint).getWorldPosition(new Vector3());
      gear.push({s,i,travel,steer,spin,ram,rod,line:at(rod).sub(at(ram)),now:knuckle.rotation.y});
    });
  }

  const guns=[];
  // Muzzle joints lie on the bore for shot origins. Local +Z in the bind
  // pose points forward along the hull, or aft for the reverse cupola.
  function mount(yawPart,pitchPart,id,muzzle){
    const yaw=bind(yawPart,id+'_yaw',hull),pitch=bind(pitchPart,id+'_pitch',yaw);
    rig.add(id+'_muzzle',pitch,xyz(pitchPart,...muzzle));
    guns.push({id,yaw,pitch,yawPart,pitchPart,cross:xyz(pitchPart,1).sub(xyz(pitchPart)).normalize()});
  }
  const main=find(frame,'Main turret'),cannon=find(main,'Main cannon');
  mount(main,cannon,'main',[0,0,257]);
  const recoil=all(cannon,'Main barrel').sort((a,b)=>b.position.x-a.position.x).map(tube=>bind(tube,'main_recoil_'+code(tube.position.x),'main_pitch'));
  for(const [label,id,reach] of [['Forward cupola','fore',182],['Reverse cupola','aft',219]]){
    const dome=find(find(frame,label),'Laser mount');
    mount(dome,find(dome,'Laser cannon'),id,[0,0,reach]);
  }
  const pods=[],doors=[];
  for(const side of [find(frame,'Left station'),find(frame,'Right station')]) {
    const s=side.scale.x,c=code(s);
    const yaw=find(side,'Ball mount');
    mount(yaw,find(yaw,'Turret ball'),'side_'+c,[0,0,134]);
    const pod=find(side,'Missile pod');
    pods.push({s,part:pod,joint:bind(pod,'pod_'+c,hull)});
    const leaf=find(side,'Side door'),joint=bind(leaf,'door_'+c,hull);
    const ladder=find(leaf,'Boarding ladder'),key=bind(ladder,'ladder_'+c,joint);
    const stages=[2,3].map(i=>bind(find(ladder,'Ladder stage '+i),'ladder_'+c+i,i===2?key:'ladder_'+c+2));
    doors.push({s,leaf,joint,ladder,key,stages});
  }
  const ramp=find(frame,'Loading ramp');
  bind(ramp,'ramp',hull);
  const tower=find(frame,'Observation mast');
  const lower=find(tower,'Mast stage 1'),upper=find(lower,'Mast stage 2');
  bind(lower,'mast_lower',hull);
  bind(upper,'mast_upper','mast_lower');
  bind(find(upper,'Survey array'),'survey','mast_upper');

  // Load points carry no mesh. +Y is up and each seat faces along +Z.
  cargoPlaces.forEach((p,i)=>rig.add('crate_'+String(i+1).padStart(2,'0'),hull,xyz(frame,...p),upright));
  seats.forEach(({p,yaw},i)=>rig.add('seat_'+String(i+1).padStart(2,'0'),hull,xyz(frame,...p),
    upright.clone().multiply(new Quaternion().setFromAxisAngle(new Vector3(0,1,0),yaw))));
  rig.add('hold_exit',hull,xyz(frame,0,hold.floor,hold.aft-255),upright);
  for(const s of [1,-1])rig.add('deck_exit_'+code(s),hull,xyz(frame,s*(deck.half+105),deck.floor,67),upright);

  return (pose,{turn,track})=>{
    if(!['drive','aim','unload','travel'].includes(pose))throw Error('Unknown Juggernaut pose '+pose);
    const about=(joint,[x,y,z],angle)=>turn(joint,axis(x,y,z).toArray(),angle*deg);
    const drive=pose==='drive',unload=pose==='unload',aim=pose==='aim';
    for(const {s,i,travel,steer,spin,ram,rod,line,now} of gear){
      const bump=drive?[34,-22,27,-30,18][i]*(s>0?1:-.7):0;
      const heading=drive?steering[i]:0;
      // Spin first, while the axle still points along the hull's X axis.
      if(drive)turn(spin,rig.bone(steer).localToWorld(new Vector3(1,0,0)).sub(rig.bone(steer).getWorldPosition(new Vector3())).toArray(),70);
      if(pose!=='unload')about(steer,[0,1,0],heading-s*now);
      if(bump){
        slide(travel,0,bump,0);
        rig.bone(travel).updateMatrixWorld(true);
        track(ram,line,rod);
        track(rod,line.clone().negate(),ram);
      }
    }
    const target={main:[.83,-.31],fore:[-.5,-.24],aft:[.61,-.2],side_l:[.34,-.22],side_r:[.34,-.22]};
    for(const {id,yaw,pitch,yawPart,pitchPart,cross} of guns){
      const mirror=id==='side_r'?-1:1;
      const [h,v]=aim?target[id]:[0,0];
      const delta=mirror*(h-yawPart.rotation.y);
      about(yaw,[0,1,0],delta);
      turn(pitch,cross.clone().applyAxisAngle(axis(0,1,0),delta).toArray(),mirror*(v-pitchPart.rotation.x)*deg);
    }
    if(aim){
      const bore=new Vector3().subVectors(rig.bone('main_muzzle').getWorldPosition(new Vector3()),rig.bone('main_pitch').getWorldPosition(new Vector3())).normalize();
      // The two barrels fire in turn.
      const kick=rig.bone(recoil[0]),parent=kick.parent.getWorldQuaternion(new Quaternion()).invert();
      kick.position.addScaledVector(bore.applyQuaternion(parent),-31*unit);
    }
    for(const {s,part,joint} of pods){
      const out=aim?podTravel:0;
      slide(joint,s*(245+out-part.position.x),0,0);
      about(joint,[0,1,0],s*((aim?-podYaw:0)-part.rotation.y));
    }
    for(const {s,leaf,joint,ladder,key,stages} of doors){
      about(joint,[0,0,1],s*(sideAngle(unload)-leaf.rotation.z));
      about(key,[0,0,1],s*(ladderAngle(unload)-ladder.rotation.z));
      for(const id of stages){
        const step=rig.bone(id),part=stages.indexOf(id)?find(ladder,'Ladder stage 3'):find(ladder,'Ladder stage 2');
        // Stage offsets are authored in the bind frame of the leaf.
        const down=xyz(ladder,0,-1,0).sub(xyz(ladder)).normalize();
        step.position.addScaledVector(down,((unload?ladderTravel:0)+part.position.y)*unit);
      }
    }
    about('ramp',[1,0,0],rampAngle(unload)-ramp.rotation.x);
    if(pose==='travel'&&config.condition!=='wreck'){
      const up=config.scope==='raised';
      if(up)for(const [i,id] of ['mast_lower','mast_upper'].entries())slide(id,0,-mastTravel[i],0);
    }
  };
}
