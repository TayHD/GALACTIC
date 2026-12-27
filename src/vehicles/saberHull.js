import {box,cylinder,group,loft,mix,panel,ring,sides,tube} from '../model/geometry.js';
import {bar,port,vent} from '../machines/hardware.js';
import {chine,fasteners,flange,opening,rivet} from './chassis.js';
import {deckPlate} from './saberSkid.js';
import {facet,inset,rect} from './turboPlate.js';
import {cabinDress,deckDress} from './saberDress.js';

function wings(g,m,s) {
  const side=group(g,'Wing saddle');
  side.scale.x=s;
  // The forward corner hangs over the toe. Leave the diagonal edge and
  // the dark passage underneath it open all the way to the main crossbeam.
  const shape=[[153,-645],[278,-635],[332,-555],[334,426],[316,443],[253,443],
    [73,289],[37,261],[37,-191],[153,-240]];
  const y=(x,z)=>153-.044*z-.017*(x-76);
  const offset=d=>(x,z)=>y(x,z)+d;
  deckPlate(side,m.under,shape,offset(-13),15);
  deckPlate(side,m.panel,shape,y,13);
  // A bevelled lip, an open groove and the raised field inside it.
  const rim=[[91,291],[253,428],[321,425],[320,-541],[270,-622],[170,-630],[170,-255],[56,-203],[56,255]];
  const field=[[100,288],[256,420],[314,417],[313,-536],[266,-614],[177,-621],[177,-249],[63,-198],[63,252]];
  deckPlate(side,m.black,rim,offset(3),2);
  deckPlate(side,m.panel,field,offset(9),7);
  // One pale recognition band crosses the wide end of the deck.
  deckPlate(side,m.trim,[[143,307],[205,357],[313,348],[313,300]],offset(12),2.4);
  for(const z of [118,-92])deckPlate(side,m.under,[[z>0?68:68,z],[313,z+5],[313,z+9],[68,z+4]],offset(12.6),1.6);
  for(const z of [-216,-52,194])rivet(side,m,[299,y(299,z)+13,z],3.4,'y');
  deckDress(side,m,y);
  for(const z of [-302,-428,-530]) {
    const latch=group(side,'Deck catch',[303,y(303,z)+10,z],[.044,0,0]);
    box(latch,m.under,[0,0,0],[29,4,39],1.6);
    box(latch,m.edge,[0,3,0],[23,6,34],1.46);
    box(latch,m.bearing,[0,6,0],[5,3,23],1.02);
  }
  for(const z of [-548,-360,-178,-31,171]){
    const rib=group(side,'Wing stay',[0,0,z]);
    panel(rib,m.under,[[164,61],[276,82],[314,125],[265,140],[149,122]],34,2.15);
    bar(rib,m.bearing,[227,99,14],[271,133,14],17,18,2.1);
  }
  chine(side,m.under,[[-624,252,75,164,42,9,12],[-289,248,83,150,46,6,11],
    [-115,244,81,143,41,9,11],[140,239,101,134,43,7,9],[282,227,112,133,41,5,5]]);
}

