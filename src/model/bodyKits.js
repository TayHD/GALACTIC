import {group,loft,box,panel,patch,cylinder,tube,surface,sides,insetScrew,clamp} from './geometry.js';
import {flightLimb} from './flightSuit.js';
import {desertSuit} from './desert.js';
import {thermalLeg} from './thermal.js';
import {marineLeg} from './marineKit.js';

// Structured overlays fitted to the same underlying skeleton.
function cuirass(core,m,type) {
  const vest=group(core,'Reinforced cuirass');
  if(type==='arc') {
    loft(vest,m.edging,[[684,95,95],[688,101,99],[742,113,108],[781,116,113],[817,113,111]],
      ([x,y,z],{c,j})=>[x,y-10*c*c*clamp(1-j/2),z+clamp(c)*5],64);
  }
  for(const s of sides) {
    const side=group(vest,'Chest flange'); side.scale.x=s;
    // The flexible breast guard has a low central notch, thin wings
    // at the ribs and a strap over the right shoulder only.
    if(type==='gunner') {
      const edge=[[0,763,116],[39,761,112],[62,758,103],[84,747,87],[97,736,65],[111,739,36],[119,746,3]];
      const upper=[[0,876,113],[30,871,110],[51,868,102],[67,872,94],[78,846,83],[107,831,56],[119,817,6]];
      patch(side,m.gasket,[edge,
        [[0,829,123],[37,825,119],[59,822,109],[80,820,95],[93,814,76],[112,806,44],[122,798,5]],
        upper],.38,7);
      for(const rim of [upper,edge]) {
        patch(side,m.lining,[rim,rim.map(([x,y,z])=>[x*.93,y,z*.87])]);
        tube(side,m.gasket,rim,2.4);
      }
      const tag=group(side,'Harness clasp',[91,762,82],[-.13,.62,-.5]);
      box(tag,m.lining,[0,0,0],[25,24,6],2);
      insetScrew(tag,m,[0,0,3],'z',3);
      for(let j=0;j<3;j++)box(tag,m.moulding,[-5+5*j,-7,3],[2.7,3,1.6],.5);
      if(s===-1) {
        patch(side,m.graphite,[
          [[32,860,113],[55,863,105],[72,857,95]],
          [[51,894,104],[74,893,91],[91,886,78]],
          [[74,928,62],[98,923,53],[119,913,42]],
          [[78,936,21],[106,931,17],[125,920,13]]
        ],.53);
      }
      continue;
    }
    const plate=m.edging;
    patch(side,plate,[
      [[0,795,111],[23,793,110],[49,799,103],[79,809,87],[110,793,48],[119,772,0]],
      [[0,821,124],[26,819,122],[60,824,108],[91,828,86],[111,816,49],[119,803,0]],
      [[0,868,118],[29,865,115],[56,876,101],[87,866,75],[104,859,40],[110,851,0]],
      [[0,904,64],[26,911,62],[49,917,53],[68,919,39],[77,922,16],[77,922,0]]
    ],.34,6);
    cylinder(side,m.graphite,[42,836,117],6,5,'z');
    cylinder(side,m.inlay,[42,836,120],4,3,'z');
  }
}

function paddedLeg(g,m) {
  const thigh=g.getObjectByName('Thigh');
  for(const o of thigh.children) o.visible=false;
  const rows=[];
  for(let j=0;j<30;j++) {
    const r=36+14*Math.sin(Math.PI*j/37)+.41*Math.sin(j*1.33);
    rows.push([-13+j*8,r,r*1.045]);
  }
  rows.push([230,34,38],[244,24,31],[252,15,18],[255,4,5]);
  loft(thigh,m.fabric,rows,([x,y,z],{c,s,j})=>
    [x-12*clamp((j-23)*.112),y+1.6*Math.sin(j*1.58+c*3+s),z],48);
}

