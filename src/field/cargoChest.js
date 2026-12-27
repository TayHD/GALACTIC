import {box,cylinder,group,panel,ring,sides} from '../model/geometry.js';
import {inventoryTag,liftMark,quadrant,rim,screw,slide,translate,tray} from './hardware.js';

const turn=Math.PI/2;

// Six stations on a single tub, each with an octagonal return around
// the cylindrical core. The darker edge plate is visible in the channel.
function armor(g,m,end) {
  const hub=group(g,'Cargo hub');
  cylinder(hub,m.dark,[0,0,6],139,16,'z',136,48);
  cylinder(hub,m.edge,[0,0,24],132,27,'z',129,48);
  cylinder(hub,m.cover,[0,0,37],128,8,'z',125,48).name='Hub face';
  ring(hub,m.frame,[0,0,40],119,1.6,'z',48);
  for(const sx of sides)for(const sy of sides){
    const corner=group(g,'Corner armor');
    corner.scale.set(sx,sy,1);
    const w=end?290:300;
    panel(corner,m.frame,quadrant(w,281,172,29,3),24,2.73,[0,0,14]);
    panel(corner,m.paint,quadrant(w-4,277,176,33,3),12.4,2.47,[0,0,32.6]).name='Cargo enamel';
    for(const [x,y] of [[58,257],[w-25,48],[w-25,257]])
      screw(corner,m,[x,y,41.11],5.34,.78*sy);
    box(corner,m.cover,[w-12,154,41],[6.8,117,2],.97);
  }
}

// A triangular web on either side of a bored anchor carries the grip.
// The structure stays with the chassis when the lid is removed.
function handle(end,m) {
  const h=group(end,'Haul bar',[0,173,112]);
  for(const s of sides) {
    const ear=group(h,'Web',[215*s,0,0],[0,-turn,0]);
    panel(ear,m.frame,[[-81,-69],[-81,69],[62,12],[62,-12]],39,2.4);
    panel(ear,m.dark,[[-67,-51],[-67,51],[48,8],[48,-8]],4,1.73,[0,0,-20*s]);
    box(h,m.edge,[215*s,0,-67],[65,149,9],2.45);
    for(const t of sides)screw(h,m,[215*s,67*t,-62],4.46,.65*s);
    cylinder(h,m.edge,[s*238,0,0],31,12,'x',31,32);
    cylinder(h,m.dark,[s*244,0,0],24,6,'x',24,8);
    cylinder(h,m.cover,[s*248,0,0],20,4,'x',19,8);
  }
  cylinder(h,m.dark,[0,0,0],29,399,'x',29,36);
  cylinder(h,m.seal,[0,0,0],30,332,'x',30,36);
  for(const s of sides) {
    cylinder(h,m.edge,[s*181,0,0],32,31,'x',32,32);
    for(let i=0;i<3;i++)ring(h,m.frame,[s*(157-i*8),0,0],30,1.37,'x',32);
  }
}

function removableLid(g,m,c) {
  const travel={
    closed:[0,0,0],lifted:[0,342,0],clear:[0,342,-763],aside:[0,-596,-763]
  };
  const carrier=translate(g,'Cargo lid',[0,610,0],'lid',travel[c.lid],{...travel,unpack:travel.aside});
  const lid=group(carrier,'Lid casting',[0,-610,0]);
  tray(lid,m.dark,[[596,1162,501,12],[603,1176,515,17],[613,1176,515,17]]);
  tray(lid,m.edge,[[610,1283,612,13],[613,1294,623,16],
    [640,1294,623,16],[644,1285,614,14],[644,1120,480,12]]);
  tray(lid,m.cover,[[640,1241,570,13],[646,1251,586,15],[666,1251,586,15],[669,1245,580,11]]);
  for(const s of sides){
    const p=group(lid,'Top pallet',[325*s,669,0]);
    tray(p,m.frame,[[-1,486,474,11],[2,492,480,13],[10,492,480,13],[12,485,473,11]]);
    tray(p,m.paint,[[9,486,472,11],[12,490,478,12],[22,490,478,12],[25,484,472,11]]);
    for(const x of sides)for(const z of sides)
      screw(group(p,'Top bolt',[221*x,25,211*z],[-turn,0,0]),m,[0,0,0],5.8,.58*x);
    for(const z of sides)box(p,m.cover,[0,24.3,218*z],[341,2.5,4],1.13);
    for(let i=-1;i<=1;i++)box(lid,m.frame,[i*40,664,187*s],[16,13,141],2.38);
    if(s>0)continue;
    const control=group(p,'Lock indicator',[172,25.17,-157],[-turn,0,0]);
    box(control,m.frame,[0,0,0],[128,94,3],1.3);
    box(control,m.edge,[0,0,1.71],[115,82,2.5],1.23);
    box(control,m.seal,[0,0,3.18],[95,65,2.35],.97);
    box(control,m.brick,[0,0,4.06],[87,59,4],1.44);
    for(let i=-3;i<=3;i++)box(control,m.brick,[i*8,0,6.18],[3,44,3],.83);
    for(const d of sides)screw(control,m,[d*52,0,2.93],3.3,.33);
  }
}

