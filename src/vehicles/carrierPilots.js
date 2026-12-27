import {Quaternion} from 'three';
import {box,cylinder,group,loft,mix,ring,sides,surface,through,V} from '../model/geometry.js';
import {chassisScale} from '../model/exportScale.js';
import {axial,bar,pivot,shaft} from '../machines/hardware.js';
import {b1Head} from '../machines/b1Head.js';
import {b1Arm,b1Legs,joint} from '../machines/b1Limbs.js';
import {trunk} from '../machines/b1.js';
import {crewMaterials,graspBar} from './droidCrew.js';
import {fasteners,rivet} from './chassis.js';
import {plating} from './panels.js';

// There is a complete steering station on each side even without crew.
// Each pair of hands and grips uses the same inclined transverse axes.
function station(g,m,d,side,occupied) {
  const h=group(g,'Steering station',[side*41,137,446]);
  h.scale.setScalar(chassisScale('b1')/chassisScale('carrier'));
  const controls=group(h,'Flight controls');
  bar(controls,m.bearing,[0,-9,482],[0,747,388],85,90,7);
  bar(controls,m.edge,[0,16,444],[0,637,348],66,53,5);
  box(controls,m.under,[0,15,475],[174,42,144],6);
  const dash=group(controls,'Indicators',[0,773,405],[.6,0,0]);
  box(dash,m.skin,[0,0,0],[245,169,98],16);
  box(dash,m.bearing,[0,3,-48],[218,142,23],8);
  box(dash,m.black,[0,10,-61],[167,103,8],4);
  for(const s of sides){
    bar(dash,m.amber,[s*62,-14,-66],[s*16,41,-66],6,6,0);
    box(dash,m.pin,[s*37,-15,-67],[38,5,4]);
    fasteners(dash,m,[s*99,-56,-61],[s*99,56,-61],3,6);
  }
  for(let i=-2;i<=2;i++)rivet(dash,m,[36*i,-49,-61],8,'z',i===2?m.hot:m.pin);
  const pilot=occupied?group(h,'B1 pilot'):null;
  if(pilot) {
    const ankle=s=>[s*111,62.22,-42+s*61];
    const knee=s=>joint([s*70,559,-10],ankle(s),257,278,[s*.316,0,1]);
    b1Legs(pilot,d,{ankle,knee,yaw:.123});
    trunk(pilot,d,true);
    b1Head(pilot,d,{machine:'b1',optic:'none'},[0,1035,61],side*.092,.358);
  }
  for(const s of sides) {
    const center=[s*175,733,311];
    const rotation=new Quaternion().setFromUnitVectors(V(1,0,0),V(1,-s*.29,-s*.374).normalize());
    const handle=group(controls,'Handlebar',center);
    handle.quaternion.copy(rotation);
    cylinder(handle,m.bearing,[0,0,0],8.3,76,'x',8.3,24);
    cylinder(handle,m.black,[0,0,0],10.22,60,'x',10.22,32);
    cylinder(handle,m.edge,[s*38,0,0],13.5,8,'x',13.5,24);
    box(handle,m.under,[-s*40,0,0],[14,29,28],2.48);
    rivet(handle,m,[s*43,0,0],6,'x');
    const link=V(-s*40,0,0).applyQuaternion(rotation).add(handle.position);
    bar(controls,m.bearing,link.toArray(),[s*131,751,413],22,23,1.34);
    bar(controls,m.edge,[s*131,751,413],[s*91,746,418],24,24,1.22);
    if(pilot) {
      const wrist=V(0,17,-43).applyQuaternion(rotation).add(handle.position).toArray();
      b1Arm(pilot,d,s,wrist,[s*.72,-.825,-.41],false,[112,868,-7]);
      graspBar(pilot,d,s,wrist,rotation);
    }
  }
}

function coaming(g,m) {
  const h=group(g,'Deck arch');
  // The arch is open end to end. Return both rims to the inner liner.
  const shape=(u,v,thickness=0)=>{
    const [z,y,t,w]=through([[509,142,310,85],[529,142,317,83],[574,134,318,79],
      [599,119,315,76],[612,120,311,74]],v);
    const [x,f]=through([[1,0],[.81,.436],[.697,.772],[.57,.913],[.318,.985],[0,1],
      [-.318,.985],[-.57,.913],[-.697,.772],[-.81,.436],[-1,0]],u,.898);
    return [(w-thickness)*x,mix(y,t-thickness,f),z+(1-f)*mix(-28,59,v)];
  };
  surface(h,m.under,40,24,(u,v)=>shape(u,v));
  surface(h,m.bearing,40,24,(u,v)=>shape(u,v,15),{reverse:true});
  for(const s of [0,1]) {
    surface(h,m.edge,40,2,(u,v)=>shape(u,s,15*v),{reverse:!s});
    surface(h,m.edge,24,2,(u,v)=>shape(s,u,15*v),{reverse:!!s});
  }
  const shell=plating(h,shape);
  for(const [u,u1] of [[.001,.232],[.238,.383],[.388,.612],[.617,.762],[.768,.999]]) {
    for(const [v,v1] of [[.009,.223],[.232,.837],[.846,.995]])
      shell.tile(v===.846?m.edge:m.skin,u,u1,v,v1,3.01,10,8);
  }
  for(const s of sides) {
    bar(h,m.edge,[s*68,161,607],[s*49,284,584],8,9,1.6);
    box(h,m.under,[s*33,147,587],[14,42,111],2.47);
  }
}

