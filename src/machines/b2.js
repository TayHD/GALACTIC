import {b2Arm,b2Jets} from './b2Arms.js';
import {b2Body} from './b2Body.js';
import {tooling,bar,port,strut,barrel,axial,vent,pivot,linkage,shaft} from './hardware.js';
import {box,sides,cylinder,ring,tube,loft,group,ellipsoid,panel,through,surface,patch,clamp,mix,tau,signedPow,V} from '../model/geometry.js';

function leg(g,m,s) {
  const h=group(g,s>0?'Left leg':'Right leg');
  const hip=[s*103,529,-11];
  const knee=[s*136,275,43+s*40];
  const heel=[s*155,61,-27+s*55];
  pivot(h,m,hip,48.2,62,m.edge,0);
  cylinder(h,m.bearing,[s*137,529,-11],34,8,'x');
  pivot(h,m,[s*141,529,-11],29,6,m.under,1);
  const [upper,l]=linkage(h,'Thigh housing',knee,hip);
  loft(upper,m.bearing,[[7,25,24],[49,27,30],[l-87,36,33],[l-38,34,36],[l,28,28]],null,28);
  strut(upper,m,[-s*18,23,-16],[-s*31,l-35,-11],14.3,.48,m.under);
  strut(upper,m,[0,46,-23],[0,l-29,-38],14.1,.38,m.edge);
  strut(upper,m,[0,l-8,27],[0,57,12],13.6,.38,m.under);
  loft(upper,m.skin,[[31,22,27,s*8,4],[47,26,31,s*8,2],[99,31,39,s*8,1],[l-94,36,48,s*6,0],[l-52,37,55,s*5,0],[l-23,36,57,s*4,0],[l-7,33,53,s*2,0],[l+26,29,47,s*2,0],[l+46,26,32,s*2,0],[l+54,19,13]],
    ([x,y,z],p)=>{
      const f=clamp((y/l-.631)*2.9);
      return [x-s*20*f*clamp(s*p.s),y,z];
    },44);
  tube(upper,m.under,[[s*24,50,24],[s*33,100,24],[s*38,l-62,26],[s*29,l-16,38]],1.57);
  box(upper,m.edge,[-s*27,l-96,5],[17,63,24],2.4);
  pivot(h,m,knee,37,62,m.skin,0);
  const [shin,d]=linkage(h,'Lower leg',heel,knee);
  strut(shin,m,[0,d-12,-15],[0,12,-8],21.2,.57,m.under);
  strut(shin,m,[0,d-41,12],[0,1,9],16.25,.55,m.edge);
  loft(shin,m.skin,[[7,24,23],[25,22,21],[71,16,18],[107,22,24],[137,32,33],[d-49,35,42],[d-16,28,30]],
    ([x,y,z],{c,j})=>[x,y-(j>4?1:0)*Math.max(0,-c)*26,z],38);
  for(const a of sides) {
    panel(shin,m.edge,[[45,d-40],[41,d-86],[28,107],[8,76],[-6,111],[-13,d-58],[8,d-17]],4,1.91,[a*23,0,-8],[0,Math.PI/2,0]);
    bar(shin,m.skin,[s*9,10,16],[s*9,117,17],11,12,1.77);
  }
  tube(shin,m.edge,[[0,90,21],[0,132,32],[0,d-49,43],[0,d-24,34]],3.52);
  const foot=group(h,'Foot',heel,[0,s*.19,0]);
  pivot(foot,m,[0,0,0],26.3,64,m.edge,1);
  loft(foot,m.skin,[[-55,35,81,0,41,.53],[-50,36,82,0,40,.5],[-36,36,78,0,36,.55],[-22,32,62,0,22,.59],[1,29,37,0,4,.7],[12,25,29]],null,36);
  box(foot,m.under,[0,-57,41],[69,8,157],2.18);
  const toe=group(foot,'Toe cap',[0,-30,72],[.298,0,0]);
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
  tooling(m,0xa09ea0,0x7f7e82,0x615d60,.66);
  const head=b2Body(g,m,config.pack);
  for(const s of sides) leg(g,m,s);
  if(['jet','boost'].includes(config.pack)) b2Jets(g,m,config.pack==='boost');
  const weapon=b2Arm(g,m,-1,config);
  b2Arm(g,m,1,config);
  return {head,weapon};
}
