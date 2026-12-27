import {group,box,cylinder,surface,sides,through,tau,mix,signedPow} from '../model/geometry.js';
import {bar} from '../machines/hardware.js';
import {rivet} from './chassis.js';
import {seam,skin,panelLine} from './aero.js';
import {flightSeat} from './laatSystems.js';
import {consolePanel,flightCrew} from './laatCockpit.js';
import {fairing} from './laatHull.js';

// Unlike the tandem transport the carrier has a single long pressurized
// blister over a very short chin. Define the bucket in horizontal rings.
// The aft end cuts forward below the beam to clear the carried barrel.
const rings=[
  [393,127,1008,1403,.47],[396,145,989,1415,.49],[404,157,983,1422,.5],
  [431,169,989,1428,.527],[468,184,1004,1432,.56],[520,185,1022,1432,.57],
  [605,174,1057,1431,.58],[698,164,1046,1425,.611],[740,144,1013,1421,.644],
  [759,132,955,1415,.72],[809,123,887,1405,.75]
];
const pitch=Math.atan(.37);
const center=[0,853,1216];
const normal=[0,Math.cos(pitch),Math.sin(pitch)];
const deckHeight=z=>center[1]-(z-center[2])*.37;
function bucket(u,v,h=0) {
  const angle=tau*u;
  const [y,w,tail,nose,p]=through(rings,v,.81);
  const sn=signedPow(Math.sin(angle),p),cs=signedPow(Math.cos(angle),p);
  // Flare the corners around a recessed rear channel. The center of
  // the lower bucket has to slide past the walker's projecting muzzle
  // even after the two magnets have completely cleared the trunnions.
  const relief=Math.max(0,1072-tail)*Math.exp(-((w*sn/71)**2));
  const z=mix(tail+relief,nose,.5+.5*cs)+cs*h;
  const shift=Math.max(0,(v-.68)/.32);
  return [(w+h)*sn,mix(y,deckHeight(z)-25,shift*shift),z];
}

function brow(u,v,h=0) {
  const point=bucket(u,1);
  const a=tau*u;
  const x=100*signedPow(Math.sin(a),.61),z=205*signedPow(Math.cos(a),.61)*normal[1]+center[2];
  const target=[x,deckHeight(z)+3,z];
  const crown=4*Math.sin(v*Math.PI)+h;
  return point.map((s,j)=>mix(s,target[j],v)+crown*normal[j]);
}

// The perimeter of the aperture on each cheek is pulled inward to meet
// a stepped circular ring in the local frame of the gimbal.
const pivot=[143,495,1388];
const yaw=.617;
const square=[[0,.23],[.25,.23],[.25,.675],[0,.675],[0,.23]];
const mouth=[[.023,.353],[.068,.281],[.108,.293],[.144,.347],[.166,.444],
  [.157,.53],[.116,.59],[.068,.602],[.033,.567],[.017,.509],[.012,.435],[.014,.39]];
const closed=[mouth.at(-1),...mouth,...mouth.slice(0,2)];
function cheek(g,m) {
  const uv=(t,d)=>{
    const [u,v]=through(closed,(1+12*t)/14);
    const [a,b]=through(square,t,0);
    return [mix(u,a,d),mix(v,b,d)];
  };
  const lip=(t,v)=>{
    const point=bucket(...uv(t,0));
    const x=(point[0]-pivot[0])*Math.cos(yaw)-(point[2]-pivot[2])*Math.sin(yaw);
    const a=Math.atan2(point[1]-pivot[1],x);
    const [r,z]=through([[85,0],[79,-3],[73,-11],[68,-17],[64,-25]],v);
    const rim=[Math.cos(a)*r*Math.cos(yaw)+Math.sin(yaw)*z,Math.sin(a)*r,
      -Math.cos(a)*r*Math.sin(yaw)+Math.cos(yaw)*z];
    const f=Math.min(1,v*2.7);
    return point.map((p,i)=>mix(p,pivot[i]+rim[i],f));
  };
  surface(g,m.skin,96,17,(u,v)=>bucket(...uv(u,v)),{wrap:true,reverse:true});
  surface(g,m.edge,96,16,lip,{wrap:true});
  seam(g,m.under,t=>lip(t,.75),1.85,72);
  fairing(g,m,pivot,2.147).ball.rotation.y=.164;
  // Framing around the sockets and return stripe under the flight deck.
  skin(g,m.panel,(u,v,d)=>{
    const a=.569+.082*u;
    return bucket(.251*u,a+(.071-.062*u)*v,d*1.95);
  },28,6);
  seam(g,m.under,t=>bucket(.29,.14+.591*t,1.3),1.29,21);
  seam(g,m.edge,t=>bucket(.458*t,.725,1.4),1.33,38);
  for(const y of [.182,.711,.805]) {
    seam(g,m.under,t=>bucket(.49*t,y,1.06),.94,52);
    for(let k=1;k<11;k++)rivet(g,m,bucket(k*.043,y+.011,1.67),1.55,'x');
  }
  panelLine(g,m,bucket,.267,.378,.266,.613,1.3,1.23,1.92,'x');
}
function glazing(g,m) {
  const hinge=group(g,'Flight hood',[0,2,-207]);
  const glass=group(hinge,'Flight glazing',[0,-2,207]);
  const shell=(a,t,h=0)=>{
    // The side windows are nearly straight below a shallow arched roof.
    const [w,d,y]=through([[98,204,1],[97,200,9],[87,193,25],[69,182,39],[35,140,48],[2,12,51]],t);
    return [(w+h)*signedPow(Math.sin(a),.61),y+h+3*Math.cos(a)*Math.sin(Math.PI*t),(d+h)*signedPow(Math.cos(a),.61)];
  };
  surface(glass,m.hood,72,30,(u,v)=>shell(tau*u,v),{wrap:true,caps:[false,true]});
  seam(glass,m.under,t=>shell(t*tau,.028,1.03),3.88,72);
  seam(glass,m.trim,t=>shell(t*tau,.092,1.32),2.4,72);
  for(const a of [.09,-.09,.316,-.316]){
    seam(glass,m.bearing,t=>shell(tau*a,t*.93,1),2.61,24);
    seam(glass,m.edge,t=>shell(tau*a,t*.92,2.41),1.42,24);
  }
  surface(glass,m.edge,23,17,(u,v)=>shell(tau*(.444+.112*u),v*.936,2.9));
  surface(glass,m.edge,24,4,(u,v)=>shell(tau*u,.934+.066*v,1.6),{wrap:true,caps:[false,true]});
  cylinder(hinge,m.bearing,[0,0,0],7,61,'x');
  for(const s of sides)cylinder(hinge,m.edge,[s*23,0,0],8,11,'x');
}

