import {group,box,cylinder,ring,tube,surface,through,mix,sides} from '../model/geometry.js';
import {axial,bar} from '../machines/hardware.js';
import {formed} from '../machines/sheet.js';
import {seam,panelLine,skin} from './aero.js';
import {rivet,fasteners} from './chassis.js';

export const foilAngle=15.1*Math.PI/180;
export const wingHeight=275;
export const fanOffset=223;

// Port plan, mirrored on the other side. The central notch is a real
// opening beside the engine and extends under the split vanes. Each row
// gives spanwise station, leading edge, trailing edge and half thickness.
const root=[
  [266,156,-364,15],[295,137,-309,12],[332,119,-277,10.4],
  [384,111,-261,9.3],[443,108,-247,8.6],[502,106,-229,8.2]
];
const outer=[
  [502,106,-229,8.2],[727,102,-163,7],[910,96,-115,6.4],
  [1033,85,-86,5.8],[1085,73,-66,5.3],[1110,53,-43,4.7],
  [1123,22,-16,3.4],[1125,5,-2,1.4]
];
function panelSection(g,m,rows) {
  function pt(u,v,h=0) {
    const [x,lead,trail,depth]=through(rows,u,.88);
    const thick=.35+.65*Math.sin(Math.PI*v**.665)**.57;
    return [x,(depth*thick+h),mix(lead,trail,v)];
  }
  for(const side of sides) {
    const pos=(u,v,h=0)=>{
      const p=pt(u,v,h);
      p[1]*=side;
      return p;
    };
    surface(g,m.skin,38,31,(u,v)=>pos(u,v),{reverse:side<0});
    skin(g,m.panel,(u,v,h)=>pos(.282+.715*u,v,.38+1.37*h),44,20,side<0);
    for(const u of [.282,.294,.36,.44])seam(g,m.edge,v=>pos(u,v,2.29),1.13,28);
    for(const v of [.056,.939])seam(g,m.edge,t=>pos(t,v,1.91),.87,57);
    panelLine(g,m,pos,.154,.255,.16,.73,1.24,.77,1.53);
  }
  for(const k of [0,1]) {
    const edge=(u,v)=>{const p=pt(u,k);p[1]*=(2*v-1);return p};
    surface(g,k===1?m.under:m.edge,42,4,edge,{reverse:!!k});
    seam(g,m.edge,t=>edge(t,.5),1.88,47);
    if(k===0)continue;
    surface(g,m.bearing,27,2,(u,v)=>{
      const p=pt(k,u);
      p[1]*=2*v-1;
      return p;
    },{reverse:k===0});
  }
}

function wing(g,m) {
  const fixed=group(g,'Main plane',[0,wingHeight,0]);
  // A single polygon forms each inboard edge of the vent. Split this
  // part from the curved tip so the notched shape has a closed edge.
  const y=(x,z,h)=>[x,h,-z];
  const support=[[264,-153],[307,-129],[332,-118],[376,-111],[446,-108],[503,-106],
    [503,229],[372,264],[336,279],[305,301],[267,365],[239,412],[204,382],[204,220],
    [284,220],[291,214],[291,121],[337,103],[448,75],[465,66],[470,56],[470,-8],
    [462,-16],[403,-19],[313,-18],[260,-31]];
  formed(fixed,m.skin,support,16,y,null,null,6);
  for(const s of sides) {
    for(const p of [[475,-88,493,202],[315,125,378,253]]) {
      const [x1,z1,x2,z2]=p;
      for(const x of [x1,x2])bar(fixed,m.edge,[x,8*s,-z1],[x,8*s,-z2],1.67,1.67,.43,[0,1,0]);
    }
    for(let j=0;j<7;j++) {
      const x=404+j*10;
      box(fixed,m.under,[x,s*8.3,-169],[6,2.5,56],1.12);
      for(const z of [147,159,171,183])rivet(fixed,m,[x,s*10,-z],2.51,'y',m.bearing);
    }
    bar(fixed,m.edge,[316,s*10,119],[450,s*9,106],4,6,1.07,[0,1,0]);
    bar(fixed,m.under,[320,s*7,-218],[478,s*7,-213],3,6,.95,[0,1,0]);
    for(const x of [320,370,384])bar(fixed,m.edge,[x,8*s,-132],[x+12,8*s,-198],5,3,.93,[0,1,0]);
  }
  panelSection(fixed,m,outer);
  for(const i of [0,1]) {
    const edge=i?2:1;
    seam(fixed,m.edge,t=>{const row=through(root,t);return [row[0],0,row[edge]]},4.13,31);
  }
  for(const z of [48,-139])for(const side of sides){
    const pin=group(fixed,'Wing lug',[347,side*22,z]);
    for(const d of sides) {
      cylinder(pin,m.bearing,[0,0,25*d],10.9,10,'z');
      bar(pin,m.edge,[-3,0,25*d],[-6,-side*18,25*d],16,9,1.6,[0,0,1]);
    }
    cylinder(pin,m.under,[0,0,0],5.72,64,'z');
  }
  return fixed;
}

