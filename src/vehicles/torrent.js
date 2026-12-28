import {group,box,cylinder,ring,sides,surface,through,mix,clamp} from '../model/geometry.js';
import {displayScale} from '../model/vehicleScale.js';
import {bar,shaft,vent} from '../machines/hardware.js';
import {chine,fasteners,rivet} from './chassis.js';
import {shell,seam,skin,panelLine} from './aero.js';
import {flightFinish,cockpit} from './flight.js';
import {torrentLight} from './torrentLight.js';
import {torrentBank,torrentFin} from './torrentWing.js';

export const flightLift=694;
// Stations run outward from the center gap. Each describes the leading
// and trailing edges and the two tangents of the stepped lifting body.
const profiles=[
  [32,-51,-421,25,-34],[62,-51,-420,22,-33],[122,-55,-402,17,-29],
  [163,-62,-378,13,-24],[175,-68,-361,11,-20]
];
function deckPanel(g,m) {
  // Parameterize a closed profile so the laminate can cross the sharp
  // front bevel without a coplanar strip on the underside.
  const p=(u,v,h=0)=>{
    const [x,front,back,t,b]=through(profiles,u,.64);
    const row=through([[b+9,front-2],[b+1,front-51],[b,back+36],[b+4,back],
      [t-4,back],[t,back+32],[t,front-84],[t-12,front-2],[t-21,front],
      [b+16,front]],v,.21);
    const a=through([[-.54],[-1.479],[-1.59],[-2.27],[-3.98],[-4.68],[-4.77],[-5.48],[-6.25],[-6.28]],v,.32)[0];
    return [x,row[0]+h*Math.sin(a),row[1]+h*Math.cos(a)];
  };
  surface(g,m.skin,54,28,(u,v)=>p(v,u),{wrap:true,caps:true});
  const face=(u,v,h=0)=>{
    const [x,front,back,t,b]=through(profiles,u,.64);
    const z=mix(front,back,v);
    return [x,t-12*clamp(1+(z-front)/84)+h,z];
  };
  // The wide red leading-edge return continues under the wing box.
  const wrap=(u,v,d)=>p(u,.68+.32*v,d);
  skin(g,m.panel,(u,v,h)=>wrap(.012+u*.985,v,h*1.7),32,22,true);
  skin(g,m.panel,(u,v,d)=>{
    const [x,y,z]=p(u,.476+.089*v);
    return [x,y+1.71*d,z];
  },32,7,true);
  for(const u of [.095,.335,.582,.786,.897]) {
    seam(g,m.edge,t=>p(u,t,1.47),1.28,45);
    fasteners(g,m,face(u,.34,1.19),face(u,.802,1.16),9,1.24,'y');
    bar(g,m.under,face(u,.023,1.7),face(u,.153,1.67),2.31,2.81,.64);
  }
  panelLine(g,m,face,.162,.48,.282,.505,1.37,.96,1.61);
  panelLine(g,m,face,.55,.81,.53,.736,1.37,.96,1.61);
  for(const v of [.228,.488,.801])seam(g,m.bearing,u=>face(u,v,1.63),1.11,32);
  for(const z of [-103,-191,-306]){
    shaft(g,m.under,[158,-6,z],[216,-5,z],13);
    ring(g,m.edge,[181,-5,z],13,2.4,'x',24);
  }
}
function keelRails(g,m) {
  const rail=group(g,'Center rail');
  chine(rail,m.skin,[[-443,34,-21,23,17,4,4],[-417,37,-45,27,21,6,7],
    [-352,37,-71,28,20,6,6],[-308,45,-74,30,15,5,6],[-97,45,-73,31,15,6,5],
    [-56,34,-58,29,17,6,7],[-15,26,-35,23,11,5,4],[-10,25,-32,19,10,3,3]]);
  box(rail,m.bearing,[37,-23,-367],[37,62,91],7.2);
  cylinder(rail,m.under,[39,-5,-360],30,35,'x',30,32);
  cylinder(rail,m.edge,[54,-5,-360],23,11,'x');
  cylinder(rail,m.bearing,[60,-5,-360],17,4,'x');
  ring(rail,m.alloy,[62,-5,-360],10,1.46,'x',24);
  for(const z of [-92,-146,-208,-275]){
    bar(rail,m.bearing,[56,-34,z],[53,-66,z-18],7,11,1.32);
    for(const y of [-38,-54])rivet(rail,m,[56,y,z-8],2.29,'x');
  }
  for(const z of [-348,-288,-106]){
    bar(rail,m.edge,[54,-48,z],[118,-22,z],13,23,2.52);
    box(rail,m.under,[79,-31,z],[34,12,23],2.24);
    rivet(rail,m,[66,-40,z],1.86,'y');
  }
  vent(rail,m,[74,-23,-100],33,23,5,[2.7,0,0],m.bearing);
}
function saddle(g,m,c) {
  const spine=group(g,'Torrent fuselage');
  for(const s of sides){
    const side=group(spine,'Shoulder panel');
    side.scale.x=s;
    deckPanel(side,m);
    keelRails(side,m);
  }
  // The fin swings behind the rear axle through the opening between
  // these rails. The cockpit floor ends before the hinge.
  box(spine,m.under,[0,-61,-208],[66,9,210],3.03);
  for(const z of [-122,-166,-210,-254,-298]){
    box(spine,m.bearing,[0,-67,z],[64,8,22],2.12);
    box(spine,m.edge,[0,-72,z],[51,5.31,8],1.27);
  }
  chine(spine,m.bearing,[[-132,0,-57,26,44,7,9],[-96,0,-53,29,38,7,8],[-13,0,-15,19,15,7,8]]);
  vent(spine,m,[0,18,-54],23,89,9,[-Math.PI*.46,0,0],m.under);
  const cockpitWell=cockpit(spine,m,c,{label:'Torrent cockpit',at:[0,30,-235],seat:[0,-41,-6],
    rows:[[-85,51,75],[-62,54,76],[-27,56,75],[4,54,71],[37,48,60],
      [65,37,42],[90,30,26],[112,22,8],[120,15,2]],bands:[[.119,3.12]],frame:m.bearing});
  const hood=cockpitWell.getObjectByName('Flight glass');
  seam(hood,m.under,t=>[0,through([[76],[76],[75],[71],[60],[42],[26],[8],[2]],t,.844)[0]+.48,
    through([[-85],[-62],[-27],[4],[37],[65],[90],[112],[120]],t,.844)[0]],1.13,35);
  for(const s of sides) {
    bar(spine,m.under,[s*16,30,-114],[s*14,24,-14],4,4,.91,[0,1,0]);
    bar(spine,m.edge,[s*24,31,-102],[s*23,25,-15],13,7,2.34,[0,1,0]);
  }
  const snout=group(spine,'Torrent windscreen cap');
  const contour=shell(snout,m.trim,[[-149,31,16,55,.909],[-121,29,17,49,.941],[-98,22,18,39,.99],[-82,9,18,28,.95]],36);
  seam(snout,m.edge,t=>contour(-1.53+3.06*t,.429,1.07),1.16,20);
  const dorsal=group(spine,'Dorsal shield');
  for(const s of sides) {
    // Split the fairing so the fin can occupy the center slot on deck.
    const arch=group(dorsal,'Headrest cowl');arch.scale.x=s;
    chine(arch,m.trim,[[-439,28,38,84,13,8,6],[-404,33,29,99,18,12,9],
      [-357,36,25,106,21,16,8],[-324,35,28,106,21,14,8]]);
    bar(arch,m.bearing,[15,85,-426],[15,105,-326],5,5,1.17);
    bar(arch,m.edge,[51,41,-417],[49,43,-336],13,9,1.78);
    bar(arch,m.bearing,[55,71,-416],[60,82,-366],2,2,.38);
    const cover=(u,v,d)=>{
      const [x,y]=through([[64,54],[65,64],[59,86],[48,101],[31,110],[17,110]],u,.74);
      return [x+d-11*(1-v)*clamp((x-17)/24),y+d-13*(1-v),-439+102*v];
    };
    skin(arch,m.trim,(u,v,d)=>cover(u,v,1.48*d),26,19);
    for(const v of [.067,.897])seam(arch,m.bearing,t=>cover(t,v,1.91),1.21,32);
    seam(arch,m.edge,t=>cover(.067,t,1.77),1.37,28);
    panelLine(arch,m,cover,.143,.512,.459,.874,1.76,.81);
    vent(arch,m,[28,60,-440],19,31,5,[0,Math.PI,0],m.under);
    fasteners(arch,m,[52,52,-411],[60,55,-352],5,1.38,'x');
  }
  return cockpitWell;
}

