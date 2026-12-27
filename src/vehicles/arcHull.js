import {group,box,cylinder,panel,sides,mix,through,surface,clamp} from '../model/geometry.js';
import {bar,vent} from '../machines/hardware.js';
import {chine,rivet,fasteners} from './chassis.js';
import {seam,skin,panelLine,bayHull,shell} from './aero.js';
import {cockpit,socket} from './flight.js';

// Centerline break at station 310. The prow continues below the keel
// instead of ending at the underside of the pilot tub. Each forward
// station has its own upper and lower tangent.
const prow=[
  [308,62,222,339],[353,61,207,339],[397,58,185,338],[476,51,149,334],
  [568,42,105,323],[622,39,79,312],[642,38,73,303],[657,37,73,291],
  [669,36,73,265],[683,32,73,219],[697,27,73,161],[707,23,73,117],[711,14,73,94]
];
function beak(g,m) {
  const h=group(g,'Reconnaissance nose');
  const rows=prow.map(row=>[...row,.437]);
  const point=bayHull(h,m,m.skin,rows,2,6,[[-24,24]],z=>134+.464*(600-z));
  for(const s of sides) {
    const plate=group(h,'Nose cheek');plate.scale.x=s;
    // The red band follows the brow and then turns down the prow,
    // leaving the lower inspection panels in the original white.
    function stripe(u,v,d) {
      const f=u*.954;
      const [z,,b,t,p]=through(rows,f,.77);
      const height=mix(243,220,clamp((z-308)/284))-Math.max(0,z-594)*2.376;
      const y=clamp(height,b+12,Math.max(b+12,t-31));
      const c=(2*y-b-t)/(t-b);
      const low=Math.acos(Math.sign(c)*Math.abs(c)**(1/p));
      const edge=1.124+.108*u;
      const high=edge*(1-clamp((f-.624)*14));
      return point(mix(high,low,v),f,d);
    }
    skin(plate,m.panel,(u,v,d)=>stripe(u,v,d*1.89),96,20);
    seam(plate,m.oxide,t=>stripe(t,1,2.1),1.16,93);
    for(const v of [.127,.245,.393,.557]) {
      seam(plate,m.edge,t=>point(.01+t*(v>.16&&v<.53?2.671:3.09),v,1.09),.85,30);
      for(let j=1;j<5;j++)rivet(plate,m,point(.643+j*.39,v+.004,2.05),1.2,'x');
    }
    seam(plate,m.under,t=>point(2.321,.02+t*.643,1.08),1.08,37);
    seam(plate,m.edge,t=>point(2.41,.021+t*.594,1.1),1.44,38);
    panelLine(plate,m,point,1.99,2.192,.091,.198,1.15,.88,1.55,'x');
    panelLine(plate,m,point,1.654,1.922,.238,.319,1.78,1.08,1.37,'x');
    for(const a of [1.69,1.779,1.895])rivet(plate,m,point(a,.349,1.11),1.39,'x');
    const ankle=group(plate,'Nose return');
    bar(ankle,m.edge,[7,74,710],[27,74,642],7,8,1.29,[0,1,0]);
  }
  skin(h,m.olive,(u,v,d)=>point((u-.5)*.775,.023+v*.384,1.47*d),16,32,true);
  const sensor=group(h,'Prow sensor',[0,93,708],[.186,0,0]);
  box(sensor,m.under,[0,0,-1],[35,19,8],2);
  box(sensor,m.edge,[0,0,3],[29,14,6],1.6);
  box(sensor,m.window,[0,0,6],[22,10,4],1.4);
  for(const s of sides)cylinder(sensor,m.cyan,[s*6,0,8],2.41,2,'z',2.41,16);
  chine(h,m.edge,[[638,0,71,79,31,2,2],[659,0,70,82,31,2,2],
    [698,0,70,81,24,2,2],[713,0,70,78,16,2,2]]);
  for(const s of sides)bar(h,m.olive,[s*19,84,704],[s*33,85,633],6.5,12,1.23,[1,0,0]);
}

