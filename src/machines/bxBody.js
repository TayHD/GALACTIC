import {group,panel,ellipsoid,loft,box,cylinder,ring,tube,sides,clamp,mix,through} from '../model/geometry.js';
import {port,bar,pivot} from './hardware.js';

// The open neck carries the head at the upper pin. The jaw rakes down
// from the ear, leaving the rear of that pin exposed in profile.
export function bxHead(g,m) {
  const neck=group(g,'Cervical joint',[0,946,-9]);
  cylinder(neck,m.bearing,[0,7,0],17,18);
  box(neck,m.under,[0,42,7],[13,71,13],2);
  for(const s of sides) {
    panel(neck,m.edge,[[-4,7],[23,12],[24,21],[18,24],[18,61],[23,67],[17,85],[-4,84],[-7,66],[-1,57]],
      6,1.5,[s*8,0,0],[0,Math.PI/2,0]);
    box(neck,m.bearing,[s*8,41,-14],[4,42,4],.83);
  }
  pivot(neck,m,[0,79,0],17,29,m.edge,2);
  const h=group(g,'BX head',[0,1025,-9],[.02,.1,0]);
  const rows=[[-26,13,12,54],[-21,21,21,45],[-9,29,33,34],[6,37,44,21],
    [23,40,53,10],[36,42,60,2],[48,41,57,1],[61,36,49,0],[72,27,38,0],[81,15,21,0],[84,5,7,0]];
  loft(h,m.skin,rows.map(([y,x,d,z])=>[y,x,d,0,z]),([x,y,z],{j,c})=>
    [x,y+clamp((5-j)/3)*Math.max(0,-c)*16,z],72);
  const surface=(a,y)=>{
    let i=0;
    while(rows[i+1][0]<y)i++;
    const r=rows[i],q=rows[i+1],k=(y-r[0])/(q[0]-r[0]);
    return [Math.sin(a)*mix(r[1],q[1],k),y,mix(r[3],q[3],k)+Math.cos(a)*mix(r[2],q[2],k)];
  };
  cylinder(h,m.under,[0,33,-13],15,85,'x');
  for(const s of sides) {
    cylinder(h,m.edge,[s*42,33,-13],13,7,'x',13,32);
    cylinder(h,m.bearing,[s*46,33,-13],10,2,'x');
    cylinder(h,m.black,[s*47,33,-13],6,2,'x');
    const optic=group(h,'Split illuminator',[s*20,36,54],[-.03,s*.698,-s*.27]);
    ellipsoid(optic,m.under,[0,0,0],[9.4,13.3,4.3]);
    ellipsoid(optic,m.black,[0,0,1.2],[8.5,12.7,3.83]);
    ellipsoid(optic,m.opticGlow,[0,0,2.1],[7.35,10.75,3.38]);
    tube(optic,m.edge,Array.from({length:17},(_,i)=>{
      const x=(i/8-1)*8.3;
      return [x,s*.44*x,5.67-.036*x*x];
    }),1.19,false,10);
    const cheek=group(h,'Cheek plate');
    cheek.scale.x=s;
    const seam=[[0,53],[.24,53],[.29,48],[.63,51],[1.2,55],[1.51,53],[1.94,42],[2.18,39]];
    tube(cheek,m.under,Array.from({length:52},(_,i)=>surface(...through(seam,i/51,.28))),.67);
    tube(cheek,m.under,[[0,17,64.5],[10,12,63.8],[22,0,56],[28,-9,43],[27,-11,34]],1.16);
    tube(cheek,m.edge,[[2,15,65],[10,10,64],[21,-1,56.8],[27,-10,43],[26,-12,34]],1.1);
    tube(cheek,m.under,[[38,24,0],[36,16,7],[34,7,19],[28,-8,37]],.81);
    tube(cheek,m.edge,[[36,25,0],[35,15,9],[30,0,28],[24,-12,42],[18,-20,54]],1.43);
  }
  const snout=group(h,'Vocoder',[0,-23,64],[.65,0,0]);
  const grille=[[-13,-8],[-13,2],[-9,9],[0,13],[9,9],[13,2],[13,-8]];
  panel(snout,m.edge,grille,10,1.75);
  panel(snout,m.copper,grille.map(([x,y])=>[x*.97,y*.97]),2,1,[0,0,5.7]);
  panel(snout,m.black,grille.map(([x,y])=>[x*.83,y*.86]),2,.53,[0,0,6.98]);
  for(let j=-2;j<=2;j++)box(snout,m.copper,[j*4,1-Math.abs(j),8.5],[1.5,15-Math.abs(j)*2,1.82],.44);
  return h;
}

