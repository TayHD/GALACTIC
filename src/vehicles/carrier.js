import {group,box,loft,ring,tube,cylinder,surface,sides,through,mix} from '../model/geometry.js';
import {bar,axial,port,pivot,tooling,metal,vent} from '../machines/hardware.js';
import {b1Head} from '../machines/b1Head.js';
import {b1Arm,b1Legs} from '../machines/b1Limbs.js';
import {trunk} from '../machines/b1.js';
import {crewMaterials,curledHand} from './droidCrew.js';
import {rivet,fasteners,chine,flange} from './chassis.js';
import {plating} from './panels.js';
import {rack} from './folded.js';

// Stripped-down repulsor carrier. The narrow waist joins the steering
// platform to the two-level rack. Each steering column is independent.
function drivers(g,m,c) {
  const h=group(g,'Pilot platform',[0,117,489]);
  const droid=crewMaterials(c);
  for(const side of sides){
    const pilot=group(h,'B1 pilot',[side*65,0,0]);
    pilot.scale.setScalar(.261);
    const occupied=c.crew==='both'||side===-1&&c.crew==='solo';
    if(occupied) {
      trunk(pilot,droid);
      b1Head(pilot,droid,{optic:'none'},[0,1036,49],side*.17,.363);
      b1Legs(pilot,droid);
    }
    const console=group(h,'Flight controls',[side*65,0,0]);
    bar(console,m.under,[0,1,132],[0,162,93],24,19,2.42);
    bar(console,m.bearing,[0,62,110],[0,183,83],16,17,1.94);
    box(console,m.skin,[0,167,103],[87,45,45],5.71,[.36,0,0]);
    for(const d of sides) {
      box(console,m.edge,[d*38,168,104],[7,46,47],1.7,[.36,0,0]);
      rivet(console,m,[d*43,166,105],3.66,'x');
    }
    vent(console,m,[0,158,124],59,19,3,[.36,0,0],m.under);
    const face=group(console,'Indicators',[0,181,80],[.461,0,0]);
    box(face,m.bearing,[0,0,0],[55,26,7],2.07);
    for(let i=0;i<5;i++){
      box(face,i===0?m.amber:i===1?m.hot:m.black,[-17+i*8,5,-4],[5,5,2]);
      rivet(face,m,[-17+i*8,-4,-4],2,'z',m.pin);
    }
    for(const s of sides){
      const wrist=[s*117,694,235];
      if(occupied) {
        b1Arm(pilot,droid,s,wrist,[s*.73,-1,-.34]);
        curledHand(pilot,droid,s,wrist);
      }
      cylinder(console,m.black,[s*31,177,71],3.81,19,'x',3.8,16);
      bar(console,m.bearing,[s*41,177,71],[s*42,157,99],6,7,1.2);
    }
  }
  return h;
}

