import {box,group,sides} from '../model/geometry.js';
import {chassisScale} from '../model/exportScale.js';
import {crewMaterials} from './droidCrew.js';
import {soleDrop,stowedB1} from './stowedB1.js';

// Work in B1 coordinates. A central lift channel separates the sides on
// the open carrier. The MTT uses the tighter pitch and a solid spine.
export const pitch=410,storey=662;

export function transportRack(g,m,c,position,columns,levels,{inset=0,spacing=pitch}={}) {
  const rack=group(g,'Deployment rack',position);
  rack.scale.setScalar(chassisScale('b1')/chassisScale(c.machine));
  const length=spacing*columns,height=storey*levels;
  const load=c.load==='full'?columns:c.load==='half'?columns/2:0;
  const packed=load?stowedB1(crewMaterials(c),true):null;
  if(!inset)box(rack,m.under,[0,0,0],[96,height,length]);
  for(const s of sides) {
    const x=s*inset;
    if(inset)box(rack,m.under,[x,0,0],[96,height,length]);
    for(let j=0;j<=levels;j++) {
      if(inset&&j===levels)break;
      const y=j*storey-height/2;
      const shelf=group(rack,'Rack rail',[x,y,0]);
      box(shelf,m.bearing,[s*230,0,0],[375,22,length+24]);
      // The outer lip sits just below the sole plane. Each chassis can
      // leave the ledge sideways without dragging its toes through it.
      box(shelf,m.black,[s*403,-7,0],[24,34,length+24]);
      box(shelf,m.pin,[s*416,-5,0],[4,8,length+16]);
      if(j===levels)continue;
      for(let i=0;i<columns;i++) {
        const z=(i-(columns-1)/2)*spacing,hip=y+11+soleDrop;
        const stop=group(rack,'Back stop',[x+s*74,hip+245,z]);
        box(stop,m.bearing,[0,0,0],[59,146,116]);
        box(stop,m.black,[s*30,0,0],[6,108,96]);
        box(stop,m.bearing,[s*21,-235,0],[99,78,96]);
        // At half capacity the forward columns have disembarked.
        if(i>=load)continue;
        const crew=packed.clone();
        crew.userData.seat={side:s,level:j,column:i};
        crew.position.set(x+186.5*s,hip,z);
        crew.rotation.y=s*Math.PI/2;
        rack.add(crew);
      }
    }
  }
  return rack;
}
