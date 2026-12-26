import {group,box,loft,panel,cylinder,ellipsoid,sides,ring,tube,surface,tau,mix} from '../model/geometry.js';
import {tooling,metal,axial,bar,barrel,port,pivot,mast,shaft,strut} from '../machines/hardware.js';
import {flange,chine,fasteners,rivet} from './chassis.js';
import {caterpillar} from './treads.js';
import {b1} from '../machines/b1.js';
import {crewMaterials} from './droidCrew.js';

// Corporate Alliance NR-N99. The wheels turn on a transverse axle.
// Yoke and suspension dimensions come from the elevation and nose
// views. The standing B1s use the wider running boards in the film.
function drum(g,m,z,y,r,anchor){
  const drum=group(g,'Return drum',[0,y,z]);
  cylinder(drum,m.bearing,[0,0,0],r-9,187,'x',r-9,64);
  for(const x of [-64,64])cylinder(drum,m.black,[x,0,0],r-7,27,'x',r-7,64);
  for(const s of sides){
    const hub=group(drum,'Return roller');
    hub.scale.x=s;
    cylinder(hub,m.under,[109,0,0],r-4,41,'x',r-4,45);
    cylinder(hub,m.skin,[131,0,0],r-3,25,'x',r-8,45);
    if(anchor){
      cylinder(hub,m.bearing,[146,0,0],r*.67,9,'x',r*.65,44);
      ring(hub,m.edge,[151,0,0],r*.7,r*.035,'x');
      port(hub,m,[155,0,0],r*.339,m.black,'x',m.alloy);
      for(let j=0;j<6;j++){
        const arm=group(hub,'Sprocket spoke',[0,0,0],[j*tau/6,0,0]);
        box(arm,m.edge,[155,.428*r,0],[15,.44*r,14],2.22);
        rivet(arm,m,[163,.53*r,0],4,'x');
      }
    }else flange(hub,m,[147,0,0],r*.72,21,'x',m.edge,6);
  }
}

function drive(g,m) {
  cylinder(g,m.black,[0,354,118],321,181,'x',321,84);
  const band=group(g,'Traction wheel',[0,354,118]);
  for(const s of sides) {
    const casing=group(band,'Final drive');
    casing.scale.x=s;
    // Curved shoulder and bevel around the toothed distributor.
    loft(casing,m.skin,[[98,315],[104,335],[109,340],[133,338],[151,331],[166,321],[173,307],[182,285],[186,264],[183,245],[175,235],[165,204],[161,158]],null,96).rotateZ(-Math.PI*.5);
    ring(casing,m.edge,[111,0,0],337,5,'x',96);
    ring(casing,m.under,[164,0,0],322,2.8,'x',96);
    ring(casing,m.black,[183,0,0],245,7.9,'x',80);
    for(let j=0;j<32;j++) {
      const h=group(casing,'Drive sprocket',[0,0,0],[j*tau/32,0,0]);
      box(h,m.under,[191,228,0],[17,36,21],1.47);
      rivet(h,m,[182,281,0],4.08,'x',m.black);
      if(j%4===0) {
        tube(h,m.under,[[115,339,0],[140,336,0],[166,321,0],[179,292,0],[184,261,0]],2.14);
        for(const z of [-11,11])rivet(h,m,[185,259,z],3.47,'x');
      }
    }
    cylinder(casing,m.bearing,[188,0,0],216,33,'x',213,64);
    cylinder(casing,m.verde,[208,0,0],208,27,'x',198,64);
    flange(casing,m,[219,0,0],178,25,'x',m.verde,18);
    ring(casing,m.edge,[225,0,0],196,5,'x',56);
    cylinder(casing,m.black,[235,0,0],126,19,'x',124,56);
    for(let j=0;j<38;j++) {
      const fin=group(casing,'Radial heat sink',[0,0,0],[j*tau/38,0,0]);
      box(fin,m.bearing,[247,94,0],[23,62,8],1.3,[.186,0,-.08]);
    }
    flange(casing,m,[251,0,0],88,44,'x',m.edge,10);
    cylinder(casing,m.bearing,[294,0,0],52,92,'x',67,32);
    ring(casing,m.black,[310,0,0],57,6,'x');
  }
  return band;
}

