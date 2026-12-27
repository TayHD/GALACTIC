import {group,box,cylinder,ring,tube,panel,sides} from '../model/geometry.js';
import {axial,bar,metal,pivot,shaft,tooling} from '../machines/hardware.js';
import {formed} from '../machines/sheet.js';
import {displayScale} from '../model/vehicleScale.js';
import {rivet,fasteners,flange,republicFinish} from './chassis.js';
import {podLegs} from './podLeg.js';
import {podShell} from './podShell.js';
import {controls} from './cloneCrew.js';

const meters=11/378.5;

// A hollow flared shroud, with an open annular lip and four slotted
// bridges over the narrower barrel. The recessed bore moves with the tube.
function shroud(g,m,a,z,r) {
  const h=group(g,'Muzzle sleeve',[0,0,z]);
  const n=z-a,t=-.56*n;
  axial(h,m.edge,[[-n,r*1.01],[1.17-n,r*1.08],[2.3-n,r*1.08],[2.33-n,.71*r],[-n,.71*r]],36,null,false);
  axial(h,m.bearing,[[t,r],[t+.65,r],[-1,r*.86],[-.34,r*.847],[0,r*.803],[0,r*.635],[-.66,r*.61],[t,r*.65]],44,null,false);
  axial(h,m.black,[[-n,.776*r],[t+1,.73*r],[t+1,.55*r],[-n+4,.55*r]],36,null,false);
  cylinder(h,m.recess,[0,0,-n+1],.75*r,3.7,'z');
  for(let i=0;i<4;i++){
    const bridge=group(h,'Bridge',[0,0,0],[0,0,Math.PI*(i+.5)/2]);
    box(bridge,m.bearing,[0,r*.802,(-n+t)/2],[r*.82,r*.277,t+n+1.53],.43);
  }
  ring(h,m.edge,[0,0,-.8],r*.806,r*.082,'z',40);
  return h;
}

function spineGun(g,m) {
  const h=group(g,'Axial cannon',[0,284.5,0]);
  axial(h,m.under,[[-38,15],[-16,15],[-1,12],[6,11]],44);
  // Stagger the lip around the inclined deck so the gun has a socket
  // at the shoulder as well as a recoil collar below it.
  axial(h,m.edge,[[-16,15],[-4,15.8],[1,14.2],[1.5,12],[-5,11]],52,
    ([x,z,y])=>[x,z+y*1.06,y],false);
  for(const z of [3,5])ring(h,m.edge,[0,0,z],10.5,1.22,'z',40);
  const slide=group(h,'Axial tube');
  axial(slide,m.bearing,[[-9,10.41],[-2,10.32],[24,8.75],[43,7.62],[225,5.83],[241,5.73]],48);
  for(const z of [9,16,42,141,237])ring(slide,m.black,[0,0,z],(z<20?10.24:z===42?7.58:z===141?6.7:5.93),.46,'z',36);
  for(const z of [41,143,236])ring(slide,m.edge,[0,0,z],z<100?7.54:z<200?6.6:5.88,.53,'z',36);
  shroud(slide,m,239,290,7.73);

  const post=group(g,'Lower gun post',[0,201.5,-7]);
  cylinder(post,m.bearing,[0,17,0],9.73,11);
  cylinder(post,m.black,[0,10,0],6,8);
  for(const s of sides)box(post,m.edge,[s*5.41,6,0],[2.34,12,10],.65);
  const chin=group(post,'Chin cannon');
  pivot(chin,m,[0,0,0],5.64,14,m.edge,2);
  box(chin,m.bearing,[0,0,6],[7.3,8,31],.89);
  for(const s of sides){
    box(chin,m.under,[s*3.6,0,13],[2.1,7.48,17],.66);
    fasteners(chin,m,[s*4.45,-1,8],[s*4.45,-1,19],3,.63,'x');
    bar(chin,m.edge,[s*2,-2,1],[s*2,-10,1],1.6,2.5,.49);
    bar(chin,m.edge,[s*2,-9.6,0],[s*2,-9.6,17],1.6,2.5,.49);
  }
  const lower=group(chin,'Chin tube',[0,0,14]);
  axial(lower,m.bearing,[[-2,3.8],[6,3.71],[15,3.23],[85,2.68],[91,2.63]],32);
  for(const z of [9,14,60,85])ring(lower,m.black,[0,0,z],z<19?3.53:2.82,.42,'z',28);
  shroud(lower,m,88,114.5,3.55);
  return h;
}

function shield(g,m) {
  const h=group(g,'Gunner shield');
  // The peak is ahead of the trunnion. The aft edge ends in front of
  // the gunner, leaving an open sight line on both sides of the receiver.
  for(const s of sides) {
    const a=group(h,'Roof facet');a.scale.x=s;
    const roof=[[0,39.95,27],[21,13,54],[21,13,-52],[0,24,-42]];
    formed(a,m.skin,[[27,0],[54,21],[-52,21],[-42,0]],2.1,
      (z,x,h)=>{
        const t=x/21,k=(z+42+10*t)/(69+37*t);
        return [x,h+(1-t)*(24+15.95*k)+13*t,z];
      });
    bar(a,m.edge,[0,23.5,-42],[21,13,-52],1.54,1.41,.31);
    panel(a,m.skin,[[0,39.95],[21,13],[0,19]],1.53,.43,undefined,undefined,
      (x,y,z)=>[x,y,z+27+(39.95-y)*.955+x*.06]);
    bar(a,m.under,[0,19,47],[21,13,54],1.7,1.77,.46);
    bar(a,m.bearing,[13,10,9],[19,12,49],1.73,1.7,.36,[0,1,0]);
    bar(a,m.bearing,[15,11,-18],[20,13,-49],1.54,2.28,.37,[0,1,0]);
    bar(a,m.edge,roof[1],roof[2],1.68,2.17,.56,[0,1,0]);
    bar(a,m.edge,roof[0],roof[1],1.48,1.74,.46);
    bar(a,m.edge,[15,4,0],[15,15,0],4.1,15,.76);
    box(a,m.edge,[13,11,12],[4,3.5,39],.61);
    for(const z of [-47,-26,0,25,49])rivet(a,m,[20.58,13,z],.62,'x');
  }
  bar(h,m.trim,[0,24,-42],[0,39.95,27],1.75,1.55,.53,[0,1,0]);
}