// A deep rear casting supports the two straps. The forward breastplate
// stops well above the lower rear lip, exposing the stepped waist.
function torso(g,m) {
  const h=group(g,'BX chest');
  cylinder(h,m.black,[0,905,-9],25,229,'x');
  for(const s of sides) {
    const bearing=group(h,'Shoulder sleeve',[s*77,905,-9]);
    cylinder(bearing,m.copper,[s*7,0,0],29,38,'x',29,38);
    for(const x of [2,12])ring(bearing,m.bearing,[s*x,0,0],28.3,1.2,'x',38);
    cylinder(bearing,m.under,[s*24,0,0],23,8,'x');
  }
  loft(h,m.under,[[755,63,49,0,-27,.34],[777,66,64,0,-13,.36],
    [825,79,78,0,0,.42],[884,85,78,0,2,.49],[909,65,60,0,-1,.54],[928,57,48,0,-5,.58]],null,36);
  const plate=group(h,'Chest shell');
  const center=[[-60,839],[-79,877],[-75,894],[-56,907],[-30,913],[30,913],[56,907],[75,894],[79,877],[60,839]];
  const plane=(x,y,z)=>[x,y,z+93-(y-839)*.11];
  panel(plate,m.skin,center,14,2.14,null,null,plane);
  panel(plate,m.edge,[[-38,839],[-31,856],[31,856],[38,839]],3,.83,[0,0,9],null,plane);
  tube(plate,m.under,[[0,913,94],[0,893,96.2],[0,857,100.3],[0,839,104.2]],.78);
  port(plate,m,[26,895,96],12,m.hot,'z',m.edge).rotation.x=-.11;
  for(const s of sides) {
    const side=group(plate,'Shoulder arch');
    side.scale.x=s;
    // A pair of narrow straps runs over the axle. Keep the center open.
    panel(side,m.skin,[[-82,885],[-81,908],[-60,930],[-22,942],[29,938],[67,913],
      [78,863],[69,843],[50,853],[55,899],[23,923],[-24,926],[-51,917],[-69,885]],
      17,1.8,[43,0,0],[0,Math.PI/2,0]);
    box(side,m.edge,[46,879,78],[32,38,21],2.8,[-.11,0,0]);
    panel(side,m.skin,[[-85,875],[-62,903],[-36,909],[-32,883],[17,880],[39,885],
      [39,911],[63,898],[80,859],[75,758],[4,774],[-65,839]],9,2.08,[74,0,0],[0,Math.PI/2,0],
      (x,y,z)=>[x,y,z+(y-807)*.125-Math.max(0,30-x)*.14]);
    bar(side,m.edge,[62,760,-78],[77,881,-80],13,13,2);
    box(side,m.edge,[35,831,-83],[42,142,11],2.7,[0,0,-.076]);
  }
  box(h,m.under,[0,845,-82],[52,146,9],2.4);
  panel(h,m.edge,[[-28,780],[-22,803],[-22,858],[-28,875],[-28,910],[28,910],[28,875],[22,858],[22,803],[28,780]],9,1.42,[0,0,-87]);
  box(h,m.bearing,[0,865,-92],[39,19,4],1.65);
  for(let i=-2;i<=2;i++)box(h,m.recess,[i*6,865,-94],[3,11,3],.64);
  box(h,m.skin,[0,763,-79],[125,17,20],3);
  box(h,m.edge,[0,933,-7],[49,21,65],2.8);
  cylinder(h,m.under,[0,946,-9],25,9);
  return h;
}

export function bxBody(g,m) {
  const hip=group(g,'Hip carriage');
  cylinder(hip,m.under,[0,593,-8],29,116,'x');
  for(const s of sides) {
    for(const x of [30,41]) {
      cylinder(hip,m.copper,[s*x,593,-8],30,7,'x',30,32);
      ring(hip,m.under,[s*(x+3),593,-8],27,1.3,'x');
    }
  }
  loft(hip,m.edge,[[561,16,22],[569,20,31,0,-5,.42],[611,23,40,0,-6,.48],[644,39,44,0,-7,.54],[649,36,40,0,-7,.52]],null,32);
  const waist=group(g,'Waist linkage');
  // One ring between each pair of plates gives the spindle enough
  // sections to bend without softening the rigid outer castings.
  loft(waist,m.black,[[623,19,24],[642,21,28],[663,24,32],[694,29,39],
    [725,33,45],[756,38,52],[787,42,59],[820,47,66],[849,48,66]],null,32);
  for(let i=0;i<6;i++) {
    const rib=group(waist,'Waist plate',[0,650+i*31,0]);
    const r=23+6.2*i,d=34+i*8;
    loft(rib,m.edge,[[-8,r-3,d-3,0,0,.6],[-5,r,d,0,0,.58],[20,r+3,d+4,0,0,.56],[24,r+4,d+5,0,0,.58],[26,r,d+1,0,0,.55]],
      ([x,y,z],{c})=>[x,y+10*clamp(c),z],28);
    if(i>0)tube(rib,m.under,[[-r*.52,3,d-3],[0,4,d],[r*.52,3,d-3]],1);
  }
  torso(g,m);
}