function glacis(g,m) {
  const nose=group(g,'Glacis');
  chine(nose,m.under,[[-665,0,41,102,183,14,25],[-514,0,27,102,210,11,31],[-244,0,28,103,210,18,28],
    [-79,0,29,148,210,21,39],[145,0,38,143,172,11,23],[242,0,46,135,84,12,8]]);
  const belly=group(nose,'Ventral spine',[0,23,-245],[Math.PI,0,0]);
  box(belly,m.black,[0,-12,0],[273,29,713],11);
  for(let j=-1;j<=1;j++){
    const section=group(belly,'Keel service hatch',[0,0,j*223]);
    box(section,m.bearing,[0,4,0],[223,8,210],3.39);
    box(section,m.under,[0,8,0],[207,5,192],3);
    for(const d of sides){
      box(section,m.black,[d*73,10,0],[9,4,164],1.01);
      fasteners(section,m,[d*95,10,-81],[d*95,10,81],5,2.91,'y',m.edge);
    }
    flange(section,m,[0,10,0],56,8,'y',m.bearing,8);
  }
  // The two recessed round lights occupy a separate shallow chin.
  const chin=group(nose,'Bow lamps',[0,72,304]);
  chine(chin,m.skin,[[-148,0,-36,97,122,18,8],[-50,0,-39,74,85,13,18],
    [0,0,-39,64,78,10,6],[9,0,-37,61,77,8,7]]);
  for(const s of sides) {
    const lamp=group(chin,'Headlight',[s*35,0,11]);
    port(lamp,m,[0,0,0],31,m.light,'z',m.edge);
    ring(lamp,m.under,[0,0,8],25,2.41,'z');
    for(const d of sides)rivet(chin,m,[s*68,d*24,10],2.5);
    wings(g,m,s);
  }
  chine(nose,m.skin,[[-263,0,125,278,223,36,16],[-148,0,117,271,222,31,12],
    [-55,0,117,235,213,27,14],[51,0,116,184,181,23,12],[124,0,116,153,132,12,16]]);
  const spar=group(nose,'Prow ridge');
  chine(spar,m.trim,[[-195,0,136,289,104,15,15],[-133,0,137,271,100,12,11],
    [-49,0,131,244,97,12,8],[83,0,124,204,89,11,7],[220,0,121,177,80,10,9],
    [311,0,118,152,77,9,7]]);
  // A shallow V runs from the pilot glass to the cross tie above the
  // lamps. The shoulders are separate raised plates over a dark bed.
  const slope=(x,z)=>240-.286*z;
  deckPlate(spar,m.under,[[86,-119],[66,304],[-66,304],[-86,-119]],
    (x,z)=>slope(x,z)-7,27);
  deckPlate(spar,m.oxide,[[75,-112],[13,205],[-13,205],[-75,-112]],
    (x,z)=>slope(x,z)+7,2);
  deckPlate(spar,m.panel,[[64,-106],[9,183],[-9,183],[-64,-106]],
    (x,z)=>slope(x,z)+9,2.5);
  for(const s of sides) {
    const rail=group(spar,'Glacis rail');
    rail.scale.x=s;
    const edge=[[89,-115],[69,306],[51,306],[14,246],[0,246],[0,198],[16,198],[74,-115]];
    deckPlate(rail,m.trim,edge,(x,z)=>slope(x,z)+14,18);
    deckPlate(rail,m.skin,[[84,-90],[66,297],[56,297],[22,239],[22,192],[75,-90]],
      (x,z)=>slope(x,z)+24,3);
    for(const z of [24,148,263])rivet(rail,m,[70-.075*z,slope(0,z)+26,z],2.6,'y');
    const side=group(nose,'Shoulder cheek');
    side.scale.x=s;
    bar(side,m.edge,[187,263,-140],[149,158,104],9,7,1.32,[0,1,0]);
    bar(side,m.trim,[184,261,-134],[150,162,101],4,9,1.07,[0,1,0]);
    fasteners(side,m,[112,269,-148],[113,164,87],7,2.94,'y');
  }
}

