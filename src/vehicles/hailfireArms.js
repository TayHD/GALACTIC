import {box,cylinder,group,panel,ring,sides} from '../model/geometry.js';
import {axial,bar} from '../machines/hardware.js';
import {rivet} from './chassis.js';

export const rackPitch=posture=>posture==='salvo'?-.394:-.046;
export const gunPitch=cannon=>cannon==='down'?.212:0;
export const stageOffset=cannon=>cannon==='retract'?-61:0;

function missile(g,m,j,k) {
  const h=group(g,'Concussion missile');
  h.userData.cell=j*4+k+1;
  axial(h,m.gun,[[-106,1.8],[-105,3],[-75,3],[-68,4.1],[-61,4.1],[-55,7.84],[60,7.84]],14);
  cylinder(h,m.edge,[0,0,-64],5.4,9,'z',5.4,12);
  cylinder(h,m.bearing,[0,0,-102],3.62,4,'z',3.62,12);
  // All sections, including the rear collar, pass through the bore.
  axial(h,m.warhead,[[56,7.84],[62,7.84],[68,6.7],[73,3.9],[81,2.45],[82,1.1]],16);
  cylinder(h,m.brass,[0,0,66],7.96,3.2,'z',7.52,16);
  cylinder(h,m.gun,[0,0,77],3.41,4,'z',2.93,14);
}

function tube(g,m) {
  // Open nose and tail. The inner wall is visible on a spent rack.
  axial(g,m.under,[[-60,8.53],[-60,10.8],[-57,12],[-47,12],[-44,11.75],[42,11.75],
    [52,12],[55,10.4],[55,8.53],[54,8.53],[-59,8.53],[-60,8.53]],18,null,false);
  axial(g,m.bearing,[[41,11.68],[45,12.73],[53,12.73],[57,11.11],[57,8.57],[54,8.57]],20,null,false);
  axial(g,m.oxide,[[-55,11.69],[-53,12.64],[-48,12.64],[-46,11.7]],16,null,false);
  for(const z of [-34,6])cylinderSleeve(g,m.skin,z);
}

function cylinderSleeve(g,mat,z) {
  axial(g,mat,[[z-5.2,11.7],[z-4.4,13.2],[z+4.4,13.2],[z+5.2,11.7]],16,null,false);
}

export function battery(g,m,c) {
  const support=group(g,'Missile yoke',[0,494,-17]);
  bar(support,m.under,[71,-39,0],[87,0,0],34,42,3);
  cylinder(support,m.bearing,[83,0,0],18,40,'x',18,32);
  cylinder(support,m.skin,[91,0,0],22,18,'x',22,36);
  ring(support,m.black,[98,0,0],17,2.4,'x',28);
  const pivot=group(g,'Launcher trunnion',[117,494,-17],[rackPitch(c.posture),0,0]);
  cylinder(pivot,m.bearing,[0,0,0],12,27,'x',12,32);
  cylinder(pivot,m.edge,[14,0,0],10.7,6,'x',9.4,24);
  rivet(pivot,m,[18,0,0],5.4,'x',m.gun);
  const r=group(pivot,'Concussion missile battery',[45,45,0],[0,0,-Math.PI/4]);
  box(r,m.under,[0,-57,-13],[42,11,63],2.45);
  for(const z of [-34,6])for(const d of sides) {
    box(r,m.bearing,[d*53,0,z],[2.4,108,7],.71);
    box(r,m.bearing,[0,d*53,z],[108,2.4,7],.71);
    for(const u of [-37,37])rivet(r,m,[d*54,u,z],2.2,'x',m.edge);
  }
  for(let j=0;j<4;j++)for(let k=0;k<4;k++) {
    const h=group(r,'Launch tube',[(j-1.5)*26.4,(k-1.5)*26.4,0]);
    tube(h,m);
    if(c.payload==='full'||c.payload==='partial'&&(j+k)%2)missile(h,m,j,k);
  }
  return r;
}

// The lower barrel collapses in two nested stages. Retraction keeps
// the same parts and joint hierarchy as the deployed blaster.
export function blaster(g,m,c) {
  const support=group(g,'Blaster fork',[0,166,0]);
  cylinder(support,m.under,[0,46,0],25,49,'y',33,32);
  ring(support,m.bearing,[0,39,0],24,4.2,'y',32);
  for(const s of sides) {
    const tab=group(support,'Cheek plate',[s*24,0,0],[0,Math.PI/2,0]);
    panel(tab,m.skin,[[-11,-6],[-10,25],[-18,37],[23,37],[13,-5],[5,-12],[-7,-12]],9,1.4);
    rivet(tab,m,[0,0,6*s],6.7);
  }
  const gun=group(support,'Retractable blaster',[0,0,0],[gunPitch(c.cannon),0,0]);
  // A pair of stub axles leaves the interior of the tube free.
  for(const s of sides)cylinder(gun,m.bearing,[14.44*s,0,0],9.2,7.08,'x',9.2,28);
  axial(gun,m.gun,[[-79,1],[-78,10],[-74,12],[-15,12],[-9,14],[2,14],
    [5,12],[5,9.5],[-75,9.5],[-75,1]],28,null,false);
  for(const z of [-63,-52,-41])ring(gun,m.bearing,[0,0,z],12,1.5,'z',24);
  const step=stageOffset(c.cannon);
  const sleeve=group(gun,'Blaster sleeve',[0,0,step]);
  axial(sleeve,m.bearing,[[-2,5.72],[-2,8.75],[75,8.75],[79,10.35],[84,10.35],[85,8],[85,5.72],[-2,5.72]],24,null,false);
  const bore=group(sleeve,'Blaster muzzle',[0,0,step]);
  axial(bore,m.gun,[[73,3.1],[73,5.26],[97,5.26],[101,4.66],[130,4.66],[134,5.21],
    [146,5.21],[154,4.7],[154,3.1],[73,3.1]],24,null,false);
  cylinder(bore,m.black,[0,0,114],3.65,3,'z',3.65,20);
  ring(bore,m.edge,[0,0,145],4.8,.58,'z',20);
  for(const s of sides) {
    const guard=group(sleeve,'Muzzle vane',[0,0,81]);
    guard.scale.x=s;
    cylinder(guard,m.bearing,[13,0,0],7.5,12,'x',7.5,24);
    panel(guard,m.edge,[[12,12],[19,18.5],[19,-47],[12,-31]],6,.91);
    panel(guard,m.verde,[[14,8],[17,11],[17,-31],[14,-22]],1,.41,[0,0,3]);
    cylinder(guard,m.skin,[20,0,0],7,8,'x',5.5,20);
    rivet(guard,m,[24,0,0],3.14,'x');
  }
  return gun;
}
