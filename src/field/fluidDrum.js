import {box,cylinder,group,panel,ring,sides,surface,tau} from '../model/geometry.js';
import {inventoryTag,screw,slide,translate,turned} from './hardware.js';

const turn=Math.PI/2;

// A pressed rib terminates at either side of the service strip. The cut
// faces stay visible when the strip is out. The lower lip is flatter
// than the curved crown and catches a different highlight.
function belt(g,m,height) {
  const band=group(g,'Drum bead',[0,height,0]);
  const shape=[[10,247],[10,252],[8,258],[5,262],[1.7,264],[-2.8,264],
    [-6,262],[-9,258],[-10,252],[-9,247]];
  const a=Math.asin(74/247);
  const strip=surface(band,m.cover,shape.length,82,(u,v,i)=>{
    const [y,r]=shape[i],t=a+v*(tau-2*a);
    return [r*Math.sin(t),y,r*Math.cos(t)];
  },{wrap:true,caps:true});
  const {cut}=strip.geometry.attributes;
  for(let j=0;j<=82;j++)for(let i=0;i<shape.length;i++){
    cut.setXY(j*shape.length+i,Math.min(j,82-j)*16,Math.abs(shape[i][0]-4)+1);
  }
}

function distributor(g,m,c) {
  const travel=c.ports==='free'?118:0;
  const strip=slide(g,'Drum manifold',[0,370,247],'manifold','z',travel,
    {seat:0,off:0,service:118,raise:0});
  // The rails seat at Z = 256, just above the two O-rings. Keeping
  // these on the drum leaves the back of the block flat as it releases.
  for(const side of sides){
    box(g,m.dark,[side*57,370,244],[24,293,24],2.4);
    for(const y of [238,502])screw(g,m,[side*58,y,254.55],3.84,.36);
  }
  box(strip,m.dark,[0,0,10.5],[141,298,3],1.34);
  panel(strip,m.frame,[[-56,-150],[56,-150],[68,-138],[68,135],
    [56,147],[-56,147],[-68,135],[-68,-138]],8.24,2.08,[0,0,15.4]);
  box(strip,m.cover,[0,0,18],[127,288,6],2.4);
  for(const s of sides){
    const y=87*s,port=group(strip,'Service port',[0,y,20]);
    cylinder(port,m.seal,[0,0,1],50,5,'z',49,44);
    cylinder(port,m.dark,[0,0,7],45,11,'z',45,44);
    ring(port,m.edge,[0,0,12],42,3.5,'z',48);
    cylinder(port,m.frame,[0,0,11],36,6,'z',35,36);
    for(let i=0;i<10;i++) {
      const q=group(port,'Socket',undefined,[0,0,tau*i/10]);
      cylinder(q,m.seal,[0,23,14],4.88,2,'z',5.69,10);
      cylinder(q,m.bearing,[0,23,15],3.4,1,'z',3.1,10);
    }
    cylinder(port,m.seal,[0,0,15],16,4,'z',16,12);
    cylinder(port,s<0?m.brick:m.caution,[0,0,18],14,4,'z',12.7,12);
    box(port,m.dark,[0,0,20],[15,3.8,1.2],.57,[0,0,s*.42]);
    for(const d of sides)screw(strip,m,[d*52,s*134,21],4.43,d*.51);
    // A separate recessed seat stays on the tank when the plate lifts off.
    cylinder(g,m.dark,[0,370+y,245],43,13,'z',43,44);
    cylinder(g,m.edge,[0,370+y,252],32,4,'z',31,36);
    ring(g,m.seal,[0,370+y,254],24,2,'z',36);
    cylinder(g,m.dark,[0,370+y,254],19,3,'z',17.8,24);
  }
  inventoryTag(strip,m,[0,0,21.2],1.1);
}

function roof(g,m,c) {
  const travel={seat:[0,0,0],raise:[0,165,0],clear:[-515,165,36],off:[-515,-762,36]};
  const cap=translate(g,'Drum cap',[0,762,0],'cap',travel[c.cap],{...travel,service:travel.off});
  // The neck enters the cap from below. Follow its bore up to the
  // underside of the lid, then down the recessed face of the crown.
  turned(cap,m.frame,[[66,162],[66,176],[62,181],[4,181.5],[0,185],[0,197],
    [4,202],[10,204],[19,204],[23,202],[25,198],[28,198],[78,190],[83,187],
    [85,183],[85,176],[82,171],[70,168],[69,165]],76);
  cylinder(cap,m.dark,[0,67,0],161,7,'y',161,76);
  cylinder(cap,m.cover,[0,70,0],151,3,'y',148,76);
  for(let i=0;i<8;i++){
    const lug=group(cap,'Cap lug',undefined,[0,(i+.5)*tau/8,0]);
    box(lug,m.edge,[0,49,195],[12,60,14],2.49,[-.147,0,0]);
    box(lug,m.frame,[0,51,202],[6.4,43,3],1.34,[-.147,0,0]);
  }
  const plug=group(cap,'Filler key',[76,72,0],[-turn,0,0]);
  cylinder(plug,m.dark,[0,0,0],31,4,'z',30,32);
  cylinder(plug,m.edge,[0,0,3],26,5,'z',25,24);
  cylinder(plug,m.frame,[0,0,7],17,4,'z',16.4,8);
  box(plug,m.dark,[0,0,9],[22,5,2],.96,[0,0,.42]);
}

export function fluidDrum(g,m,c) {
  // Deep bore and rolled shoulder share a single shell. The inner wall
  // returns to the bottom so both the open neck and the underside hold up.
  turned(g,m.paint,[[5,159],[6,178],[11,195],[21,210],[36,222],[56,233],
    [86,244],[114,249],[126,249],[136,246],[152,238],[168,235],[182,237],
    [202,246],[213,249],[522,249],[535,246],[561,238],[580,237],
    [594,243],[601,252],[608,255],[625,255],[685,250],[704,246],[722,238],
    [737,225],[749,208],[756,191],[762,185],[764,177],[821,177],[824,174],
    [824,156],[820,152],[763,152],[733,161],[719,190],[697,222],[645,229],
    [469,223],[185,220],[106,218],[69,205],[40,178],[34,152]],80).name='Transport drum';
  turned(g,m.seal,[[0,156],[0,180],[4,183],[11,182],[15,177],[14,151],[5,149]],72,true);
  turned(g,m.frame,[[755,181],[756,194],[760,196],[762,195],[762,179],[759,177]],80,true);
  for(const y of [769,779,801,811])
    turned(g,m.edge,[[y-2,176],[y-1,179.9],[y+1,179.9],[y+2,176]],80,true);
  turned(g,m.seal,[[786,175],[786,179],[792,179.7],[794,178],[794,175]],80,true);
  for(const y of [218,295,372,449])belt(g,m,y);
  const top=group(g,'Drum bead',[0,532,0]);
  turned(top,m.cover,[[-12,242],[-12,253],[-10,259],[-6,264],[1,265],[7,262],
    [10,257],[12,250],[12,239]],80,true);
  // Neutral service paint with narrow chime and fluid identification lines.
  turned(g,m.frame,[[157,234],[159,237],[176,237],[178,235]],80,true);
  turned(g,m.frame,[[561,236],[564,239],[581,239],[584,236]],80,true);
  turned(g,m.caution,[[675,249],[676,251.8],[696,249.1],[697,246]],80,true);
  turned(g,m.caution,[[658,251],[659,253.5],[665,253.1],[666,251]],80,true);
  distributor(g,m,c);
  roof(g,m,c);
}