function spar(g,m) {
  // The long, fanned beams leave the spaces between the ribs open.
  const h=group(g,'Side truss');
  bar(h,m.under,[72,81,-751],[72,72,449],33,41,2.14,[0,1,0]);
  for(let i=0;i<6;i++) {
    const a=[118,56+i*29,-744],b=[118,56+i*101,-57+i*16];
    const db=[102,b[1],b[2]],da=[102,a[1],a[2]];
    bar(h,m.under,da,db,45,46,2.14,[0,1,0]);
    bar(h,m.skin,a,b,43,34,2.46,[0,1,0]);
    bar(h,m.edge,[141,a[1],a[2]],[141,b[1],b[2]],5,8,1.1,[0,1,0]);
    for(const t of [.26,.73,.82]) {
      const y=mix(a[1],b[1],t),z=mix(a[2],b[2],t);
      rivet(h,m,[141,y+5,z],3.83,'x',m.bearing);
    }
  }
  for(const z of [-575,-373,-188]){
    const height=mix(201,560,(z+744)/767);
    bar(h,m.bearing,[83,59,z],[83,height-12,z+13],26,24,2.2);
    cylinder(h,m.black,[25,71,z],46,154,'x',46,33);
    pivot(h,m,[115,71,z],33,37,m.edge,1);
  }
  for(const z of [23,272]) {
    const y=z===23?131:146;
    pivot(h,m,[187,y,z],39,58,m.skin,2);
    const dest=[394,96,z+93];
    strut(h,m,[201,y,z],dest,29,.26,m.bearing);
    tube(h,m.black,[[201,y+9,z+34],[283,y+11,z+57],[326,135,z+69],[361,97,z+98]],6);
    pivot(h,m,dest,24,59,m.under);
  }
}

function stabilizer(g,m) {
  const platform=group(g,'Outrigger',[431,0,0]);
  caterpillar(platform,m,[[-36,65,53],[381,88,76]],116,24,true);
  // Road wheels support the lower run. Side plates are clear of the pins.
  for(const [z,y,r] of [[-36,65,44],[63,61,41],[161,69,47],[262,78,53],[381,88,69]]){
    cylinder(platform,m.black,[0,y,z],r,112,'x',r,24);
    pivot(platform,m,[0,y,z],r*.77,123,m.bearing,0);
    for(const s of sides)cylinder(platform,m.edge,[s*64,y,z],r*.295,8,'x',r*.295,12);
  }
  for(const s of sides) {
    const plate=group(platform,'Stabilizer rail',[s*72,0,0],[0,Math.PI/2,0]);
    const outside=[[-541,187],[4,187],[120,60],[116,42],[-383,42],[-548,158]];
    panel(plate,m.under,outside,11,2);
    panel(plate,m.skin,outside,11,2,[0,0,6*s]);
    const relief=[[-401,61],[-335,126],[-9,126],[42,61]];
    panel(plate,m.under,relief,6,1.85,[0,0,14*s]);
    panel(plate,m.bearing,relief.map(([x,y])=>[x*.96-9,91+.824*(y-91)]),6,1.7,[0,0,18*s]);
    for(const z of [-17,71,164,258,351]) {
      cylinder(plate,m.under,[-z,88,22*s],23,5,'z',23,24);
      cylinder(plate,m.edge,[-z,88,25*s],16,4,'z',16,18);
      rivet(plate,m,[-z,89,29*s],7.13);
    }
    panel(plate,m.under,[[-483,166],[-327,166],[-405,96]],6,1.7,[0,0,12*s]);
    for(let j=0;j<5;j++) {
      cylinder(plate,m.edge,[-29-49*j,151,15*s],15,13,'z',14,21);
      cylinder(plate,m.under,[-29-49*j,151,22*s],10,4,'z',10,17);
    }
    fasteners(plate,m,[-501,176,11*s],[1,176,11*s],13,3.21);
  }
  chine(platform,m.skin,[[-28,0,166,183,88,5,5],[2,0,164,204,94,5,9],[485,0,166,204,95,6,8],[554,0,163,185,92,6,6]]);
  for(let j=0;j<6;j++) {
    const z=44+78*j;
    box(platform,m.edge,[0,204,z],[167,7,72],2);
    for(let k=0;k<3;k++)box(platform,m.bearing,[0,208,z+16*k-16],[135,4,8],.71);
    for(const s of sides)rivet(platform,m,[s*77,210,z],3.4,'y');
  }
  for(let i=-4;i<5;i++)bar(platform,m.under,[i*18,161,551],[i*18,54,395],9,16,1.2,[0,1,0]);
  for(const s of sides)bar(platform,m.skin,[s*82,171,552],[s*82,48,383],16,16,2.1,[0,1,0]);
  return platform;
}