// A U-shaped blade leaves the engine core visible. Leading and trailing
// lugs turn about the same Z axis but attach at separate stations.
function vane(parent,m,side,open) {
  const h=group(parent,side>0?'Upper foil':'Lower foil',[347,wingHeight+side*22,0],
    [0,0,side*(open?foilAngle:0)]);
  const plate=group(h,'Foil surface',[-33,0,0]);plate.scale.y=side;
  const shape=[[28,-64],[41,-64],[370,-38],[492,-28],[530,-23],[550,-13],[558,0],
    [560,17],[556,33],[544,50],[526,60],[508,64],[65,150],[44,151],[23,155],[23,122],
    [139,87],[152,80],[157,67],[157,14],[153,4],[145,0],[23,-31]];
  const p=(u,v,d)=>[u,d,-v];
  formed(plate,m.skin,shape,5.44,p,null,null,8);
  const shield=[[475,-27],[517,-23],[539,-18],[553,-7],[557,13],[554,30],[544,47],[525,57],
    [470,68],[492,47],[499,20],[494,-7]];
  formed(plate,m.panel,shield,6.19,p,null,null,6);
  for(const s of sides){
    const over=(u,v,d)=>[u,s*(d+2.87),-v];
    formed(plate,m.edge,[[178,7],[179,78],[202,76],[383,44],[397,23],[395,-6],[309,-8]],.91,over,null,null,5);
    formed(plate,m.skin,[[181,7],[182,75],[201,73],[382,41],[395,23],[393,-4],[310,-6]],1.21,over,null,null,4);
    for(const a of [[27,-63,517,-21],[48,150,519,60],[460,-29,467,69],[271,-44,274,103]]){
      bar(plate,m.edge,[a[0],s*2.98,-a[1]],[a[2],s*2.98,-a[3]],1.17,1.32,.24,[0,1,0]);
    }
    for(let i=0;i<6;i++) {
      const l=group(plate,'Thermal relief',[74+11*i,s*3.2,-124+2.2*i],[0,-.18,0]);
      box(l,m.bearing,[0,0,0],[6,1.7,16],.72);
      box(l,m.edge,[0,s*.78,0],[3,1.13,13],.48);
    }
    fasteners(plate,m,[40,s*3.4,58],[467,s*3.4,20],10,1.42,'y');
  }
  for(const z of [48,-139]) {
    const bearing=group(plate,'Foil hinge',[33,0,0]);
    axial(bearing,m.bearing,[[z-19,6.7],[z-19,9],[z-15,11.7],[z+15,11.7],
      [z+19,9],[z+19,6.7],[z-19,6.7]],24,null,false);
    for(const d of [-11,11])ring(bearing,m.edge,[0,0,z+d],12,1.9,'z',24);
    for(let j=0;j<3;j++) {
      const y=3.21;
      bar(bearing,m.edge,[2,y,z-9+9*j],[52,3,z-12+8*j],3.76,4.81,.86,[0,1,0]);
    }
  }
}
function laser(g,m) {
  const yoke=group(g,'Wing hardpoint',[1064,wingHeight-7,43]);
  box(yoke,m.edge,[0,-14,0],[28,35,66],4.22);
  for(const s of sides) {
    box(yoke,m.bearing,[s*14,-19,4],[6,36,47],1.93);
    cylinder(yoke,m.under,[s*19,-29,4],14,7,'x',15,20);
    rivet(yoke,m,[s*23,-29,4],5.77,'x');
  }
  const h=group(yoke,'Wing cannon',[0,-29,4]);
  const gun=group(h,'Long bore',[0,-40,0]);
  axial(gun,m.bearing,[[-144,10],[-81,14],[-41,16],[-29,18],[57,18],[63,16],[99,15],
    [110,12],[142,10],[546,9],[565,8.5],[581,9],[609,7.6],[636,7],[677,6.53]],32);
  for(const z of [-65,-51,-27,25,58,74,115,131,146,488,553,568,584]) {
    const r=z< -31?16:z<90?19:z<150?12:10;
    cylinder(gun,m.alloy,[0,0,z],r,5,'z',r,24);
  }
  bar(h,m.bearing,[0,2,6],[0,-33,46],19,18,1.55);
  bar(h,m.under,[0,-7,-5],[0,-32,-38],14,18,1.68);
  for(const s of sides) {
    bar(gun,m.gun,[s*11,8,48],[s*7,6,179],6,5,.6);
    box(gun,m.bearing,[s*9,8,26],[6,32,79],1.41);
    tube(gun,m.black,[[s*13,0,-42],[s*20,11,-22],[s*21,23,37],[s*14,3,80]],2.27);
    box(gun,m.under,[s*8,-14,-14],[4,9,85],.99);
  }
  const mouth=group(gun,'Muzzle brake',[0,0,674]);
  const tip=(u,v,d)=>[(u-.5)*mix(17,33,v),d,mix(-91,11,v)];
  skin(mouth,m.bearing,(u,v,d)=>{
    const [x,y,z]=tip(u,v,0);
    return [x,8+v*13+3*d,z-7*Math.abs(2*u-1)];
  },7,12,true);
  for(const s of sides) {
    const rail=group(mouth,'Muzzle cheek');rail.scale.x=s;
    surface(rail,m.bearing,15,5,(u,v)=>{
      const [x,,z]=tip(1,u,0);
      return [x,-8+v*(18+13*u),z-7*u];
    });
    bar(rail,m.bearing,[8,-8,-91],[16,-8,4],4,4,.72,[0,1,0]);
    bar(rail,m.under,[13,13,-41],[14,18,4],2.27,2.71,.57,[0,1,0]);
  }
  cylinder(mouth,m.black,[0,0,0],9,16,'z');
  ring(mouth,m.alloy,[0,0,9],7.6,1.26,'z',20);
  cylinder(mouth,m.recess,[0,0,9],6,1,'z');
}
export function arcPlane(g,m,c) {
  wing(g,m);
  for(const side of sides)vane(g,m,side,c.foils==='open');
  laser(g,m);
}
