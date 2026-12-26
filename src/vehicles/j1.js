import {group,box,panel,cylinder,ellipsoid,ring,tube,sides,tau,mix,V} from '../model/geometry.js';
import {bar,axial,strut,shaft,vent,port,pivot,linkage,tooling,metal} from '../machines/hardware.js';
import {b1Head} from '../machines/b1Head.js';
import {b1Legs,b1Arm} from '../machines/b1Limbs.js';
import {trunk} from '../machines/b1.js';
import {formed} from '../machines/sheet.js';
import {crewMaterials,curledHand} from './droidCrew.js';
import {rivet,flange,fasteners,chine} from './chassis.js';

// Each tripod shoe has a damper on both sides of its ankle. The shield
// follows the upper shin, so its lower edge clears the folding piston.
function shoe(g,m,r) {
  const h=group(g,'Tripod foot',[0,0,r]);
  cylinder(h,m.under,[0,32,0],73,49,'y',71,11);
  cylinder(h,m.skin,[0,40,0],77,17,'y',71,11);
  for(let i=0;i<3;i++) {
    const toe=group(h,'Toe',[0,0,0],[0,tau*i/3,0]);
    chine(toe,m.edge,[[29,0,2,36,43,7,6],[88,0,0,54,61,11,12],[132,0,0,46,65,17,8],[176,0,1,21,52,10,7]]);
    chine(toe,m.skin,[[56,0,19,57,42,10,4],[91,0,20,61,54,9,6],[139,0,16,49,58,15,4],[174,0,12,25,47,7,4]]);
    pivot(toe,m,[0,43,77],16,119,m.under,1);
    bar(toe,m.bearing,[0,61,89],[0,27,171],5,5,1.41);
  }
  pivot(h,m,[0,68,0],37,138,m.bearing,2);
  ring(h,m.black,[0,49,0],65,4.51,'y',31);
}
function shield(g,m,s) {
  const h=group(g,'Split greave');
  h.scale.x=s;
  const bend=(x,y,z)=>[x,y,82+z-42*(x/104)**2-55*((y-46)/194)**2];
  const shape=[[11,-94],[56,-113],[88,-61],[103,23],[97,128],[62,205],[23,241],[13,189]];
  formed(h,m.under,shape,27,bend,[0,0,-9]);
  formed(h,m.skin,shape,14,bend,[0,0,7]);
  formed(h,m.trim,[[17,74],[98,74],[95,105],[17,105]],4,bend,[0,0,15],undefined,5);
  for(const [x,y] of [[29,-63],[42,169],[83,42],[79,107]])rivet(h,m,bend(x,y,14),4.4);
  bar(h,m.edge,[24,-70,9],[29,21,57],18,27,2);
}
function brace(g,m,angle,c) {
  const leg=group(g,'Stabilizer',[0,0,0],[0,angle,0]);
  const r=c.stance==='wide'?844:c.stance==='close'?641:746;
  const ankle=[0,68,r],knee=[0,278,r+114],elbow=[0,469,r+33],hip=[0,342,389];
  shoe(leg,m,r);
  bar(leg,m.under,ankle,knee,76,73,4,[0,1,0]);
  bar(leg,m.edge,[0,96,r-8],[0,311,r+92],53,85,3.73,[0,1,0]);
  strut(leg,m,[0,337,r+76],[0,116,r-55],21,.46,m.under);
  for(const s of sides){
    strut(leg,m,[s*54,265,r+101],[s*82,32,r+37],13,.481,m.edge);
    bar(leg,m.bearing,[s*42,79,r+9],[s*42,265,r+102],14,51,2.31);
    tube(leg,m.under,[[s*38,112,r+32],[s*51,219,r+76],[s*62,286,r+49],[s*49,336,r+41]],6,false,9);
    bar(leg,m.skin,[s*36,...knee.slice(1)],[s*36,...elbow.slice(1)],21,72,2.41);
  }
  pivot(leg,m,knee,44,129,m.edge,2);
  bar(leg,m.bearing,knee,elbow,89,91,2.71);
  pivot(leg,m,elbow,51,152,m.bearing,2);
  const armor=group(leg,'Stabilizer armor',[0,346,r+96],[-.477,0,0]);
  for(const s of sides)shield(armor,m,s);
  const [boom,l]=linkage(leg,'Femur',hip,elbow,[0,1,0]);
  box(boom,m.under,[0,l/2,0],[118,l,79],4.1);
  box(boom,m.edge,[0,l*.53,11],[125,l*.95,55],4.33);
  box(boom,m.bearing,[0,l*.5,42],[55,l*.81,12],2.32);
  for(const s of sides){
    box(boom,m.skin,[s*59,l*.57,29],[13,l*.75,26],2.37);
    fasteners(boom,m,[s*65,47,0],[s*65,l-63,0],6,4.34,'x');
  }
  strut(leg,m,[0,301,352],[0,327,r+89],25,.37,m.bearing);
  pivot(leg,m,hip,53,152,m.edge,2);
  bar(leg,m.under,[0,287,77],hip,135,112,3.21,[0,1,0]);
  for(const s of sides) {
    bar(leg,m.bearing,[s*64,345,131],[s*64,385,374],12,33,1.51);
    cylinder(leg,m.edge,[s*73,333,311],29,17,'x',29,18);
  }
}
function gunner(g,m,c) {
  const h=group(g,'Gunner platform',[-299,294,-26]);
  box(h,m.bearing,[43,18,4],[262,28,251],5.83);
  box(h,m.edge,[0,38,-7],[159,16,208],4);
  box(h,m.under,[0,69,-73],[104,68,57],3.56);
  box(h,m.skin,[0,111,-68],[102,15,62],3.6);
  box(h,m.bearing,[0,142,-85],[101,99,14],2.22,[-.115,0,0]);
  const man=group(h,'B1 operator',[0,23,-65]);
  const mech=crewMaterials(c);
  man.scale.setScalar(.182);
  if(c.crew==='b1'){
    trunk(man,mech);
    b1Head(man,mech,{optic:'none'},[0,1035,34],-.087,.262);
    b1Legs(man,mech,{knee:s=>[s*112,503,238],ankle:s=>[s*122,267,264],yaw:.126,pitch:.193});
  }
  box(h,m.under,[0,51,5],[122,13,81],2.38,[.161,0,0]);
  bar(h,m.under,[0,49,96],[0,182,41],33,41,2.39);
  box(h,m.edge,[0,164,37],[99,47,52],4.41,[.283,0,0]);
  box(h,m.bearing,[0,164,9],[92,36,9],2.32,[.283,0,0]);
  box(h,m.screen,[0,171,4],[71,19,4],1.83,[.283,0,0]);
  for(const s of sides){
    const wrist=[s*171,716,302];
    if(c.crew==='b1') {
      b1Arm(man,mech,s,wrist,[s,-1,-.32]);
      curledHand(man,mech,s,wrist);
    }
    cylinder(h,m.black,[s*32,151,-1],3,16,'x',3,16);
    bar(h,m.bearing,[s*42,151,-2],[s*42,153,32],6,8,1.23,[0,1,0]);
    bar(h,m.under,[87,66,s*82],[107,258,s*79],22,36,2.38);
    strut(h,m,[-46,11,96*s],[117,-29,s*137],13,.25,m.bearing);
    tube(h,m.black,[[s*53,128,77],[s*73,71,75],[73*s,58,-64],[s*38,66,-79]],4.36,false,9);
  }
  return h;
}

