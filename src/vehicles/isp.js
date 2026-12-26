import {group,box,panel,loft,ring,tube,cylinder,ellipsoid,sides,tau,through,surface,mix} from '../model/geometry.js';
import {bar,barrel,shaft,axial,strut,port,tooling,metal,vent,pivot,mast} from '../machines/hardware.js';
import {rivet,fasteners,flange,chine,republicFinish} from './chassis.js';
import {plating} from './panels.js';
import {controls} from './cloneCrew.js';

// SWL85, plate 5. The origin is the straight crossmember behind the
// blast shields. Heights, radii and fairing outlines share the same grid.
function hull(g,m){
  const h=group(g,'Split repulsor deck');
  chine(h,m.under,[[-219,0,-17,29,33,7,6],[-132,0,-12,41,52,7,8],[44,0,-7,36,47,6,4],[139,0,-12,16,31,4,4],[208,0,-11,7,21,5,3]]);
  chine(h,m.skin,[[-187,0,22,42,32,5,3],[-56,0,18,55,32,4,5],[68,0,9,39,34,5,4],[157,0,-1,21,37,5,4]]);
  const curve=(a,r=1)=>[Math.sin(a)*276*r,0,-Math.cos(a)*232*r];
  cylinder(h,m.edge,[0,5,0],6,554,'x',6,24);
  const wing=[[7,0],[276,0],[270,45],[253,93],[230,132],[194,168],[159,193],[109,218],[79,221],[22,207],[8,166]];
  for(const s of sides) {
    const p=group(h,'Crescent wing');
    p.scale.x=s;
    // Segmented deck and the partly exposed ribbing beneath each seat.
    panel(p,m.edge,wing,19,2.31,[0,0,0],[-Math.PI/2,0,0]);
    panel(p,m.skin,wing.map(([x,y])=>[x*.97,y*.975]),3,.91,[0,10,0],[-Math.PI/2,0,0]);
    for(let i=0;i<7;i++)box(p,m.under,[175+10*i,12,-46],[2,1.9,73],.44);
    for(const x of [48,73,160])bar(p,m.bearing,[x,16,-8],[x,16,-144],6,8,.72,[0,1,0]);
    for(const x of [86,106,126,146])box(p,m.bearing,[x,14,-39],[13,5,46],1.02,[.112,0,0]);
    const guard=Array.from({length:24},(_,i)=>curve(.108+i/23*1.496));
    tube(p,m.skin,guard,16.39,false,16);
    tube(p,m.panel,guard.map(([x,y,z])=>[x-2,-8,z]),14.4,false,14);
    ellipsoid(p,m.edge,guard[0],[16.4,16.38,16.47],null,20);
    ellipsoid(p,m.panel,[guard[0][0]-2,-8,guard[0][2]],[14.52,14.51,14.47],null,20);
    ellipsoid(p,m.panel,[274,-8,8],[14.42,14.41,14.52],null,20);
    ellipsoid(p,m.edge,[276,0,7],[16.46,15.55,15.77]);
    ring(p,m.under,[276,0,2],16.72,1.92,'z',24);
    for(const a of [.32,.638,.714,.802,1.023,1.181]){
      const trim=group(p,'Guard clamp',curve(a),[0,-Math.atan(Math.tan(a)*.841),0]);
      cylinder(trim,m.under,[0,0,0],17.2,4.32,'x',17,18);
    }
    cylinder(p,m.under,curve(.211),17.97,7.6,'x',17.84,22).rotateY(-.174);
    panel(p,m.trim,[[61,142],[85,153],[116,153],[137,147],[166,119],[183,112],[163,146],[125,176],[101,186],[74,181]],4,1.5,[0,13,0],[-Math.PI/2,0,0]);
    for(const x of [48,161])for(const z of [-36,-121])rivet(p,m,[x,20,z],2.17,'y',m.under);
    const vents=group(p,'Perforated collar',curve(.714),[0,-.631,0]);
    cylinder(vents,m.edge,[0,0,0],18.12,46,'x',18,26);
    for(let j=-2;j<=2;j++) {
      const wall=group(vents,'Port',[0,0,0],[j*.391,0,0]);
      for(let k=-2;k<=2;k++)cylinder(wall,m.under,[k*8,18,0],2.06,1.33,'y',1.99,10);
    }
    const bracket=Array.from({length:6},(_,j)=>curve(.987+j*.036,1.065));
    tube(p,m.bearing,bracket.map(([x,y,z],i)=>[x,i===0||i===5?1:12,z]),2.44,false);
    const pad=flange(p,m,[134,-11,-93],69,12,'-y',m.edge,8);
    cylinder(pad,m.under,[0,0,11],56,13,'z',44);
    cylinder(pad,m.gun,[0,0,17],42,8,'z',36);
    ring(pad,m.black,[0,0,21],34,3.91,'z',28);
    for(const z of [-158,-95,-34])box(p,m.edge,[188,-11,z],[55,6,14],1.88);
    bar(p,m.bearing,[162,1,0],[45,2,179],17,12,1.67,[0,1,0]);
    bar(p,m.trim,[136,5,0],[57,8,161],11,9,1.36,[0,1,0]);
    bar(p,m.under,[49,-1,0],[95,2,174],21,16,1.73,[0,1,0]);
    bar(p,m.edge,[48,8,0],[94,12,168],12,5,1.47,[0,1,0]);
    for(const z of [81,97])bar(p,m.edge,[24,4,z],[125,5,z],9,13,1.44,[0,1,0]);
    box(p,m.edge,[59,19,-51],[24,14,42],2.01);
  }
  chine(h,m.skin,[[-241,0,-24,26,28,6,4],[-220,0,-17,32,39,7,5],[-163,0,0,42,41,6,3]]);
  box(h,m.edge,[0,2,-242],[49,36,5],2.05);
  vent(h,m,[0,2,-245],43,29,6,[0,Math.PI,0],m.under);
  const lip=[[0,177],[144,152],[132,175],[103,194],[71,210],[39,220],[0,225]];
  const bow=[...lip,...lip.slice(1,-1).reverse().map(([x,z])=>[-x,z])];
  panel(h,m.skin,bow,17,2.11,[0,-3,0],[Math.PI/2,0,0]);
  panel(h,m.panel,bow,6,1.36,[0,-10,0],[Math.PI/2,0,0]);
  panel(h,m.under,bow.map(([x,z])=>[x*.94,z-3]),7,1.44,[0,-15,0],[Math.PI/2,0,0]);
  chine(h,m.trim,[[107,0,4,45,19,5,4],[158,0,7,55,13,5,4],[194,0,-9,41,14,4,6],[213,0,-16,3,16,3,4]]);
  return h;
}
function turbine(g,m,c){
  const h=group(g,'Ducted thrust unit',[0,96,-170]);
  const cowling=[[-61,31],[-55,42],[-34,55],[-19,63],[-1,66],[29,65],[39,67],[47,63],[47,56],[43,53],[24,51],[18,48]];
  axial(h,m.skin,cowling,64,null,false);
  axial(h,m.edge,[[-62,30],[-53,40],[-45,44]],56);
  for(const [z,r,t,mat] of [[-40,51,1.24,m.under],[-22,62,2.1,m.edge],[-13,64,2.02,m.under],[6,66,7,m.panel],[18,66,2.53,m.edge],[33,65,2,m.under],[45,61,2.3,m.edge]])ring(h,mat,[0,0,z],r,t,'z');
  cylinder(h,m.black,[0,0,14],55,7,'z');
  for(let j=0;j<19;j++){
    const rotor=group(h,'Compressor vane',[0,0,27],[0,0,j*tau/19]);
    panel(rotor,m.bearing,[[0,13],[-9,24],[-11,51],[1,53],[5,39],[5,16]],3,.71,[0,0,0],[0,.684,0]);
  }
  axial(h,m.edge,[[15,24],[34,20],[42,15],[48,7],[49,3]],28);
  ring(h,m.gun,[0,0,36],19,1.76,'z',32);
  port(h,m,[0,0,-59],29,c.drive==='live'?m.exhaust:m.bearing,'-z',m.under);
  ring(h,m.black,[0,0,-69],9,1.31,'z',28);
  cylinder(h,m.bearing,[0,0,-69],6,6,'z',6,20);
  for(let i=0;i<8;i++){
    const vane=group(h,'Thrust vane',[0,0,0],[0,0,i*Math.PI/4]);
    panel(vane,m.edge,[[8,47],[42,37],[65,19],[67,26],[53,39],[28,56],[8,63]],5,.78,[0,0,0],[0,Math.PI/2,0]);
  }
  for(const d of sides){
    bar(h,m.edge,[d*19,-71,13],[d*39,-9,18],13,18,1.88);
    strut(h,m,[d*34,-83,77],[d*51,-4,42],7,.49,m.bearing);
    box(h,m.panel,[d*42,-66,70],[9,23,43],2.15);
  }
  // Central ski brace linking the fan and the foredeck.
  const start=[0,153,-161],elbow=[0,164,-75],tip=[0,64,148];
  bar(g,m.edge,start,elbow,19,11,1.74,[0,1,0]);
  bar(g,m.skin,elbow,tip,22,12,1.98,[0,1,0]);
  bar(g,m.panel,[0,171,-74],[0,70,149],15,3,1.09,[0,1,0]);
  bar(g,m.under,[0,59,157],[0,136,-23],9,7,2.12,[0,1,0]);
  for(const z of [-125,-4,125])rivet(g,m,[0,z<-75?166:171-.45*(z+74),z],2.65,'y',m.bearing);
  bar(g,m.skin,[0,72,135],[0,5,188],27,15,2.06,[0,1,0]);
  return h;
}

