import {box,cylinder,group,ring,sides,surface,through,tube} from '../model/geometry.js';
import {axial,bar,port,shaft} from './hardware.js';

// Compensate for the ridge over the nose. The hood wraps the objectives
// above and to both sides while leaving the lower center open.
function hood(g,m) {
  const h=group(g,'Objective hood');
  axial(h,m.skin,[[47,47,18,0,-1,.49],[52,56,23,0,-2,.45],[57,59,24,0,-1,.45],
    [66,59,24,0,-1,.45],[69,56,22,0,-2,.43]],48,([x,y,z])=>[x,y,z-8*Math.max(0,1-Math.abs(x)/20)*Math.max(0,z/24)]);
  const contour=[[-56,-10],[-56,2],[-54,10],[-49,17],[-42,22],[-32,24],[0,24],[32,24],
    [42,22],[49,17],[54,10],[56,2],[56,-10]];
  const rim=(u,reach,depth)=>{
    const [x,y]=through(contour,u,.83);
    const slope=1-.048*reach;
    return [x*(slope-depth*.018),y*(slope-depth*.039),64+reach*(24+.26*y-6*(x/56)**4)];
  };
  for(const d of [0,1]) {
    surface(h,d?m.edge:m.skin,72,7,(u,v)=>rim(u,v,d*3),{reverse:d===0});
  }
  surface(h,m.edge,72,2,(u,v)=>rim(u,1,3*v),{reverse:true});
  for(const s of sides) {
    surface(h,m.edge,6,2,(u,v)=>rim(s>0?1:0,u,3*v),{reverse:s<0});
    tube(h,m.under,[0,.33,.66,1].map(t=>rim(s>0?.927:.073,t,-.15)),.52);
    const lens=group(h,'Objective',[s*29,0,69]);
    cylinder(lens,m.under,[0,0,0],18.4,4,'z');
    for(const [r,z,mat] of [[18,2,m.skin],[15.2,2.4,m.edge],[12.8,2.7,m.bearing],[10.5,3,m.under]]) {
      ring(lens,mat,[0,0,z],r,1.36,'z',32);
    }
    cylinder(lens,m.black,[0,0,2.38],10,.91,'z');
    cylinder(lens,m.tinted,[0,0,3],7.7,1.15,'z');
    box(h,m.edge,[s*23,23,61],[11,3,7],1.4);
    box(h,s>0?m.light:m.under,[s*23,24.7,61],[6,1.4,3.8],.63);
  }
  box(h,m.skin,[0,2,70],[17,27,5],2.21);
  box(h,m.edge,[0,-7,73],[18,3,4],.85);
  port(h,m,[0,5,73],5,m.black,'z',m.under);
}

function bridge(g,m) {
  const h=group(g,'Instrument bridge');
  box(h,m.skin,[0,-2,-12],[69,27,111],3.52);
  box(h,m.under,[0,12,8],[46,3,70],1.22);
  box(h,m.edge,[0,14,8],[43,3,67],1.04);
  box(h,m.skin,[0,16,14],[37,3,45],1.4);
  box(h,m.bearing,[0,17,-13],[28,2,9],.84);
  box(h,m.skin,[0,18,-13],[21,2,8],.62);
  box(h,m.edge,[0,-16,0],[23,5,76],1.14);
  box(h,m.under,[0,10,-51],[31,4,24],1.6);
  for(let i=0;i<6;i++)box(h,m.edge,[0,13,-60+i*3.7],[28,3,1.9],.4);
  for(const s of sides) {
    for(let i=0;i<5;i++)box(h,i<3?m.light:m.amber,[s*13,17.7,6+i*3],[3.4,1.1,1.8],.38);
    const b=group(h,'Eyepiece',[s*29,0,0]);
    axial(b,m.edge,[[-98,8,7],[-77,10,9],[-48,11,11],[-34,12.5,13],
      [-23,18.5,17],[-16,20.6,18],[45,21,18],[50,19,17]],32);
    cylinder(b,m.skin,[0,0,13],21.5,57,'z');
    for(const z of [-14,41])ring(b,m.under,[0,0,z],21.15,.78,'z',30);
    for(const z of [-61,-44,-36])ring(b,m.bearing,[0,0,z],11.5,.9,'z',28);
    cylinder(b,m.skin,[0,0,-80],10.84,36,'z',11.65,30);
    // A raked rubber eyecup, with a recessed tinted lens.
    const cup=group(b,'Eye cup',[0,0,-98],[0,s*.35,0]);
    cylinder(cup,m.stock,[0,0,1],10.7,6,'z',10.44,30);
    port(cup,m,[0,0,-1],9,m.tinted,'-z',m.under);
    shaft(b,m.skin,[0,5,-76],[s*9,18,-69],5.1);
    shaft(b,m.bearing,[s*8.5,17,-69.4],[s*9.7,19,-68.6],5.4);
    for(const z of [-9,36]) {
      box(b,m.edge,[0,19,z],[6,5,9],.93);
      box(b,m.under,[0,21.5,z],[3,1.2,6],.54);
    }
  }
}

// Each claw and each digit remain separate rigid parts for skinning.
function grasp(g,m,s) {
  const h=group(g,'Observer claw',[s*56.5,0,0]);
  box(h,m.skin,[s*1.7,-1,-2],[14,43,44],1.94);
  box(h,m.edge,[s*5,-4,-21],[19,38,20],1.95);
  for(let i=-1;i<=1;i++) {
    const d=group(h,'Finger',[s,0,i*14]);
    bar(d,m.skin,[0,0,0],[-s*3,19,0],10,11,1.51);
    cylinder(d,m.under,[-s*3,19,0],5.6,11,'z',5.6,16);
    const tip=group(d,'Tip',[-s*3,19,0]);
    bar(tip,m.skin,[0,0,0],[-s*23,9.6,0],10,11,1.51);
  }
  const thumb=group(h,'Finger',[s*3,-12,-8]);
  bar(thumb,m.edge,[0,0,0],[-s*10,-12,0],12,13,1.51);
  const tip=group(thumb,'Tip',[-s*10,-12,0]);
  bar(tip,m.skin,[0,0,0],[-s*19,-4,5],11,13,1.51);
}

export function observer(g,m) {
  const viewer=group(g,'Electrobinoculars',[0,1056,256]);
  const housing=group(viewer,'Binocular housing');
  hood(housing,m);
  bridge(housing,m);
  for(const s of sides)grasp(viewer,m,s);
  const wrist=s=>[s*72,1049,229];
  return {viewer,wrist};
}
