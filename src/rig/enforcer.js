import {Vector3} from 'three';
import {asPoint,blend,smooth} from './skin.js';
import {vehicle} from './vehicle.js';

const name='AT-TE running gear';
export const enforcer={
  name,build:config=>vehicle(config,name,walkerRig),
  poses:[['bind','Bind pose'],['step','Tripod step'],['target','Traverse']],
  hint:'Six independent legs, four panel hinges, six ball guns and a two-axis driver. Seated crew follow the turret.'
};

// Two orthogonal pivots share a common bearing center. The outer frame
// remains on the hull during a sweep. +Z is the local bore direction.
export function ballAxes({bind,rig,xyz},ball,key,parent) {
  const yaw=rig.add(key+'_yaw',parent,ball);
  const pitch=bind(ball,key+'_pitch',yaw);
  const axis=xyz(ball,1,0,0).sub(xyz(ball)).normalize();
  return (turn,h,v)=>{
    turn(yaw,[0,1,0],h);
    const tangent=axis.clone().applyAxisAngle(new Vector3(0,1,0),h*Math.PI/180);
    turn(pitch,tangent.toArray(),v);
  };
}

// The gunner holds on to the grips and the shot rocks the shoulders. Upper
// body and head follow a part of the recoil, hands, hips and legs none of it.
function rock({rig,xyz},man) {
  const hands=man.getObjectsByProperty('name','Control glove').map(o=>asPoint(xyz(o))),seat=asPoint(xyz(man)),metre=xyz(man,0,0,1).distanceTo(seat)*1010/1.85;
  rig.attach(man,p=>{
    const grip=Math.min(...hands.map(q=>q.distanceTo(p)))/metre;
    return blend('driver_yaw','recoil',.26*smooth((p.y-seat.y)/metre,.1,.62)*smooth(grip,.07,.34));
  });
}

export function driverAxes(api,frame,parent) {
  const {find,bind,xyz}=api;
  const tower=find(frame,'Projectile cannon');
  const yaw=bind(tower,'driver_yaw',parent);
  const trunnion=find(tower,'Cannon on trunnion');
  const pitch=bind(trunnion,'driver_pitch',yaw);
  bind(find(trunnion,'Mass driver'),'recoil',pitch);
  const man=tower.getObjectByName('Seated clone');
  if(man)rock(api,man);
  const axis=xyz(trunnion,1).sub(xyz(trunnion)).normalize();
  return (turn,h,v)=>{
    turn(yaw,[0,1,0],h);
    turn(pitch,axis.clone().applyAxisAngle(new Vector3(0,1,0),h*Math.PI/180).toArray(),v);
  };
}

export function walkerRig(api,model=api.model) {
  const {find,all,bind,rig,config}=api;
  const hull=bind(model,'chassis','root',find(model,'Flexible sleeve'));
  const guns=[],legs=[],doors=[];
  for(const [s,code] of [[1,'l'],[-1,'r']]) {
    const truck=find(model,s===1?'Port truck':'Starboard truck');
    for(const [label,id,sign] of [['Front','fore',1],['Hind','aft',-1]]) {
      const hip=bind(find(truck,label+' upper arm'),id+'_hip_'+code,hull);
      const axle=find(truck,label+' hock');
      const knee=bind(axle,id+'_knee_'+code,hip);
      rig.attach(find(truck,label+' fork'),knee);
      const ankle=bind(find(truck,label+' pad'),id+'_ankle_'+code,knee);
      legs.push({s,sign,hip,knee,ankle});
    }
    const center=bind(find(truck,'Center fork'),'main_drive_'+code,hull,find(truck,'Trunnion'));
    const pad=bind(find(truck,'Center pad'),'main_pad_'+code,center);
    const socket=bind(find(truck,'Jack housing'),'jack_'+code,hull);
    const rod=bind(find(truck,'Jack rod'),'rod_'+code,pad);
    const direction=rig.bone(rod).getWorldPosition(new Vector3())
      .sub(rig.bone(socket).getWorldPosition(new Vector3()));
    legs.push({s,sign:0,center,pad,socket,rod,direction});
    const select=(label)=>all(model,label).find(o=>o.scale.x===s);
    const front=select('Fire control');
    for(const [id,socket] of [['upper',find(front,'Upper socket')],['lower',find(front,'Lower socket')],['aft',select('Rear gun')]]) {
      const aim=ballAxes(api,find(socket,'Gimbal'),id+'_'+code,hull);
      guns.push({aim,s,id});
    }
    for(const [id,label] of [['fore','Fore side door'],['aft','Aft side door']]) {
      const sheet=all(model,label).find(o=>o.parent.scale.x===s);
      doors.push({s,joint:bind(sheet,id+'_panel_'+code,hull)});
    }
  }
  const driver=driverAxes(api,model,hull);
  return (key,{turn,track})=>{
    if(key==='step') {
      for(const {s,sign,hip,knee,ankle,center,pad,socket,rod,direction} of legs) {
        if(sign&&s>0) {
          turn(hip,[1,0,0],-sign*7);
          turn(knee,[1,0,0],-sign*5);
          turn(ankle,[1,0,0],sign*12);
        } else if(!sign&&s<0) {
          turn(center,[0,0,1],-13);
          turn(pad,[0,0,1],13);
          track(socket,direction,rod);
          track(rod,direction.clone().negate(),socket);
        }
      }
    } else if(key==='target') {
      driver(turn,config.turret==='turn'?59:21,config.turret==='rise'?2:-9);
      for(const {aim,s,id} of guns)aim(turn,s*(config.fire==='split'?-10:17),id==='lower'?5:-4);
      for(const {s,joint} of doors)turn(joint,[0,0,1],-s*24);
    } else throw Error('Unknown AT-TE pose '+key);
  };
}
