import {group,box,panel,cylinder,sides,tube} from '../model/geometry.js';
import {bar} from '../machines/hardware.js';
import {hinge,inventoryTag,liftMark,screw} from './hardware.js';

// The waist-high section is 2.24 m between the outer faces before
// fittings. The rail and lower beam run through both tapered end posts.
const rake=-Math.atan(254/812);

function blastPlate(h,m) {
  const g=group(h,'Strike face',[0,502,173],[rake,0,0]);
  box(g,m.frame,[0,0,-3],[1812,852,32],2.5);
  const face=group(g,'Center insert',[0,0,8]);
  box(face,m.dark,[0,2,11],[1052,838,33],2.5);
  box(face,m.cover,[0,-30,24],[1024,776,14],2.4);
  // Seven deep channels in the upper plate. The lip, returns and bottom
  // stops are separate from the stepped armor on either side.
  const slots=group(face,'Recess bank',[0,267,30]);
  for(let i=-3;i<=3;i++) {
    const slot=group(slots,'Recess',[126*i,0,0]);
    box(slot,m.dark,[0,0,1],[59,183,12],2.2);
    box(slot,m.frame,[0,3,6],[44,138,6],2.43);
    box(slot,m.edge,[0,-76,12],[52,16,21],2.1,[-.48,0,0]);
  }
  for(let i=0;i<8;i++){
    const x=(i-3.5)*126;
    box(slots,m.paint,[x,0,11],[76,190,30],2.4);
  }
  box(face,m.paint,[0,385,41],[1026,60,29],2.38);
  box(face,m.paint,[0,147,40],[1026,56,29],2.24);
  box(face,m.paint,[0,-80,40],[1026,124,29],2.32);
  for(const s of sides){
    const part=group(face,'Recess return');part.scale.x=s;
    box(part,m.paint,[489,244,41],[55,240,29],2.37);
    panel(part,m.paint,[[416,116],[513,116],[513,-15],[393,-15]],
      26,2.3,[0,0,41]);
    box(part,m.paint,[471,-243,41],[88,203,29],2.36);
    panel(part,m.cover,[[441,-150],[441,-329],[248,-329],[251,-180]],
      27,2.45,[0,0,39]);
    panel(part,m.edge,[[397,-218],[368,-209],[263,-182],[263,-302],[384,-272],[397,-255]],
      13,1.63,[0,0,55]);
    panel(part,m.paint,[[386,-227],[272,-198],[272,-291],[386,-260]],
      8,2.1,[0,0,64]);
    box(part,m.cover,[202,-235,41],[84,200,25],2.18);
    for(let j=0;j<4;j++)screw(part,m,[480,372-239*j,55.17],7.8,.34+j*.79);
    for(const y of [219,284,347])box(part,m.frame,[506,y,55],[13,20,2.2],.51);
  }
  // A bent impact rib in place of a flat marking. The two inclines
  // break up reflected light down the front of the center panel.
  panel(face,m.paint,[[-407,112],[407,112],[386,-15],[-386,-15]],17,1.96,[0,0,43]);
  panel(face,m.cover,[[-335,113],[335,113],[106,28],[-106,28]],4,1.73,[0,0,52],
    undefined,(x,y,z)=>[x,y,z+(114-y)*.216]);
  panel(face,m.paint,[[-103,26],[103,26],[310,-9],[-310,-9]],5,1.5,[0,0,51],
    undefined,(x,y,z)=>[x,y,z+(9+y)*.556]);
  box(face,m.frame,[0,-242,34],[326,189,8],1.45);
  box(face,m.paint,[0,-236,53],[276,107,44],2.5);
  box(face,m.cover,[0,-247,74],[217,32,6],1.87);
  for(const s of sides)screw(face,m,[s*118,-209,74.47],7,.32);
  box(face,m.paint,[0,-374,40],[1025,78,27],2.49);
  for(const s of sides){
    const wing=group(g,'Side insert',[s*718,0,0]);wing.scale.x=s;
    box(wing,m.cover,[0,0,24],[365,821,30],2.2);
    box(wing,m.dark,[0,82,39],[326,565,11],2.2);
    panel(wing,m.paint,[[-145,-186],[-145,315],[-121,342],[144,342],[144,-187]],26,2.8,[0,0,56]);
    box(wing,m.frame,[0,-278,36],[329,119,24],2.39);
    panel(wing,m.cover,[[-133,-242],[134,-242],[134,-316],[-110,-316]],15,1.79,[0,0,52]);
    box(wing,m.paint,[0,382,33],[353,59,38],2.49);
    box(wing,m.paint,[0,-373,33],[358,65,39],2.48);
    for(const x of [-114,113])for(const y of [-153,304])screw(wing,m,[x,y,71.7],8.6,.516*x);
    box(wing,m.brick,[0,215,71.8],[294,34,2.44],.72);
    for(let j=0;j<3;j++)box(wing,m.cover,[53+j*24,215,73.2],[9,35,1],.19,[0,0,-.307]);
    bar(wing,m.frame,[-169,-369,62],[-169,365,62],19,30,2.41);
    for(const y of [-240,242])box(wing,m.edge,[-169,y,65],[29,69,36],2.47);
  }
}

