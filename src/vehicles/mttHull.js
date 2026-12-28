import {bar,axial,shaft} from '../machines/hardware.js';
import {box,cylinder,group,loft,mix,panel,ring,sides,surface,tau,through,tube} from '../model/geometry.js';
import {fasteners,flange,rivet} from './chassis.js';
import {bowEdge} from './mttBay.js';
import {plating} from './panels.js';
import {beltDetail,driveDetail,hoodDetail,sleeveDetail} from './mttDetail.js';

const mid=[
  [87,52],[97,116],[102,148],[103,189],[109,239],[114,274],
  [106,309],[91,349],[76,372],[54,384],[0,386]
];

function magazine(g,m,fine) {
  const cheek=(u,v)=>{
    const [x,y,z]=bowEdge(v);
    const [w,h]=through(mid,v);
    const t=Math.min(1,u*3.4);
    return [mix(x,w,t),mix(y,h,t),mix(z,-241,u)];
  };
  surface(g,m.plate,27,50,cheek);
  const side=plating(g,cheek);
  const cuts=[.002,.162,.321,.498,.725,.998];
  for(let i=1;i<cuts.length;i++)for(const [a,b] of [[0,.21],[.216,.467],[.473,.772],[.779,.996]]) {
    side.tile(i===1||a>.216?m.skin:m.edge,cuts[i-1],cuts[i]-.003,a,b,i===1?6.5:2.23,i===1?4:10,8,i===1?9:2.23);
  }
  if(fine)sleeveDetail(g,m,side);
  // Turn the underside in to meet the floor of the bore.
  surface(g,m.under,36,6,(u,v)=>{
    const [x,y,z]=cheek(u,0);
    return [mix(x,68,v),mix(y,40,v),z];
  },{reverse:true});
  for(const z of [-121,106,314,508]) {
    const foot=flange(g,m,[51,43,z],41,14,'-y',m.bearing,8);
    cylinder(foot,m.under,[0,0,10],29,6,'z',29,24);
  }
}

// Coordinates are measured in profile. The top edge of the bridge is
// narrower than the waist, and the forward two panels turn in at the nose.
function belt(g,m,fine) {
  const body=group(g,'Command armor');
  const point=(z,y,d)=>[80+(401-y)*.279-Math.max(0,z-136)*.046+d,y,z];
  const plate=(path,mat,d,thick,bevel)=>panel(body,mat,path.map(([z,y])=>[-z,y]),thick,bevel,
    [0,0,0],[0,Math.PI/2,0],(x,y,q)=>[x,y,point(-x,y,d+q)[0]]);
  plate([[-247,239],[134,163],[407,218],[438,353],[369,381],[298,407],[147,421],[-55,393],[-247,389]],m.plate,-11,31,1.33);
  const top=[[439,355],[352,388],[297,407],[136,421],[-63,395],[-239,389]];
  const bottom=[[404,219],[351,208],[297,198],[136,165],[-63,203],[-239,240]];
  for(let i=1;i<top.length;i++){
    const [a,b]=top[i-1],[c,d]=top[i];
    const [e,f]=bottom[i],[k,l]=bottom[i-1];
    const corner=(x,y,u,v)=>[mix(x,u,.022),mix(y,v,.022)];
    const j=corner(a,b,c,d),q=corner(c,d,a,b);
    const r=corner(k,l,e,f),t=corner(e,f,k,l);
    const mid=(p1,p2,v)=>p1.map((x,n)=>mix(x,p2[n],v));
    // The upper course overlaps the lower ones like a breastplate.
    for(const [row,[lo,hi]] of [[0,.455],[.48,.8],[.822,1]].entries()) {
      const proud=(i+row)%3===0;
      plate([mid(r,j,lo),mid(t,q,lo),mid(t,q,hi),mid(r,j,hi)],row===0?m.plate:m.skin,
        [4,6,10][row]+(proud?2:0),7,1.6);
    }
  }
  if(fine)beltDetail(body,m,top,bottom,point);
  // A deep row of horizontal gills behind the command station.
  const normal=[0,Math.PI/2,0];
  for(let j=0;j<13;j++) {
    const y=244+11.7*j;
    const gill=group(body,'Bridge louver',point(73,y,13),[0,0,.272]);
    box(gill,m.black,[0,0,0],[50,7,6],.76,normal);
    box(gill,m.edge,[3,4.2,0],[54,3.4,9],.9,normal);
  }
  for(const [z,y,n,rows] of [[232,366,7,2],[281,343,4,1],[-90,372,9,3]]) {
    for(let i=0;i<n;i++)for(let j=0;j<rows;j++) {
      const c=point(z-15.5*i,y-12*j,17);
      cylinder(body,m.under,c,4.41,1.32,'x',4.51,16);
      cylinder(body,m.recess,[c[0]+1,c[1],c[2]],3.43,1,'x',3.51,14);
    }
  }
  for(const z of [254,276]) {
    const p=point(z,299,13);
    const panel=group(body,'Service intake',p,[0,-.046,.286]);
    box(panel,m.under,[0,0,0],[3,47,15],.66);
    for(let j=-3;j<=3;j++)box(panel,m.bearing,[2,5.6*j,0],[3,2.1,13],.33);
  }
  for(const [z,y] of [[16,235],[261,255],[207,390]]) {
    for(let i=0;i<4;i++)rivet(body,m,point(z-13*i,y,15),1.3,'x',m.edge);
  }
}

