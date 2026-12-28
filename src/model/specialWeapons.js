import {group,box,panel,cylinder,ring,tube,sides,insetScrew,tau,surface,mix} from './geometry.js';

function shell(h,mat,a,b,r,d=r) {
  cylinder(h,mat,[(a+b)*.5,0,0],r,b-a,'x',d,48);
}

// Circumferential cutouts. Both lips finish on a rim. The smaller liner
// and the inner wall of each web remain visible through the openings.
function vents(parent,m,a,b,r0,r1,n,fill) {
  const block=group(parent,'Slotted band');
  for(let j=0;j<n;j++) {
    const web=group(block,'Longitudinal web',[0,0,0],[j*tau/n,0,0]);
    const edge=v=>fill*(1+.64*(Math.abs(2*v-1)**12))*Math.PI/n;
    function xyz(v,angle,offset=0){
      const r=mix(r0,r1,v)-offset;
      return [mix(a,b,v),Math.sin(angle)*r,Math.cos(angle)*r];
    }
    for(const k of [0,1])surface(web,k?m.graphite:m.metal,7,12,(u,v)=>
      xyz(v,edge(v)*(2*u-1),3*k),{reverse:!k});
    for(const s of sides)surface(web,m.gun,1,12,(u,v)=>xyz(v,s*edge(v),3*u),{reverse:s>0});
  }
}

function rear(h,m) {
  const cone=group(h,'Tapered vent');
  shell(cone,m.stock,-309,-225,11.4,24);
  shell(cone,m.gun,-309,-288,13.1,16.6);
  vents(cone,m,-288,-239,16.6,26.77,10,.555);
  shell(cone,m.gun,-239,-224,26.77,28.6);
  ring(cone,m.metal,[-224,0,0],27.86,1.39,'x');
  shell(h,m.gun,-517,-307,13.15);
  for(const [x,width,r,mat] of [[-464,23,17.6,m.gun],[-480,9,15,m.metal],
      [-491,8,17,m.graphite],[-508,17,14.8,m.gun]])shell(h,mat,x-width/2,x+width/2,r);
  const tip=group(h,'Vented tail');
  shell(tip,m.metal,-613,-600,11,20.6);
  shell(tip,m.gun,-600,-595,20.6);
  shell(tip,m.recess,-598,-535,10.8);
  shell(tip,m.gun,-613.7,-611,8);
  shell(tip,m.recess,-614.6,-613,6.7);
  vents(tip,m,-595,-547,20.6,20.6,10,.53);
  shell(tip,m.gun,-547,-538,20.6);
  shell(tip,m.graphite,-538,-518,20.6,13.8);
  shell(tip,m.gun,-519,-505,13.8);
}

function opening(h,m) {
  const shroud=group(h,'Forward sleeve');
  shell(shroud,m.gun,25,174,29.46);
  // Keep the sleeve open behind the bright lip, including the underside.
  function band(material,a,b,r,d,reverse=true) {
    surface(shroud,material,64,1,(u,v)=>[mix(a,b,v),mix(r,d,v)*Math.sin(u*tau),
      mix(r,d,v)*Math.cos(u*tau)],{wrap:true,reverse});
  }
  band(m.gun,172,212,29.46,29.46);
  band(m.metal,212,214,29.46,31);
  band(m.gun,214,239,31,32.5);
  band(m.metal,239,246,32.5,31.86);
  band(m.graphite,172,246,26.7,27.7,false);
  shell(shroud,m.recess,173,174.1,27.8);
  ring(shroud,m.metal,[246,0,0],29.6,2.6,'x');
  ring(shroud,m.gun,[212,0,0],30.13,1.13,'x');
  for(let j=0;j<4;j++) {
    const plate=group(shroud,'Sleeve seam',[0,0,0],[j*tau/4+.71,0,0]);
    box(plate,m.graphite,[110,29.13,0],[159,2.22,5],.8);
    for(const s of sides)box(plate,m.metal,[110,29.42,s*3.3],[159,1.23,1.3],.41);
  }
}

