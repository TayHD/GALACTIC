import {Box3,Vector3} from 'three';

// Use the design frame for every projected measurement. Multiple groups
// can share a name, for example mirrored wings and gun barrels.
function view(model,label,extent) {
  const frame=model.getObjectByName(label);
  const inverse=frame.matrixWorld.clone().invert();
  const parts=name=>frame.getObjectsByProperty('name',name);
  const pos=name=>parts(name)[0].getWorldPosition(new Vector3()).applyMatrix4(inverse);
  const box=(name,ignore)=>parts(name).reduce((b,o)=>b.union(extent(o,ignore,frame)),new Box3());
  const one=name=>extent(parts(name)[0],undefined,frame);
  const gap=(name,key='x')=>{
    const coords=parts(name).map(o=>o.getWorldPosition(new Vector3()).applyMatrix4(inverse)[key]);
    return Math.max(...coords)-Math.min(...coords);
  };
  const size=name=>box(name).getSize(new Vector3());
  const rows=[];
  const scale=(base,pixels,study,unit)=> (label,value,distance,error)=>{
    const target=+(100*distance/pixels).toFixed(2);
    const spread=+(100*error/pixels).toFixed(2);
    rows.push({label,value:100*value/base,target,spread,study,unit});
  };
  return {frame,parts,box,one,pos,size,gap,scale,rows};
}

export function arcChecks(model,c,extent) {
  const {box,pos,one,gap,size,scale,rows}=view(model,'ARC-170',extent);
  const span=size('Main plane').x;
  const hull=box('ARC fuselage',p=>p.name==='Droid well');
  const length=hull.max.z-hull.min.z;
  // Ondráček, top, 986 px crop. Tips X=8 and 983, nose Y=18,
  // trailing corners Y=577, intake fronts Y=244. Allow for the rolled
  // lips, the paint shell and the small overhang of the sight window.
  const unit='% of wing span';
  const plan=scale(span,975,'arcFlightPlan',unit);
  plan('Body length',length,559,8);
  plan('Shoulder width',size('Shoulder fillet').x,99,5);
  plan('Forward beam',size('Reconnaissance nose').x,55,4);
  plan('Gun spacing',gap('Long bore'),923,5);
  plan('Intake spacing',gap('ARC engine'),193,4);
  plan('Intake diameter',one('Inlet lip').getSize(new Vector3()).x,94,4);
  plan('Nose to intake',hull.max.z-box('Inlet lip').max.z,226,6);
  plan('Socket setback',hull.max.z-pos('Droid well').z,418,6);
  if(c.foils==='open'){
    plan('Foil span',size('Upper foil').x,741,8);
    const front=scale(span,752,'arcFlightPlan',unit);
    front('Foil separation',box('Upper foil').max.y-box('Lower foil').min.y,114,9);
  }
  // Separate oblique wireframe, view 9 at 872 px. Outer rims average
  // 83 px over a projected 810 px. The near wing is slightly enlarged.
  const wire=scale(span,810,'arcFlightDeck',unit);
  wire('Outer rim, wireframe',one('Inlet lip').getSize(new Vector3()).x,83,7);
  const side=scale(length,793,'arcFlightPlan','% of body length');
  // Side at 956 px. Chin to tail X=41..834. Ground plane Y=308.
  const wingY=pos('Main plane').y;
  side('Observer above wing',box('Observer cockpit').max.y-wingY,126,5);
  side('Pilot above wing',box('Front cockpit').max.y-wingY,95,5);
  side('Chin drop',wingY-box('Reconnaissance nose').min.y,125,5);
  if(c.gear==='land'){
    const floor=box('Shoe').min.y;
    side('Wing above floor',wingY-floor,170,5);
    side('Gear spacing',gap('Gear hinge','z'),455,7);
    side('Aft skid length',one('Main gear bay').getSize(new Vector3()).z,171,13);
  }
  if(c.turret==='center'){
    side('Tail gun overhang',hull.min.z-box('Rear cannon').min.z,99,10);
    side('Tail gun separation',gap('Rear cannon','y'),78,5);
  }
  return {unit,rows};
}