// Section outlines use (-Z, Y) in the end view. The top of each
// broad foot slopes back to the narrow rail above the firing position.
function post(h,m,s) {
  const body=group(h,'End buttress');body.scale.x=s;
  const g=group(body,'Post casting',[993,0,0],[0,Math.PI/2,0]);
  const profile=[[-355,47],[-351,74],[-80,984],[-24,1032],[230,1032],
    [269,981],[269,94],[232,26],[-284,26]];
  panel(g,m.frame,profile,205,6);
  panel(g,m.cover,profile.map(([x,y])=>[x*.954,(y-520)*.974+520]),24,3,[0,0,108]);
  const side=group(g,'Outer cheek',[0,0,119]);
  panel(side,m.dark,[[-289,91],[-34,964],[188,964],[213,949],[213,97],[184,81],[-277,81]],16,2.47);
  panel(side,m.frame,[[-240,131],[-2,916],[166,916],[166,124]],17,2.5,[0,0,7]);
  panel(side,m.cover,[[-217,145],[12,892],[135,892],[135,151]],13,2.5,[0,0,14]);
  for(const [x,y] of [[-294,62],[-42,995],[215,994],[229,59],[237,442],[-177,499]])screw(side,m,[x,y,5],11,.47);
  for(const y of [181,792]){
    box(side,m.frame,[150,y,13],[84,104,16],2.4);
    box(side,m.dark,[150,y,20],[65,74,9],2.2);
    cylinder(side,m.edge,[150,y,26],26,8,'z',23,16);
    cylinder(side,m.bearing,[150,y,30],13,5,'z',12,6);
  }
  box(body,m.seal,[999,16,49],[224,32,575],2.48);
  const trim=group(body,'Corner protector',[991,525,228],[-.289,0,0]);
  box(trim,m.cover,[0,0,0],[206,902,31],2.43);
  box(trim,m.frame,[0,0,12],[178,814,24],2.5);
  box(trim,m.paint,[0,112,29],[164,562,21],2.48);
  box(trim,m.paint,[0,-301,27],[164,208,21],2.42);
  for(const y of [-187,-370,374]){
    box(trim,m.frame,[0,y,31],[184,38,19],2.3);
    for(const x of [-68,68])screw(trim,m,[x,y,39.37],8,.985*x);
  }
  for(let j=0;j<2;j++)liftMark(trim,m.decal,[2,244+j*39,40.4],36);
  box(body,m.edge,[993,1032,-96],[158,13,163],2.34);
  box(body,m.dark,[993,1038,-96],[103,4,116],2);
  box(body,m.caution,[993,1040,-96],[67,3,27],1.35);
}

