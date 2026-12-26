import {Quaternion,Vector3} from 'three';
import {extent} from '../references/measure.js';
import {createMachine} from '../machines/index.js';
import {Binding,child,children,chain,origin} from './skin.js';

export function destroyerProfile(config) {
  const wheel=config.posture==='roll',sniper=config.machine==='ddkSniper';
  const checks=wheel?[['quarter','Quarter turn'],['half','Half turn']]:
    [[sniper?'sight':'track',sniper?'Rifle elevation':'Track target'],['lift','Claw lift']];
  return {
    name:wheel?'Droideka wheel':sniper?'Sniper tripod':'Destroyer tripod',
    build:rigDestroyer,
    poses:[['bind','Bind pose'],...checks],
    hint:wheel?'Folded bind · Roll around the shell axis. Deployment uses a separate bind.':
      'Deployed bind · Check the spine, leg hinges and '+(sniper?'rifle cradle.':'paired cannons.')+
      (config.deflector==='on'?' The field is omitted from the rigged GLB.':'')
  };
}

const orientation=part=>part.getWorldQuaternion(new Quaternion());
const up=new Vector3(0,1,0);

// The two ends pivot on different parents. Aim their local Y axes at
// the same line after posing. Neither end scales or bends the metal.
function alignRam(sleeve,rod) {
  const axis=origin(rod).sub(origin(sleeve)).normalize();
  for(const bone of [sleeve,rod]) {
    const local=axis.clone().applyQuaternion(orientation(bone).invert());
    bone.quaternion.multiply(new Quaternion().setFromUnitVectors(up,local)).normalize();
    bone.updateMatrixWorld(true);
  }
}

function cannon(rig,arm,suffix) {
  const beam=child(arm,'Shoulder beam'),pivot=child(arm,'Hinge');
  const upper=child(arm,'Link arm'),fore=child(arm,'Forearm spar');
  const gun=child(arm,'Blaster mount'),wrist=child(gun,'Hinge');
  const sleeve=child(arm,'Ram sleeve'),rod=child(arm,'Piston rod');
  const base=rig.add('beam'+suffix,'cradle',beam,orientation(beam));
  const shoulder=rig.add('shoulder'+suffix,base,pivot,orientation(pivot));
  const elbow=rig.add('elbow'+suffix,shoulder,fore,orientation(upper));
  const mount=rig.add('wrist'+suffix,elbow,wrist,orientation(wrist));
  rig.attach(beam,base);
  rig.attach(pivot,base);
  rig.attach(child(arm,'Outer arm plate'),shoulder);
  rig.attach(upper,shoulder);
  rig.attach(fore,elbow);
  rig.attach(gun,mount);
  const cylinder=rig.add('sleeve'+suffix,shoulder,sleeve,orientation(sleeve));
  const piston=rig.add('rod'+suffix,mount,rod,orientation(rod));
  rig.attach(sleeve,cylinder);
  rig.attach(rod,piston);
  rig.attach(child(arm,'Feed hoses'),chain([shoulder,elbow,mount],[sleeve,fore,wrist]));
  return ()=>alignRam(rig.bone(cylinder),rig.bone(piston));
}

function rigDestroyer(config) {
  const subject=createMachine(config);
  const {model,head}=subject;
  const rig=new Binding(model,destroyerProfile(config).name);
  const shell=child(model,'Dorsal carapace'),hub=child(model,'Drive sphere');
  const wheel=config.posture==='roll',sniper=config.machine==='ddkSniper';
  // The stowed hub sits well behind the center of the circular shell.
  const carrier=wheel?rig.add('roll_axis','root',shell):'root';
  rig.attach(hub,rig.add('drive',carrier,hub));
  rig.attach(child(hub,'Index band'),rig.add('drive_band','drive',hub));
  for(const shaft of children(model,'Shaft'))rig.attach(shaft,'drive');
  const legs=children(model,'Coxa');
  for(const [i,talon] of children(model,'Talon').entries()) {
    const leg=legs[i];
    const suffix=['_rear','_r','_l'][i];
    const hip=rig.add('coxa'+suffix,'drive',leg,orientation(leg));
    rig.attach(leg,hip);
    rig.attach(talon,rig.add('talon'+suffix,hip,talon,orientation(leg)));
  }

  const spine=child(model,'Armored spine');
  const links=children(spine,'Vertebra');
  let parent='drive';
  const joints=links.map((block,i)=>{
    parent=rig.add('spine_'+String(i+1).padStart(2,'0'),parent,block,orientation(block));
    rig.attach(block,parent);
    return parent;
  });
  const flex=chain(joints,links);
  for(const part of spine.children) {
    if(part.isMesh)rig.attach(part,flex);
    if(part.name==='Strut')rig.attach(part,'cradle');
  }
  const cradle=child(model,'Head cradle');
  rig.attach(cradle,rig.add('cradle',parent,cradle,orientation(cradle)));
  rig.attach(shell,rig.add('carapace','cradle',shell));
  rig.attach(child(model,'Forward shell'),'carapace');
  rig.attach(head,rig.add('sensors','cradle',head,orientation(head)));
  const align=[];
  if(sniper) {
    const shield=child(model,'Sniper mantlet'),rifle=child(shield,'Centerline rifle');
    rig.attach(shield,'cradle');
    rig.attach(rifle,rig.add('rifle','cradle',rifle));
  } else {
    align.push(cannon(rig,child(model,'Left cannon'),'_l'),
      cannon(rig,child(model,'Right cannon'),'_r'));
  }

  rig.testPose=pose=>{
    const pitch=(name,deg)=>rig.bone(name).rotateX(deg*Math.PI/180);
    if(wheel) {
      // At -90° the rear rim is lowest. At -180° it is the crown.
      // Settle each pose on the actual tread, including the plate gaps.
      const axis=rig.bone('roll_axis'),box=extent(model);
      const quarter=pose==='quarter';
      pitch('roll_axis',quarter?-90:-180);
      axis.position.y=quarter?axis.position.z-box.min.z:box.max.y-axis.position.y;
    } else if(pose==='lift') {
      pitch('coxa_l',26);
      pitch('talon_l',-37);
      pitch('sensors',9);
    } else {
      for(const joint of joints)rig.bone(joint).rotateY(.016);
      if(sniper) {
        pitch('rifle',-4);
        pitch('sensors',-4);
      } else {
        for(const side of ['_l','_r']) {
          pitch('shoulder'+side,-8);
          pitch('elbow'+side,-12);
          pitch('wrist'+side,9);
        }
        pitch('sensors',-8);
      }
      rig.bones[0].updateMatrixWorld(true);
      for(const solve of align)solve();
    }
  };
  return {...subject,rig};
}
