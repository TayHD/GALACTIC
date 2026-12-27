import {group,box,loft,panel,cylinder,sides,ring,tube,tau,mix} from '../model/geometry.js';
import {bar,pivot,strut} from '../machines/hardware.js';
import {flange,chine,fasteners,rivet} from './chassis.js';
import {caterpillar} from './treads.js';

// [fore/aft station, axle height, track pitch radius]. The frame, the
// rig and every link share the same coordinates, also at the nose.
const main=[[-761,141,121],[90,346,320],[489,105,85]];
const aux=[[-34,55,45],[422,64,54]];
export const boardOffset=293;
const midRollers=[[-538,76,56],[-381,79,59],[-226,78,58]];
const road=[aux[0],[70,51,41],[176,54,44],[289,56,46],aux[1]];

// The inside of each flat link runs closer to the axle on a bend.
const contactRadius=(radius,pitch)=>Math.sqrt(radius*radius-pitch*pitch/4);

function wheel(g,m,[z,y,r],w,small,pitch=0) {
  const h=group(g,small?'Road wheel':'Return drum',[0,y,z]);
  h.userData.radius=r;
  const edge=w/2,contact=small?87:158;
  const radius=contactRadius(r,pitch)-(small?1.76:3.52);
  cylinder(h,m.black,[0,0,0],radius-4,w,'x',radius-4,small?32:80);
  for(const s of sides) {
    const hub=group(h,'Roller rim');
    hub.scale.x=s;
    cylinder(hub,m.bearing,[contact*.277,0,0],radius,contact*.191,'x',radius,small?36:88);
    cylinder(hub,m.under,[edge,0,0],radius-4,8,'x',radius-6,36);
    if(small) {
      cylinder(hub,m.edge,[edge+4,0,0],r*.72,4,'x',r*.63,32);
      cylinder(hub,m.bearing,[edge+7,0,0],r*.47,4,'x',r*.46,24);
      cylinder(hub,m.black,[edge+10,0,0],r*.27,4,'x',r*.27,12);
    } else {
      cylinder(hub,m.black,[edge+10,0,0],r*.674,19,'x',r*.665,56);
      ring(hub,m.bearing,[edge+20,0,0],r*.538,3.2,'x');
      for(let j=0;j<24;j++) {
        const tooth=group(hub,'Ratchet',[edge+19,0,0],[tau*j/24,0,0]);
        box(tooth,m.under,[1,r*.57,0],[6,r*.13,5]);
      }
    }
  }
  return h;
}

function drumGuard(g,m,[z,y,r],rear) {
  const h=group(g,'Axle shroud',[0,y,z]);
  const cap=rear?r*1.09:r*1.055;
  loft(h,m.skin,[[82,cap-9],[83,cap-2],[89,cap],[110,cap],[121,cap-4],[133,r*.896],
    [136,r*.837],[136,r*.69],[133,r*.66],[97,r*.66]],null,72,false).rotateZ(-Math.PI/2);
  ring(h,m.edge,[132,0,0],r*.912,3.2,'x');
  ring(h,m.under,[135,0,0],r*.684,3,'x');
  cylinder(h,m.bearing,[113.56,0,0],r*.237,68.88,'x',r*.237,48);
  cylinder(h,m.edge,[148,0,0],r*.2,7,'x',r*.2,36);
  bar(h,m.under,[141,-r*.605,-r*.385],[141,r*.605,r*.385],18,28,2.2);
  bar(h,m.skin,[151,-r*.611,-r*.389],[151,r*.611,r*.389],8,24,2);
  for(const s of sides)rivet(h,m,[156,s*r*.483,s*r*.307],4,'x');
}

// Outer rim and gun carrier stay on the frame. Only the center pulley
// and the recessed row of cooling fins index with the main belt.
function drive(g,m,pitch) {
  const [z,y,r]=main[1];
  const h=group(g,'Traction wheel',[0,y,z]);
  h.userData.radius=r;
  const radius=contactRadius(r,pitch)-3.53;
  cylinder(h,m.black,[0,0,0],r-9,157,'x',r-9,96);
  for(const s of sides) {
    cylinder(h,m.bearing,[s*44,0,0],radius,34,'x',radius,112);
    const rotor=group(h,'Inner distributor');
    rotor.scale.x=s;
    cylinder(rotor,m.under,[85,0,0],188,10,'x',188,72);
    ring(rotor,m.black,[94,0,0],138,7.1,'x',72);
    for(let j=0;j<32;j++) {
      const blade=group(rotor,'Cooling fin',[91,0,0],[j*tau/32,0,0]);
      box(blade,m.bearing,[4,141,0],[16,54,16],1.43,[.13,0,-.127]);
      box(blade,m.edge,[11,149,0],[4,42,3]);
    }
  }
}