function seat(g,m,s,c){
  const h=group(g,'Side-by-side controls',[s*114,0,-72]);
  // Vehicle deck units to the full clone rig.
  const pilot=group(h,'Seat frame');
  pilot.scale.setScalar(1/3);
  const back=group(h,'Back support',[0,61,-22],[-.312,0,0]);
  box(back,m.edge,[0,0,0],[54,94,12],3.2);
  box(back,m.black,[0,-4,6],[49,81,11],3.11);
  box(back,m.trim,[0,45,1],[47,23,16],4.78);
  for(const d of sides) {
    bar(back,m.bearing,[d*18,-39,-8],[d*18,40,-8],4,8,1.02);
    box(back,m.under,[d*25,-27,7],[7,37,15],2.46);
  }
  box(h,m.gun,[0,25,0],[57,26,41],4.15);
  box(h,m.under,[0,34,4],[62,11,53],3.33);
  box(h,m.black,[0,40,3],[53,8,49],2.62);
  const control=group(h,'Control pedestal',[0,53,69],[-.306,0,0]);
  box(control,m.under,[0,0,0],[41,27,11],2.46);
  box(control,m.window,[0,0,-6],[34,17,2],.64);
  for(let i=-2;i<=2;i++)box(control,i===-2?m.hot:m.oxide,[i*6,0,-7.6],[3,6,1]);
  for(const d of sides) {
    bar(h,m.edge,[d*8,47,69],[d*17,17,75],9,11,.95);
    box(h,m.bearing,[d*21,16,61],[19,4,35],1.04,[-.105,0,0]);
  }
  const crew=s===1?c.partner:c.crew;
  return controls(pilot,m,{...c,crew:crew==='match'?c.crew:crew},{
    position:[0,153,0],scale:.491,lean:.206,grip:[135,219,302],look:s*.087,
    knee:[105,-19,208],foot:[112,-212,347],toe:.089,rake:-.031
  },[0,133,198]);
}
function blastShield(g,m,s){
  const h=group(g,'Curved blast shield');h.scale.x=s;
  const form=(u,v)=>{
    const x=44+u*174;
    const high=102-82*u**2.16;
    return [x,mix(11,high,v),mix(123-94*u*u,6+15*u*u,v)+10*Math.sin(Math.PI*v)*(1-u)];
  };
  const surfaceMap=plating(h,form);
  surface(h,m.under,45,23,form);
  surfaceMap.tile(m.trim,0,1,0,1,4,39,23);
  surfaceMap.tile(m.skin,.027,.848,.062,.944,5.1,28,18);
  surfaceMap.tile(m.panel,.817,.922,.029,.964,5.51,9,12);
  surfaceMap.line(m.edge,.05,.679,.39,.679,5.47,.78,18);
  surfaceMap.line(m.edge,.39,.679,.446,.16,5.47,.72,18);
  for(const u of [.105,.191]) {
    surfaceMap.tile(m.edge,u-.006,u+.031,.173,.535,6.56,5,11);
    surfaceMap.tile(m.under,u,u+.019,.202,.518,6.91,3,9);
  }
  for(const u of [.068,.726])for(const v of [.12,.854])rivet(surfaceMap.at('Latch',u,v,5),m,[0,0,0],1.65);
  for(const f of [.08,.457,.815]){
    const [x,y,z]=form(f,.08);
    bar(h,m.edge,[x,y,z],[x*.827,-1,-2],5.27,8,1.08,[0,1,0]);
  }
}