function hull(g,m){
  const h=group(g,'Steering sled');
  chine(h,m.under,[[-819,0,54,129,102,11,12],[-749,0,36,143,161,21,19],
    [-654,0,38,147,184,22,18],[224,0,39,153,181,21,17],[344,0,43,115,143,13,18],
    [454,0,61,103,139,11,12],[617,0,64,107,135,11,14],[781,0,81,117,72,9,13]]);
  chine(h,m.skin,[[284,0,41,116,147,12,18],[417,0,79,109,151,8,13],
    [578,0,85,113,137,9,8],[692,0,82,122,118,12,15],[802,0,86,159,41,14,12]]);
  box(h,m.bearing,[0,107,478],[264,17,225],4);
  for(let i=-7;i<=7;i++)box(h,m.black,[i*17,116,481],[10,2.4,215]);
  box(h,m.edge,[0,151,-221],[309,17,958],8);
  for(const s of sides) {
    const side=group(h,'Outer sponson');side.scale.x=s;
    const shell=(u,v)=>{
      const [z,x,y,w,b]=through([[-829,118,105,12,23],[-746,163,115,34,49],[-611,178,117,37,57],
      [-321,181,114,36,61],[87,182,114,39,61],[258,172,105,33,57],[387,151,94,24,35],[514,138,92,7,11]],v);
      const a=(u-.5)*3.761;
      return [x+w*Math.cos(a),y+b*Math.sin(a),z];
    };
    surface(side,m.under,24,47,shell);
    const flanks=plating(side,shell);
    const cuts=[.003,.197,.366,.538,.736,.899,.997];
    for(let j=1;j<cuts.length;j++){
      const v=cuts[j-1],end=cuts[j];
      flanks.tile(m.skin,.017,.75,v+.002,end,5.71,16,11);
      flanks.tile(m.edge,.754,.987,v+.002,end,6.76,7,13);
    }
    flanks.line(m.under,.346,.113,.346,.851,6.15,2.12,28);
    flanks.line(m.edge,.26,.062,.26,.919,6.43,3.23,29);
    for(const z of [-635,-466,-296,-126,44,214]){
      const center=z===214||z===-635?201:213;
      const cap=group(side,'Drive vane',[center,116,z],[0,Math.PI/2,0]);
      axial(cap,m.under,[[-43,63],[-8,57],[7,49],[14,34]],30);
      axial(cap,m.skin,[[-14,56],[6,55],[16,46],[24,31],[26,21]],30);
      ring(cap,m.edge,[0,0,21],31,2.3,'z',28);
      port(cap,m,[0,0,27],20,m.under,'z',m.edge);
      box(side,m.edge,[138,161,z],[33,15,42],3);
      rivet(side,m,[138,171,z],5.52,'y',m.bearing);
    }
    for(const z of [-689,-394,-67,214,501]){
      const disk=flange(side,m,[z===501?83:103,43,z],z===501?43:63,19,'-y',m.bearing,6);
      cylinder(disk,m.black,[0,0,16],34,18,'z',32);
    }
    box(side,m.gun,[91,163,-208],[21,13,917],3.5);
    box(side,m.pin,[91,169,-208],[15,6,901],2.2);
    bar(side,m.edge,[136,98,396],[132,149,630],19,22,2);
    bar(side,m.under,[139,125,516],[115,161,691],18,26,1.85);
    // Double cheek pods sit either side of a raised, vented cowling.
    const pod=group(side,'Steering pods',[114,166,690],[0,.036,0]);
    axial(pod,m.edge,[[-111,21,37],[-67,38,57],[-23,51,57],[24,49,48],[53,33,35],[67,14,16]],32);
    ring(pod,m.under,[0,0,33],43,4,'z',34);
    port(pod,m,[0,0,49],32,m.pin,'z',m.bearing);
    port(pod,m,[48,0,-8],27,m.under,'x',m.bearing);
    box(side,m.edge,[82,102,-815],[82,43,31],9);
    vent(side,m,[82,102,-832],66,32,4,[0,Math.PI,0],m.bearing);
  }
  chine(h,m.edge,[[613,0,85,214,114,18,12],[661,0,88,279,109,21,14],[713,0,97,268,91,19,21],[832,0,112,154,59,12,10]]);
  const cover=group(h,'Differential cowl',[0,209,760],[-.801,0,0]);
  box(cover,m.skin,[0,0,0],[155,206,31],14);
  box(cover,m.under,[0,-46,18],[121,83,13],5.6);
  for(const d of sides)vent(cover,m,[d*29,-46,26],49,67,8,[0,0,0],m.bearing);
  for(const x of [-49,49])fasteners(cover,m,[x,14,15],[x,81,15],4,3);
  return h;
}
export function carrier(g,m,c){
  tooling(m,0xaa8962,0x805038,0x4e332a,.312);
  hull(g,m);
  const head=drivers(g,m,c);
  const weapon=c.load==='clear'?null:rack(g,m,c,[0,302,-208],8,2,.237);
  return {head,weapon};
}
