import {group,loft,box,panel,patch,cylinder,ring,tube,surface,sides,tau,insetScrew,bell,clamp,mix,hose,through} from './geometry.js';
import {flightLimb} from './flightSuit.js';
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

function paddedLeg(g,m,type) {
  const fabric=type==='scuba'||type==='desert'?m.fabric:m.insulated;
  const thigh=g.getObjectByName('Thigh');
  for(const o of thigh.children) o.visible=false;
  const rows=[];
  for(let j=0;j<30;j++) {
    const r=type==='scuba'?37+13*Math.sin(Math.PI*j/37)+1.4*Math.sin(j*1.33):
      (type==='cold'?45:41)+12*Math.sin(Math.PI*j/36)+Math.cos(j*1.38+.22)*1.51;
    rows.push([-13+j*8,r,r*1.045]);
  }
  const cold=type==='cold';
  loft(thigh,fabric,rows,([x,y,z],{c,s,j,a})=>{
    const rib=cold?1.76*Math.cos(24*a+.11*Math.sin(j*.39)):0;
    return [x+rib*s,y+5*Math.sin(j*1.58+c*3+s),z+rib*c];
  },cold?100:40);
  if(type==='desert') {
    box(thigh,fabric,[43,114,14],[30,78,75],6);
    box(thigh,m.canvas,[56,141,14],[13,26,75],3);
  }
  const shin=g.getObjectByName('Greave');
  if(type==='scuba')return;
  for(let j=0;j<3;j++) {
    const y=31+j*62,r=30+6.24*j;
    loft(shin,cold||type==='desert'?m.lining:m.edging,[[y,r,41+j*5],[y+3,r+1,41+j*5],[y+17,r+1,42+j*5],[y+19,r,41+j*5]],
      ([x,y,z],{s})=>[x,y+s*2,z-1.7*j],36);
  }
}

function diver(leg,arm,m) {
  const foot=leg.getObjectByName('Boot'),calf=leg.getObjectByName('Greave');
  const flipper=(u,v,d=0)=>{
    const x=(u-.5)*2, w=34+v*17,rise=Math.pow(x,4)*(1-v*.53);
    return [w*x,5+d+5*Math.cos(v*5)*.4+rise*15,55+v*(180-9*x*x)];
  };
  surface(foot,m.shell,34,24,(u,v)=>flipper(u,v,2));
  surface(foot,m.inlay,34,24,(u,v)=>flipper(u,v,-2));
  for(const e of [0,1]){
    surface(foot,m.shell,3,24,(u,v)=>flipper(e,v,-2+u*4));
    surface(foot,m.edging,30,3,(u,v)=>flipper(u,e,-2+v*4));
  }
  for(const t of [.04,.33,.67,.96]) tube(foot,m.edging,Array.from({length:12},(_,i)=>flipper(t,.115+.86*i/11,3.1)),2.3);
  panel(calf,m.shell,[[-37,15],[-38,80],[-53,174],[-59,199],[-75,160],[-80,110],[-74,82],[-55,38]],5,1.41,[0,0,0],[0,-Math.PI/2,0]);
  const gauntlet=arm.getObjectByName('Forearm');
  panel(gauntlet,m.shell,[[-28,29],[-32,87],[-38,112],[-53,105],[-56,88],[-48,54]],4,1.43,[0,0,0],[0,-Math.PI/2,0]);
}

function diveHoses(root,m,pack) {
  const g=group(root,'Air supply');
  for(const s of sides) {
    const start=s===1?[37,943,110]:[-13,943,115];
    const points=pack?[start,[49*s,938,123],[80*s,937,113],[97*s,954,46],
      [88*s,955,-36],[64*s,935,-112],[44*s,920,-139],[44*s,896,-139]]:
      [start,[54*s,938,119],[84*s,938,86],[88*s,953,15],[68*s,951,-47],[42*s,899,-86]];
    hose(g,m.gasket,points,10.72,4.6);
    cylinder(g,m.gun,[s*44,pack?903:898,pack?-139:-86],11.4,16);
  }
}

function coldSleeve(arm,m,material,full) {
  const upper=arm.getObjectByName('Upper arm');
  for(const part of upper.children)part.visible=false;
  const rings=[];
  for(let j=0;j<24;j++){
    const r=37.3+1.45*Math.sin(j*1.65)+6*Math.sin(Math.PI*j/24);
    rings.push([-14+7.81*j,r,r*.97]);
  }
  loft(upper,material,rings,([x,y,z],{a,c,s,j})=>{
    const d=full?1.4*Math.sin(a*17+.2*Math.cos(j*.6)):0;
    return [x+s*d,y+3.8*Math.sin(2*a+j*.74),z+c*d];
  },full?68:40);
}

function insulatedChest(core,m,type) {
  const snow=type==='cold',sand=type==='desert',marine=type==='marine';
  const canvas=sand?m.fabric:m.insulated;
  loft(core,canvas,[[823,114,88],[875,111,89],[896,110,81],[925,76,65],[937,62,62]],
    ([x,y,z],{a,j,s,c})=>[x+s*2*Math.cos(21*a),y+3.6*Math.cos(a*3+j),z+c*2*Math.cos(21*a)],88);
  if(marine)return;
  for(const s of sides) {
    const h=group(core,'Insulated chest');h.scale.x=s;
    patch(h,m.armor,[
      [[0,770,110],[36,769,108],[81,750,80],[102,729,67],[118,739,40],[119,758,0]],
      [[0,787,124],[45,782,115],[79,777,100],[104,768,69],[115,775,44],[120,784,0]],
      [[0,840,130],[44,840,122],[76,840,106],[105,830,77],[118,818,44],[122,819,0]],
      [[0,883,115],[39,889,112],[66,899,93],[84,884,78],[98,870,52],[104,874,0]],
      [[0,917,68],[38,921,67],[57,921,62],[74,918,46],[78,912,34],[81,918,0]]
    ],.86,6);
  }
  if(snow) {
    const reg=group(core,'Heater',[0,794,121],[-.11,0,0]);
    cylinder(reg,m.edging,[0,0,-4],48,9,'z');
    cylinder(reg,m.inlay,[0,0,-1],44,9,'z');
    box(reg,m.edging,[0,16,6],[45,17,8],3);
    box(reg,m.gasket,[0,17,10],[25,2.8,2],.86);
    for(let i=-1;i<=1;i++) box(reg,m.graphite,[10*i,-8,6],[4,10,2],.6);
    for(const s of sides) box(reg,m.bolt,[s*18,-9,6],[4.5,12,3],.66);
  }
  if(sand){
    for(const s of sides){
      const bag=group(core,'Field belt case',[s*122,576,24],[.19,s*.62,s*.35]);
      box(bag,m.duck,[0,0,0],[56,84,48],6.25);
      box(bag,m.canvas,[0,23,26],[56,32,9],2.5);
      tube(bag,m.duck,[[-24,10,31],[-19,7,31],[19,7,31],[24,10,31]],1.5);
    }
  }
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
      else paddedLeg(leg,m,type);
      if(type==='scuba') diver(leg,arm,m);
      if(type!=='marine') coldSleeve(arm,m,type==='cold'?m.insulated:m.fabric,type==='cold');
    }
    if(type==='arc') {
      const upper=leg.getObjectByName('Thigh');
      box(upper,m.edging,[51,115,8],[13,38,27],3);
      box(upper,m.inlay,[58,115,8],[3,27,18],1.4);
    }
  }
  if(['cold','desert','marine'].includes(type)) insulatedChest(core,m,type);
  if(config.helmet==='scuba') diveHoses(root,m,config.pack==='scuba');
}
