import {metal} from './hardware.js';
import {group} from '../model/geometry.js';
import {bite,cavity,curl,hit,innards} from '../vehicles/bite.js';
import {paintAll} from '../vehicles/vertexPaint.js';
import {sootOn} from '../vehicles/weather.js';

// Hits on the Vulture. `damaged` still walks and flies on the same joints.
// `wreck` has crashed: one blade stands in the sand, the other of that side
// is broken off and the body leans on what is left. No study shows a hit
// droid, so the places and the look are our design. Every hit is given in
// metres in the space of its own part and goes along in every stance.
const metre=1000;
const blades={starboardUpper:0,starboardLower:1,portUpper:2,portLower:3};
const plan={
  damaged:[
    {part:'portUpper',at:[.14,.98,-.75],r:[.4,.42,.62],turn:[.35,0,0],seed:5,peel:[.2,0,-1],size:.17},
    {part:'starboardUpper',at:[.42,.42,1.15],r:[.4,.27,.42],turn:[.5,0,0],seed:9,peel:[0,-1,.3],size:.13},
    {part:'starboardLower',at:[.2,.9,-1.7],r:[.4,.3,.34],seed:12,peel:[0,0,-1],size:.13},
    {part:'body',at:[.98,.2,.42],r:[.36,.26,.42],turn:[0,.5,0],seed:16,peel:[-1,.2,0],size:.14,out:[0,1,0]}
  ],
  wreck:[
    {part:'portLower',at:[.2,.5,2.75],r:[1.3,1.5,2.7],seed:21,rough:.12,peel:[1,0,.2],size:.3},
    {part:'portUpper',at:[.2,.75,.2],r:[.5,.4,.62],turn:[.3,0,0],seed:24,peel:[0,0,-1],size:.2},
    {part:'starboardUpper',at:[.3,.85,-1.2],r:[.5,.5,.8],turn:[.2,0,0],seed:27,peel:[0,-1,.3],size:.2},
    {part:'starboardLower',at:[.4,.4,.9],r:[.45,.32,.55],seed:30,peel:[0,1,0],size:.18},
    {part:'body',at:[.72,.24,.5],r:[.46,.34,.6],seed:33,peel:[-1,.3,.2],size:.24,out:[0,1,0]},
    {part:'body',at:[-.62,.25,.75],r:[.36,.3,.42],turn:[0,.4,0],seed:36,peel:[0,.2,-1],size:.18,out:[0,1,0]}
  ]
};
// Soot as [x, y, z, reach, drag, length] in the same spaces.
const smoke={
  damaged:{portUpper:[[.3,.85,-.75,.6,[0,.1,-1],2]],starboardUpper:[[.4,.45,1.1,.42,[0,.1,-1],2.6]],starboardLower:[[.3,.8,-1.65,.42,[0,0,-1],1.8]],body:[[.95,.22,.35,.55,[-.2,0,-1],1.7]]},
  wreck:{portLower:[[.2,.5,.2,1.1,[0,0,-1],1.8]],portUpper:[[.3,.7,.1,.9,[0,.1,-1],2]],starboardUpper:[[.3,.8,-1.1,1,[0,0,1],1.8]],starboardLower:[[.4,.4,.8,.8,[0,0,-1],2]],body:[[.75,.2,.45,1.0,[-.4,0,-1],1.5],[-.6,.25,.7,.7,[0,0,-1],2]]}
};

export function hurtPaint(m,wreck) {
  m.char=metal('Charred steel',0x141519,.93,.1,1.2);
  m.char.userData.matter='recess';
  m.scorch=metal('Heat scorched steel',0x2c3440,.7,.45,1.1);
  m.scorch.userData.matter='cast';
  m.copper=metal('Oxidised line',0x4a4038,.5,.48,1.1);
  m.gun=m.steel;
  if(!wreck)return;
  m.eye=metal('Burnt out optics',0x0b0a0a,.8,.05,0);
  m.exhaust=m.black;
  for(const key of ['bare','steel','spar','edge','bearing','lining','under'])m[key].color.multiplyScalar(.42);
}

/** Cut the hits into the finished droid. BODY gives the depth in metres of a
 * point below the skin of the disc. */
export function hurtVulture(root,frame,m,c,body) {
  const wreck=c.condition==='wreck',fine=c.detail!=='light',list=frame.getObjectsByProperty('name','Blade');
  const paints=[m.plate,m.blue,m.grey,m.slate,m.dark,m.pale],disc=frame.getObjectByName('Crescent hull');
  // The long actuators are torn out, where a cut would show an empty pipe.
  if(wreck)for(const blade of list){
    const g=blade.getObjectByName('Blade shell');
    for(const o of [...g.children])if(o.material===m.bearing){o.geometry.computeBoundingSphere();if(o.geometry.boundingSphere.radius>500)g.remove(o);}
  }
  for(const q of plan[c.condition]) {
    const h=hit(q),part=q.part==='body'?disc:list[blades[q.part]],o={metre,fine};
    const s=group(part,'Torn opening'),edges=bite(part,part.children.filter(p=>p!==s),h,{...o,lips:paints});
    if(q.part==='body') {
      cavity(s,m.char,h,body,o);
      if(fine)innards(s,m,h,{...o,out:q.out,along:[0,0,1],n:wreck?4:3,depth:body});
    }
    curl(s,m,h,edges,{...o,peel:q.peel,size:q.size});
  }
  const burn=(part,spots)=>{
    const k=sootOn(spots,wreck?.5:0);
    paintAll(part,paints,metre,p=>{const f=k([p.x,p.y,p.z]);return [f,f,f*(.94+.06*f)];});
  };
  for(const [key,i] of Object.entries(blades))burn(list[i],smoke[c.condition][key]??[]);
  burn(disc,smoke[c.condition].body);
  const skull=frame.getObjectByName('Sensor capsule');
  if(wreck){burn(skull,[[.2,.3,-.3,.7,[0,.2,-1],1.5]]);crash(root,frame,list);}
}

// All numbers are fixed, so near and far builds lie at the same height.
function crash(root,frame,list) {
  const lift=frame.parent;
  lift.position.set(0,560,0);
  frame.rotation.set(.27,0,.13,'YXZ');
  // The neck is broken and the head hangs over the leading edge.
  frame.getObjectByName('Head').rotation.set(.3,.42,-.3);
  // The shot off blade has come down on its spike and stands in the sand.
  const blade=list[blades.portUpper];
  root.add(blade);
  blade.position.set(3500,2050,-1500);
  blade.rotation.set(Math.PI/2-.42,.5,.25,'YXZ');
  const twisted=list[blades.starboardUpper];
  twisted.rotation.x-=.13;twisted.rotation.y=.07;
  // Nothing is kept of what lies deeper than a hand in the ground.
  root.updateWorldMatrix(true,true);
  bite(root,[...root.children],{at:[0,0,0],r:[99,99,99],field:([,y])=>y+.12},{metre,lips:[],fine:false});
}
