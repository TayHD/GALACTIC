import {group,cylinder,box,ring,panel,tube,sides,tau} from '../model/geometry.js';
import {strut,shaft,bar} from '../machines/hardware.js';
import {flange,rivet} from './chassis.js';
import {drive,walkerMeters,clampFace} from './atteFrame.js';
import {atteHeavy} from './atteHeavy.js';

// All dimensions here are centimeters. The magnetic shoe on each arm
// lands directly on the outer cap, never on the moving leg yoke.
const factor=walkerMeters*100;
// The walker hangs low enough for its gun house to clear the keel.
const drop=40;
export const liftHeight=drive[1]*factor-drop;
const landingX=clampFace*factor;
const station=42;
const axle=[390,854,station];
export const openAngle=.437;

function shoe(g,m) {
  const h=group(g,'Contact pad',[landingX-axle[0],liftHeight-axle[1],0]);
  cylinder(h,m.alloy,[4,0,0],45,8,'x',45,48);
  cylinder(h,m.under,[17,0,0],66,21,'x',53,52);
  cylinder(h,m.bearing,[31,0,0],96,14,'x',74,52);
  cylinder(h,m.black,[47,0,0],111,21,'x',98,56);
  cylinder(h,m.under,[75,0,0],122,37,'x',112,56);
  cylinder(h,m.edge,[99,0,0],126,14,'x',127,56);
  cylinder(h,m.bearing,[122,0,0],99,36,'x',108,54);
  for(const x of [18,35,54,96,114]){
    ring(h,x===96?m.under:m.bearing,[x,0,0],x<23?60:x<38?93:x<75?109:x<106?127:106,3.58,'x',48);
  }
  flange(h,m,[149,0,0],93,26,'x',m.edge,14);
  cylinder(h,m.bearing,[174,0,0],56,23,'x',61,44);
  ring(h,m.under,[183,0,0],54,3.8,'x',44);
  cylinder(h,m.under,[186,0,0],46,5,'x',46,40);
  for(let j=0;j<12;j++){
    const sector=group(h,'Magnet segment',[0,0,0],[tau*j/12,0,0]);
    box(sector,m.bearing,[76,114,0],[27,14,48],2.31);
    box(sector,m.black,[71,122,0],[11,4,34],1.25);
    rivet(sector,m,[107,116,0],3.76,'x');
  }
  for(const t of sides) {
    cylinder(h,m.bearing,[83,0,t*147],63,101,'z');
    flange(h,m,[83,0,t*204],64,16,t>0?'z':'-z',m.edge);
  }
}
export function grab(g,m,open) {
  const mount=group(g,'Carrier hoist',axle);
  for(const t of sides) {
    const h=group(mount,'Hoist spar',[0,0,t*167]);
    // Two spars pass underneath each wing. Their inboard anchors
    // live outside the swept envelope of the dorsal cannon.
    bar(h,m.under,[-289,23,0],[0,4,0],57,78,4.28);
    bar(h,m.edge,[-262,44,0],[-7,42,0],26,63,2.45);
    shaft(h,m.bearing,[-258,-9,0],[-45,-10,0],17);
    cylinder(h,m.under,[4,0,0],77,84,'z');
    flange(h,m,[4,0,t*49],75,11,t>0?'z':'-z',m.edge);
    cylinder(h,m.bearing,[4,0,t*61],52,11,'z');
    cylinder(h,m.edge,[4,0,t*66],45,7,'z');
    cylinder(h,m.bearing,[4,0,t*72],34,8,'z');
    for(let i=0;i<4;i++){
      const a=tau*i/4;
      rivet(h,m,[4+22*Math.cos(a),22*Math.sin(a),t*76],4,'z',m.edge);
    }
    ring(h,m.alloy,[4,0,t*67],49,3.8,'z',36);
    strut(h,m,[-228,76,0],[-8,6,0],19,.24,m.bearing);
  }
  const y=liftHeight-axle[1];
  const arm=group(mount,'Hoist arm',[4,0,0],[0,0,open?openAngle:0]);
  for(const t of sides) {
    const fork=group(arm,'Magnet fork',[0,0,148*t]);
    const edge=[[-51,-23],[51,-33],[45,-111],[78,y+79],[101,y+16],[71,y-37],[15,y-37],[-12,y+24],[1,y+78],[-47,-98]];
    panel(fork,m.under,edge,43,4.3);
    panel(fork,m.edge,edge.map(([x,z])=>[x*.86+3,z*.935-9]),39,2.4,[0,0,t*12]);
    panel(fork,m.bearing,[[-25,-68],[23,-71],[56,y+81],[29,y+72]],9,1.82,[0,0,t*32]);
    bar(fork,m.trim,[-28,-89,t*37],[19,y+64,t*37],7,4,1.48);
    for(const z of [-63,y+67])rivet(fork,m,[22,z,t*36],5.14);
    strut(fork,m,[-19,-30,-t*31],[28,y+39,-t*31],17,.47,m.bearing);
    tube(fork,m.black,[[27,-18,-t*25],[61,-83,-t*19],[77,y+125,-t*15],[70,y+24,-t*24]],9.3);
  }
  const cross=group(arm,'Trunnion link',[-4,0,0]);
  cylinder(arm,m.bearing,[0,0,0],32,267,'z');
  shoe(cross,m);
}

export function payload(g,m,c) {
  if(c.load!=='atte')return;
  const load=group(g,'Carried AT-TE',[0,-drop,station-drive[2]*factor]);
  load.scale.setScalar(factor);
  // Keep its material table independent. The airframe carries the same
  // walker that can be inspected on the ground, without a seated gunner.
  const walker={crew:'empty',turret:'center',stance:'standard',fire:'level'};
  atteHeavy(load,{...m},walker);
  return load;
}