function weapons(g,m,s,c){
  const h=group(g,'Forward weapon cradle');
  h.scale.x=s;
  bar(h,m.under,[12,19,167],[105,35,179],14,15,1.44,[0,1,0]);
  bar(h,m.bearing,[84,3,175],[96,44,181],16,19,2.31);
  bar(h,m.edge,[46,8,159],[127,38,162],15,11,2.08,[0,1,0]);
  pivot(h,m,[96,48,181],18,41,m.edge,1);
  const turret=group(h,'Traverse',[96,53,181],[0,c.aim==='split'?.237:.088,0]);
  const unit=group(turret,'Emitter mount',[0,0,0],[c.aim==='raise'?-.316:-.092,0,0]);
  if(c.weapon==='twin') {
    box(unit,m.edge,[0,-1,8],[79,24,48],3.25);
    box(unit,m.trim,[0,1,3],[70,26,32],3.11);
    box(unit,m.under,[0,0,27],[24,29,23],3);
    vent(unit,m,[0,1,39],18,22,5,[0,0,Math.PI/2],m.bearing);
    for(const x of [-27,27]) {
      box(unit,m.bearing,[x,5,8],[21,24,51],3.1);
      box(unit,m.skin,[x,15,6],[19,11,38],2.01);
      box(unit,m.edge,[x,21,11],[9,3,26],.81);
      cylinder(unit,m.gun,[x,4,31],8,33,'z');
      cylinder(unit,m.bearing,[x,4,41],9,11,'z',7);
      barrel(unit,m,[x,4,42],76,4.43,m.bearing,1.21);
    }
    tube(unit,m.under,[[-24,-8,-7],[-12,-24,2],[12,-24,3],[24,-8,-7]],3.23);
  } else if(c.weapon==='beam') {
    axial(unit,m.bearing,[[-21,16],[-14,24],[25,25],[46,28],[53,26]],42);
    for(const z of [-7,8,24,42])ring(unit,m.edge,[0,0,z],z===42?27:25,2.45,'z',32);
    box(unit,m.trim,[0,23,6],[39,11,46],3.42);
    box(unit,m.panel,[0,29,6],[25,3,44],1);
    flange(unit,m,[0,0,54],25,11,'z',m.bearing,8);
    port(unit,m,[0,0,63],17,m.window,'z',m.edge);
  } else {
    box(unit,m.edge,[0,0,4],[82,38,69],5.53);
    box(unit,m.trim,[0,19,4],[86,11,62],2.61);
    box(unit,m.panel,[0,24,4],[69,4,47],1.86);
    box(unit,m.under,[0,0,38],[73,31,9],2.27);
    for(const x of [-26,-9,9,26])for(const y of [-7,7]){
      cylinder(unit,m.gun,[x,y,43],6.31,7,'z',6.3,17);
      cylinder(unit,m.oxide,[x,y,48],4.87,8,'z',1.14,14);
      ring(unit,m.bearing,[x,y,46],5.52,1.28,'z',18);
    }
  }
  return unit;
}

export function isp(g,m,c){
  republicFinish(tooling(m,0xcccac4,0x94918e,0x594e49,.359));
  m.exhaust=metal('Jet core',0xefb866,.24,.27,.03,0xff8119);
  const h=group(g,'Infantry support platform',[0,164,-46]);h.scale.setScalar(3.12);
  hull(h,m);
  const head=turbine(h,m,c);
  for(const s of sides){
    seat(h,m,s,c);
    blastShield(h,m,s);
  }
  const weapon=weapons(h,m,-1,c);weapons(h,m,1,c);
  return {head,weapon};
}
