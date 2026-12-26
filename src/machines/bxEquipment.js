import {group,box,panel,ring,sides,cylinder,surface,mix,tau,tube,V} from '../model/geometry.js';
import {bar,metal} from './hardware.js';
import {digit} from './droidWeapons.js';

// Both the sword and the shield use a horizontal grip in their local
// frame. The shield hand closes from behind the guard.
function clasp(g,m,guard) {
  const s=guard?-1:1;
  const claw=group(g,'Manipulator',guard?[0,0,-43]:[0,0,0]);
  const wrist=guard?[0,3,-39]:[0,34,22];
  box(claw,m.skin,[0,5,s*20.5],[48,31,14],2);
  bar(claw,m.edge,[0,8,s*20.5],wrist,19,35,2,[1,0,0]);
  for(let i=-1;i<=1;i++) {
    const x=i*15;
    digit(claw,m,[[x,-6,s*17],[x,-16.6,s*9],[x,-16.6,-s*9],[x,-9,-s*16.6],[x,-2,-s*16.6]],4.66);
  }
  digit(claw,m,[[13,16.6,s*17],[13,16.6,-s*8],[11,10,-s*16.6],[-3,10,-s*16.6]],4.76);
  return V(...wrist).add(claw.position).applyQuaternion(g.quaternion).add(g.position).toArray();
}
function handle(g,m) {
  cylinder(g,m.stock,[0,0,0],10.72,114,'x');
  for(let i=-5;i<=5;i++)ring(g,m.edge,[i*8,0,0],10.85,.85,'x',24);
  for(const s of sides)cylinder(g,m.bearing,[s*51,0,0],12,8,'x');
}

// The grip center is the origin. The drive rod points along +X with
// the sharpened edge below it. Both exports use this same assembly.
export function buildBlade(g,m) {
  const blade=group(g,'Vibroblade');
  const guard=group(blade,'Knuckle guard');
  handle(guard,m);
  panel(guard,m.gun,[[-70,9],[-52,9],[-45,-26],[47,-26],[55,9],[73,9],[64,-30],[58,-39],[-59,-39],[-70,-29]],17,1.82);
  for(const s of sides) {
    panel(guard,m.bearing,[[-67,7],[-55,7],[-47,-25],[-51,-32],[-59,-30],[-67,-21]],2,1.53,[0,0,s*10]);
    for(const x of [-60,63]) {
      cylinder(guard,m.black,[x,-2,s*12],4.7,2,'z');
      cylinder(guard,m.metal,[x,-2,s*13],2.84,2,'z',2.84,6);
    }
  }
  const shape=[[59,-32],[65,-8],[83,-8],[92,9],[101,8],[99,-5],
    [458,-5],[438,-20],[402,-27],[259,-45],[142,-51],[121,-37],[93,-32]];
  panel(blade,m.pin,shape,4,1.1);
  panel(blade,m.gun,[[61,-30],[67,-9],[84,-9],[93,9],[101,9],[101,-6],
    [451,-6],[432,-14],[399,-19],[258,-36],[143,-43],[121,-35],[96,-31]],7,1.29);
  const drive=group(blade,'Drive rod');
  cylinder(drive,m.bearing,[278,6,0],3.2,364,'x');
  for(const [x,width,r] of [[112,29,6],[196,17,5],[340,24,6],[446,54,6],[476,13,2.3]]) {
    cylinder(drive,m.metal,[x,6,0],r,width,'x');
  }
  const coil=group(drive,'Drive spring');
  cylinder(coil,m.black,[385,6,0],7.8,86,'x');
  tube(coil,m.bearing,Array.from({length:241},(_,i)=>{
    const a=i*tau/15;
    return [344+82*i/240,6+9.5*Math.cos(a),9.5*Math.sin(a)];
  }),2.04,false,7);
  bar(drive,m.edge,[411,-13,0],[426,6,0],7,9,1,[0,0,1]);
  for(const s of sides) {
    tube(blade,m.bearing,[[83,-14,s*4.6],[128,-10,s*4.6],[176,4,s*4.1],[191,6,s*3.73]],1.07);
    panel(blade,m.edge,[[51,9],[67,9],[72,-8],[84,-8],[99,-14],[91,-29],[66,-29],[58,-20]],2.73,1.37,[0,0,s*9]);
    cylinder(blade,m.black,[79,-18,s*12],5,2,'z');
    cylinder(blade,m.metal,[79,-18,s*13],2.9,2,'z',2.9,6);
  }
  return blade;
}

export function vibrosword(g,m,guard) {
  const weapon=group(g,'Vibrosword',guard?[-176,697,155]:[-116,730,193],guard?[.425,.054,2.059]:[.135,-.106,.689]);
  buildBlade(weapon,m);
  return {weapon,right:clasp(weapon,m,false)};
}

export function commandoShield(g,m) {
  const h=group(g,'Deflector shield',[214,624,232],[.045,.686,-.162]);
  const frame=group(h,'Projector frame');
  const rim=[[-157,586,0],[157,586,0],[282,-25,0],[124,-540,0],[-124,-540,0],[-282,-25,0]];
  const inner=[[-45,53,62],[45,53,62],[82,0,62],[45,-53,62],[-45,-53,62],[-82,0,62]];
  const field=metal('Amber energy field',0xedb854,.34,.05,0,0xffffff);
  field.userData.projector=true;
  field.emissiveIntensity=1.4;
  field.transparent=true;
  field.opacity=.49;
  field.depthWrite=false;
  const point=(a,b,t)=>a.map((x,i)=>mix(x,b[i],t));
  const rails=group(frame,'Perimeter');
  const core=group(frame,'Center boss');
  for(let i=0;i<6;i++) {
    const j=(i+1)%6;
    const p=rim[i],q=rim[j],a=inner[i],b=inner[j];
    const distance=[];
    const pane=surface(frame,field,12,12,(u,v)=>{
      const left=point(p,a,v),right=point(q,b,v),x=point(left,right,u);
      // Distance to the closest spoke or rim in sculpting units.
      // The second coordinate runs inward to the projector.
      const edge=Math.min(V(...left).distanceTo(V(...right))*Math.min(u,1-u),
        V(...x).distanceTo(V(...point(p,q,u))));
      distance.push([edge,v]);
      return x;
    },{reverse:true});
    const cut=pane.geometry.attributes.cut;
    distance.forEach(([d,v],i)=>cut.setXY(i,d,v));
    bar(rails,m.gun,p,q,21,18,2.4);
    bar(rails,m.edge,[p[0],p[1],10],[q[0],q[1],10],11,4,1.2);
    bar(core,m.bearing,a,b,17,19,2);
    bar(frame,m.black,p,a,i===2||i===5?8:13,13,1.86);
    const hinge=group(rails,'Frame fastener',p);
    cylinder(hinge,m.gun,[0,0,0],13,21,'z',13,8);
    cylinder(hinge,m.bearing,[0,0,12],8,6,'z');
    cylinder(hinge,m.pin,[0,0,15],4,1,'z',4,6);
  }
  handle(group(core,'Horizontal grip',[0,0,-43]),m);
  for(const s of sides) {
    bar(core,m.under,[s*57,0,-42],[s*76,0,61],16,20,2.1,[0,1,0]);
    cylinder(core,m.gun,[s*58,0,-43],14,15,'x');
  }
  box(core,m.black,[0,0,49],[97,38,35],4.1);
  box(core,m.edge,[0,0,67],[104,28,12],3.6);
  box(core,m.recess,[0,0,74],[89,15,4],1.3);
  box(core,m.amber,[0,0,76],[80,6,2],.9);
  return clasp(h,m,true);
}