function pilotTub(g,m,c) {
  const tub=group(g,'Forward tub');
  const side=[[62,213,276,70],[67,218,276,170],[65,225,266,266],[62,218,272,320]];
  chine(tub,m.under,side.map(([w,b,t,z])=>[z,0,b,t,w,12,9]));
  for(const s of sides) {
    const h=group(tub,'Pilot rail');h.scale.x=s;
    const skinPoint=(u,v,d=0)=>{
      const [x,y,z]=through([[67,349,47],[66,344,165],[64,342,264],[61,339,340]],v);
      const t=through([[44,y],[x-4,y-6],[x,y-16],[x,237],[x-7,223],[x-29,218]],u,.23);
      return [t[0]+d,t[1],z];
    };
    surface(h,m.skin,27,21,(u,v)=>skinPoint(u,v),{reverse:true});
    skin(h,m.panel,(u,v,d)=>skinPoint(.419+.093*u,.048+.952*v,1.41*d),6,29,true);
    for(const v of [.05,.3,.581,.804])seam(h,m.edge,t=>skinPoint(t,v,1.01),.99,31);
  }
  const front=cockpit(g,m,c,{label:'Front cockpit',at:[0,339,215],seat:[0,-35,-10],
    rows:[[-91,43,89],[-41,45,88],[-8,45,83],[22,43,73],[50,41,61],[96,34,32],[117,25,13],[129,8,2]],
    bands:[[.273,4],[.682,2.7]]});
  // Both side frames are part of the hinged windshield.
  for(const s of sides) {
    const rail=group(front.getObjectByName('Flight glass'),'Windshield cheek');
    rail.scale.x=s;
    panel(rail,m.edge,[[-113,1],[-102,18],[-29,53],[6,54],[0,24],[-15,4]],7,1.61,[43,0,0],[0,Math.PI/2,0]);
    bar(rail,m.trim,[44,4,100],[44,53,15],7,9,1.37);
    bar(rail,m.edge,[45,54,17],[45,55,-61],7,7,1.19);
    fasteners(rail,m,[47,12,83],[47,43,23],4,1.35,'x');
  }
}

// Armored shoulders bracket the two aft crew wells. The side faces do
// not pass through the seats. Steep ribs rise to a continuous spinal cap.
const stations=[
  [-588,81,307,353,52],[-538,86,288,358,53],[-454,101,254,365,52],
  [-370,112,218,372,51],[-286,115,214,377,51],[-177,115,214,378,51],
  [-56,115,215,378,49],[38,115,216,378,48],[80,90,213,366,46],[118,65,214,347,45]
];
function sponson(g,m) {
  const p=(u,v,d=0)=>{
    const [z,w,b,t,l]=through(stations,v,.494);
    const [x,y]=through([[l,t-1],[w-9,t-7],[w,t-17],[w,b+39],[w-14,b+17],
      [w-33,b+7],[mix(39,31,clamp((v-.20)*5)),b]],u,.19);
    return [x+d*Math.sin(Math.PI*u),y+d*Math.cos(Math.PI*u),z];
  };
  surface(g,m.skin,36,36,(u,v)=>p(u,v),{reverse:true});
  for(const z of [0,1]){
    surface(g,m.edge,36,3,(u,v)=>{
      const [x,y,a]=p(u,z);
      return [mix(x,z===0?38:0,v),y,a];
    },{reverse:z===0});
  }
  skin(g,m.panel,(u,v,d)=>p(.348+.24*u,.013+v*.91,2.02*d),9,46,true);
  skin(g,m.panel,(u,v,d)=>p(.049+u*.123,.041+v*.193,1.49*d),5,16,true);
  for(const v of [.09,.289,.367,.449,.571,.752,.851]) {
    seam(g,m.edge,t=>p(.01+t*.934,v,1.3),1.16,34);
    for(const u of [.11,.283,.625,.778])rivet(g,m,p(u,v+.011,1.4),1.83,'x');
  }
  for(const u of [.284,.753])seam(g,m.under,t=>p(u,t,1.18),1.02,48);
  for(const [a,b] of [[.315,.423],[.491,.709]])panelLine(g,m,p,.05,.226,a,b,1.72,1.09,1.63);
  skin(g,m.under,(u,v,d)=>p(.082+u*(.117-.083*v),.687+v*.133,2.08*d),7,9,true);
  skin(g,m.window,(u,v,d)=>p(.089+u*(.101-.071*v),.697+v*.118,2.22+1.48*d),7,9,true);
  fasteners(g,m,[76,366,-108],[76,369,-64],5,1.65,'y');
}