// Bolt-on armor for the center hull. Each field follows one flat face of
// the casting below it and leaves a margin, so the seams are open steps.
function applique(g,m) {
  const h=group(g,'Hull applique');
  for(const s of sides) {
    const side=group(h,'Hull armor');side.scale.x=s;
    const field=(name,corners,out,mat=m.skin)=>{
      const {h:face,points}=facet(side,name,corners,out);
      const cut=k=>points.map(([x,y])=>{const r=Math.hypot(x,y);return [x-x/r*k,y-y/r*k];});
      inset(face,m.edge,cut(7),5,1.5,[0,0,2]);
      inset(face,mat,cut(13),4,1.4,[0,0,5.5]);
      for(const [x,y] of cut(21))rivet(face,m,[x,y,8.5],3.1);
      return face;
    };
    // Two stepped plates run down each shoulder of the nose.
    const upper=field('Shoulder plate',[[111,271,-140],[187,271,-140],[182,238,-61],[106,238,-61]],[0,1,0]);
    box(upper,m.under,[0,0,8],[37,24,3],1);
    for(let i=0;i<4;i++)box(upper,m.bearing,[0,-8+i*5.4,10],[33,3,5],.7,[.4,0,0]);
    field('Bow plate',[[104,231,-46],[181,231,-46],[155,187,44],[96,187,44]],[0,1,0],m.panel);
    field('Cheek plate',[[222,139,-141],[222,234,-141],[213,203,-59],[213,139,-59]],[1,0,0]);
    field('Lower cheek',[[212,139,-49],[212,200,-49],[183,156,44],[183,139,44]],[1,0,0]);
    // Grab rail and hose along the join with the cabin.
    tube(side,m.bearing,[[198,262,-128],[207,274,-120],[203,250,-72],[194,241,-66]],3.4,false,8);
    tube(side,m.black,[[118,276,-160],[108,284,-120],[104,262,-70],[101,247,-52]],5,false,8);
    // Cabin flank behind the forward service panel.
    const flank=field('Cabin flank',[[214,166,-420],[214,322,-420],[219,316,-346],[219,166,-346]],[1,0,0]);
    for(let i=0;i<3;i++)box(flank,m.under,[0,-34+i*13,8],[27,6,3],.9);
    // Roof corners carry a tie rail, a smoke tube pair and a tool bin.
    const roof=group(side,'Roof fittings',[151,362,-388]);
    inset(roof,m.edge,rect(-32,24,-22,45),4,1.2,[0,0,0],[-Math.PI/2,0,0]);
    box(roof,m.skin,[-4,9,-14],[45,15,47],2);
    box(roof,m.edge,[-4,17,-14],[40,3,42],1);
    for(const z of [-27,-1])box(roof,m.under,[-4,11,z],[48,18,4],1);
    for(const x of [-15,3]) {
      const launcher=group(roof,'Smoke tube',[x,9,21],[-.42,0,0]);
      cylinder(launcher,m.gun,[0,0,3],7,26,'z',7,18);
      cylinder(launcher,m.black,[0,0,16.5],5.2,1.6,'z',5.2,16);
    }
  }
}

// The turret and rear door open into the same hollow space. Sills and
// seats stay on the hull when either hinge rotates.
function well(g,m) {
  const tub=group(g,'Fighting compartment');
  box(tub,m.under,[0,103,-433],[357,25,513],3.06);
  for(let i=-5;i<=5;i++)box(tub,m.bearing,[i*25,117,-442],[21,5,468],1.28);
  box(tub,m.bearing,[0,219,-269],[296,210,15],4.6);
  const display=group(tub,'Cabin display',[0,216,-288],[.264,Math.PI,0]);
  box(display,m.under,[0,0,0],[153,83,24],3);
  for(const s of sides){
    box(display,m.black,[s*36,6,13],[59,48,6],1.42);
    for(let i=0;i<5;i++)box(display,m.readout,[s*36,15-6*i,17],[46-3*i,2,2],.56);
    for(let i=1;i<7;i++)box(display,i===5?m.amber:m.bearing,[s*11*i,-26,13],[7,7,5],.73);
  }
  for(const s of sides) {
    const side=group(tub,'Cabin fittings');
    side.scale.x=s;
    for(const z of [-604,-493,-375,-296]){
      box(side,m.edge,[144,220,z],[17,208,16],2.31);
      tube(side,m.bearing,[[140,289,z-27],[122,279,z-24],[122,279,z+24],[140,289,z+27]],3.56);
    }
    tube(side,m.black,[[139,158,-579],[112,188,-550],[110,252,-362],[86,210,-272]],6.56);
    for(const z of [-345,-527]){
      box(side,m.under,[114,134,z],[67,32,111],4.23);
      box(side,m.black,[114,157,z],[73,16,114],6);
      box(side,m.under,[137,185,z],[16,92,101],4);
      box(side,m.black,[124,207,z],[16,71,98],6);
    }
    box(side,m.under,[97,290,-618],[54,27,18],2.87);
    box(side,m.readout,[97,291,-626],[45,11,4],1.23);
  }
}