function chamber(g,m) {
  const h=group(g,'Breech casing');
  axial(h,m.under,[[-434,71,89,0,18],[-412,139,149],[-355,183,182],[-267,201,193],[189,201,189],[256,191,171],[299,142,131],[331,119,117]],62);
  axial(h,m.skin,[[-444,39,43,0,9],[-438,88,91,0,11],[-404,153,161,0,4],[-363,184,189],[-308,207,204],[-277,209,204],[-266,209,201]],62);
  for(const [z,r,w,material] of [[-256,204,9,m.bearing],[-183,204,119,m.edge],[-72,208,92,m.skin],[42,204,119,m.edge],[167,205,107,m.skin],[242,195,39,m.bearing],[292,159,28,m.edge]]){
    cylinder(h,material,[0,0,z],r,w,'z',r,52);
  }
  flange(h,m,[0,1,-436],89,19,'-z',m.under,11);
  vent(h,m,[0,8,-452],89,69,6,[0,Math.PI,0],m.bearing);
  for(const s of sides) {
    const side=group(h,'Barrel jacket');
    side.scale.x=s;
    for(const x of [121,174]){
      const run=group(side,'Charge line',[x,-134,-119],[0,0,x===121?.62:.89]);
      cylinder(run,m.under,[0,0,0],31,431,'z');
      for(let j=0;j<16;j++)cylinder(run,m.edge,[0,0,j*13-177],34,6.7,'z',34,22);
      cylinder(run,m.skin,[0,0,128],36,146,'z',36,32);
      cylinder(run,m.bearing,[0,0,201],39,15,'z',32,28);
      tube(run,m.under,[[0,0,-212],[-9,11,-238],[-39,37,-256],[-91,77,-241]],18,false,11);
    }
    flange(side,m,[203,29,-207],51,21,'x',m.edge,8);
    port(side,m,[216,29,-207],28,m.black,'x',m.bearing);
    tube(side,m.bearing,[[216,34,-211],[231,85,-301],[173,87,-378],[199,5,-366],[201,-68,-335],[156,-132,-305]],9.91,false,11);
    strut(side,m,[184,119,231],[169,-31,253],17,.44,m.bearing);
    const hood=group(side,'Breech hood',[95,146,5],[0,0,-.236]);
    chine(hood,m.under,[[-312,0,-32,28,79,12,12],[-267,0,-24,89,99,26,17],[286,0,-17,89,98,19,18],[354,0,-17,65,95,15,13],[411,0,-7,9,89,5,4]]);
    chine(hood,m.skin,[[-317,0,5,46,73,16,11],[-259,0,0,104,96,26,14],[246,0,0,106,95,23,12],[357,0,0,82,94,21,15],[446,0,0,11,87,4,3]]);
    box(hood,m.edge,[93,35,29],[14,53,613],2.44);
    box(hood,m.under,[97,14,19],[11,12,605],2.26);
    for(const z of [-229,-53,96,273]){
      box(hood,m.under,[92,44,z],[9,65,5],1.46);
      box(hood,m.bearing,[1,106,z],[143,3,3],.61);
      fasteners(hood,m,[101,33,z+13],[101,63,z+13],3,3.66,'x');
    }
    bar(hood,m.trim,[-57,112,-218],[-57,111,299],16,11,1.43,[0,1,0]);
    box(hood,m.skin,[5,129,-69],[79,53,316],7.38);
    box(hood,m.under,[46,134,-74],[5,21,268],2);
    box(hood,m.trim,[3,157,-72],[49,9,282],2.41);
    const sight=group(hood,'Front optics',[11,79,341],[-.317,0,0]);
    box(sight,m.under,[0,9,0],[89,45,97],3.53);
    for(const x of [-19,19])port(sight,m,[x,13,52],17,x===19?m.window:m.black,'z',m.edge);
  }
  bar(h,m.under,[0,218,-263],[0,216,311],61,31,3.22,[0,1,0]);
  for(const s of sides)port(h,m,[s*93,-118,263],57,m.hot,'z',m.under);
}
function tubeAssembly(h,m,c) {
  const g=group(h,'Proton cannon',[0,0,c.recoil==='in'?-81:0]);
  axial(g,m.bearing,[[172,109],[337,108],[419,94],[625,88],[683,84],[916,74],[1053,76],[1164,74],[1196,71]],64);
  for(const [a,b,r1,r2,material] of [[415,568,106,100,m.edge],[575,688,101,94,m.skin],[691,818,92,89,m.edge],
    [820,914,89,85,m.skin],[927,1032,84,83,m.edge],[1032,1048,89,91,m.under],[1047,1081,106,104,m.skin],
    [1082,1101,89,89,m.under],[1101,1203,85,78,m.edge]]) {
    cylinder(g,material,[0,0,(a+b)/2],r1,b-a,'z',r2,53);
  }
  for(let i=0;i<8;i++){
    const row=group(g,'Barrel fluting',[0,0,0],[0,0,tau*i/8]);
    box(row,m.skin,[0,97,549],[56,21,233],2.42,[.046,0,0]);
    box(row,m.under,[0,88,782],[11,7,203],1.32,[.032,0,0]);
    box(row,m.skin,[0,99,1065],[52,25,39],2.46);
    for(const z of [904,940,1030])rivet(row,m,[0,86,z],4.59,'y');
  }
  ring(g,m.skin,[0,0,1202],73,5.42,'z',63);
  cylinder(g,m.recess,[0,0,1204],68,4,'z',68,54);
  ring(g,m.bearing,[0,0,1207],63,3.12,'z',57);
  ring(g,m.under,[0,0,1208],47,1.97,'z',48);
  // Ventilated sleeve remains stationary when the barrel recoils.
  cylinder(h,m.black,[0,0,388],117,194,'z',114,61);
  for(let j=0;j<6;j++)ring(h,m.edge,[0,0,307+34*j],123,7.52,'z',61);
  for(let j=0;j<34;j++) {
    const cage=group(h,'Cooling sleeve',[0,0,0],[0,0,tau*j/34]);
    box(cage,m.trim,[0,122,391],[8.51,12,174],1.7);
  }
  return g;
}
export function j1(g,m,c) {
  tooling(m,0x969797,0x777b7f,0x444750,.52);
  m.trim=metal('Shield flanges',0xb1b0a8,.39,.45,1.083);
  m.window=metal('Sensor',0x152630,.187,.31,.263);
  m.screen=metal('Target screen',0x65cd86,.334,.16,.14,0x33be61);
  const h=group(g,'J-1 turret base',[0,0,-207]);
  for(const s of sides)for(const d of sides)brace(h,m,Math.atan2(s*(d>0?.781:.977),d),c);
  cylinder(h,m.bearing,[0,323,0],218,118);
  cylinder(h,m.edge,[0,381,0],209,58,'y',223,48);
  ring(h,m.under,[0,412,0],212,9.41);
  const t=group(h,'Turret bearing',[0,0,0],[0,c.elevation==='slew'?-.394:0,0]);
  for(const s of sides){
    bar(t,m.under,[s*159,349,0],[s*192,599,0],61,221,7.8);
    flange(t,m,[s*213,587,0],123,49,s===1?'x':'-x',m.edge,13);
    port(t,m,[s*251,587,0],54,m.under,s===1?'x':'-x',m.skin);
  }
  const head=gunner(t,m,c);
  const holder=group(t,'Gun cradle',[0,587,0],[c.elevation==='high'?-.583:c.elevation==='level'?-.009:-.227,0,0]);
  chamber(holder,m);
  const weapon=tubeAssembly(holder,m,c);
  return {head,weapon};
}
