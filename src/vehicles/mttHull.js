import {bar,axial,shaft} from '../machines/hardware.js';
import {box,cylinder,group,loft,mix,panel,ring,sides,surface,through,tube} from '../model/geometry.js';
import {fasteners,flange,rivet} from './chassis.js';
import {bowEdge} from './mttBay.js';
import {plating} from './panels.js';

const mid=[
  [87,52],[97,116],[102,148],[103,189],[109,239],[114,274],
  [111,309],[99,349],[82,372],[54,384],[0,386]
];

function magazine(g,m) {
  const cheek=(u,v)=>{
    const [x,y,z]=bowEdge(v);
    const [w,h]=through(mid,v);
    const t=Math.min(1,u*3.4);
    return [mix(x,w,t),mix(y,h,t),mix(z,-241,u)];
  };
  surface(g,m.under,27,50,cheek);
  const side=plating(g,cheek);
  const cuts=[.002,.162,.321,.498,.725,.998];
  for(let i=1;i<cuts.length;i++)for(const [a,b] of [[0,.21],[.216,.467],[.473,.772],[.779,.996]]) {
    side.tile(i===1||a>.216?m.skin:m.edge,cuts[i-1],cuts[i]-.003,a,b,2.23,10,16);
  }
  // Turn the underside in to meet the floor of the bore.
  surface(g,m.under,36,6,(u,v)=>{
    const [x,y,z]=cheek(u,0);
    return [mix(x,68,v),mix(y,40,v),z];
  });
  for(const z of [-121,106,314,508]) {
    const foot=flange(g,m,[51,43,z],41,14,'-y',m.bearing,8);
    cylinder(foot,m.under,[0,0,10],29,6,'z',29,24);
  }
}

// Coordinates are measured in profile. The top edge of the bridge is
// narrower than the waist, and the forward two panels turn in at the nose.
function belt(g,m) {
  const body=group(g,'Command armor');
  const point=(z,y,d)=>[117+(401-y)*.118-Math.max(0,z-136)*.069+d,y,z];
  const plate=(path,mat,d,thick,bevel)=>panel(body,mat,path.map(([z,y])=>[-z,y]),thick,bevel,
    [0,0,0],[0,Math.PI/2,0],(x,y,q)=>[x,y,point(-x,y,d+q)[0]]);
  plate([[-247,239],[134,163],[407,218],[438,353],[369,397],[298,431],[147,433],[-55,393],[-247,381]],m.under,-11,31,1.33);
  const top=[[439,355],[352,399],[297,430],[136,430],[-63,395],[-239,382]];
  const bottom=[[404,219],[351,208],[297,198],[136,165],[-63,203],[-239,240]];
  for(let i=1;i<top.length;i++){
    const [a,b]=top[i-1],[c,d]=top[i];
    const [e,f]=bottom[i],[k,l]=bottom[i-1];
    const corner=(x,y,u,v)=>[mix(x,u,.013),mix(y,v,.013)];
    const j=corner(a,b,c,d),q=corner(c,d,a,b);
    const r=corner(k,l,e,f),t=corner(e,f,k,l);
    const mid=(p1,p2,v)=>p1.map((x,n)=>mix(x,p2[n],v));
    for(const [lo,hi] of [[0,.465],[.476,.841],[.852,1]]) {
      plate([mid(r,j,lo),mid(t,q,lo),mid(t,q,hi),mid(r,j,hi)],m.skin,5,6,1.03);
    }
  }
  // A deep row of horizontal gills behind the command station.
  const normal=[0,Math.PI/2,0];
  for(let j=0;j<13;j++) {
    const y=244+11.7*j;
    box(body,m.black,point(73,y,8.75),[45,5,3],.76,normal);
    box(body,m.edge,point(73,y+3.41,10),[46,2.5,5],.54,normal);
  }
  for(const [z,y,n,rows] of [[232,366,7,2],[371,342,6,1],[-90,372,9,3]]) {
    for(let i=0;i<n;i++)for(let j=0;j<rows;j++) {
      const c=point(z-15.5*i,y-12*j,8.2);
      cylinder(body,m.under,c,4.41,1.32,'x',4.51,16);
      cylinder(body,m.recess,[c[0]+1,c[1],c[2]],3.43,1,'x',3.51,14);
    }
  }
  for(const z of [311,333]) {
    const p=point(z,299,8.4);
    const panel=group(body,'Service intake',p,[-.047,0,-.117]);
    box(panel,m.under,[0,0,0],[3,47,15],.66);
    for(let j=-3;j<=3;j++)box(panel,m.bearing,[2,5.6*j,0],[3,2.1,13],.33);
  }
  for(const [z,y] of [[16,235],[261,275],[207,390]]) {
    for(let i=0;i<4;i++)rivet(body,m,point(z-13*i,y,8.7),1.3,'x',m.edge);
  }
}