function afterbody(g,m,open) {
  const hull=group(g,'Afterbody');
  // Frame the six-sided hatch with cheek pieces. The toe of the hinge
  // projects aft from the sill so that the door clears the lower pan.
  for(const s of sides){
    const h=group(hull,'Rear quarter');
    h.scale.x=s;
    const shape=[[54,351],[161,351],[204,262],[197,166],[90,165],[121,233],[121,284],[71,331]];
    panel(h,m.skin,shape,86,3.21,[0,0,-636]);
    panel(h,m.under,[[83,333],[151,333],[194,259],[126,259],[126,285]],6,1.39,[0,0,-682]);
    panel(h,m.panel,[[96,327],[147,327],[184,266],[132,266],[132,286]],5,1.57,[0,0,-687]);
    panel(h,m.oxide,[[125,249],[192,249],[187,176],[97,176]],9,1.92,[0,0,-681]);
    panel(h,m.panel,[[129,243],[184,243],[181,182],[106,182]],6,1.44,[0,0,-688]);
    bar(h,m.edge,[126,253,-684],[191,253,-684],5,7,1.32,[0,0,1]);
    for(const p of [[137,271],[175,271],[143,319],[136,192],[175,192],[177,233]])rivet(h,m,[...p,-692],2.7);
  }
  box(hull,m.under,[0,333,-651],[139,37,88],4.61);
  box(hull,m.edge,[0,351,-657],[135,12,68],2.53);
  box(hull,m.panel,[0,349,-691],[119,7,17],1.24);
  box(hull,m.under,[0,95,-679],[188,42,36],3.8);
  for(const s of sides) {
    cylinder(hull,m.edge,[s*79,117,-716],12,21,'x');
    bar(hull,m.edge,[s*81,105,-676],[s*81,117,-716],14,19,3.54);
  }
  const door=group(hull,'Rear ramp',[0,117,-716],[open?-2.032:0,0,0]);
  const plate=[[-53,6],[-116,121],[-116,140],[-68,222],[68,222],[116,140],[116,121],[53,6]];
  const inset=(sx,sy)=>plate.map(([x,y])=>[x*sx,112+(y-112)*sy]);
  panel(door,m.under,plate,19,2.65);
  panel(door,m.trim,inset(.952,.966),7,1.75,[0,0,-12]);
  panel(door,m.edge,inset(.896,.912),6,1.37,[0,0,-16]);
  for(const s of sides){
    for(const [lo,hi] of [[27,103],[134,201]])for(let i=0;i<7;i++) {
      // Each blade is cut to the slope of the six sided frame.
      const y=lo+(hi-lo)*i/6,edge=y<112?mix(56,92,(y-24)/88):mix(92,60,(y-125)/79);
      box(door,m.bearing,[s*(8+edge)/2,y,-19],[edge-9,5,9],1,[.5,0,0]);
    }
    panel(door,m.black,[[7,22],[55,22],[91,112],[91,125],[58,205],[7,205]].map(([x,y])=>[s*x,y]),2,.4,[0,0,-17]);
    fasteners(door,m,[s*55,25,-18],[s*96,102,-18],4,2.55);
    cylinder(door,m.bearing,[s*33,0,0],12,41,'x');
  }
  cylinder(door,m.bearing,[0,0,0],7,146,'x');
  const lock=flange(door,m,[0,117,-24],47,14,'-z',m.edge,10);
  port(lock,m,[0,0,14],25,m.bearing,'z',m.trim);
  box(lock,m.black,[0,0,23],[29,6,4],1.21);
  for(let i=0;i<14;i++)box(door,m.bearing,[0,19+15*i,12],[103+Math.min(i,13-i)*14,8,5],.97);
}