function controlBox(h,m) {
  const body=group(h,'Launcher housing');
  shell(body,m.gun,-224,38,28.9);
  shell(body,m.stock,-143,-86,29.38);
  shell(body,m.graphite,-87,-58,36.3);
  shell(body,m.gun,-59,30,32.3);
  for(const x of [-218,-142,-88,-61,28])ring(body,m.metal,[x,0,0],x===-88||x===-61?35.4:x===28?31:28.8,1,'x');
  for(const s of sides) {
    const wall=group(body,'Latch panel');
    wall.scale.z=s;
    box(wall,m.gun,[-25,-2,31],[71,44,13],2.1);
    for(let i=0;i<2;i++) {
      box(wall,m.metal,[-43+i*29,-5,38],[24,24,3],1.4);
      box(wall,m.graphite,[-43+i*29,-5,40],[20,20,2],1.04);
    }
    box(wall,m.metal,[-42,-5,42],[15,4,2],.68,[0,0,.63]);
    for(const x of [-53,1])insetScrew(wall,m,[x,15,38],'z',2.46);
    box(wall,m.metal,[-73,-3,36],[17,29,3],.9);
    box(wall,m.stock,[-74,-4,38],[9,21,2],.83);
  }
  const sight=group(body,'Launcher sight',[-75,33,0]);
  panel(sight,m.gun,[[-64,-14],[-59,5],[-39,7],[-24,13],[96,12],[103,-10]],39,1.26);
  box(sight,m.graphite,[-12,9,0],[29,12,43],1.4);
  box(sight,m.gun,[51,13,0],[74,3,29],.95);
  cylinder(sight,m.gun,[26,2,26],9,85,'x');
  cylinder(sight,m.metal,[58,2,26],10,27,'x');
  cylinder(sight,m.gun,[64,2,26],10.7,8,'x');
  cylinder(sight,m.lens,[72,2,26],8.1,2,'x');
  box(sight,m.metal,[26,3,20],[19,17,11],1.54);
}

export const launcherGrip=[-64,-90,0];
export function rps6(root,m,c) {
  const raised=c.body==='katarn'||!['none','recon','airborne'].includes(c.shoulder);
  const wide=c.helmet==='katarn'||c.body==='katarn'||['finder','aerial'].includes(c.optic);
  const h=group(root,'RPS-6 launcher',[wide?-155:-124,raised?990:958,230]);
  h.rotation.set(0,-1.426,.012,'YXZ');
  h.userData.pose='shoulder';
  h.userData.trigger=[-31,-49,0];
  h.userData.grip=[...launcherGrip];
  rear(h,m);
  opening(h,m);
  controlBox(h,m);
  const cradle=group(h,'Shoulder rest');
  panel(cradle,m.gun,[[-223,-16],[-222,-36],[-204,-44],[-190,-34],[-162,-31],
    [-149,-35],[-126,-46],[11,-46],[22,-37],[29,-21]],39,1.8);
  tube(cradle,m.stock,[[-207,-40,0],[-186,-32,0],[-157,-30,0],[-128,-44,0]],6);
  for(const s of sides) {
    const fit=group(cradle,'Cradle fitting'); fit.scale.z=s;
    for(const x of [-211,-123,-6])insetScrew(fit,m,[x,-33,21],'z',3.48);
    box(fit,m.metal,[-98,-33,21],[5,23,2],.72);
  }
  const grip=group(h,'Pistol grip',h.userData.trigger);
  panel(grip,m.gun,[[-32,8],[3,12],[-26,-62],[-20,-73],[-61,-74],[-60,-65],[-70,-58]],22,1.66);
  for(const s of sides) {
    panel(grip,m.stock,[[-31,3],[-8,3],[-32,-64],[-55,-65],[-59,-57]],3,1.04,[0,0,12*s]);
    for(let j=0;j<6;j++)box(grip,m.graphite,[-26-j*3,-16-j*8,s*14],[21,3,1.7],.57,[0,0,.13]);
  }
  tube(grip,m.metal,[[-34,-72,0],[24,-70,0],[32,-64,0],[39,-23,0],[41,9,0]],3.29);
  tube(grip,m.gun,[[-4,6,0],[4,-6,0],[-3,-18,0]],3.3);
  return h;
}
