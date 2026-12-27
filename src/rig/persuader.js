import {createMachine} from '../machines/index.js';
import {UNIT} from '../model/materials.js';
import {elevation,sightPitch} from '../vehicles/persuader.js';
import {treadPath,trackFrames} from '../vehicles/treads.js';
import {Binding,child,children,origin} from './skin.js';

export function persuaderProfile(config) {
  return {
    name:config.riders==='boarded'?'NR-N99 · riders':'NR-N99',build:rigPersuader,
    poses:[
      ['bind','Bind pose'],['forward','Roll forward'],['reverse','Reverse'],
      ['aim',config.aim==='raised'?'Lower guns':'Raise guns'],['scan','Check sights']
    ],
    hint:'Each tread plate has its own joint. The wheels turn as the tracks advance. The gun pairs and sights pivot separately.'
  };
}

function bindTrack(rig,chain,hull,prefix) {
  const path=treadPath(chain.userData.wheels);
  const shoes=children(chain,'Tread shoe');
  const n=shoes.length,pitch=chain.userData.pitch;
  const center=origin(chain).multiplyScalar(UNIT).sub(rig.bone(hull).position);
  const bones=shoes.map((shoe,i)=>{
    const name=prefix+'_'+String(i+1).padStart(2,'0');
    // The mirrored half reflects X only. Use the unreflected local X
    // rotation so positive travel moves both upper runs forward.
    rig.attach(shoe,rig.add(name,hull,shoe,shoe.quaternion));
    return rig.bone(name);
  });
  for(let i=0;i<n;i++)rig.overlayLinks.set(bones[i].name,bones[(i+1)%n].name);
  return travel=>{
    // The first pin starts on the back of the straight lower run.
    // Keep that datum on the straight and shift the shoe index once
    // per pitch. All three belts then share one ground displacement.
    const steps=Math.ceil(travel/pitch);
    const {frames}=trackFrames(path,n,travel-steps*pitch);
    const offset=(steps%n+n)%n;
    for(let i=0;i<n;i++) {
      const [z,y,r]=frames[(i+offset)%n];
      bones[i].position.set(0,y*UNIT,z*UNIT).add(center);
      bones[i].rotation.set(r,0,0);
    }
  };
}

function rigPersuader(config) {
  const unit=createMachine(config);
  const {model,exportScale}=unit;
  const rig=new Binding(model,persuaderProfile(config).name);
  rig.overlayLinks=new Map();
  const hull=rig.add('frame','root',[0,291,0]);
  rig.attach(model,hull);
  const belts=[],wheels=[];
  function wheel(part,name) {
    rig.attach(part,rig.add(name,hull,part));
    wheels.push({axis:rig.bone(name),radius:part.userData.radius});
  }
  belts.push(bindTrack(rig,child(model,'Continuous track'),hull,'track'));
  wheel(child(model,'Traction wheel'),'drive');
  children(model,'Return drum').forEach((o,i)=>wheel(o,'return_'+(i+1)));
  for(const [side,tag] of [['Left','l'],['Right','r']]) {
    const half=child(model,side+' assembly');
    const board=child(half,'Outrigger');
    belts.push(bindTrack(rig,child(board,'Continuous track'),hull,'track_'+tag));
    children(board,'Road wheel').forEach((o,i)=>wheel(o,'roller_'+tag+'_'+(i+1)));
    const gun=child(half,'Ordnance mount'),eye=half.getObjectByName('Sensor');
    rig.attach(gun,rig.add('guns_'+tag,hull,gun,gun.quaternion));
    rig.attach(eye,rig.add('eye_'+tag,hull,eye,eye.quaternion));
  }
  for(const passenger of children(model,'B1 tank rider')) {
    const side=passenger.position.x>0?'l':'r';
    const seat=passenger.position.z>200?'front':'rear';
    rig.attach(passenger,rig.add('rider_'+side+'_'+seat,hull,passenger,passenger.quaternion));
  }
  rig.testPose=pose=>{
    if(pose==='forward'||pose==='reverse') {
      const travel=(pose==='forward'?1.2:-.55)/(exportScale*UNIT);
      for(const move of belts)move(travel);
      for(const {axis,radius} of wheels)axis.rotateX(travel/radius);
    } else if(pose==='aim') {
      const target={aim:config.aim==='raised'?'level':'raised'};
      for(const side of ['l','r']) {
        rig.bone('guns_'+side).rotateX(elevation(target)-elevation(config));
        rig.bone('eye_'+side).rotateX(sightPitch(target)-sightPitch(config));
      }
    } else if(pose==='scan') {
      rig.bone('eye_l').rotation.x=-.118;
      rig.bone('eye_r').rotation.x=.071;
    }
    rig.bones[0].updateMatrixWorld(true);
  };
  return {...unit,rig};
}
