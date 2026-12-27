import {CurvePath,CubicBezierCurve3,TubeGeometry,Vector3} from 'three';
import {box,cylinder,group,mesh,sides,tau} from '../model/geometry.js';
import {metal} from '../machines/hardware.js';
import {supplyDrum} from './drum.js';
import {fastener,turned} from './fabrication.js';

const receiver=[-1650,0,590];
const spans=[
  [[-1160,440,304],[-1330,440,304],[-1415,550,302],[-1450,751,351]],
  [[-1450,751,351],[-1485,952,400],[-1650,995,590],[-1650,726,590]]
];

export function hosePath() {
  const curve=new CurvePath();
  for(const span of spans)curve.add(new CubicBezierCurve3(...span.map(v=>new Vector3(...v))));
  return curve;
}

// Hose ends share the same swaged collar. Their sockets differ. The
// vessel takes a short spigot and the drum takes a longer pick-up tube.
function coupling(g,m,probe) {
  const shift=probe?10:0;
  const stem=group(g,'Ferrule',[0,shift,0]);
  cylinder(stem,m.rim,[0,24,0],42,46,'y',40,32);
  cylinder(stem,m.trim,[0,14,0],51,24,'y',51,12);
  cylinder(stem,m.band,[0,30,0],44,6,'y',44,32);
  for(const s of sides) {
    const latch=group(stem,'Coupler lever',[0,21,s*49],[0,s>0?0:Math.PI,0]);
    cylinder(latch,m.bearing,[0,0,0],11,23,'x',11,20);
    box(latch,m.steel,[0,27,4],[15,64,10],2,[-.15,0,0]);
    fastener(latch,m,0,0,10,6);
  }
  cylinder(stem,m.black,[0,70,0],33,55,'y',32,32);
  for(let j=0;j<7;j++)cylinder(stem,m.gasket,[0,51+7*j,0],36,4,'y',36,32);
  cylinder(stem,m.steel,[0,101,0],36,13,'y',35,36);
  cylinder(stem,m.trim,[0,112,0],31,13,'y',27,32);
  if(probe) {
    cylinder(g,m.gasket,[0,-6,0],54,24,'y',55,40);
    turned(g,m.gasket,[[54,2],[72,2],[76,4.25],[83,4.25],[83,9],[54,9],[54,2]],48);
    cylinder(g,m.rim,[0,11,0],85,5,'y',78,48);
    turned(g,m.steel,[[22,-65],[30,-65],[30,-7],[22,-7],[22,-65]],32);
  } else {
    cylinder(g,m.gasket,[0,0,0],48,3,'y',48,32);
    cylinder(g,m.rim,[0,-10,0],27,20,'y',27,32);
  }
}

export function transferLine(root,m) {
  const drum=group(root,'Receiving drum',receiver);
  supplyDrum(drum,{...m},{access:'port'});
  const probe=group(root,'Pick-up',[receiver[0],598,receiver[2]]);
  coupling(probe,m,true);
  coupling(group(root,'Supply fitting',[-1044,440,304],[0,0,tau/4]),m,false);

  const line=group(root,'Transfer line');
  const curve=hosePath();
  const rubber=metal('Hose jacket',0x1e242b,.626,.04,.44);
  mesh(line,new TubeGeometry(curve,104,23,18,false),rubber);
  for(const t of [.075,.093,.87,.888]) {
    const collar=group(line,'Hose band',curve.getPointAt(t).toArray());
    collar.quaternion.setFromUnitVectors(new Vector3(0,1,0),curve.getTangentAt(t));
    cylinder(collar,m.band,[0,0,0],25,9,'y',25,28);
  }
}
