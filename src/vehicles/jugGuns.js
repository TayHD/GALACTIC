import {group,box,cylinder,ellipsoid,loft,ring,sides,tau} from '../model/geometry.js';
import {axial} from '../machines/hardware.js';
import {facets} from '../machines/sheet.js';
import {turned} from '../props/fabrication.js';
import {rivet} from './chassis.js';

// Bare gun tube with a cooling jacket and a slotted muzzle.
function tubeOf(g,m,name,p,length,r) {
  const h=group(g,name,p);
  axial(h,m.gun,[[0,r*1.32],[length*.34,r*1.32],[length*.36,r*.92],[length*.8,r*.8],[length*.81,r*1.2],[length*.97,r*1.2],[length,r*1.05]],26);
  for(let i=0;i<4;i++)cylinder(h,m.bearing,[0,0,length*(.08+i*.07)],r*1.46,length*.03,'z',r*1.46,26);
  for(const s of sides)box(h,m.black,[s*r*1.1,0,length*.89],[r*.3,r*.7,length*.08]);
  cylinder(h,m.recess,[0,0,length+.4],r*.68,1.5,'z',r*.68,20);
  return h;
}

// Two armored cheeks with the gun cradle between them, on a broad ring.
export function mainTurret(g,m,{battery,condition}) {
  const wreck=condition==='wreck';
  const base=group(g,'Turret ring',[0,790,42]);
  turned(base,m.edge,[[122,8],[122,15],[114,22],[98,22]],52);
  cylinder(base,m.black,[0,14,0],100,14,'y',100,48);
  const turret=group(base,'Main turret',wreck?[31,7,-23]:[0,14,0],wreck?[.17,-.83,-.21]:[0,battery==='sweep'?.96:0,0]);
  cylinder(turret,m.bearing,[0,7,0],95,10,'y',95,48);
  const line=[[-96,12],[74,12],[88,38],[44,116],[-58,122],[-102,84]];
  const wall=(x,k)=>line.map(([z,y])=>[x,k?62+(y-62)*k:y,k?z*k:z]);
  for(const s of sides)facets(turret,m.skin,[wall(s*43),wall(s*78),wall(s*98,.72)]);
  facets(turret,m.skin,[-43,43].map(x=>[[x,12,-98],[x,84,-104],[x,112,-62],[x,100,-44],[x,12,-44]]));
  box(turret,m.under,[0,16,20],[86,10,130],2);
  box(turret,m.under,[0,60,-108],[128,50,28],4);
  const gun=group(turret,'Main cannon',[0,85,14],[wreck?.21:battery==='rise'?-.42:0,0,0]);
  cylinder(gun,m.bearing,[0,0,0],36,84,'x',36,32);
  facets(gun,m.skin,[[24,38,33],[52,38,30],[66,34,22]].map(([z,x,y])=>[[x,y,z],[x,-y,z],[-x,-y,z],[-x,y,z]]));
  for(const s of sides)if(!(wreck&&s<0))tubeOf(gun,m,'Main barrel',[s*19.5,0,41],214,13.5);
  if(wreck)cylinder(group(gun,'Main barrel',[-19.5,0,41]),m.char,[0,0,31],18,62,'z',14,14);
  return gun;
}

// Low cast dome on an armored collar. The guns lie in one hooded slot.
export function cupola(g,m,p,{battery,condition},aft=false) {
  const wreck=condition==='wreck',broken=aft&&(wreck||condition==='damaged');
  const base=group(g,aft?'Reverse cupola':'Forward cupola',p,[0,aft?Math.PI:0,0]);
  const r=aft?96:86,k=aft?92:82; // k places the trunnion
  turned(base,m.edge,[[r+20,-60],[r+20,4],[r+12,14],[r-4,14]],44);
  const dome=group(base,'Laser mount',[0,18,0],[0,wreck?-.7:battery==='sweep'?(aft?.66:-.62):0,0]);
  cylinder(dome,m.black,[0,-3,0],r-2,6,'y',r-2,40);
  loft(dome,m.skin,[[0,r],[r*.18,r],[r*.38,r*.9],[r*.55,r*.7],[r*.66,r*.42],[r*.69,r*.16]],null,40);
  for(const s of sides)facets(dome,m.skin,[s*30,s*46].map((x,i)=>[[x,4,r*1.1],[x,r*.42,r*1.06],[x,r*(.76-i*.06),r*.46],[x,r*.5,-r*.2],[x,4,-r*.2]]));
  facets(dome,m.skin,[-30,0,30].map(x=>[[x,r*.5,r*.86],[x,r*.8,r*.46],[x,r*.8,-r*.02],[x,r*.6,-r*.1],[x,r*.64,r*.4]]));
  const gun=group(dome,'Laser cannon',[0,k*.36,k*.35],[wreck?.16:battery==='rise'?-.38:0,0,0]);
  cylinder(gun,m.bearing,[0,0,0],25,58,'x',25,28);
  box(gun,m.under,[0,0,40],[56,30,50],3);
  // Joints for the muzzles stay at 182 and 219 from the trunnion.
  const reach=aft?219:182;
  for(const s of sides) {
    if(broken&&s>0)cylinder(gun,m.char,[s*14,0,81],13,46,'z',10,12);
    else tubeOf(gun,m,'Barrel',[s*14,0,58],reach-60,aft?11:9.5);
  }
  for(let i=0;i<8;i++){const a=tau*(i+.5)/8;rivet(base,m,[Math.sin(a)*(r+13),14,Math.cos(a)*(r+13)],4,'y');}
  return gun;
}

export function flankGun(side,m,{battery,condition}) {
  const h=group(side,'Side turret',[238,672,-14],[0,Math.PI/2,0]);
  const yaw=group(h,'Ball mount',[0,0,9],[0,battery==='sweep'?-.45:0,0]);
  const ball=group(yaw,'Turret ball',[0,0,0],[condition==='wreck'?.34:battery==='rise'?-.28:0,0,0]);
  ellipsoid(ball,m.skin,[0,0,0],[58,58,52],null,30);
  box(ball,m.under,[0,0,46],[62,34,22],3);
  ring(ball,m.under,[0,0,0],58.5,1.6,'x',40);
  for(const s of sides)tubeOf(ball,m,'Barrel',[s*15,0,48],86,9);
  return h;
}