function floodlight(g,m) {
  const h=group(g,'Lamp base',[88,250,775]);
  bar(h,m.edge,[-56,-54,0],[-3,-7,0],11,15,1.34);
  bar(h,m.bearing,[-57,-61,0],[-7,-16,0],7,16,1);
  cylinder(h,m.bearing,[0,-7,0],15,14);
  cylinder(h,m.pin,[0,-1,0],9,3.61);
  const mount=group(h,'Lamp fork');
  cylinder(mount,m.under,[0,4,0],14,6);
  for(const s of sides) {
    bar(mount,m.bearing,[s*8,4,0],[s*28,13,0],4,9,.58);
    bar(mount,m.edge,[s*28,12,0],[s*28,40,0],4,10,.45);
    pivot(mount,m,[s*29.5,40,0],6,9,m.bearing,0);
    cylinder(mount,m.pin,[s*25,40,0],3.66,2.55,'x');
  }
  const light=group(mount,'Floodlight',[0,40,0]);
  cylinder(light,m.bearing,[0,0,0],4.5,47.1,'x');
  axial(light,m.skin,[[-29,4],[-26,10],[-18,16],[-6,21],[5,22],[14,22],[18,20]],36);
  for(const z of [5,14])ring(light,m.edge,[0,0,z],22,1.52,'z',36);
  cylinder(light,m.black,[0,0,18],18.4,3,'z');
  axial(light,m.light,[[19,15.8],[20.4,14.9],[21.6,8],[22,3]],36);
}

function nose(g,m) {
  const h=group(g,'Prow');
  // The hooked bow sits on a thin diagonal neck in front of the arch.
  bar(h,m.edge,[0,121,630],[0,187,784],54,34,2.2,[1,0,0]);
  bar(h,m.skin,[0,137,626],[0,195,773],37,14,1.8,[1,0,0]);
  loft(h,m.under,[[98,22,12,0,794],[113,37,25,0,793,.56],[155,47,42,0,789,.78],
    [199,46,34,0,780,.914],[251,43,28,0,773],[281,34,22,0,760],[308,22,17,0,733],
    [319,13,9,0,721]],null,44);
  loft(h,m.skin,[[108,33,23,0,794,.56],[116,40,29,0,793,.56],[155,49,43,0,789,.78],
    [182,48,38,0,784,.86]],null,44);
  loft(h,m.skin,[[185,48,38,0,783,.868],[199,48,37,0,780,.914],[251,45,30,0,773],
    [281,36,24,0,760]],null,44);
  loft(h,m.edge,[[283,36,24,0,759],[308,24,18,0,733],[318,16,12,0,722],[320,12,8,0,721]],null,44);
  loft(h,m.under,[[109,22,12,0,813,.448],[137,26,17,0,810,.425],[162,24,15,0,809,.51],
    [179,19,12,0,808,.62]],null,28);
  for(let i=-3;i<=3;i++) {
    box(h,m.black,[6*i,141,823],[5.5,60,12],.67);
    box(h,m.bearing,[6*i,141,830],[2.2,60,4],.61);
  }
  for(const s of sides) {
    bar(h,m.edge,[s*27,147,798],[s*54,126,800],22,26,2.2);
    shaft(h,m.pin,[s*54,126,800],[s*91,108,807],11,1.2,24);
    bar(h,m.edge,[s*36,184,765],[s*22,287,731],5,11,1.3);
    box(h,m.bearing,[s*44,223,775],[7,42,15],1.3,[-.15,0,0]);
    for(let i=0;i<4;i++)box(h,m.edge,[s*47,211+i*8,777-i*1.36],[3,4,14],.5);
  }
  floodlight(h,m);
}

export function carrierPilots(g,m,c) {
  const h=group(g,'Pilot platform');
  const deck=group(h,'Deck');
  box(deck,m.bearing,[0,129,412],[202,15,181],2.7);
  for(let i=-8;i<=8;i++)box(deck,m.black,[i*11.6,136,414],[10.4,2,170],.23);
  for(const s of sides)bar(deck,m.edge,[s*96,134,323],[s*96,134,497],8,16,1.58);
  const d=crewMaterials(c);
  for(const s of sides)station(h,m,d,s,c.crew==='both'||s<0&&c.crew==='solo');
  coaming(h,m);
  nose(h,m);
  return h;
}