function ordnance(g,m,c) {
  const mount=group(g,'Ordnance mount',[324,347,118],[c.aim==='raised'?-.184:.012,0,0]);
  pivot(mount,m,[0,0,0],68,101,m.under,1);
  for(const [y,x,z,heavy] of [[13,28,-237,true],[-61,-42,-156,false]]) {
    const gun=group(mount,heavy?'Ion cannon':'Repeating cannon',[x,y,z]);
    if(!heavy)gun.scale.set(.71,.71,1.04);
    axial(gun,m.bearing,[[-46,8],[-36,18],[0,20],[52,25],[129,34],[181,51],[243,62],[318,57],[354,51],[396,51],[425,43],[433,34]],36);
    cylinder(gun,m.black,[0,0,292],61,145,'z');
    for(const [z,r,w,mat] of [[-19,21,9,m.edge],[86,34,19,m.alloy],[110,37,9,m.under],[156,44,8,m.under],[226,64,36,m.bearing],
      [251,65,6,m.edge],[274,66,12,m.bearing],[299,67,17,m.under],[342,65,28,m.alloy],[371,59,23,m.bearing],[405,51,12,m.edge],
      [425,41,9,m.under]]){
      cylinder(gun,mat,[0,0,z],r,w,'z',r,34);
    }
    for(let i=0;i<8;i++) {
      const slot=group(gun,'Coil',[0,0,0],[0,0,i*tau/8]);
      box(slot,m.metal,[0,55,384],[11,6,48],1.1);
    }
    box(gun,m.under,[0,-48,292],[67,48,191],6.2);
    box(gun,m.bearing,[0,-76,294],[53,12,135],1.81);
    barrel(gun,m,[0,0,432],heavy?296:414,heavy?20:16,m.metal,heavy?1.36:1.13);
    if(!heavy) {
      box(gun,m.skin,[0,38,525],[33,14,135],1.81);
      box(gun,m.edge,[0,26,575],[27,32,14],1.96);
    }
  }
  return mount;
}

function optic(g,m,c) {
  const h=group(g,'Articulated photoreceptor',[159,0,0]);
  mast(h,m,[0,583,124],303,3.38,m.edge);
  for(const [a,b] of [[[9,579,125],[5,692,304]],[[11,544,247],[14,662,323]]]){
    pivot(h,m,a,26,44,m.verde,2);
    bar(h,m.under,a,b,25,17,1.94);
    for(const d of [-13,13])bar(h,m.edge,[a[0]+d,a[1],a[2]],[b[0]+d,b[1],b[2]],6,19,2.15);
    pivot(h,m,b,17.5,43,m.bearing,1);
  }
  const eye=group(h,'Sensor',[12,672,324],[c.aim==='raised'?-.107:.115,0,0]);
  axial(eye,m.under,[[-21,20],[-5,44],[32,53],[104,47],[127,43]],32);
  cylinder(eye,m.skin,[0,0,67],54,76,'z',51,36);
  ring(eye,m.edge,[0,0,103],49,5,'z');
  cylinder(eye,m.black,[0,0,112],46,21,'z',44,32);
  ellipsoid(eye,m.optic,[0,0,124],[41,40,18]);
  ring(eye,m.bearing,[0,0,126],42,3,'z');
  ellipsoid(eye,m.black,[0,0,142],[6.1,32,2.9]);
  tube(eye,m.verde,[[-48,4,128],[-42,37,128],[-29,51,128],[28,51,128],[42,37,128],[48,4,128]],5.53);
  chine(eye,m.skin,[[7,0,32,56,39,9,4],[95,0,31,55,53,9,4],[159,0,24,38,47,6,3]]);
  cylinder(eye,m.under,[0,79,38],8,53);
  cylinder(eye,m.edge,[0,104,38],19,8);
  for(const s of sides)rivet(eye,m,[s*33,48,121],4.4,'y');
  return eye;
}

export function persuader(g,m,c) {
  tooling(m,0x968e77,0xb0a58c,0x4c463e,.473);
  m.verde=metal('Patinated bronze',0x667469,.421,.523,1.17);
  m.optic=metal('Yellow receptor',0xe1c275,.18,.23,.05,0xdabe6e);
  caterpillar(g,m,[[-742,125,108],[118,354,328],[458,126,109]],192,34);
  drive(g,m);
  for(const [z,y,r] of [[-742,125,108],[458,126,109]])drum(g,m,z,y,r,true);
  drum(g,m,96,120,94,false);
  let head,weapon;
  const infantry=crewMaterials(c);
  for(const s of sides) {
    const h=group(g,s<0?'Right assembly':'Left assembly');
    h.scale.x=s;
    spar(h,m);
    stabilizer(h,m);
    weapon=ordnance(h,m,c);
    head=optic(h,m,c);
    if(c.riders==='boarded')for(const z of [56,315]) {
      const man=group(g,'B1 tank rider',[s*482,210,z],[0,s*(z<250?.931:.626),0]);
      man.scale.setScalar(.234);
      b1(man,infantry,{pack:'receiver',weapon:'e5',optic:'bare'});
    }
  }
  return {head,weapon};
}