function station(g,m,c) {
  const h=group(g,'Pilot station',center,[pitch,0,0]);
  const oval=(u,y,w=100,d=205)=>[w*signedPow(Math.sin(u*tau),.61),y,d*signedPow(Math.cos(u*tau),.61)];
  surface(h,m.under,88,4,(u,v)=>oval(u,3-5*v,100-15*v,205-20*v),{wrap:true});
  surface(h,m.stock,88,4,(u,v)=>oval(u,-2-121*v,85-51*v,185-75*v),{wrap:true,caps:[false,true]});
  seam(h,m.under,t=>oval(t,3),2.01,72);
  for(let i=0;i<22;i++)rivet(h,m,oval((i+.5)/22,4,95,203),1.5,'y');
  const seat=group(h,'Carrier seat',[0,-49,53],[-pitch,0,0]);
  flightSeat(seat,m);
  consolePanel(seat,m);
  if(c.crew==='pilot')flightCrew(seat,m);
  for(const s of sides) {
    bar(h,m.bearing,[s*38,-31,-66],[s*41,-13,51],9,16,1.17);
    for(let j=0;j<6;j++)box(h,j===1?m.cyan:m.edge,[s*41,-6,22-9*j],[6,4,5],.85);
  }
  glazing(h,m);
}
export function carrierCab(parent,m,c) {
  const cab=group(parent,'Carrier cockpit');
  surface(cab,m.skin,96,14,(u,v)=>bucket(u,.23*v),{wrap:true});
  // Follow the channel all the way through the keel. Short radial strips
  // keep the return visible in sections across the underside.
  surface(cab,m.edge,96,20,(u,v)=>{
    const [x,y,z]=bucket(u,0);
    const radius=mix(.06,1,v);
    return [radius*x,y-2+2*v,mix(1213,z,radius)];
  },{wrap:true,caps:[true,false]});
  surface(cab,m.skin,72,23,(u,v)=>bucket(u,.675+.325*v),{wrap:true});
  surface(cab,m.skin,48,26,(u,v)=>bucket(.25+u*.5,.23+.445*v));
  surface(cab,m.skin,96,22,(u,v)=>brow(u,v),{wrap:true});
  surface(cab,m.panel,16,39,(u,v)=>bucket((u-.5)*.019,.071+.851*v,2.54));
  for(const s of sides){
    const h=group(cab,'Carrier cheek');h.scale.x=s;
    cheek(h,m);
    seam(h,m.edge,t=>bucket(.011,.088+.822*t,2),2.34,34);
    seam(h,m.under,t=>brow(t*.48,.68,1.2),1.04,38);
  }
  station(cab,m,c);
  // Structural collar around the canopy. Unlike the tandem bubble the
  // carrier's windshield has a broad lower rail.
  surface(cab,m.edge,32,6,(u,v)=>brow((u-.5)*.479,.72+v*.24,1.92));
  for(const value of [.3,.44,.59]){
    surface(cab,m.warning,8,3,(u,v)=>brow(value-.032+u*.066,.221+.09*v,2.01));
  }
  const nose=group(cab,'Carrier prow',[0,701,1422]);
  box(nose,m.edge,[0,0,0],[39,86,14],3.1);
  box(nose,m.bearing,[0,20,7],[34,19,8],1.2);
  box(nose,m.window,[0,20,11],[29,13,4],.6);
  for(let j=0;j<4;j++)box(nose,m.under,[0,j*8-31,6],[23,4,6],.89);
  return cab;
}
