import {group,loft,patch,panel,sides,ellipsoid,box,cylinder} from '../model/geometry.js';
import {bar,linkage,axial} from '../machines/hardware.js';

// The transport holds many clones. This low-density counterpart of the
// primary armor keeps the silhouette and visor profiles at bench scale.
// The neck attachment and fin stations match the full-size models.
function passengerHelmet(g,m,first) {
  const h=group(g,first?'Phase I helmet':'Phase II helmet',[0,379,22]);
  loft(h,m.skin,[[14,53,63],[29,66,76],[47,67,74],[76,62,68],[118,61,72],[141,62,72],[161,54,64],[176,41,48],[187,24,30],[191,5,6]],null,20);
  loft(h,m.black,[[116,64,78,0,2,.87],[122,64,76,0,2,.88]],null,20);
  const ridge=first?[[-59,146],[-47,184],[-14,204],[21,204],[40,198],[63,163],[60,150],[5,174]]:
    [[-71,140],[-52,174],[-18,196],[17,196],[49,179],[62,158],[42,159],[-19,171]];
  panel(h,m.skin,ridge,16,0,[0,0,0],[0,-Math.PI/2,0]);
  for(const s of sides){
    const f=group(h,'Visor and cheek');f.scale.x=s;
    const lower=first?[[0,71,91],[6,71,90],[15,96,85],[33,106,76],[52,108,59],[58,110,37]]:
      [[0,69,91],[5,69,91],[9,101,84],[24,102,82],[49,93,63],[54,95,52]];
    const upper=[[0,114,81],[6,114,81],[15,114,80],[31,114,74],[48,114,64],[56,114,52]];
    patch(f,m.black,[lower,upper],.56,3);
    patch(f,m.skin,[upper,upper.map(([x,y,z])=>[x,117,z+.5])],.64,2);
    const jaw=first?[[0,69,92],[6,68,91],[16,59,88],[29,48,82],[45,31,65],[65,42,32]]:
      [[0,70,92],[6,69,92],[12,66,91],[26,59,87],[42,47,70],[62,59,35]];
    const base=first?[[0,18,100],[6,19,99],[16,19,97],[32,24,84],[48,29,68],[69,36,27]]:
      [[0,18,98],[6,18,97],[14,17,94],[32,20,85],[48,26,66],[67,36,34]];
    const seam=jaw.map(([x,y,z],i)=>[x,y-(i>3?2:first?6:10),z+4]);
    patch(f,m.skin,[jaw.slice(1),lower.slice(1)],.539,3);
    patch(f,m.under,[seam,jaw],.56,3);
    patch(f,m.skin,[base,seam],.65,3);
    patch(f,m.edge,[base.map(([x,y,z])=>[x*.88,8,z*.743]),base],.56,2);
    box(f,m.skin,[62,79,7],[11,72,32]);
    cylinder(f,m.edge,[69,102,4],16,7,'x',16,12);
    cylinder(f,m.skin,[72,102,4],13,7,'x',13,12);
    if(!first){
      axial(f,m.skin,[[-42,18,17,53,42],[-8,21,22,54,45],[38,19,22,52,41],[77,15,16,38,31]],12);
      cylinder(f,m.under,[38,32,76],13,11,'z',11,12);
      cylinder(f,m.black,[38,32,81],9,7,'z',8,10);
      for(let i=0;i<5;i++)box(f,m.under,[71,47,-14+7*i],[6,11,3]);
    }
  }
  box(h,m.under,[0,24,99],[first?14:31,first?9:22,6]);
  if(!first)for(let j=0;j<3;j++)box(h,m.black,[0,21+6*j,103],[27,3,5]);
  return h;
}
function segment(g,m,a,b,width,wrist,front=[0,0,1]) {
  const [leg,l]=linkage(g,'Armor segment',a,b,front);
  cylinder(leg,m.black,[0,l/2,0],width*.62,l,'y',wrist*.71,10);
  loft(leg,m.skin,[[l*.09,width*.86],[l*.15,width],[l*.67,wrist*1.14],[l*.91,wrist]],null,12);
  cylinder(leg,m.edge,[0,l*.894,0],wrist*1.032,4,'y',wrist*.97,10);
}
export function passenger(m,first) {
  const h=group(null,'Seated infantry');
  loft(h,m.under,[[-63,88,52],[0,119,79],[57,107,61],[186,102,70],[228,126,86],[326,133,79],[365,51,45],[412,49,48]],null,14);
  loft(h,m.skin,[[64,111,72],[111,106,71],[153,107,67],[218,118,79]],null,14);
  loft(h,m.skin,[[0,128,76],[45,125,78]],null,14);
  for(let j=-2;j<=2;j++)box(h,m.skin,[39*j,23,81-j*j*4],[29,53,21]);
  loft(h,m.skin,[[173,123,81],[199,127,87],[289,129,99],[331,106,91],[363,44,49]],null,16);
  for(const s of sides) {
    const q=group(h,'Plates');q.scale.x=s;
    panel(q,m.skin,[[0,292],[105,259],[91,334],[31,359],[0,331]],22,0,[0,0,87],null,(x,y,z)=>[x,y,z-x*x*.0039]);
    const hip=[75,4,0],knee=[103,-39,195],ankle=[102,-251,159];
    segment(q,m,hip,knee,64,49,[0,1,0]);
    segment(q,m,knee,ankle,46,32);
    ellipsoid(q,m.under,knee,[46,43,47],null,12);
    ellipsoid(q,m.skin,[106,-43,231],[46,54,22],[-.2,0,0],12);
    axial(q,m.skin,[[111,24,28,102,-282,.62],[171,38,42,102,-272,.62],[226,33,23,102,-290,.62],[271,27,14,102,-299,.64]],10);
    box(q,m.edge,[102,-316,195],[66,12,162]);
    const shoulder=[128,312,-6],elbow=[166,162,36],wrist=[s===1?107:61,115,162];
    segment(q,m,shoulder,elbow,47,39);
    loft(q,m.skin,[[254,47,65,143,6],[297,51,70,137,-1],[335,42,63,134,-5],[358,16,31,117,-7]],null,12);
    ellipsoid(q,m.black,elbow,[34,35,39],null,10);
    segment(q,m,elbow,wrist,38,32,[0,1,0]);
    ellipsoid(q,m.black,wrist,[33,39,31],null,10);
    box(q,m.skin,[wrist[0],145,169],[44,8,42]);
  }
  const gun=group(h,'Slung DC-15S',[0,118,176],[0,0,.045]);
  box(gun,m.black,[-75,0,0],[156,44,28]);
  box(gun,m.gun,[-116,-8,0],[99,21,41]);
  box(gun,m.gun,[-37,-25,0],[19,46,24],0,[0,0,-.43]);
  cylinder(gun,m.under,[63,3,0],15,198,'x',13,12);
  cylinder(gun,m.black,[132,3,0],18,57,'x',18,10);
  for(let j=0;j<5;j++)cylinder(gun,m.black,[18+14*j,3,0],17,6,'x',17,12);
  passengerHelmet(h,m,first);
  return h;
}