function machinery(g,m,fine) {
  const rail=group(g,'Exposed repulsor');
  // Turned drive casing in bare metal, with the dark hull set well behind.
  box(rail,m.black,[92,118,214],[18,150,290]);
  axial(rail,m.steel,[[74,14,29,121,103],[124,22,32,121,103],
    [164,33,38,121,103],[281,34,35,121,104],[355,26,27,121,104]],24);
  for(const z of [137,162,306,322]) {
    cylinder(rail,m.under,[121,103,z],38,11,'z',38,28);
    ring(rail,m.steel,[121,103,z+3],38,4,'z',28);
  }
  for(const [x,y] of [[122,165],[128,151],[123,55]]) {
    shaft(rail,m.bearing,[x,y,-107],[x,y,361],4.56);
    shaft(rail,m.pin,[x,y,152],[x,y,265],4.77);
  }
  box(rail,m.under,[125,123,248],[58,99,116],4.2);
  box(rail,m.steel,[132,101,247],[59,58,127],4);
  for(const z of [196,298])box(rail,m.edge,[134,101,z],[66,72,16],3);
  if(fine)driveDetail(rail,m);
  const cap=group(rail,'Drive cover',[160,99,246],[0,Math.PI/2,0]);
  panel(cap,m.edge,[[-56,-21],[49,-21],[55,-13],[55,20],[-36,20],[-56,8]],7,1.4);
  box(cap,m.under,[4,0,4],[72,25,3],1);
  for(let i=0;i<7;i++)box(cap,m.black,[29-i*8,0,6],[3,20,3],.5);
  for(const j of [-1,1])fasteners(cap,m,[j*43,-13,6],[j*43,9,6],3,1.86);
  for(const z of [184,302])bar(rail,m.under,[121,149,z],[133,196,z],35,17,1.71);
  for(let i=0;i<10;i++)box(rail,m.bearing,[152,151,198+7*i],[8,35,3],.67);
}