function support(h,m,c,s) {
  const x=s*957;
  const rear=group(h,'Rear shoe socket',[x,80,-340]);
  box(rear,m.frame,[0,233,110],[281,581,88],2.36);
  box(rear,m.dark,[0,208,72],[207,447,26],2.39);
  for(const d of sides) {
    box(rear,m.edge,[114*d,12,36],[32,121,139],2.47);
    box(rear,m.frame,[114*d,0,10],[32,111,103],2.46);
  }
  cylinder(rear,m.bearing,[0,0,0],35,281,'x',35,32);
  for(const d of sides) {
    cylinder(rear,m.edge,[141*d,0,0],25,11,'x',25,20);
    cylinder(rear,m.dark,[148*d,0,0],14,6,'x',14,6);
  }
  const foot=hinge(rear,'Folding shoe',[0,0,0],s>0?'shoe_l':'shoe_r','x',
    c.feet==='up'?90:0,{fold:90,deploy:0});
  cylinder(foot,m.frame,[0,0,0],54,184,'x',54,32);
  for(const d of sides){
    const rib=group(foot,'Shoe rib',[d*69,0,0],[0,Math.PI/2,0]);
    panel(rib,m.cover,[[1,33],[96,9],[360,-42],[367,-65],[2,-65]],32,2.38);
    box(foot,m.frame,[d*69,-68,-281],[45,16,176],1.7);
    box(foot,m.seal,[d*69,-76,-284],[49,8,165],1.39);
    box(foot,m.caution,[d*69,-56,-363],[27,17,19],1.71);
  }
  box(foot,m.frame,[0,-47,-147],[157,26,201],2.3);
  for(let i=0;i<3;i++)box(foot,m.dark,[0,-31,-87-i*45],[106,9,15],1.66);
  cylinder(foot,m.bearing,[0,-43,-311],15,172,'x',15,24);
}

