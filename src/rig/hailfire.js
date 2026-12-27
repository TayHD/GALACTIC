import {Quaternion} from 'three';
import {createMachine} from '../machines/index.js';
import {UNIT} from '../model/materials.js';
import {gunPitch,rackPitch,stageOffset} from '../vehicles/hailfireArms.js';
import {Binding,child,children,xyz} from './skin.js';

export function hailfireProfile(config) {
  const poses=[
    ['bind','Bind pose'],['forward','Roll forward'],['reverse','Reverse'],
    ['racks',config.posture==='salvo'?'Lower racks':'Raise racks'],
    ['gun',config.cannon==='down'?'Level gun':'Lower gun'],
    ['stow',config.cannon==='retract'?'Extend gun':'Retract gun']
  ];
  if(config.payload!=='empty')poses.push(['release','Release pair']);
  return {
    name:'IG-227',build:rigHailfire,poses,
    hint:'The hoops drive four guide rollers. The two rack hinges, loaded rounds and nested chin barrel have individual joints.'
  };
}

function rigHailfire(config) {
  const unit=createMachine(config);
  const {model,exportScale}=unit;
  const rig=new Binding(model,'IG-227');
  const body=rig.add('core','root',[0,350,0]);
  rig.attach(model,body);

  const wheels=[],release=[];
  for(const [name,side] of [['Port wheel','l'],['Starboard wheel','r']]) {
    const half=child(model,name);
    const drive=child(half,'Hoop drive');
    const rim=child(drive,'Floating rim');
    // Extract a proper rotation from each canted frame, removing the
    // reflection. Both upper surfaces then travel toward local +Z.
    const q=drive.getWorldQuaternion(new Quaternion());
    const id='hoop_'+side;
    rig.attach(rim,rig.add(id,body,rim,q));
    const {tread,rail}=rim.userData;
    wheels.push([rig.bone(id),1/tread]);
    for(const roller of children(drive,'Guide roller')) {
      const key='roller_'+(roller.position.z>0?'front_':'rear_')+side;
      rig.attach(roller,rig.add(key,body,roller,q));
      // Rolling contact is on the inside, so both turn the same way.
      wheels.push([rig.bone(key),rail/(tread*roller.userData.radius)]);
    }

    const mount=child(half,'Launcher trunnion');
    const rack=rig.add('rack_'+side,body,mount,mount.quaternion);
    rig.attach(mount,rack);
    for(const round of mount.getObjectsByProperty('name','Concussion missile')) {
      const cell=round.userData.cell;
      const key='round_'+side+'_'+String(cell).padStart(2,'0');
      // A round travels along the bore regardless of the rack's 45° roll.
      rig.attach(round,rig.add(key,rack,round,mount.quaternion));
      if(cell===7)release.push(rig.bone(key));
    }
  }
  const gun=model.getObjectByName('Retractable blaster');
  const sleeve=child(gun,'Blaster sleeve'),muzzle=child(sleeve,'Blaster muzzle');
  rig.attach(gun,rig.add('blaster',body,gun,gun.quaternion));
  rig.attach(sleeve,rig.add('sleeve','blaster',xyz(sleeve,0,0,78),gun.quaternion));
  rig.attach(muzzle,rig.add('muzzle','sleeve',xyz(muzzle,0,0,145),gun.quaternion));

  rig.testPose=pose=>{
    if(pose==='forward'||pose==='reverse') {
      const travel=(pose==='forward'?1.6:-.8)/(exportScale*UNIT);
      for(const [axis,ratio] of wheels)axis.rotateX(travel*ratio);
    } else if(pose==='racks') {
      const pitch=rackPitch(config.posture==='salvo'?'level':'salvo');
      for(const side of ['l','r'])rig.bone('rack_'+side).rotation.x=pitch;
    } else if(pose==='gun'||pose==='stow') {
      const next=pose==='gun'?(config.cannon==='down'?'level':'down'):
        (config.cannon==='retract'?'level':'retract');
      rig.bone('blaster').rotation.x=gunPitch(next);
      const delta=stageOffset(next)-stageOffset(config.cannon);
      for(const slide of ['sleeve','muzzle'])rig.bone(slide).position.z+=delta*UNIT;
    } else if(pose==='release') {
      for(const projectile of release)projectile.position.z+=196*UNIT;
    }
    rig.bones[0].updateMatrixWorld(true);
  };
  return {...unit,rig};
}