function bin(g,m,s,c) {
  const h=slide(g,'Removable tray',[s*305,52,0],s===1?'tray_l':'tray_r','y',0,
    {closed:0,lifted:0,clear:0,aside:0,unpack:s===1?241:0});
  tray(h,m.frame,[[0,561,500,17],[9,579,518,21],[442,586,525,23],
    [449,594,533,26],[478,594,533,26],[482,584,523,21],
    [482,561,500,17],[478,551,490,14],[36,544,483,13],[28,534,473,11]]);
  for(const d of sides){
    box(h,m.edge,[0,460,264*d],[159,21,11],2.4);
    box(h,m.caution,[0,460,269*d],[71,12,3],1.3);
    box(h,m.dark,[0,482,256*d],[163,4,12],1.66);
  }
  box(h,m.packing,[0,35,0],[538,16,477],2.37);
  if(c.bins!=='divided')return;
  for(const d of sides) {
    const divider=group(h,'Divider',[d*100,0,0],s>0?[0,0,0]:[0,turn,0]);
    if(s<0)divider.position.set(0,0,d*77);
    const depth=s>0?489:549;
    box(divider,m.seal,[0,206,0],[21,335,depth],2.47);
    box(divider,m.cover,[0,372,0],[20,9,depth],2.31);
    for(const end of sides)box(divider,m.caution,[0,376,end*197],[17,2.55,26],1.08);
  }
}

export function cargoChest(g,m,c) {
  tray(g,m.frame,[[10,1281,609,12],[19,1300,628,16],[600,1300,628,16],
    [605,1289,617,14],[605,1243,571,13],[597,1231,559,10],[45,1231,559,10]]).name='Cargo tub';
  rim(g,m.seal,[[602,1283,611,14],[609,1283,611,14],[610,1276,604,13],[610,1247,575,10],[602,1247,575,10]]);
  box(g,m.packing,[0,48,0],[1218,8,549],1.77);
  for(const s of sides){
    const end=group(g,'Cargo end',[s*650,303,0],[0,s*turn,0]);
    armor(end,m,true);
    handle(end,m);
    const broad=group(g,'Long side',[0,303,s*314],[0,s===1?0:Math.PI,0]);
    for(const sign of sides) {
      const face=group(broad,'Cargo station',[325*sign,0,0]);
      armor(face,m,false);
      for(const z of sides){
        // Keep the inboard pair clear of the recessed lock below.
        const pad=group(g,'Cargo foot',[sign*(s<0?268:491),0,149*z]);
        box(pad,m.frame,[0,10,0],[79,13,61],2.28);
        box(pad,m.seal,[0,3,0],[71,6,57],1.49);
      }
    }
    for(let j=0;j<2;j++)liftMark(broad,m.decal,[-542,182+j*32,41.12],33);
    inventoryTag(broad,m,[137,-204,41.18],1.49);
    if(c.bins!=='none')bin(g,m,s,c);
  }
  removableLid(g,m,c);
}