// Three landing pads withdraw vertically into the belly when the fin
// is down. Only the pads and sleeves move, the recessed seals stay put.
function stand(g,m,c) {
  for(const side of [0,...sides]){
    const y=side?-31:-51;
    const z=side?-314:-84;
    const x=side*116;
    const a=group(g,'Lift socket',[x,y,z]);
    box(a,m.under,[0,4,0],[37,13,58],4.54);
    for(const s of sides) {
      cylinder(a,m.under,[0,side?-5:-2,s*13],9.71,side?26:16,'y');
      ring(a,m.edge,[0,side?-17:-9,s*13],10,1.81,'y',20);
    }
    const leg=group(a,'Docking foot',[0,c.wings==='up'?(-90-y):side?-22:-21,0]);
    for(const s of sides) {
      cylinder(leg,m.pin,[0,24,s*13],5.72,40,'y');
      cylinder(leg,m.bearing,[0,12,s*13],7.71,21,'y');
    }
    box(leg,m.edge,[0,5,0],[32,8,56],2.93);
    box(leg,m.under,[0,1,0],[27,2,50],.85);
  }
}
export function torrent(root,m,c) {
  flightFinish(m);
  // Service craft are kept clean. More wear than this covers a wing in rust.
  for(const k of ['skin','trim','panel'])m[k].userData.wear=.35;
  root.userData.finish={undercoat:'#b4b0a4',cloud:.35,satin:.25};
  m.hood.opacity=.77;
  m.hood.color.setHex(0x353537);
  const display=1.302;
  const dy=c.wings==='up'?0:flightLift;
  const frame=group(root,'V-19',[0,dy,0]);
  frame.scale.setScalar(display);
  displayScale(root,.01,display,frame.position.toArray());
  const body=group(frame,'Torrent hull',[0,90,223]);
  if(c.detail==='light')return {head:torrentLight(body,m,c),weapon:body.getObjectByName('Tip blaster')};
  const head=saddle(body,m,c);
  for(const s of sides)torrentBank(body,m,c,s);
  torrentFin(body,m,c);
  stand(body,m,c);
  return {head,weapon:body.getObjectByName('Tip blaster')};
}
