import {box,cylinder,group,panel,ring,sides,surface,tube} from '../model/geometry.js';
import {bar,shaft,vent} from '../machines/hardware.js';
import {chine,fasteners,flange,rivet} from './chassis.js';

const rake=.096;
const halfWidth=y=>86.16-(y-227)*rake;

// Broadside stations at the slope breaks. The upper corners meet the
// sloping cheeks. The space below the keel accepts the inverted shoe.
function tub(h,m) {
  const stations=[
    [-187,207,258,55,50,40],[-158,205,293,71,66,42],
    [-141,205,314,76,83,44],[-65,207,301,78,83,45],
    [-14,217,291,80,83,46],[3,220,275,80,83,53],
    [55,222,228,83,83,68]
  ];
  const plate=surface(h,m.under,10,stations.length-1,(u,v,i,j)=>{
    const [z,b,t,w,l,k]=stations[j];
    const side=[[w-8,t],[w,t-1],[l,225],[k+11,b+2],[k,b]];
    const [x,y]=side[i<5?i:9-i];
    return [i<5?x:-x,y,z];
  },{wrap:true,caps:true,reverse:true});
  plate.geometry=plate.geometry.toNonIndexed();
  plate.geometry.computeVertexNormals();
  box(h,m.bearing,[0,207,-135],[91,18,91],4.7);
  for(let i=0;i<5;i++)box(h,m.under,[0,199,-166+16*i],[83,9,11],1.52);
  for(const s of sides) {
    bar(h,m.edge,[s*35,210,-182],[s*36,205,-75],4,9,1.2,[0,1,0]);
    shaft(h,m.pin,[s*30,202,-175],[s*31,201,-71],1.4);
  }
  const slope=group(h,'Deck slope',[0,303.8,-85],[.19,0,0]);
  box(slope,m.edge,[0,0,0],[153,6,148],1.23);
  for(const s of sides){
    const section=group(slope,'Roof plating');section.scale.x=s;
    panel(section,m.skin,[[1,-70],[1,69],[76,69],[76,-70]],3,.73,[0,3,0],[Math.PI/2,0,0]);
    fasteners(section,m,[71,5,-62],[71,5,61],10,.74,'y');
    box(section,m.under,[62,4.8,-46],[11,2.3,39],1.3);
    for(let j=0;j<6;j++)box(section,m.edge,[62,6,-62+6*j],[10,2.4,3],.42);
    box(section,m.edge,[61,5,28],[16,1.7,47],.52);
    fasteners(section,m,[56,6,8],[56,6,48],4,.69,'y');
  }
  chine(h,m.skin,[[-155,0,288,320,43,4,3],[-85,0,289,322,43,4,3],[-73,0,296,321,43,4,3],[-58,0,296,304,41,3,2]]);
  const gate=group(h,'Roof gate',[0,312,-65],[.709,0,0]);
  box(gate,m.black,[0,0,0],[76,4,23],1.5);
  box(gate,m.under,[0,1,0],[63,4,18],1);
  for(let j=-6;j<=6;j++)box(gate,m.bearing,[4.6*j,3,0],[2.18,1.32,16],.43);
  for(const s of sides)box(gate,m.edge,[s*40,0,0],[5,11,28],.91);
  cylinder(h,m.under,[0,321,-99],26,3.7,'y',26,52);
  ring(h,m.bearing,[0,322,-99],24.5,1.65);
}