function casing(g,m) {
  const [z,y]=main[1];
  const h=group(g,'Final drive',[0,y,z]);
  loft(h,m.skin,[[81,295],[81,329],[84,335],[94,338],[117,335],[129,329],[136,319],
    [140,307],[140,282],[137,276],[125,274],[91,274],[86,277],[81,295]],null,112,false).rotateZ(-Math.PI/2);
  ring(h,m.edge,[88,0,0],335,3.6,'x',96);
  ring(h,m.under,[138,0,0],317,1.58,'x',96);
  ring(h,m.under,[139,0,0],283,2.7,'x',96);
  // Recessed wheel well, clear of the outer armor and the sight supports.
  loft(h,m.verde,[[94,185],[94,210],[106,224],[126,230],[144,229],[155,218],
    [159,196],[158,165],[152,157],[144,156],[110,156],[106,163]],null,88,false).rotateZ(-Math.PI/2);
  ring(h,m.black,[133,0,0],231,2.3,'x',80);
  ring(h,m.edge,[158,0,0],195,2.4,'x',80);
  cylinder(h,m.black,[119,0,0],114,31,'x',114,64);
  flange(h,m,[134,0,0],107,17,'x',m.verde,12);
  for(let j=0;j<12;j++) {
    const sector=group(h,'Drive sector',[0,0,0],[j*tau/12,0,0]);
    box(sector,m.under,[157,203,0],[4,27,6],1.32);
    for(const d of [-10,10])rivet(sector,m,[160,186,d],2.71,'x',m.under);
    if(j%2===0) {
      tube(sector,m.under,[[91,338,0],[120,334,0],[132,326,0],[138,315,0],[140,302,0],[140,301,12],[140,279,12]],1.37);
      for(const d of [-8,21])rivet(sector,m,[141,292,d],2.93,'x');
    }
  }
  cylinder(h,m.under,[125,-50,0],70,27,'x',69,48);
  cylinder(h,m.bearing,[142,-55,0],29,26.69,'x',29,48);
  return h;
}

// A fan of slotted webs. The inner faces are recessed to reveal the
// openings. Leave space behind each vane and between the two flanks.
function spar(g,m) {
  const h=group(g,'Side truss');
  const rails=[
    [[-765,31],[-24,30],32], [[-755,69],[-86,111],24],
    [[-755,102],[-86,204],31], [[-755,135],[-96,297],32],
    [[-755,167],[-92,386],31], [[-755,201],[-108,481],36],
    [[-755,226],[-83,619],46]
  ];
  for(const [i,[[z,y],[end,top],height]] of rails.entries()) {
    const start=[.112,.152,.173,.181,.184,.179,.147][i];
    const sy=mix(y,top,start),sz=mix(z,end,start);
    const a=[119,sy,sz],b=[119,top,end];
    bar(h,m.under,a,b,24,height+3,1.7,[0,1,0]);
    bar(h,m.skin,[134,sy,sz],[134,top,end],8,height,1.71,[0,1,0]);
    if(i===0||i===6) {
      for(let j=0;j<5;j++) {
        const at=(f,x)=>[x,mix(y,top,f),mix(z,end,f)];
        bar(h,m.edge,at(.18+j*.137,138),at(.303+j*.137,138),5,height*.5,.83,[0,1,0]);
        rivet(h,m,at(.224+j*.137,141),3.27,'x');
      }
    } else {
      const dz=end-z,dy=top-y,len=Math.hypot(dy,dz);
      const trim=group(h,'Web insert',[140,y,z],[-Math.atan2(dy,dz),0,0]);
      box(trim,m.bearing,[0,0,len*.403],[3,height*.77,len*.443],.8);
      for(let k=0;k<26;k++)box(trim,m.edge,[2.1,0,len*(.193+.0168*k)],[3,height*.799,4.43]);
    }
  }
  for(const [z,y] of midRollers) {
    const height=226+(619-226)*(z+755)/672;
    cylinder(h,m.under,[95,y,z],14,32.76,'x');
    cylinder(h,m.edge,[132,y,z],22,29,'x');
    rivet(h,m,[148,y,z],6,'x',m.bearing);
    bar(h,m.bearing,[115,43,z],[115,height-9,z+10],21,26,1.57);
  }
  bar(h,m.under,[124,75,-196],[124,72,475],29,78,2);
  bar(h,m.skin,[126,90,305],[126,97,442],39,73,1.6);
  for(const z of [-2,306]) {
    const a=[150,104,z],b=[boardOffset-71,108,z+29];
    pivot(h,m,a,29,49,m.skin,2);
    strut(h,m,a,b,19,.34,m.bearing);
    tube(h,m.black,[[169,99,z+22],[186,113,z+33],[203,123,z+34],[220,115,z+45]],5.62);
    pivot(h,m,b,19.2,36,m.under);
  }
}

