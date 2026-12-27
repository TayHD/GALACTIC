import {box,cylinder,group,loft,panel,sides} from '../model/geometry.js';
import {bar,linkage,shaft} from '../machines/hardware.js';
import {joint} from '../machines/b1Limbs.js';
import {foldedHead} from '../machines/b1Head.js';

// A full-size passenger. The hip axle is the origin and both soles lie
// on the same plane. The compact version for high-capacity racks keeps
// every joint and the same contact plane, omitting the finer fittings.
export const soleDrop=160;

function pin(g,m,p,r,w,mat=m.skin) {
  cylinder(g,mat,p,r,w,'x',r,14);
  for(const s of sides) {
    const x=p[0]+s*w/2;
    cylinder(g,m.under,[x,p[1],p[2]],r*.87,3,'x',r*.87,12);
    cylinder(g,m.edge,[x+s*1.9,p[1],p[2]],r*.68,2,'x',r*.68,12);
  }
}

function torso(g,m,compact) {
  const h=group(g,'Transport chassis');
  if(compact) {
    cylinder(h,m.edge,[0,0,0],31,111,'x',31,8);
    box(h,m.edge,[0,74,1],[39,146,49]);
    loft(h,m.skin,[[113,61,49,0,-3,.5],[199,83,69,0,-4,.46],[255,76,59,0,-5,.48],
      [305,71,54,0,-5,.59],[355,59,14,0,-7,.56]],null,10);
    box(h,m.under,[0,245,-70],[94,110,19]);
    cylinder(h,m.under,[0,309,-7],39,190,'x',39,8);
    bar(h,m.edge,[0,327,0],[0,385,109],23,32,0);
    foldedHead(g,m,true);
    return;
  }
  pin(h,m,[0,0,0],31,111,m.edge);
  box(h,m.edge,[0,74,1],[39,146,49],1);
  pin(h,m,[0,67,2],15,55);
  loft(h,m.edge,[[113,61,49,0,-3,.5],[128,74,55,0,-4,.46],[187,79,62,0,-7,.4],[213,82,66,0,-7,.5]],null,14);
  loft(h,m.skin,[[199,83,69,0,-4,.46],[220,82,66,0,-4,.46],[255,76,59,0,-5,.48],
    [305,71,54,0,-5,.59],[329,66,43,0,-7,.66],[355,59,14,0,-7,.56]],null,18);
  box(h,m.under,[0,245,-70],[94,110,19],2);
  box(h,m.edge,[0,245,-80],[82,86,4]);
  for(let i=-2;i<=2;i++)box(h,m.bearing,[0,240+12*i,-82],[58,6,4]);
  cylinder(h,m.under,[0,309,-7],39,190,'x',39,16);
  bar(h,m.edge,[0,327,0],[0,385,109],23,32,1);
  for(const s of sides) {
    cylinder(h,m.bearing,[s*83,309,-7],41,18,'x',41,16);
    bar(h,m.edge,[s*20,68,0],[s*65,123,-12],16,16);
    bar(h,m.skin,[s*65,123,-12],[s*64,169,-14],16,15);
    shaft(h,m.bearing,[s*13,339,0],[s*13,386,111],4,4,8);
  }
  foldedHead(g,m);
}