function seat(g,m,c) {
  const mount=group(g,'Gunner perch');
  box(mount,m.under,[0,-11,-40],[20,3,65],1.03);
  for(const s of sides){
    box(mount,m.bearing,[10*s,-11,-44],[5,2.46,41],.65);
    box(mount,m.edge,[8*s,-10.5,-42],[5,1.94,14],.5);
    for(let i=0;i<5;i++)box(mount,m.bearing,[8*s,-9.41,-46+i*2],[4,.55,.92],.17);
    bar(mount,m.edge,[8*s,-10,-65],[8*s,7,-73],2,4,.64);
    bar(mount,m.bearing,[2*s,-10,-19],[2*s,-3,-57],1.48,1.78,.46);
  }
  box(mount,m.bearing,[0,-5.61,-61],[11,8.4,12],.96);
  box(mount,m.under,[0,-1.28,-63],[13,1.73,12],.79);
  box(mount,m.black,[0,.12,-63],[11,1.65,11],.76);
  box(mount,m.edge,[0,4,-73],[18,13,3],.75,[-.24,0,0]);
  box(mount,m.black,[0,4,-71.1],[15,11,2],.84,[-.24,0,0]);
  bar(mount,m.under,[6,-7,-69],[6,17,-81],1.6,1.88,.41);
  shaft(mount,m.edge,[6,15,-80],[6,19,-82],1.38);
  box(mount,m.edge,[0,10,-38],[13,8,5],.63,[.23,0,0]);
  box(mount,m.window,[0,11,-40.2],[9,4,1],.29,[.23,0,0]);
  return controls(mount,m,c,{
    position:[0,5.66,-60],scale:1.85/(1125*meters),lean:.159,
    hardware:.123,grip:[150,161,305],knee:[124,-48,219],foot:[121,-242,222],toe:.05
  },[0,10,-38]);
}

function battery(h,m,c) {
  const base=group(h,'Upper battery',[0,337.5,-99],[0,c.turret==='turn'?-.544:0,0]);
  cylinder(base,m.bearing,[0,-12.7,0],21,4,'y',20,48);
  ring(base,m.black,[0,-13,0],21.1,1.36);
  box(base,m.under,[0,-6,-10],[31,10,47],1.61);
  box(base,m.bearing,[0,0,-18],[28,20,33],1.77);
  for(const s of sides) {
    box(base,m.edge,[s*14.7,-1,-9],[4.52,19,38],.92);
    box(base,m.skin,[s*17.16,-1,-17],[2.23,16,22],.53);
    fasteners(base,m,[s*18.21,-5,-26],[s*18.21,-5,-11],3,.81,'x');
    box(base,m.under,[s*10,6,-37],[6,9,8],.55);
  }
  shield(base,m);
  const gun=group(base,'Pod gun elevation',[0,0,0],[c.turret==='rise'?-.12:0,0,0]);
  pivot(gun,m,[0,0,0],9.65,38,m.edge,2);
  flange(gun,m,[19.7,0,0],8.7,2.2,'x',m.skin,8);
  flange(gun,m,[-19.7,0,0],8.7,2.2,'-x',m.skin,8);
  axial(gun,m.bearing,[[4,7],[45,6.4],[56,7.84],[69,6.6]],40);
  for(const s of sides){
    bar(gun,m.edge,[s*7,-5,10],[s*7,-11,10],2.2,2.5,.42);
    bar(gun,m.edge,[s*7,-10,9],[s*7,-10,48],2.2,2.5,.42);
    bar(gun,m.edge,[s*7,-11,48],[s*7,-3,48],2.2,2.5,.42);
  }
  tube(gun,m.bearing,[[0,-6,28],[0,-13,29],[0,-16,34],[0,-16,44],[0,-13,49],[0,-7,49]],1.24);
  axial(gun,m.edge,[[51,9.67],[55,9.4],[98,7.33],[99,7.13]],36);
  for(const z of [52,57,62,67,72,77,82,87]){
    ring(gun,m.bearing,[0,0,z],9.64-(z-52)*.052,.85,'z',36);
  }
  ring(gun,m.oxide,[0,0,97],7.36,.69,'z');
  const slide=group(gun,'Upper tube',[0,0,89]);
  axial(slide,m.bearing,[[0,5.35],[44,4.75],[117,4.3],[124,4.21]],36);
  for(const z of [13,40,83])ring(slide,m.black,[0,0,z],5.31-z*.011,.38,'z',36);
  shroud(slide,m,117.5,156.5,5.85);
  const crew=seat(base,m,c);
  return crew?.helmet||base;
}

export function atap(g,m,c) {
  republicFinish(tooling(m,0xb8b9b2,0x91958f,0x44474a,.402));
  m.olive=metal('Service panel',0x686c4c,.516,.387,1.281);
  const h=group(g,'Assault walker');
  h.scale.setScalar(3.078);
  displayScale(g,meters,h.scale.x);
  podLegs(h,m,c);
  podShell(h,m);
  return {weapon:spineGun(h,m),head:battery(h,m,c)};
}
