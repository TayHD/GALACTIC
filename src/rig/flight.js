import {UNIT} from '../model/materials.js';

// Register shared mechanical stations in the design frame. The viewer
// normalizes different spans, so recover the offset in display units
// before posing. The physical-size export retains the real gear anchors.
export function flightDeck(api,frame,center,stations,hover) {
  const {bind,find,xyz,rig}=api;
  const airframe=bind(frame,'airframe','root',xyz(frame,...center));
  const hoods=stations.map(([label,key])=>{
    const cabin=find(frame,label);
    const pin=find(cabin,'Canopy hinge');
    const axis=xyz(pin,0,0,1).sub(xyz(pin)).normalize().toArray();
    return {key:bind(pin,key,airframe),axis};
  });
  const dome=frame.getObjectByName('Service dome');
  if(dome)bind(dome,'service_dome',airframe);
  const poseDeck=(turn,park)=>{
    rig.bone(airframe).position.y+=((park?0:hover)-frame.position.y)*UNIT;
    for(const {key,axis} of hoods)turn(key,axis,park?77:0);
    if(dome)turn('service_dome',[0,1,0],park?-37:27);
  };
  return {airframe,poseDeck};
}