function bridge(h,m,fine) {
  const cap=group(h,'Bridge dome');
  const sections=[[361,90,318,0,200,.472],[383,84,310,0,207,.493],[410,78,287,0,206,.49],
    [440,70,263,0,211,.51],[469,57,247,0,218,.548],[501,48,225,0,223,.613],
    [519,37,205,0,228,.657],[527,27,180,0,230,.725],[528.55,10,158,0,230,.722]];
  loft(cap,m.skin,sections,null,64);
  // Raised armor over the smooth inner shell. Low values of u are at the
  // bow, a quarter turn is the flank, and v climbs from the belt to the roof.
  const hood=(u,v)=>{
    const y=mix(383,519,v),j=Math.max(1,sections.findIndex(r=>r[0]>=y));
    const [a,b]=[sections[j-1],sections[j]],t=(y-a[0])/(b[0]-a[0]);
    const [,w,d,,z,p]=a.map((n,i)=>mix(n,b[i],t));
    const s=Math.sin(u*tau),c=Math.cos(u*tau),q=n=>Math.sign(n)*Math.abs(n)**p;
    return [w*q(s),y,z+d*q(c)];
  };
  const shell=plating(cap,hood);
  for(const d of sides){
    const tile=(mat,a,b,...rest)=>d>0?shell.tile(mat,a,b,...rest):shell.tile(mat,-b,-a,...rest);
    // Flank plates break along a diagonal of steps behind the visor.
    tile(m.skin,.105,.235,.02,.3,6,9,5);
    tile(m.skin,.242,.4,.02,.3,8,9,5);
    tile(m.skin,.165,.31,.47,.7,5,9,5);
    tile(m.skin,.317,.41,.47,.7,4.5,6,5);
    tile(m.skin,.135,.36,.73,.97,5,10,5);
    tile(m.edge,.19,.3,.78,.86,6.5,6,2);
  }
  if(fine)hoodDetail(cap,m,shell);
  // A brow shades the viewport and gives the head its scowl.
  shell.tile(m.edge,-.115,.115,.43,.52,17,22,3);
  shell.tile(m.skin,-.1,.1,.52,.68,11,18,4);
  shell.tile(m.edge,-.118,.118,.215,.262,11,22,2);
  loft(cap,m.edge,[[431,76,269,0,213,.501],[437,75,264,0,215,.501],[440,70.5,258,0,217,.51]],null,64);
  // The visor follows the curved front of the tower and rises at the center.
  const port=group(h,'Bridge visor');
  const slit=(u,v)=>{
    const t=2*u-1,x=64*t,y=418+21*v+16*(1-t*t);
    const a=sections[y<440?2:3],b=sections[y<440?3:4];
    const [,w,d,,z,p]=a.map((n,i)=>mix(n,b[i],(y-a[0])/(b[0]-a[0])));
    return [x,y,z+d*(1-Math.abs(x/w)**(2/p))**(p/2)+6];
  };
  const frame=plating(port,slit);
  frame.tile(m.window,0,1,0,1,.1,48,7,10);
  for(const [lo,hi] of [[0,.162],[.827,1]])frame.tile(m.under,.002,.998,lo,hi,4,46,2,10);
  for(const s of [.242,.496,.747])frame.tile(m.under,s,s+.008,.14,.87,1,2,2);
  for(const d of sides){
    const rim=group(cap,'Crown rail');rim.scale.x=d;
    tube(rim,m.under,[[22,525.8,149],[22,525.8,264],[22,525,373],[24,521,400],[28,512,423]],2.42);
    tube(rim,m.edge,[[23,525.72,149],[23,525.72,264],[23,525.5,373],[25,522,400],[29,510,423]],1.89);
  }
  // The aft cap sits on the rake of the roof. Its rim is visible
  // above the cooling bank when looking forward from the stern.
  const aft=group(h,'Bridge rear lens',[0,460,-51],[.625,Math.PI,0]);
  axial(aft,m.edge,[[-30,58,74],[-7,62,75],[2,62,74],[5,60,72]],56);
  axial(aft,m.skin,[[4,57,68],[8,56,67],[10,48,58],[11,15,19]],56);
  ring(aft,m.under,[0,0,5],57,1.5,'z',56).scale.y=68/57;
}

export function commandHull(g,m,fine=true) {
  const h=group(g,'Command tower');
  for(const s of sides){
    const side=group(h,'Bridge fairing');side.scale.x=s;
    magazine(side,m,fine);
    belt(side,m,fine);
    machinery(side,m,fine);
  }
  bridge(h,m,fine);
  return h;
}