function machinery(g,m) {
  const rail=group(g,'Exposed repulsor');
  axial(rail,m.bearing,[[-104,24,29,121,103],[101,31,37,121,103],
    [164,33,38,121,103],[281,34,35,121,104],[355,26,27,121,104]],24);
  for(const z of [-59,55,121,137,162,306,322]) {
    cylinder(rail,m.under,[121,103,z],38,11,'z',38,28);
    ring(rail,m.bearing,[121,103,z+3],36,2.5,'z',28);
  }
  for(const [x,y] of [[122,165],[128,151],[123,55]]) {
    shaft(rail,m.bearing,[x,y,-107],[x,y,361],4.56);
    shaft(rail,m.pin,[x,y,152],[x,y,265],4.77);
  }
  box(rail,m.under,[125,123,248],[58,99,116],4.2);
  box(rail,m.edge,[132,101,247],[59,58,127],2.34);
  const cap=group(rail,'Drive cover',[160,99,246],[0,Math.PI/2,0]);
  panel(cap,m.bearing,[[-56,-21],[49,-21],[55,-13],[55,20],[-36,20],[-56,8]],7,1.4);
  box(cap,m.under,[4,0,4],[72,25,3],1);
  for(let i=0;i<7;i++)box(cap,m.black,[29-i*8,0,6],[3,20,3],.5);
  for(const j of [-1,1])fasteners(cap,m,[j*43,-13,6],[j*43,9,6],3,1.86);
  for(const z of [184,302])bar(rail,m.under,[121,149,z],[133,196,z],35,17,1.71);
  for(let i=0;i<10;i++)box(rail,m.bearing,[152,151,198+7*i],[8,35,3],.67);
}

function bridge(h,m) {
  const cap=group(h,'Bridge dome');
  const sections=[[361,96,291,0,227,.472],[383,93,298,0,219,.493],[410,86,264,0,229,.49],
    [440,82,241,0,233,.51],[469,79,230,0,235,.548],[501,68,208,0,240,.613],
    [519,52,192,0,241,.657],[527,29,168,0,242,.725],[528.55,9,137,0,242,.722]];
  loft(cap,m.skin,sections,null,64);
  loft(cap,m.edge,[[431,85,250,0,231,.501],[437,85,248,0,231,.501],[440,82,242,0,232,.51]],null,64);
  // The visor follows the curved front of the tower and rises at the center.
  const port=group(h,'Bridge visor');
  const slit=(u,v)=>{
    const t=2*u-1;
    return [t*71,425+16*v+9*(1-t*t),483-14*v-35*Math.pow(Math.abs(t),3.34)];
  };
  surface(port,m.window,48,7,slit);
  const frame=plating(port,slit);
  for(const [lo,hi] of [[0,.162],[.827,1]])frame.tile(m.under,.002,.998,lo,hi,4,46,2,10);
  for(const s of [.242,.496,.747])frame.tile(m.under,s,s+.008,.14,.87,1,2,2);
  for(const d of sides){
    const rim=group(cap,'Crown rail');rim.scale.x=d;
    tube(rim,m.under,[[22,525,149],[22,525.4,264],[22,521,389],[29,516,419],[36,496,438]],2.42);
    tube(rim,m.edge,[[23,526,149],[23,526,264],[23,522,389],[30,517,419],[37,497,438]],1.89);
  }
  const aft=group(h,'Bridge rear lens',[0,447,-3],[0,Math.PI,0]);
  axial(aft,m.edge,[[-70,49,64],[-11,58,66],[5,56,61],[12,45,54],[17,34,42],[20,14,21]],46);
  for(const r of [37,46])ring(aft,m.under,[0,-6,13],r,1.4,'z',42);
}

export function commandHull(g,m) {
  const h=group(g,'Command tower');
  for(const s of sides){
    const side=group(h,'Bridge fairing');side.scale.x=s;
    magazine(side,m);
    belt(side,m);
    machinery(side,m);
  }
  bridge(h,m);
  return h;
}