function nose(h,m) {
  const glacis=group(h,'Glacis',[0,259.7,22.4],[.741,0,0]);
  box(glacis,m.edge,[0,-1,0],[168,5.1,97],1);
  box(glacis,m.skin,[0,.5,0],[110,3,95],.71);
  for(const s of sides){
    const plate=group(glacis,'Chine return');plate.scale.x=s;
    panel(plate,m.skin,[[49,45],[55,-47],[90,-47],[81,45]],3.6,.68,[0,1,0],[Math.PI/2,0,0]);
    fasteners(plate,m,[51.5,3,-40],[57,3,43],7,.65,'y');
    fasteners(plate,m,[78,3,-42],[88.3,3,42],7,.78,'y');
    box(plate,m.edge,[68.5,3.1,3],[19,2.1,57],1,[-.008,-.104,0]);
    box(plate,m.skin,[68.5,4,3],[17,2.2,55],.65,[0,-.104,0]);
    bar(plate,m.edge,[8,2,42],[49,2,42],2.6,2.5,.59,[0,1,0]);
    const lip=group(h,'Leading bumper');lip.scale.x=s;
    box(lip,m.edge,[71,225,60],[29,7,14],1.08);
    box(lip,m.under,[71,224.4,66.5],[23,5,2],.57);
    box(lip,m.trim,[71,224,67.5],[21,1.3,1.4],.32);
    box(lip,m.olive,[71,228.6,60],[19,1.3,9],.41);
    for(const d of sides)rivet(lip,m,[71+d*12,225,66.8],.83);
  }
  const visor=group(glacis,'Driver visor',[-32,3,10]);
  panel(visor,m.under,[[-11,25],[8,25],[12,-23],[-11,-23]],2,.88,[0,0,0],[Math.PI/2,0,0]);
  panel(visor,m.window,[[-10,23],[6,23],[10,-20],[-10,-20]],1.42,.52,[0,1,0],[Math.PI/2,0,0]);
  box(visor,m.olive,[4,2.1,2],[7.26,2.6,42],.54,[0,-.084,0]);
  box(visor,m.edge,[-1,3,-19],[21,5,7],1.01);
  flange(glacis,m,[33,3.3,14],14.3,4.8,'y',m.skin);
  ring(glacis,m.trim,[33,6.4,14],12.5,.79);
  const cooling=group(glacis,'Bow heat exchanger',[0,4.5,13]);
  box(cooling,m.bearing,[0,-1,2],[28,8,69],1.1);
  box(cooling,m.edge,[0,1.2,3],[27.8,6,67],.95);
  vent(cooling,m,[0,4.2,-6],42,21,8,[-Math.PI/2,0,Math.PI/2],m.bearing);
  for(const z of [-29,-14,1,16])box(cooling,m.under,[0,6.1,z],[23,1.42,1],.34);
  for(const z of [-9,2])tube(cooling,m.bearing,[[-17,-3,z],[-17,5,z],[-14,9,z],[14,9,z],[17,5,z],[17,-3,z]],.73);
  box(h,m.skin,[0,226,59],[28,8,22],.94);
  box(h,m.under,[0,220,55],[35,6,23],1.14);
  box(h,m.edge,[0,226,70],[28,6,11],.74);
  box(h,m.bearing,[0,225,75.31],[22,3.2,2],.44);
  fasteners(h,m,[-9,225,76.16],[9,225,76.16],5,.7);
}