function leg(g,m,s,compact) {
  const limb=group(g,s<0?'Right folded leg':'Left folded leg');
  const x=74*s;
  const hip=[70*s,0,0],knee=[x,158,182],ankle=[x,62-soleDrop,96];
  if(compact) {
    cylinder(limb,m.skin,hip,34,43,'x',34,8);
    bar(limb,m.edge,hip,knee,43,39,0);
    bar(limb,m.skin,ankle,knee,38,41,0);
    const guard=group(limb,'Folded knee',knee);
    cylinder(guard,m.skin,[0,0,0],27,46,'x',27,8);
    cylinder(guard,m.edge,[24*s,0,0],19,4,'x',19,8);
    const foot=group(limb,'Folded foot',ankle);
    cylinder(foot,m.edge,[0,0,0],22,56,'x',22,8);
    panel(foot,m.skin,[[43,-56],[42,-24],[9,18],[-11,17],[-44,-16],[-126,-35],[-126,-56]],
      47,0,[0,0,0],[0,Math.PI/2,0]);
    box(foot,m.under,[0,-59,41],[51,6,168]);
    return;
  }
  pin(limb,m,hip,34,43);
  const [upper,length]=linkage(limb,'Folded thigh',knee,hip);
  loft(upper,m.skin,[[12,15,16],[65,23,23,0,1,.46],[106,24,30,0,-2,.48],
    [length-58,23,29,0,-2,.48],[length-21,18,16]],null,12);
  box(upper,m.edge,[s*22,130,0],[5,104,35]);
  const [lower,l]=linkage(limb,'Folded shin',ankle,knee);
  loft(lower,m.skin,[[7,13,14],[48,14,18,0,0,.5],[l-74,21,33,0,-6,.54],
    [l-62,20,32,0,-5,.48],[l-29,17,18],[l-6,14,15]],null,12);
  bar(lower,m.edge,[s*11,30,1],[s*20,l-66,7],7,19,0);
  shaft(lower,m.bearing,[0,38,-18],[0,l-70,-38],6,7,9);
  shaft(lower,m.under,[0,35,-18],[0,113,-28],8,8,9);
  pin(group(limb,'Folded knee',knee),m,[0,0,0],27,46);
  const foot=group(limb,'Folded foot',ankle);
  panel(foot,m.skin,[[43,-56],[42,-24],[27,9],[9,18],[-11,17],[-44,-16],[-94,-27],[-122,-35],[-126,-56]],
    47,1,[0,0,0],[0,Math.PI/2,0],(x,y,z)=>[x,y,z*(1+.0023*Math.max(0,-x-44))]);
  pin(foot,m,[0,0,0],22,56);
  box(foot,m.under,[0,-59,72],[56,6,106]);
  box(foot,m.under,[0,-59,-30],[49,6,28]);
  box(foot,m.edge,[0,-35,106],[45,4,39],0,[.239,0,0]);
}

function arm(g,m,s,compact) {
  const h=group(g,s<0?'Right folded arm':'Left folded arm');
  const a=[s*112,309,-7],w=[s*128,65,196];
  const b=joint(a,w,218,187,[s*.34,-1,-.46]);
  if(compact) {
    cylinder(group(h,'Folded shoulder',a),m.skin,[0,0,0],39,47,'x',39,10);
    cylinder(h,m.under,[137*s,a[1],a[2]],24,5,'x',24,8);
    bar(h,m.edge,b,a,34,24,0);
    cylinder(h,m.skin,b,21,36,'x',21,8);
    bar(h,m.skin,b,w,34,25,0);
    box(h,m.edge,[s*113,62,205],[39,44,29]);
    for(const y of [47,75])bar(h,m.skin,[s*108,y,213],[s*45,y,205],11,12,0);
    return;
  }
  pin(group(h,'Folded shoulder',a),m,[0,0,0],39,47);
  const [upper,len]=linkage(h,'Arm casting',b,a);
  loft(upper,m.edge,[[6,14,14],[len-94,17,16],[len-17,17,23]],null,10);
  box(upper,m.skin,[s*17,len-58,0],[12,99,27]);
  for(const d of sides) {
    shaft(upper,m.under,[0,18,d*16],[0,len-44,d*16],6,6,8);
    shaft(upper,m.skin,[0,len-127,d*16],[0,len-43,d*16],9,9,8);
  }
  pin(h,m,b,21,36);
  const [fore,l]=linkage(h,'Forearm rails',b,w,[s,0,0]);
  for(const d of sides) {
    bar(fore,m.skin,[d*16,5,0],[d*12,l,0],13,16,0);
  }
  box(fore,m.edge,[0,31,0],[43,31,26]);
  shaft(fore,m.pin,[0,30,0],[0,l-5,0],4,4,8);
  pin(h,m,w,14,27);
  box(h,m.skin,[s*113,62,205],[39,44,29],1);
  for(const y of [47,75]) {
    bar(h,m.edge,[s*108,y,213],[s*45,y,205],11,12,0);
    bar(h,m.skin,[s*45,y,205],[s*33,y,169],12,12,0);
  }
}

export function stowedB1(m,compact=false) {
  const h=group(null,'Stowed B1');
  torso(h,m,compact);
  for(const s of sides) {
    leg(h,m,s,compact);
    arm(h,m,s,compact);
  }
  return h;
}