function bridge(g,m) {
  const h=group(g,'Cabin');
  for(const s of sides){
    const wall=group(h,'Cabin side');
    wall.scale.x=s;
    chine(wall,m.skin,[[-628,172,152,329,32,8,11],[-582,179,151,345,34,16,14],
      [-313,181,137,340,38,19,11],[-215,184,144,319,36,13,11],[-148,183,146,284,39,9,11]]);
    const visor=group(wall,'Pilot slit',[120,289,-149],[0,.046,0]);
    const shape=[[-74,13],[77,24],[80,-33],[-72,-13]];
    panel(visor,m.edge,shape,33,2.27);
    panel(visor,m.under,shape.map(([x,y])=>[x*.986,y*.903]),9,1.59,[0,0,17]);
    panel(visor,m.window,shape.map(([x,y])=>[x*.912,y*.711]),4,.88,[0,0,22]);
    box(visor,m.trim,[0,18.5,17],[159,6,19],1.48,[0,0,.073]);
    fasteners(visor,m,[-69,13.5,27],[69,23.5,27],5,2.19);
    const louver=group(wall,'Eyebrow grille',[145,333,-234],[0,.116,0]);
    box(louver,m.under,[0,-3,0],[108,37,21],2.67);
    vent(louver,m,[0,-2,11],102,33,5,undefined,m.edge);
    box(wall,m.skin,[140,301,-296],[119,73,139],4.26);
    const side=group(wall,'Side panel',[220,228,-267],[0,Math.PI/2,0]);
    box(side,m.edge,[0,0,0],[137,134,12],2.5);
    box(side,m.trim,[0,0,6],[127,120,5],2.04);
    vent(side,m,[0,-29,10],99,31,6);
    for(const x of [-53,53])fasteners(side,m,[x,-48,10],[x,51,10],5,2.5);
  }
  chine(h,m.trim,[[-364,0,315,348,193,16,8],[-266,0,272,325,200,19,9],[-236,0,239,321,202,12,17],
    [-151,0,251,310,201,11,13]]);
  chine(h,m.skin,[[-360,0,307,359,99,11,10],[-274,0,308,342,89,12,8],[-148,0,292,314,75,6,7]]);
  box(h,m.panel,[0,290,-141],[97,51,41],2.08);
  box(h,m.oxide,[0,288,-120],[76,42,4],1.56);
  const roof=group(h,'Turret race',[0,359,-500]);
  // Annular ceiling and deck share the machined opening through the roof.
  opening(roof,m.skin,(x,z)=>[x,0,-z],-181,181,-145,145,98,98);
  opening(roof,m.under,(x,z)=>[x,-27,z],-181,181,-145,145,98,98);
  loft(roof,m.bearing,[[5,99],[6,95],[-27,95],[-29,99]],null,64,false);
  for(const s of sides) {
    box(roof,m.edge,[0,-14,s*144],[361,28,6],1.46);
    box(roof,m.trim,[s*181,-14,0],[17,29,293],2.32);
    fasteners(roof,m,[s*173,0,-132],[s*173,0,132],8,2.55,'y');
    bar(roof,m.bearing,[s*144,0,-117],[s*144,0,116],14,5,1.31,[0,1,0]);
  }
  ring(roof,m.under,[0,3,0],110,7);
  ring(roof,m.edge,[0,5,0],117,3.36);
}

export function saberHull(g,m,c) {
  glacis(g,m);
  well(g,m);
  afterbody(g,m,c.ramp==='lower');
  bridge(g,m);
  applique(g,m);
  cabinDress(g,m);
}
