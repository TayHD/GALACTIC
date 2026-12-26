import {group,box,panel,cylinder,ring,tube,sides,insetScrew,loft,ellipsoid,tau,V,surface,mix} from './geometry.js';

// As with the standard DC series, all contact coordinates here are in
// the weapon's local frame. The bores point along local positive X.
function turning(h,material,a,b,r,d=r,y=0,z=0) {
  cylinder(h,material,[(a+b)*.5,y,z],r,b-a,'x',d,41);
}
export function rps6(root,m,c) {
  const elevated=c.body==='katarn'||!['none','recon','airborne'].includes(c.shoulder);
  const bulky=c.helmet==='katarn'||c.body==='katarn'||['finder','aerial'].includes(c.optic);
  const h=group(root,'RPS-6 launcher',[bulky?-155:-127,elevated?990:960,242]);
  h.rotation.set(0,-1.426,.012,'YXZ');
  h.userData.pose='shoulder';
  h.userData.trigger=[25,-61,0];
  turning(h,m.gun,-195,233,38);
  turning(h,m.moulding,16,210,39.12);
  turning(h,m.metal,-213,-166,35,39);
  turning(h,m.stock,-130,-108,41);
  turning(h,m.gun,-147,-133,39,41);
  for(const [x,r,w,mat] of [[-158,39,7,m.bolt],[-135,42,5,m.graphite],[-81,39,9,m.metal],[32,42,14,m.gun],[179,40,9,m.gun],[199,41,8,m.stock],[229,42,9,m.gun],[239,39,7,m.alloy]]) {
    turning(h,mat,x-w*.5,x+w*.5,r);
  }
  cylinder(h,m.recess,[243,0,0],31,4,'x');
  ring(h,m.metal,[245,0,0],33,3.46,'x');
  ring(h,m.graphite,[245.6,0,0],25,2.29,'x');
  for(const s of sides){
    box(h,m.gun,[109,0,s*39],[132,2.68,2],.61);
    for(const j of [-87,-14,17]) {
      box(h,m.metal,[j,0,s*38],[9,67,21],2.31);
      insetScrew(h,m,[j,24,s*49],'z',2.81);
      insetScrew(h,m,[j,-24,s*49],'z',2.81);
    }
    box(h,m.gun,[-34,1,s*35],[119,52,13],2.43);
    box(h,m.graphite,[-51,1,s*43],[56,34,5],2.48);
    box(h,m.metal,[-51,2,s*46],[45,28,4],1.31);
    box(h,m.alloy,[-56,-3,s*48],[23,7,3],.96);
  }
  box(h,m.gun,[-29,33,0],[114,17,54],2.67);
  box(h,m.stock,[-25,42,0],[91,7,37],1.13);
  cylinder(h,m.metal,[-35,48,27],10,79,'x');
  for(const x of [-68,3])turning(h,m.gun,x-8,x+7,12,12,48,27);
  cylinder(h,m.lens,[11,48,27],8,3,'x');
  box(h,m.gun,[-39,43,19],[34,21,18],3.3);
  // Tapered rear housing and open vent slots around the tail.
  turning(h,m.gun,-296,-217,25.4,26.1);
  turning(h,m.metal,-223,-211,28,34.5);
  turning(h,m.stock,-353,-293,21.8);
  turning(h,m.gun,-476,-343,16.1);
  turning(h,m.metal,-526,-475,15.7,18.1);
  for(const x of [-511,-483,-463,-331,-301])ring(h,m.metal,[x,0,0],x<-420?17:22,1.87,'x',32);
  for(let j=0;j<12;j++) {
    const fin=group(h,'Cooling flute',[0,0,0],[j*tau/12,0,0]);
    box(fin,m.metal,[-320,23,0],[44,5,5],1.16);
    if(j%2)box(fin,m.gasket,[-418,16,0],[77,2,4],.65);
  }
  turning(h,m.gun,-608,-518,22);
  turning(h,m.recess,-612,-604,17);
  ring(h,m.metal,[-611,0,0],18,2.82,'x');
  for(let j=0;j<5;j++){
    const f=group(h,'Vent',[0,0,0],[tau*j/5,0,0]);
    box(f,m.recess,[-563,22,0],[62,3,7.4],1.37);
  }
  const cradle=group(h,'Shoulder rest');
  panel(cradle,m.gun,[[-218,-23],[-196,-46],[-167,-32],[-144,-28],[-121,-33],[-99,-58],[17,-58],[32,-49],[33,-30],[-81,-27]],43,2.11);
  tube(cradle,m.stock,[[-211,-42,0],[-179,-34,0],[-147,-33,0],[-126,-39,0],[-102,-55,0]],7.21);
  const grip=group(h,'Pistol grip',[25,-61,0]);
  panel(grip,m.gun,[[-48,18],[-12,13],[-17,-65],[-7,-78],[-58,-79],[-58,-71],[-48,-62]],23,1.92);
  for(const s of sides) {
    box(grip,m.stock,[-32,-39,s*12],[28,57,4],2.11);
    for(let j=0;j<6;j++)box(grip,m.gasket,[-33,-22-j*8,s*15],[21,4,1.6],.68,[0,0,.144]);
  }
  tube(grip,m.alloy,[[-24,-75,0],[6,-75,0],[14,-65,0],[14,-23,0],[12,6,0]],2.62);
  tube(grip,m.metal,[[-4,9,0],[1,-5,0],[-6,-18,0]],3.1);
  return h;
}
