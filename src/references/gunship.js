import {Vector3} from 'three';

// User's first 596 x 335 open-cage model and the third Joazzz render
// (774 x 396). Fits include camera roll. The landmark residuals are
// perspective checks and do not establish physical dimensions.
const cameras={
  open:[.333,.037,3824.61,259.29,158.10,.322,.021],
  closed:[-1.112,-.178,4727.62,421.80,212.06,.415,.232]
};
export function project(point,camera) {
  const [a,b,r,cx,cy,scale,roll]=cameras[camera];
  const forward=new Vector3(Math.sin(a)*Math.cos(b),Math.sin(b),Math.cos(a)*Math.cos(b));
  const right=new Vector3(Math.cos(a),0,-Math.sin(a));
  const up=forward.clone().cross(right);
  const p=point.clone();
  p.y-=320;
  const x=right.dot(p),y=up.dot(p),mag=scale*r/(r-forward.dot(p));
  return [cx+mag*(x*Math.cos(roll)+y*Math.sin(roll)),cy+mag*(x*Math.sin(roll)-y*Math.cos(roll))];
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
  for(const [label,separation,px,spread] of [
    ['Launcher separation',lateral('Launcher muzzle',1)-lateral('Launcher muzzle'),52,3.4],
    ['Chin to near muzzle',lateral('Chin cannon')-lateral('Launcher muzzle'),111,4]
  ])rows.push({label,value:100*separation/length,target:100*px/358,spread,
    study:'laatAccess',unit:'% of the near launcher in side view'});
  return {unit:'% of wingspan from below',rows};
}
