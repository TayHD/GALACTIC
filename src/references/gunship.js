import {Vector3} from 'three';

// User's first 596 x 335 open-cage model and the third Joazzz render
// (774 x 396). Fits include camera roll. The landmark residuals are
// perspective checks and do not establish physical dimensions.
const cameras={
  open:[.333,.037,3824.61,259.29,158.10,.322,.021],
  closed:[-1.112,-.178,4727.62,421.80,212.06,.415,.232],
  carrier:[.673,.525,3724.988,495.743,182.438,.225,.231]
};
export function project(point,camera) {
  const [a,b,r,cx,cy,scale,roll]=cameras[camera];
  const forward=new Vector3(Math.sin(a)*Math.cos(b),Math.sin(b),Math.cos(a)*Math.cos(b));
  const right=new Vector3(Math.cos(a),0,-Math.sin(a));
  const up=forward.clone().cross(right);
  const p=point.clone();
  p.y-=camera==='carrier'?800:320;
  const x=right.dot(p),y=up.dot(p),mag=scale*r/(r-forward.dot(p));
  return [cx+mag*(x*Math.cos(roll)+y*Math.sin(roll)),cy+mag*(x*Math.sin(roll)-y*Math.cos(roll))];
}

// Sample the visible surface in the reference projection. A well origin
// would miss changes to the length, pitch and rise of the glass itself.
function hoodProfile(frame,inverse,station) {
  const glass=frame.getObjectByName(station).getObjectByName('Canopy shell')
    .children.find(o=>o.material?.name==='Smoke glass');
  const mat=inverse.clone().multiply(glass.matrixWorld);
  const positions=glass.geometry.attributes.position;
  const p=new Vector3();
  let right=-Infinity,top=Infinity;
  for(let i=0;i<positions.count;i++) {
    const [x,y]=project(p.fromBufferAttribute(positions,i).applyMatrix4(mat),'closed');
    right=Math.max(right,x);
    top=Math.min(top,y);
  }
  return {right,top};
}

export function gunshipChecks(model) {
  const frame=model.getObjectByName('LAAT/i');
  const inverse=frame.matrixWorld.clone().invert();
  const points={};
  for(const key of ['Wing turret','Side turret','Launcher muzzle','Back cap','Chin cannon','Navigation lamp']) {
    points[key]=frame.getObjectsByProperty('name',key)
      .map(part=>part.getWorldPosition(new Vector3()).applyMatrix4(inverse))
      .sort((a,b)=>a.x-b.x);
  }
  const rows=[];
  const pair=key=>points[key];
  const separation=key=>pair(key).at(-1).x-pair(key)[0].x;
  const span=separation('Navigation lamp');
  // Neo Terra Rex, underside, at 442px across the crop. Wingtip
  // boundaries 26..373. Ball centers 62..338 and 139..263.
  for(const [key,label,pixels] of [['Wing turret','Wing ball centers',276],['Side turret','Side ball centers',124]]) {
    if(pair(key).length)rows.push({label,value:100*separation(key)/span,
      target:100*pixels/347,spread:2.1,study:'laatPlan'});
  }
  // Compare the X components of attachment points in the closed view.
  // Use the drum end to near muzzle projected distance as the denominator.
  const lateral=(key,n=0)=>project(pair(key)[n],'closed')[0];
  const length=lateral('Launcher muzzle')-lateral('Back cap');
  const pilot=hoodProfile(frame,inverse,'Pilot well');
  const gunner=hoodProfile(frame,inverse,'Gunner well');
  // At 774 pixels the front glass ends near column 719. Its crown and
  // the second crown are at rows 209 and 156. Allow for the metal hoop
  // and slightly different views of the remix and the open cage model.
  const muzzle=project(pair('Launcher muzzle')[0],'closed');
  for(const [label,separation,px,spread] of [
    ['Launcher separation',lateral('Launcher muzzle',1)-lateral('Launcher muzzle'),52,3.4],
    ['Chin to near muzzle',lateral('Chin cannon')-muzzle[0],111,4],
    ['Glass past muzzle',pilot.right-muzzle[0],719-540,2.8],
    ['Front crown drop',pilot.top-muzzle[1],209-86,2.5],
    ['Tandem rise',pilot.top-gunner.top,209-156,2.1]
  ])rows.push({label,value:100*separation/length,target:100*px/358,spread,
    study:'laatAccess',unit:'% of the near launcher in side view'});
  const ramp=frame.getObjectByName('Loading ramp');
  if(ramp.rotation.x>-Math.PI/2) {
    const panel=ramp.getObjectByName('Ramp shell');
    const mat=inverse.clone().multiply(panel.matrixWorld);
    panel.geometry.computeBoundingBox();
    const {min,max}=panel.geometry.boundingBox;
    const pos=y=>project(new Vector3(-97,y,0).applyMatrix4(mat),'closed');
    const [x,y]=pos(min.y),[a,b]=pos(max.y);
    // Jamb corners near (175,170) and (255,274), partially occluded by
    // the wing and lower door guide. Compare the same side of the ramp.
    rows.push({label:'Closed ramp rake',value:Math.atan2(x-a,y-b)*180/Math.PI,
      target:Math.atan2(80,104)*180/Math.PI,spread:4.5,study:'laatAccess',
      unit:'degrees from vertical in side view'});
  }
  return {unit:'% of wingspan from below',rows};
}