function stabilizer(g,m) {
  const h=group(g,'Outrigger',[boardOffset,0,0]);
  const {pitch}=caterpillar(h,m,aux,87,29,true).userData;
  for(const axle of road)wheel(h,m,axle,66,true,aux.includes(axle)?pitch:0);
  const deck=group(h,'Board armor');
  for(const s of sides) {
    const rail=group(deck,'Stabilizer rail');
    rail.scale.x=s;
    const cheek=group(rail,'Outboard cheek',[62,0,0],[0,Math.PI/2,0]);
    const outside=[[-536,154],[4,154],[106,54],[76,54],[-11,100],[-297,100],[-344,46],[-405,46]];
    panel(cheek,m.under,outside,13,1.85);
    panel(cheek,m.skin,outside,6,1.3,[0,0,9]);
    panel(cheek,m.under,[[-373,111],[-298,142],[-64,142],[-15,111]],4,1.1,[0,0,14]);
    panel(cheek,m.edge,[[-352,114],[-294,138],[-64,138],[-34,114]],3,.81,[0,0,17]);
    for(let j=0;j<5;j++) {
      const z=98+44*j;
      cylinder(cheek,m.under,[-z,125,22],12,7,'z',12,20);
      cylinder(cheek,m.skin,[-z,125,26],9.6,6,'z',9.6,20);
    }
    fasteners(cheek,m,[-388,58,13],[-310,143,13],10,3.2);
    fasteners(cheek,m,[1,145,13],[86,60,13],8,2.76);
    const edge=[[98,26],[-424,26],[-403,52],[-249,52],[-231,44],[-27,44],[-9,52],[98,52]];
    panel(cheek,m.skin,edge,21,1.47);
    for(const [z,y] of road)cylinder(rail,m.bearing,[56,y,z],10.5,21.86,'x',10.5,16);
    box(cheek,m.under,[-165,39,13],[438,15,3],1.15);
    for(const z of [10,122,231,347]){
      box(cheek,m.under,[-z,49,12],[12,39,6],1);
      rivet(cheek,m,[-z,60,16],5);
    }
    for(let i=0;i<3;i++)box(cheek,m.bearing,[61,31+7*i,12],[45,3,6]);
    bar(rail,m.skin,[64,148,537],[64,43,402],18,16,1.7,[0,1,0]);
    bar(rail,m.bearing,[64,149,6],[64,50,-95],18,16,1.7,[0,1,0]);
    fasteners(rail,m,[75,162,6],[75,162,501],18,2.5,'y');
  }
  chine(deck,m.skin,[[-5,0,136,152,73,5,4],[14,0,134,162,79,4,5],
    [492,0,137,162,79,4,5],[556,0,140,156,75,4,4]]);
  const pads=group(deck,'Deck plates');
  for(let j=0;j<13;j++) {
    const z=38+36*j;
    box(pads,m.under,[0,162,z],[139,3,35],.94);
    box(pads,m.bearing,[0,164,z],[135,4,32],1.32);
    box(deck,m.under,[0,165,z-14],[100,3,2]);
  }
  for(let i=-3;i<=3;i++)bar(deck,m.under,[i*16,144,531],[i*16,84,496],9,11,1.4,[0,1,0]);
  return h;
}

export function runningGear(g,m) {
  const {pitch}=caterpillar(g,m,main,158,52).userData;
  drive(g,m,pitch);
  for(const axle of [main[0],main[2]])wheel(g,m,axle,119,false,pitch);
  for(const axle of midRollers)wheel(g,m,axle,118,false);
  const frames=sides.map(s=>{
    const half=group(g,s<0?'Right assembly':'Left assembly');
    half.scale.x=s;
    spar(half,m);
    drumGuard(half,m,main[0],true);
    drumGuard(half,m,main[2],false);
    casing(half,m);
    stabilizer(half,m);
    return half;
  });
  return frames;
}