function cheek(h,m,s) {
  const side=group(h,'Outboard cheek');side.scale.x=s;
  // Author the sheet in the same Y/-Z frame as the reference, then tip
  // it outward. The skirt returns inward under the narrow lower edge.
  const g=group(side,'Raked sheet',[0,0,0],[0,Math.PI/2,0]);
  const skin=(mat,path,d,b,x=0)=>panel(g,mat,path,d,b,undefined,undefined,
    (u,y,v)=>[u,y,v+x+halfWidth(Math.max(227,y))]);
  const outer=[[-56,227],[12,293],[146,319],[160,292],[139,253],
    [99,189],[75,189],[57,227],[0,227],[0,220],[-10,211],[-37,211]];
  skin(m.edge,outer,7.5,1);
  skin(m.skin,outer.map(([x,y])=>[x*.982+1,y*.967+8.5]),3.8,.7,3.91);
  skin(m.edge,[[-41,236],[12,286],[51,293],[43,236]],1.19,.47,6.6);
  skin(m.skin,[[-38,237],[13,285],[49,291],[41.5,237]],1.12,.39,7.25);
  skin(m.edge,[[45,295],[141,314],[134,308],[86,293],[53,291]],1.5,.42,5.64);
  skin(m.under,[[84,291],[139,307],[132,300],[91,289]],1,.26,5.81);
  skin(m.skin,[[93,294],[141,307],[131,302]],1.19,.31,6.45);
  skin(m.olive,[[-25,228],[25,228],[26,232],[-22,232]],1.17,.39,6.19);
  for(const [u,y] of [[-12,240],[37,240],[15,282],[43,286],[-14,221],[-29,221],[57,239],[115,303],[142,306]]) {
    rivet(side,m,[halfWidth(Math.max(227,y))+(y<227?4.9:7.83),y,-u],.88,'x');
  }
  const panelFace=(x,y,z)=>group(side,'Cheek fitting',[halfWidth(Math.max(y,227))+z,y,-x],
    [0,Math.PI/2,0]).rotateX(-Math.atan(rake));
  const disc=panelFace(29,254.5,8);
  cylinder(disc,m.oxide,[0,0,0],8.53,.95,'z',8.53,40);
  cylinder(disc,m.trim,[0,0,.43],7.29,.62,'z',7.29,40);
  for(const d of sides)box(disc,m.oxide,[0,6.91*d,.71],[2.41,2.48,.39],.12);

  const door=[[61,229],[80,268],[130,267],[145,248],[114,210],[91,197],[80,197]];
  skin(m.under,door,2.34,.86,6.47);
  skin(m.edge,door.map(([u,y])=>[99+(u-99)*.957,232+(y-232)*.951]),3.67,.94,8.47);
  skin(m.skin,[[64,229],[82,265],[129,264],[140,249],[110,213],[90,199],[81,199]],2.17,.61,10.62);
  const slit=[[76,242],[81,252],[99,252],[121,256],[112,242]];
  skin(m.bearing,slit,1.73,.52,12.21);
  skin(m.window,[[78,243],[82,251],[100,251],[119,255],[111,243]],1.3,.32,13.52);
  skin(m.edge,[[81,252],[97,252],[121,256],[118,260],[83,258]],4,.62,14.21);
  skin(m.under,[[82,205],[90,205],[95,210],[80,210]],1.84,.44,12.23);
  skin(m.trim,[[83,206],[89,206],[92,208],[82,208]],1.52,.28,13.53);
  for(const [u,y] of [[82,261],[127,261],[70,231],[84,214],[118,241]]) {
    rivet(side,m,[halfWidth(Math.max(227,y))+12.16,y,-u],.84,'x');
  }
}

function stern(h,m) {
  const g=group(h,'Aft power unit',[0,264,-198],[0,Math.PI,0]);
  chine(g,m.edge,[[-37,0,-47,22,51,6,5],[-17,0,-42,37,53,5,6],[16,0,-35,23,51,4,3],[24,0,-32,20,51,3,2]]);
  box(g,m.skin,[0,-5,23],[99,48,5],1.17);
  vent(g,m,[0,8,26],48,16,8,[0,0,0],m.edge);
  box(g,m.edge,[0,-13,26],[38,20,2],.61);
  for(const s of sides) {
    const x=s*37;
    for(const y of [-17,8]){
      flange(g,m,[x,y,26],9.47,6,'z',m.skin,8);
      cylinder(g,m.edge,[x,y,30],5.11,1.5,'z');
    }
    box(g,m.bearing,[s*23,-14,26],[5,14,3],.84);
    box(g,m.skin,[s*20,28,4],[31,4,23],1,[.39,0,0]);
    bar(g,m.bearing,[s*22,30,-8],[s*22,50,21],3,4,.63,[0,1,0]);
    bar(g,m.edge,[s*21,16,16],[s*21,39,29],2.51,2,.47);
    fasteners(g,m,[s*13,-20,27],[s*13,-7,27],3,.88);
  }
  box(g,m.edge,[0,47,22],[69,16,17],1.3,[.12,0,0]);
  box(g,m.bearing,[0,47,30],[63,11,3],.89);
  for(let i=-6;i<=6;i++) box(g,m.under,[i*4.8,47,31],[2.12,11,2.3],.39,[.12,0,0]);
  box(g,m.skin,[0,52,21],[74,6.25,23],.91,[.12,0,0]);
}

export function podShell(h,m) {
  const g=group(h,'Assault pod');
  tub(g,m);
  nose(g,m);
  for(const s of sides)cheek(g,m,s);
  stern(g,m);
}