// Chevreux, Blender viewport (842 × 511) and Peña, overhead cargo study.
// The plan constrains planform ratios. Use the oblique view to check
// the height of the frame and placement of the fittings separately.
export function carrierChecks(model,extent) {
  const frame=model.getObjectByName('LAAT/c');
  const inv=frame.matrixWorld.clone().invert();
  const pair=name=>frame.getObjectsByProperty('name',name)
    .map(o=>o.getWorldPosition(new Vector3()).applyMatrix4(inv)).sort((a,b)=>a.x-b.x);
  const front=name=>pair(name)[1];
  const wide=name=>front(name).x-pair(name)[0].x;
  const span=wide('Carrier wingtip');
  const beam=extent(frame.getObjectByName('Load beam'),o=>o.name==='Tail gimbal',frame);
  const cab=extent(frame.getObjectByName('Carrier cockpit'),o=>o.name==='Chin traverse',frame);
  const rows=[];
  const ratio=(label,num,px,spread)=>rows.push({
    label,value:100*num/span,target:100*px/479,spread,study:'liftPlan'
  });
  // At 514 px wide, rolled axis from (24,284) to (332,221).
  // The far fan is foreshortened, so use the mean of the two chords.
  ratio('Keel to nose',cab.max.z-beam.min.z,314,2.8);
  ratio('Engine centers',wide('Carrier inlet'),72,1.7);
  ratio('Engine length',front('Carrier inlet').z-front('Carrier exhaust').z,113,2.4);
  ratio('Forward beam',cab.max.x-cab.min.x,65,1.6);
  // Reference left and right wing corners (252,106), (730,482).
  const px=p=>project(p,'carrier');
  const width=px(front('Carrier wingtip'))[0]-px(pair('Carrier wingtip')[0])[0];
  const check=(label,n,d,spread)=>rows.push({
    label,value:100*n/width,target:100*d/478,spread,study:'liftAssembly',
    unit:'% of projected horizontal span'
  });
  const fan=px(front('Carrier inlet'));
  const nearChin=px(front('Chin cannon'));
  const farChin=px(pair('Chin cannon')[0]);
  const hood=px(frame.getObjectByName('Flight hood').getWorldPosition(new Vector3()).applyMatrix4(inv));
  const [x,y]=px(front('Service coupling'));
  check('Projected inlet spacing',fan[0]-px(pair('Carrier inlet')[0])[0],528-434,3.4);
  check('Chin to near inlet',fan[0]-nearChin[0],528-228,3.2);
  check('Chin drop',nearChin[1]-fan[1],372-149,2.6);
  check('Chin separation',nearChin[0]-farChin[0],228-185,1.9);
  check('Gantry attachment',x-nearChin[0],411-228,2.8);
  check('Underside drop',y-fan[1],242-149,2.8);
  check('Canopy hinge setback',hood[0]-nearChin[0],306-228,3.2);
  if(frame.getObjectByName('Hoist arm').rotation.z===0) {
    const arm=px(front('Hoist arm'));
    check('Hoist height',arm[1]-fan[1],227-149,3.2);
  }
  return {unit:'% of horizontal span',rows};
}
