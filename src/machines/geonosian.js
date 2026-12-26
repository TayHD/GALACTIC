import {V,group,sides,tau,mix,surface,through,ellipsoid,cylinder,loft,ring,tube} from '../model/geometry.js';
import {spine,geonosianMaterials,skull,thorax,legs,girdle,segment,wings} from './geoAnatomy.js';
import {metal,bar,shaft,axial} from './hardware.js';
import {joint} from './b1Limbs.js';

// Forked emitter. The top and bottom guards wrap part of the round
// barrel, then taper away on either side of the firing aperture.
function caster(g,m,c) {
  const h=group(g,'Sonic blaster',[-96,681,136],[.143,.913,-.053]);
  axial(h,m.strap,[[-106,7,13,0,34],[-74,15,22,0,36],[-28,22,24,0,33],[55,18,16,0,29],[127,21,29,0,26],[192,22,31,0,19]],31);
  axial(h,m.bronze,[[-77,12,11,0,54],[-26,22,19,0,49],[4,23,19,0,49],[96,17,13,0,47],[122,19,18,0,49]],29);
  axial(h,m.horn,[[88,14],[143,27],[167,43],[199,49],[218,53],[265,53],[319,48],[342,44]],38);
  axial(h,m.bronze,[[98,22],[136,29],[177,47],[212,59],[231,56]],38);
  axial(h,m.under,[[221,55],[258,52],[311,49],[342,45]],38);
  for(const [z,r,t,mat] of [[122,27,4,m.rim],[146,36,3,m.brown],[189,53,6,m.bronze],[222,56,4,m.rim],
    [247,52,3,m.bearing],[324,47,3,m.bearing],[343,44,4,m.bearing],[345,32,3.6,m.brown]])ring(h,mat,[0,0,z],r,t,'z',37);
  cylinder(h,m.fold,[0,0,345],39,5,'z',37,36);
  cylinder(h,c.charge==='on'?m.green:m.brown,[0,0,349],31,5,'z',30,43);
  ellipsoid(h,c.charge==='on'?m.amber:m.bronze,[0,0,351],[12,12,6]);
  for(const s of sides) {
    const fin=group(h,'Resonator guard',[0,0,0],[0,0,s===1?Math.PI:0]);
    const path=[[80,55,9],[146,61,21],[214,66,32],[265,66,31],[341,56,22],[377,52,12],[406,45,1]];
    surface(fin,m.bronze,19,33,(u,v)=>{
      const [z,y,w]=through(path,v);
      const x=Math.sin(u*tau)*w;
      return [x,y+Math.cos(u*tau)*(4+Math.sin(v*4))-.01*x*x,z];
    },{wrap:true,caps:true});
    spine(fin,m.rim,path.map(([z,y,w],i)=>[0,y+4,z,i===6?.31:2.37]),1,8);
    spine(h,m.brown,[[s*7,2,407,.36],[s*41,-1,371,1.4],[s*48,0,332,2.89],[s*51,0,299,3.71]],1);
    spine(h,m.bronze,[[s*18,46,22,7],[s*15,51,98,8],[s*27,16,157,7],[s*31,-23,187,7],[s*28,-51,201,8]],.94);
    spine(h,m.brown,[[s*6,24,44,6],[s*8,-6,63,5],[s*4,-46,24,4],[s*9,-52,3,4]]);
  }
  spine(h,m.strap,[[0,41,12,14],[0,0,5,16],[0,-24,-7,14],[0,-74,-29,19],[0,-83,-18,8]]);
  return h;
}
function pike(g,m) {
  const h=group(g,'Geonosian pike',[-247,511,121],[.114,0,.403]);
  cylinder(h,m.bronze,[0,67,0],10.2,1031);
  for(const y of [-434,-203,-144,117,158,492,551]){
    cylinder(h,m.rim,[0,y,0],13,13);
    ring(h,m.brown,[0,y+11,0],11,2.34);
    ring(h,m.brown,[0,y-11,0],11,2.34);
  }
  cylinder(h,m.strap,[0,-21,0],12,228);
  loft(h,m.under,[[549,9],[577,15,12],[581,22,15],[615,15,7],[733,2,3],[757,.53]]);
  spine(h,m.rim,[[0,574,11,4],[0,603,11,4],[0,731,3,.41]],.83);
  return h;
}
function knot(h,m,x,y,z,w=11){
  ellipsoid(h,m.husk,[x,y,z],[w*1.1,w,w*.93],undefined,16);
}
function claw(g,m,point,angles,s,mode) {
  const h=group(g,'Grip',point,angles);
  const relaxed=mode==='open',under=mode==='cradle';
  if(under)h.rotation.z-=.13;
  h.scale.x=s;
  ellipsoid(h,m.scale,[s*18,1,0],[18,33,27],[0,.41,.144]);
  for(const j of [-1,1]){
    const y=j*13;
    const digit=group(h,'Finger',[0,y,0],[-j*(relaxed?.205:.06),0,0]);
    const path=relaxed?[[s*16,1,5,11],[s*17,0,39,11],[s*11,0,72,8],[s*9,-19,97,7],[s*2,-29,112,2]]:
      [[s*21,0,4,11],[s*16,0,23,12],[s*-6,1,26,10],[s*-19,0,15,8],[s*-23,1,-1,6]];
    for(const [x,y,z,r] of path.slice(1,3))knot(digit,m,x,y,z,r);
    spine(digit,m.scale,path,.914,12);
    const [x,yy,z]=path.at(-1);
    spine(digit,m.horn,[[x,yy,z,6],[x+7*s,yy-2,z-9,3],[x+14*s,yy-3,z-11,.52]],.93,8);
  }
  spine(h,m.husk,[[s*21,-4,0,15],[s*12,-22,-14,12],[0,-27,-25,11],[-s*19,-24,-18,10],[-s*26,-13,-5,4]],.93);
  return h.position.clone().add(V(s*26,4,-9).applyEuler(h.rotation)).toArray();
}
function arms(g,m,c) {
  const staff=c.weapon==='pike',free=c.weapon==='none';
  const weapon=free?group(g,'Open hands'):staff?pike(g,m):caster(g,m,c);
  const mount=(x,y,z)=>V(x,y,z).applyQuaternion(weapon.quaternion).add(weapon.position).toArray();
  for(const s of sides) {
    const h=group(g,'Warrior arm');
    const relaxed=free||staff&&s>0;
    const a=[s*93,810,-12];
    const hand=relaxed?[s*176,452,62]:staff?mount(0,0,0):s<0?mount(0,-14,-3):mount(0,-51,161);
    const angles=relaxed?[1.014,.08*s,-.33*s]:staff?[.114,0,.403]:s<0?[.143,.913,-.053]:[1.263,.98,.132];
    const wrist=claw(h,m,hand,angles,s,relaxed?'open':!staff&&s===1?'cradle':'grip');
    const bend=joint(a,wrist,201,212,[s*1.23,-.91,-.132]);
    ellipsoid(h,m.husk,a,[29,31,28]);
    segment(h,m,a,bend,22,22);
    spine(h,m.horn,[[...bend,17],[bend[0]+s*14,bend[1]-13,bend[2]-8,9],[bend[0]+s*32,bend[1]-32,bend[2]-21,1]]);
    const low=segment(h,m,bend,wrist,27,21,true);
    const len=V(...wrist).distanceTo(V(...bend));
    for(const y of [len*.843,len*.917]){
      cylinder(low,m.bronze,[0,y,0],25,13,'y',27,26);
      ring(low,m.rim,[0,y+6,0],26,2.1);
    }
    knot(h,m,...wrist,19.39);
  }
  return weapon;
}
export function geonosian(g,m,c) {
  geonosianMaterials(m);
  const h=group(g,'Geonosian warrior');
  const head=skull(h,m,c.weapon==='sonic'?.24:-.155);
  thorax(h,m,c);
  wings(h,m,c);
  girdle(h,m);
  legs(h,m,c);
  const weapon=arms(h,m,c);
  return {head,weapon};
}