export function barricade(g,m,c) {
  const body=group(g,'Main wall');
  const core=group(body,'Sloping core',[0,0,0],[0,Math.PI/2,0]);
  panel(core,m.frame,[[-300,96],[-46,908],[154,908],[201,851],[201,132],[166,96]],1853,5);
  box(body,m.cover,[0,912,-63],[1814,37,266],2.42);
  box(body,m.frame,[0,930,-70],[1772,16,182],2.38);
  box(body,m.edge,[0,91,23],[1830,42,536],2.37);
  box(body,m.seal,[0,70,59],[1808,18,371],2.15);
  for(const s of sides){
    const cover=group(body,'Rail grip',[s*688,935,-76]);
    box(cover,m.dark,[0,0,0],[347,16,139],2.38);
    for(let i=-6;i<=6;i++)box(cover,m.seal,[i*24,9,0],[14,8,115],1.89);
    box(body,m.dark,[s*678,460,-205],[330,679,42],2.48);
    box(body,m.cover,[s*678,452,-218],[298,617,34],2.41);
    box(body,m.cover,[s*392,914,-196],[133,37,42],2.39);
  }
  // Crown strip between the grips. This is what the high camera sees.
  const crown=group(body,'Crown strip',[0,938,-70]);
  for(const s of sides) {
    box(crown,m.paint,[s*238,3,0],[452,8,150],2.2);
    box(crown,m.dark,[s*300,8,0],[190,3,64],1);
    for(let i=-3;i<=3;i++)box(crown,m.frame,[s*300+i*25,10,0],[9,5,60],1);
    box(crown,m.caution,[s*62,8,0],[22,2.4,128],.8);
    for(const x of [34,442])for(const z of sides)cylinder(crown,m.edge,[s*x,8,z*58],9,5,'y',8,12);
    box(crown,m.edge,[s*130,8,0],[70,3,96],1);
    box(crown,m.brick,[s*130,10,0],[44,3,20],.8);
  }
  // Field stores on the sheltered side. A radio and its lead on the left,
  // a vented power pack and spare cells on the right.
  const kit=group(body,'Sheltered stores',[0,452,-236],[0,Math.PI,0]);
  const radio=group(kit,'Field radio',[-678,70,0]);
  box(radio,m.dark,[0,0,6],[236,276,18],2.4);
  box(radio,m.cover,[0,0,26],[214,254,38],2.5);
  box(radio,m.dark,[-34,58,46],[112,84,5],1.6);
  for(let i=0;i<4;i++)box(radio,m.frame,[-34,30+i*18,49],[98,6,4],1);
  for(const y of [92,46])cylinder(radio,m.edge,[66,y,50],17,12,'z',15,20);
  box(radio,m.caution,[66,8,46],[36,12,4],1);
  for(let i=-2;i<=2;i++)box(radio,m.dark,[i*34,-56,46],[18,58,4],1);
  for(const x of sides)for(const y of sides)screw(radio,m,[x*94,y*114,45.4],7,.4*x);
  tube(radio,m.seal,[[66,-20,46],[96,-66,62],[70,-150,48],[120,-196,24],[196,-206,14]],8,false,8);
  const pack=group(kit,'Power pack',[678,70,0]);
  box(pack,m.frame,[0,0,8],[244,276,22],2.4);
  box(pack,m.dark,[0,66,20],[204,116,4],1.6);
  for(let i=-3;i<=3;i++)box(pack,m.edge,[0,66+i*15,24],[196,7,9],1.2,[.5,0,0]);
  for(let i=-1;i<=1;i++) {
    cylinder(pack,m.cover,[i*66,-66,42],25,108,'y',25,20);
    for(const y of [-108,-24])cylinder(pack,m.frame,[i*66,y,42],27,15,'y',27,20);
    box(pack,m.brick,[i*66,-66,66],[16,42,5],1.4);
  }
  for(const y of [-206,-232])box(pack,m.paint,[0,y,-4],[210,12,6],1.4);
  const back=group(body,'Inner panel',[0,494,-207],[0,Math.PI,0]);
  box(back,m.dark,[0,0,0],[956,720,42],2.32);
  box(back,m.edge,[0,0,16],[877,667,49],2.48);
  box(back,m.cover,[0,-28,35],[794,521,26],2.38);
  box(back,m.frame,[0,272,42],[763,63,38],2.46);
  for(let i=-7;i<=7;i++)box(back,m.dark,[i*46,275,57],[28,40,12],2.33);
  for(const x of [-367,367])for(let j=0;j<4;j++)screw(back,m,[x,-258+j*146,48],9.3,.14*x+j*.41);
  inventoryTag(back,m,[-248,-190,49],2.53);
  for(const s of sides){
    const rail=group(back,'Lifting grip',[s*281,84,51]);
    box(rail,m.frame,[0,0,0],[87,219,14],2.4);
    for(const y of [-74,74]){
      bar(rail,m.edge,[0,y,2],[0,y,58],39,32,3.5);
      cylinder(rail,m.bearing,[0,y,56],19,49,'x',19,24);
      screw(rail,m,[0,y*1.305,7],7.42,.46);
    }
    cylinder(rail,m.seal,[0,0,56],15.5,149,'y',15.5,20);
    for(const y of [-44,44])cylinder(rail,m.edge,[0,y,56],16.7,17,'y',16.7,24);
    box(back,m.frame,[s*107,120,47],[149,5,5],.83);
  }
  box(back,m.frame,[0,93,47],[5,59,5],.85);
  box(back,m.edge,[0,-174,51],[96,136,10],2.5);
  for(let i=-2;i<=2;i++)box(back,m.frame,[0,-174+i*24,56],[63,11,5],1.76);
  blastPlate(body,m);
  for(const s of sides){
    post(g,m,s);
    support(g,m,c,s);
  }
}