function diver(leg,arm,m) {
  const upper=leg.getObjectByName('Thigh'),knee=leg.getObjectByName('Knee');
  const foot=leg.getObjectByName('Boot'),calf=leg.getObjectByName('Greave');
  for(const piece of knee.children)piece.visible=false;
  for(const child of upper.children)if(child.visible)child.name='Wetsuit leg';
  const shoulder=arm.getObjectByName('Pauldron');
  for(const child of shoulder.children)child.visible=false;
  const oval=[[838,57,54],[841,60,56],[865,56,53],[889,49,51],[912,39,38],[923,23,26],[927,4,5]];
  loft(shoulder,m.armor,oval,([x,y,z],{s,c,v})=>
    [x+132-9*v,y+(35-12*s+3*c)*(1-v)-7*s,z-2],64);
  // The calf fin projects out of the rear half of the guard.
  // Local +Z points forward on both mirrored legs.
  loft(knee,m.glove,[[-42,31,38],[-22,36,42],[3,39,42],[25,37,40],[40,32,34],[48,17,18],[51,2,2]],null,52).name='Flexible knee seal';
  for(const y of [-24,-12])loft(knee,m.edging,[[y-3,37,44],[y,39,45],[y+4,39,45],[y+6,37,44]],null,44);
  const outline=[[-31,-28],[-31,15],[-10,34],[2,36],[31,16],[30,-27],[0,-41]];
  panel(knee,m.armor,outline,7,2.65,[0,0,44],null,(x,y,z)=>[x,y,z-.008*x*x-.17*Math.abs(x)]);
  panel(knee,m.edging,[[-5,28],[6,28],[5,-37],[-4,-40]],5,1.35,[0,0,49]);
  const flipper=group(foot,'Swim fin');
  const shape=(u,v,d=0)=>{
    const x=(u-.5)*2,w=33+v*23,rise=Math.pow(x,4)*(1-v*.54);
    return [w*x,7+d+4*Math.cos(v*5)*.4+rise*14,48+v*(201-18*(1-x*x))];
  };
  surface(flipper,m.shell,32,24,(u,v)=>shape(u,v,2));
  surface(flipper,m.inlay,32,24,(u,v)=>shape(u,v,-2));
  for(const e of [0,1]) {
    surface(flipper,m.shell,3,24,(u,v)=>shape(e,v,-2+u*4));
    surface(flipper,m.edging,32,3,(u,v)=>shape(u,e,-2+v*4));
  }
  for(const t of [.04,.33,.67,.96])tube(flipper,m.edging,Array.from({length:14},(_,i)=>shape(t,.12+.86*i/13,3)),2.32,false,6,2);
  const fin=group(calf,'Calf vane',[12,0,0],[0,-Math.PI/2,0]);
  panel(fin,m.shell,[[-13,44],[-19,132],[-29,171],[-51,187],[-69,148],[-65,116],[-44,76]],5,1.81);
  tube(fin,m.edging,[[-33,133,3],[-47,163,3],[-51,172,3]],1.42);
  const gauntlet=arm.getObjectByName('Forearm');
  panel(gauntlet,m.shell,[[-28,29],[-32,87],[-38,119],[-61,148],[-54,79],[-48,54]],4,1.43,[0,0,0],[0,-Math.PI/2,0]);
}



function coldSleeve(arm,m,material,full,dive=false) {
  const upper=arm.getObjectByName('Upper arm');
  for(const part of upper.children)part.visible=false;
  const rings=[];
  for(let j=0;j<24;j++){
    const r=(dive?34:37.3)+(full?.43:dive?.21:1.45)*Math.sin(j*1.65)+(dive?4:6)*Math.sin(Math.PI*j/24);
    rings.push([-14+7.81*j,r,r*.97]);
  }
  loft(upper,material,rings,([x,y,z],{a,c,s,j})=>{
    const d=full?1.81*Math.sin(a*16+.26*Math.sin(j*.55)):0;
    return [x+s*d,y+3.8*Math.sin(2*a+j*.74),z+c*d];
  },full?68:40);
}

function insulatedChest(core,m) {
  loft(core,m.insulated,[[823,114,88],[875,111,89],[896,110,81],[925,76,65],[937,62,62]],
    ([x,y,z],{a,j,s,c})=>[x+s*2*Math.cos(21*a),y+3.6*Math.cos(a*3+j),z+c*2*Math.cos(21*a)],88);
}

export function suit(root,core,m,config) {
  const type=config.body;
  if(['arc','gunner'].includes(type)) cuirass(core,m,type);
  for(const s of sides) {
    const leg=root.getObjectByName(s===1?'Left leg':'Right leg');
    const arm=root.getObjectByName(s===1?'Left arm':'Right arm');
    if(type==='flight')flightLimb(leg,arm,m,config.helmet==='stealth');
    if(['cold','marine','desert','scuba'].includes(type)) {
      if(type==='marine')marineLeg(leg,m);
      else if(type==='cold')thermalLeg(leg,m);
      else if(type==='desert')desertSuit(leg,arm,m);
      else paddedLeg(leg,m);
      if(type==='scuba') diver(leg,arm,m);
      if(type!=='marine') coldSleeve(arm,m,type==='cold'?m.insulated:m.fabric,type==='cold',type==='scuba');
    }
    if(type==='arc') {
      const upper=leg.getObjectByName('Thigh');
      box(upper,m.edging,[51,115,8],[13,38,27],3);
      box(upper,m.inlay,[58,115,8],[3,27,18],1.4);
    }
  }
  if(type==='marine') insulatedChest(core,m);
}