function deck(g,m,c) {
  const h=group(g,'Wing box');
  for(const s of sides) {
    const part=group(h,'Shoulder fillet');
    part.scale.x=s;
    sponson(part,m);
  }
  chine(h,m.under,[[-525,0,330,340,62,3,3],[-510,0,307,341,67,5,6],[-444,0,278,316,78,5,6],[-379,0,224,315,86,5,26],[-130,0,195,310,92,7,18],[53,0,197,311,83,9,16],[115,0,218,304,61,8,13]]);
  // Ribbed keel and rear access step.
  const keel=group(h,'Armored keel');
  const point=bayHull(keel,m,m.edge,[[-390,34,174,224,.714],[-352,58,161,251,.643],
    [-290,71,142,255,.58],[-203,86,131,247,.56],[-102,90,124,242,.54],
    [-25,89,126,239,.56],[68,85,136,238,.55],[166,76,151,237,.58],
    [266,59,179,232,.65],[382,32,195,220,.79]],3,7,[[-57,-9],[9,57]],z=>197+.033*z);
  for(const s of sides) {
    const fairing=group(keel,'Keel rib');fairing.scale.x=s;
    for(const a of [1.627,1.78,2.204])seam(fairing,m.under,t=>point(a,.071+.821*t,1.27),1.62,46);
    for(const v of [.111,.191,.32,.697,.835]){
      seam(fairing,m.bearing,t=>point(.458+t*1.799,v,1.53),1.28,23);
      for(const j of [1.517,1.895,2.15])rivet(fairing,m,point(j,v-.013,1.93),1.91,'x');
    }
  }
  bar(keel,m.bearing,[0,126,-162],[0,138,87],10,9,1.97);
  for(let i=0;i<13;i++)box(keel,m.under,[0,125+i*.01,-193+i*17],[8,11,6],1.05);
  // Three distinct stepped stations and an astromech socket ahead of
  // the rear gunner. Each canopy has its own sill and hinge.
  cockpit(g,m,c,{label:'Observer cockpit',at:[0,374,-85],seat:[0,-22,-1],
    rows:[[-107,50,107],[-52,51,107],[5,51,106],[51,50,98],[92,48,79],[114,47,55],[128,44,23],[139,40,4]],
    bands:[[.305,3.72],[.711,2.5]]});
  cockpit(g,m,c,{label:'Tail cockpit',at:[0,370,-371],seat:[0,-22,-4],rear:true,
    rows:[[-54,47,110],[-27,47,108],[12,45,96],[44,43,74],[65,38,40],[85,31,4]],
    bands:[[.417,2.32]]});
  // The arch continues through the spine between the two hoods.
  const cover=group(h,'Socket fairing');
  const arch=(u,v,r=0)=>{
    const a=Math.PI*(u-.5);
    const y=110-3*v;
    return [(51+r)*Math.sign(a)*Math.abs(Math.sin(a))**.71,
      372+v*3+(y+r)*Math.cos(a)**.681,mix(-315,-193,v)];
  };
  surface(cover,m.skin,38,17,(u,v)=>arch(u,v),{reverse:true});
  for(const v of [.067,.15,.866,.936])seam(cover,m.edge,t=>arch(t,v,1.12),1.8);
  for(const s of sides){
    rivet(cover,m,[s*52,397,-256],3.9,'x');
    bar(cover,m.edge,[s*48,375,-311],[s*49,375,-196],8,7,1.37);
    for(const z of [-217,-296])fasteners(cover,m,[s*49,394,z],[s*46,437,z],4,1.39,'x');
  }
  cylinder(cover,m.edge,[0,472,-260],31,21);
  socket(h,m,[0,483,-260],c.dome==='seated',25);
  const shroud=group(h,'Cockpit bridge');
  const curve=shell(shroud,m.trim,[[22,50,327,366,.58],[42,49,329,370,.68],
    [55,49,332,383,.76],[69,49,334,421,.83],[87,48,334,430,.93],
    [108,46,336,429,.94],[120,45,334,426,.93]],56);
  for(const i of [.54,.72,.903])seam(shroud,m.edge,t=>curve(-1.47+t*2.94,i,1.25),1.13);
  for(const s of sides)skin(shroud,m.bearing,(u,v,d)=>curve(s*(.847+.12*u),.541+.31*v,1.9*d),4,12,s>0);
  for(const s of sides){
    box(h,m.edge,[s*49,414,-211],[7,97,13],2.23);
    box(h,m.edge,[s*50,416,-306],[9,106,11],2.16);
    bar(h,m.edge,[s*47,386,79],[s*43,369,117],9,8,1.61);
  }
  // An open fork runs down either side of the lower barrel. The
  // bearing seats under the raised aft shelf between these tips.
  box(h,m.edge,[0,346,-498],[103,30,139],4.41);
  box(h,m.under,[0,342,-557],[94,22,27],3.21);
  vent(h,m,[0,343,-571],83,16,3,[0,Math.PI,0],m.bearing);
  for(const s of sides) {
    const fork=group(h,'Aft rail');fork.scale.x=s;
    chine(fork,m.bearing,[[-588,60,308,353,22,4,5],[-548,58,292,354,22,6,7],
      [-504,62,278,357,23,5,6],[-467,68,265,356,26,5,6]]);
    box(fork,m.edge,[58,352,-561],[38,10,54],1.89);
    vent(fork,m,[58,329,-589],30,32,5,[0,Math.PI,0],m.under);
    fasteners(fork,m,[53,359,-579],[53,358,-537],4,1.53,'y');
  }
}
export function arcHull(g,m,c) {
  const fuselage=group(g,'ARC fuselage');
  beak(fuselage,m);
  pilotTub(fuselage,m,c);
  deck(fuselage,m,c);
  return fuselage;
}
