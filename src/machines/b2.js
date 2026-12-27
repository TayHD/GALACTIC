import {b2Arm,rimmed} from './b2Arms.js';
import {b2Jets} from './b2Flight.js';
import {b2Body,hipCenter} from './b2Body.js';
import {tooling,bar,strut,axial,pivot,linkage} from './hardware.js';
import {box,sides,cylinder,tube,loft,group,panel,clamp,signedPow} from '../model/geometry.js';

function leg(g,m,s) {
  const h=group(g,s>0?'Left leg':'Right leg');
  const hip=[s*83,hipCenter[1],hipCenter[2]];
  const knee=[s*96,328,32+s*19];
  const heel=[s*98,61,-24+s*29];
  const bearing=pivot(h,m,hip,46,50,m.edge,0);
  bearing.name='Hip bearing';
  cylinder(bearing,m.bearing,[s*27,0,0],36,8,'x');
  pivot(bearing,m,[s*32,0,0],32,6,m.under,1);
  const [upper,l]=linkage(h,'Thigh housing',knee,hip);
  loft(upper,m.bearing,[[14,23,17,0,4],[49,27,27,0,3],[l-87,36,33],[l-38,34,36],[l,28,28]],null,28);
  strut(upper,m,[-s*16,33,-9],[-s*31,l-35,-11],12.5,.48,m.under);
  strut(upper,m,[0,46,-23],[0,l-29,-38],14.1,.38,m.edge);
  strut(upper,m,[0,l-8,27],[0,57,12],13.6,.38,m.under);
  loft(upper,m.skin,[[31,21,23,s*6,4],[47,24,27,s*6,2],[99,24,42,s*7,0],[l-127,28,57,s*8,-4],[l-94,30,63,s*8,-5],[l-52,32,67,s*6,-5],[l-23,31,63,s*5,-4],[l-7,29,54,s*4,-3],[l+26,24,41,s*5,0],[l+43,16,28,s*5,0],[l+47,10,13,s*4,0]],
    ([x,y,z],p)=>{
      const f=clamp((y/l-.631)*2.9);
      return [x-s*11*f*clamp(s*p.s),y,z];
    },44);
  tube(upper,m.under,[[s*24,50,24],[s*33,100,24],[s*38,l-62,26],[s*29,l-16,38]],1.57);
  box(upper,m.edge,[-s*27,l-96,5],[17,63,24],2.4);
  const pin=pivot(h,m,knee,37,58,m.skin,0);
  pin.name='Knee bearing';
  for(const side of sides)rimmed(pin,m,side*31,37);
  const [shin,d]=linkage(h,'Lower leg',heel,knee);
  strut(shin,m,[0,d-25,-5],[0,12,-8],17.5,.57,m.under);
  strut(shin,m,[0,d-41,12],[0,1,9],16.25,.55,m.edge);
  loft(shin,m.skin,[[7,26,26],[25,25,25],[80,20.5,24],[116,22,28],[143,25,34,0,-2],[152,30,46,0,-13],[d-55,34,54,0,-12],[d-31,31,43,0,-9],[d-16,25,31]],
    ([x,y,z],{c,j})=>[x,y-(j>4?1:0)*Math.max(0,-c)*26,z],38);
  for(const a of sides) {
    panel(shin,m.edge,[[45,d-65],[41,155],[20,147],[-1,143],[-17,153],[-16,d-42],[2,d-30],[16,d-41]],4,1.91,[a*23,0,-8],[0,Math.PI/2,0]);
    bar(shin,m.skin,[a*11,10,20],[a*11,137,23],11,11,1.77);
  }
  tube(shin,m.edge,[[0,92,25],[0,163,34.5],[0,d-55,42],[0,d-24,34]],3.52);
  const foot=group(h,'Foot',heel,[0,s*.107,0]);
  pivot(foot,m,[0,0,0],26.3,64,m.edge,1);
  // Split the tread at the instep, leaving a separate heel pad.
  const shoe=group(foot,'Tread and toe');
  shoe.scale.z=1.12;
  loft(shoe,m.skin,[[-55,35,81,0,41,.53],[-50,36,82,0,40,.5],[-36,36,78,0,36,.55],[-22,32,62,0,22,.59],[1,29,37,0,4,.7],[12,25,29]],null,36);
  box(shoe,m.under,[0,-57,-23],[65,8,34],2.18);
  box(shoe,m.under,[0,-57,64],[69,8,110],2.18);
  for(let i=0;i<6;i++)box(shoe,m.edge,[0,-57,17+18*i],[71,7,10],1.36);
  const toe=group(shoe,'Toe cap',[0,-26,72],[.264,0,0]);
  axial(toe,m.edge,[[-31,34,23,0,-1,.79],[-15,36,25,0,-2,.71],[14,37,22,0,-4,.77],[34,32,17,0,-5,.73],[49,25,13,0,-6,.69]],32);
  for(const z of [-21,9,28]) {
    const y=z>20?-5:-1;
    tube(toe,m.under,Array.from({length:17},(_,i)=>{
      const a=(i/16-.5)*Math.PI;
      return [(z<15?36:34)*signedPow(Math.sin(a),.73),y+(z>20?19:z>0?21:25)*signedPow(Math.cos(a),.73),z];
    }),1.63);
  }
}
export function b2(g,m,config) {
  tooling(m,0x87888b,0x737479,0x504e51,.66);
  const head=b2Body(g,m,config.pack);
  for(const s of sides) leg(g,m,s);
  if(['jet','boost'].includes(config.pack)) b2Jets(g,m,config.pack==='boost');
  const weapon=b2Arm(g,m,-1,config);
  b2Arm(g,m,1,config);
  return {head,weapon};
}
