import {group,box,cylinder,tube,ring,ellipsoid,loft,panel,sides,surface,through,tau,V,mix,clamp} from '../model/geometry.js';
import {axial,bar,barrel,linkage,tooling,metal,shaft,strut,port,pivot,vent} from '../machines/hardware.js';
import {facing,formed} from '../machines/sheet.js';
import {chine,fasteners,flange,rivet,republicFinish} from './chassis.js';
import {controls} from './cloneCrew.js';

// Swept elliptical intake. The lower lip grows past the compressor,
// as on the BARC, and a second surface returns into the duct.
function intake(g,m,p,scale=1) {
  const h=group(g,'Compressor intake',p);
  h.scale.setScalar(scale);
  const bell=([x,y,z],{j,s,c})=>{
    const sweep=clamp(j/4);
    return [x,y+sweep*sweep*(c*.5+Math.pow(clamp(c),4)*95),z+Math.max(0,c)*sweep*17];
  };
  const hull=axial(h,m.skin,[[-224,47,49,0,-2,.68],[-133,78,66,0,4,.75],[-58,84,71,0,2,.81],[-17,79,71,0,0,.82],
    [26,74,71,0,-2,.91],[28,72,69,0,-2,.91],[28,66,64,0,-2,.88],[21,63,61,0,-3,.88]],64,bell,false);
  facing(h,m.panel,hull,64,0,5,(u,v)=>32+(u-.5)*(8+v*.21),1.51,14).rotateX(Math.PI/2);
  facing(h,m.panel,hull,64,2,7,(u,v)=>(u-.5)*(13+v*6),1.03,24).rotateX(Math.PI/2);
  axial(h,m.oxide,[[26,63,61,0,-3,.89],[14,62,59,0,-3,.92],[-11,59,59,0,0,.98],[-48,58,58]],64,
    ([x,y,z],{c,j})=>[x,y+(3-j)/3*(Math.pow(clamp(c),4)*94),z+17*Math.max(0,c)*(3-j)/3],false);
  cylinder(h,m.black,[0,0,-39],64,12,'z');
  for(let i=0;i<15;i++){
    const vane=group(h,'Impeller blade',[0,0,-24],[0,0,tau*i/15]);
    panel(vane,m.bearing,[[0,9],[-2,35],[-12,53],[-1,55],[10,47],[12,18]],4,1.06,[0,0,0],[0,.545,0]);
  }
  axial(h,m.edge,[[-37,22],[-16,25],[6,17],[19,9],[21,3]],36);
  ring(h,m.under,[0,0,-9],23,1.91,'z',36);
  return h;
}

function nose(g,m) {
  const h=group(g,'Forward pod',[0,186,734]);
  intake(h,m,[0,0,0]);
  const shell=axial(h,m.skin,[[-253,28,29,0,18,.46],[-204,62,41,0,11,.49],[-138,78,54,0,7,.49],[-61,85,62,0,-1,.67],[-19,82,59,0,1,.72]],48);
  box(h,m.oxide,[0,62,-115],[49,12,210],2.13);
  for(const s of sides) {
    const cheek=group(h,'Intake fairing');
    cheek.scale.x=s;
    axial(cheek,m.skin,[[-281,8,8,69,1],[-268,22,22,72,-2],[-132,36,39,86,-8],[-78,29,42,91,-1],[-11,17,29,80,0],[4,2,21,77,0]],32);
    bar(cheek,m.panel,[110,-4,-187],[116,-4,-96],5,13,1.36,[0,1,0]);
    cylinder(cheek,m.edge,[115,1,-122],19,11,'x');
    port(cheek,m,[121,1,-122],13,m.recess,'x',m.oxide);
    pivot(cheek,m,[81,-5,-255],14,43,m.under,1);
    const d=group(cheek,'Steering vane',[120,-5,-155],[0,0,-.335]);
    panel(d,m.skin,[[-117,-36],[-49,9],[143,33],[89,-12],[0,-38]],8,2.46,[0,0,0],[0,Math.PI/2,0]);
    bar(cheek,m.edge,[58,-37,-76],[136,-7,-101],24,22,1.73);
    const tube=group(cheek,'Light cannon',[81,-51,-142]);
    box(tube,m.bearing,[-6,0,0],[34,33,113],4.95);
    barrel(tube,m,[0,0,12],163,8.9,m.bearing,1.11);
    for(const j of [-35,-19,-3,13])box(tube,m.edge,[0,1,j],[35,38,9],1.6);
  }
  return h;
}

function tail(g,m) {
  const h=group(g,'Rear fairing',[0,333,-490]);
  const hull=axial(h,m.skin,[[-361,7,9,0,9],[-338,33,45,0,-4],[-241,72,116,0,8,.75],
    [-163,81,134,0,14,.61],[-49,76,136,0,17,.62],[64,81,138,0,13,.59],[123,75,129,0,0,.59],[158,62,71,0,-37,.46],
    [193,54,51,0,-62,.53]],64);
  facing(h,m.under,hull,64,0,2,(u,v)=>31+(u-.5)*25,1.27,31).rotateX(Math.PI/2);
  facing(h,m.panel,hull,64,3,7,(u,v)=>32+(u-.5)*(26.4-v*8),1.63,39).rotateX(Math.PI/2);
  facing(h,m.trim,hull,64,4,5,u=>32+(u-.5)*25,2.08,36).rotateX(Math.PI/2);
  facing(h,m.oxide,hull,64,2,6,u=>32+(u-.5)*3.65,2.54,8).rotateX(Math.PI/2);
  const back=group(h,'Pilot backrest',[0,82,143],[-.492,0,0]);
  box(back,m.trim,[0,0,0],[133,211,49],13.71);
  box(back,m.edge,[0,-14,16],[115,141,33],8.43);
  box(back,m.black,[0,-16,31],[106,138,23],9.64);
  for(const s of sides) {
    const mount=group(h,'Rear vector pod');
    mount.scale.x=s;
    chine(mount,m.edge,[[-229,110,-44,11,57,12,14],[-169,143,-48,25,111,15,11],[-24,152,-75,19,132,14,24],[16,148,-44,21,121,14,26],[84,106,-33,-7,59,8,6]]);
    bar(mount,m.under,[57,-73,13],[154,-48,26],33,36,2.41);
    const bay=group(mount,'Sponson access',[202,-36,-93],[0,Math.PI*.5,0]);
    box(bay,m.under,[0,0,0],[111,36,8],2.41);
    vent(bay,m,[0,0,5],98,26,4,[0,0,0],m.bearing);
    cylinder(mount,m.bearing,[110,-69,-77],54,18);
    port(mount,m,[110,-78,-77],44,m.black,'-y',m.bearing);
    ring(mount,m.alloy,[110,-89,-77],27,3);
    for(const z of [-136,-59,18])box(mount,m.under,[83,-73,z],[61,8,7],1.44);
    const power=group(mount,'Outboard engine',[172,26,14],[.038,0,0]);
    const cowl=axial(power,m.skin,[[-245,17,29],[-232,31,43],[-175,55,59],[-96,65,68],[-2,71,73],[73,69,77],[116,62,72],[149,53,63],[155,49,58]],48);
    facing(power,m.panel,cowl,48,3,5,u=>10+4*u,1.45,8).rotateX(Math.PI/2);
    facing(power,m.under,cowl,48,6,7,u=>2+18*u,.98,24).rotateX(Math.PI/2);
    port(power,m,[0,0,-240],32,m.black,'-z',m.under);
    port(power,m,[0,0,151],52,m.black,'z',m.under);
    ring(power,m.edge,[0,0,159],46,4,'z',44);
    for(let j=0;j<15;j++) {
      const blade=group(power,'Rotor',[0,0,169],[0,0,tau*j/15]);
      box(blade,m.bearing,[0,26,0],[7,34,6],1.72,[0,.811,-.127]);
    }
    axial(power,m.trim,[[156,23],[174,22],[203,16],[217,6],[219,1]],28);
    bar(mount,m.trim,[213,9,-42],[274,28,-42],22,56,1.82);
    bar(mount,m.under,[214,34,34],[277,39,34],17,18,1.12);
    const fin=group(mount,'Vector fins',[277,4,0],[0,0,.09]);
    formed(fin,m.skin,[[-174,-35],[-146,24],[-71,61],[76,93],[89,73],[64,22],[-39,-11]],11,
      (x,y,z)=>[x,y,z-Math.pow(x-2,2)*.00107-.0021*(y-24)*(y-24)],undefined,[0,Math.PI/2,0]);
    box(fin,m.bearing,[3,73,14],[21,37,141],9);
    pivot(fin,m,[0,55,66],23,28,m.edge,1);
    cylinder(fin,m.gun,[0,87,51],15,171,'z');
    barrel(fin,m,[0,87,119],137,10.2,m.bearing,1.12);
    for(let i=0;i<4;i++)ring(fin,m.metal,[0,87,92+i*9],16,2,'z',20);
    for(const z of [-203,-36,77]){
      rivet(mount,m,[76,38,z],5,'x');
      rivet(mount,m,[76,61,z],3,'x');
    }
  }
  return h;
}

function airframe(g,m,c) {
  const h=group(g,'Backbone');
  // Long taper from the seat pan to the forward repulsor.
  chine(h,m.under,[[-431,0,180,302,68,16,23],[-314,0,196,288,59,19,21],[-181,0,201,290,54,13,16],
    [17,0,211,275,47,15,14],[343,0,188,249,42,8,11],[551,0,164,231,51,12,15]]);
  chine(h,m.skin,[[-433,0,228,300,81,21,11],[-337,0,228,294,70,11,8],[-183,0,237,294,62,11,8],
    [-121,0,239,321,57,11,14],[-57,0,224,302,62,21,13],[128,0,216,276,64,12,16],[428,0,192,258,68,18,13],[552,0,176,259,62,17,18]]);
  for(const s of sides){
    bar(h,m.panel,[s*56,263,-213],[s*65,243,184],8,14,2.1,[0,1,0]);
    bar(h,m.panel,[s*65,243,184],[s*66,222,483],8,14,2.1,[0,1,0]);
    bar(h,m.under,[s*41,282,68],[s*43,258,508],11,8,1.34,[0,1,0]);
    bar(h,m.trim,[s*42,285,68],[s*44,262,514],9,7,1.57,[0,1,0]);
  }
  chine(h,m.panel,[[382,0,237,271,46,11,9],[453,0,233,284,57,13,10],[559,0,234,259,32,8,6]]);
  chine(h,m.skin,[[18,0,269,305,37,5,8],[76,0,269,299,42,8,7],[353,0,253,288,42,7,11],[461,0,263,285,39,9,7]]);
  for(let j=0;j<5;j++)box(h,m.edge,[0,294+j*1.45,217-j*31],[59,6,8],1.6,[.055,0,0]);
  for(const z of [92,316,378])box(h,m.trim,[0,302-.042*z,z],[87,8,11],2,[.055,0,0]);
  const seat=group(h,'Rider saddle',[0,301,-243]);
  box(seat,m.edge,[0,-12,0],[126,24,211],8.34);
  box(seat,m.black,[0,1,0],[113,23,205],11.21);
  for(let j=0;j<9;j++)box(seat,m.bearing,[0,13,j*21-84],[96,3,4],.9);
  const handle=group(h,'Steering column',[0,305,11],[-.333,0,0]);
  pivot(handle,m,[0,0,0],26,87,m.bearing,2);
  box(handle,m.bearing,[0,101,0],[27,172,29],3.43);
  strut(handle,m,[0,6,-115],[0,174,-9],13.4,.55,m.metal);
  for(const s of sides) {
    tube(handle,m.black,[[s*31,4,0],[s*35,78,-7],[s*35,135,-3],[s*46,157,-5],[s*63,163,-8]],5.31,false);
    bar(handle,m.edge,[s*34,1,-6],[s*53,41,-47],11,19,2);
    ring(handle,m.bearing,[s*38,2,0],23,3.73,'x');
  }
  box(handle,m.edge,[0,164,0],[108,61,38],4.86);
  box(handle,m.black,[0,171,-17],[85,48,11],3.11);
  box(handle,m.window,[0,175,-25],[66,29,6],1.45);
  for(let j=-2;j<=2;j++)box(handle,j===2?m.amber:m.bearing,[12*j,152,-24],[7,5,4],1.03);
  // Raked footboards meet the sole in its own local frame.
  const position=[0,350,-253],scale=.618,rake=-.677,foot=[159,-278,402];
  for(const s of sides) {
    const heel=[s*foot[0]*scale,position[1]+foot[1]*scale,position[2]+foot[2]*scale];
    const board=group(h,'Pedal',heel,[rake,.019*s,0]);
    box(board,m.under,[0,-7,21],[69,14,117],2.21);
    for(let j=0;j<6;j++)box(board,m.gun,[0,0,-23+j*16],[61,5,8],1.44);
    tube(board,m.bearing,[[s*33,8,-28],[s*33,11,78],[0,12,81],[-s*32,11,78],[-s*33,8,-28]],4.2);
    for(const x of [68,105])bar(h,m.bearing,[s*x,243,-339],[s*x,171,-15],17,27,2.11,[0,1,0]);
    strut(h,m,[s*114,247,-221],[s*112,175,-17],8.75,.58,m.edge);
    box(h,m.under,[s*84,219,-238],[69,19,98],2.4,[.206,0,0]);
  }
  return controls(h,m,c,{position,scale,grip:[163,209,319],knee:[137,-59,216],foot,rake,toe:.019,lean:.081},[0,475,-47]);
}

export function barc(g,m,c) {
  republicFinish(tooling(m,0xd0cfc4,0x9a9d97,0x434549,.364));
  const crew=airframe(g,m,c);
  const weapon=nose(g,m);
  tail(g,m);
  const pod=c.car!=='solo'&&sidecar(g,m,c);
  return {head:crew?.helmet||g,weapon:pod||weapon};
}

function sidecar(g,m,c) {
  // Two diagonal compression members and a longitudinal hinge rail.
  for(const z of [-201,63]) {
    bar(g,m.under,[-29,211,z],[-435,182,z+10],33,33,2.41);
    bar(g,m.edge,[-29,223,z],[-435,192,z+10],16,31,1.83);
    strut(g,m,[-75,204,z-43],[-363,177,z-143],13,.385,m.bearing);
    pivot(g,m,[-206,202,z+5],24,64,m.under,1);
  }
  cylinder(g,m.under,[-311,202,-82],16,489,'z');
  const h=group(g,'Gun sidecar',[-448,0,-79]);
  // The seat is recessed between twin side rails. The plate at the
  // front blends into a short version of the main intake profile.
  chine(h,m.under,[[-299,0,168,241,61,18,17],[-191,0,125,223,131,13,24],[117,0,116,159,143,9,14],[225,0,134,177,119,12,13],[295,0,143,212,103,13,16]]);
  chine(h,m.skin,[[-281,0,177,284,77,13,16],[-202,0,139,251,133,17,17],[-84,0,132,247,133,17,16],
    [-51,0,125,229,122,13,11],[94,0,125,172,127,13,10],[237,0,141,185,112,12,11]]);
  const cab=group(h,'Seat pan',[0,243,-96]);
  box(cab,m.black,[0,9,0],[176,39,123],15);
  box(cab,m.black,[0,92,-66],[167,219,48],17,[-.151,0,0]);
  box(cab,m.under,[0,101,-102],[189,227,61],21,[-.151,0,0]);
  const back=axial(cab,m.skin,[[-246,18,25,0,37],[-208,51,78,0,56,.71],[-169,88,133,0,68,.792],[-128,103,147,0,82,.75],[-103,113,148,0,91,.82]],56);
  facing(cab,m.panel,back,56,1,4,u=>14+u*28,1.38,28).rotateX(Math.PI/2);
  vent(cab,m,[0,55,-233],57,49,5,[0,Math.PI,0]);
  for(const s of sides) {
    const d=group(h,'Side sill');d.scale.x=s;
    chine(d,m.skin,[[-224,89,169,303,28,8,12],[-175,118,151,318,21,7,12],[-105,122,146,311,18,7,11],
      [54,116,141,225,23,8,13],[178,106,159,272,25,11,12],[227,95,161,264,21,9,11]]);
    tube(d,m.edge,[[107,291,-209],[124,307,-161],[118,219,51],[109,266,176],[96,257,223]],7,false,10);
    box(d,m.panel,[136,197,-49],[9,29,211],2.22);
    fasteners(d,m,[140,215,-148],[140,215,28],5,3.36,'x');
    port(d,m,[141,177,-117],19,m.under,'x');
    box(d,m.under,[77,174,157],[69,11,119],3.43,[-.235,0,0]);
    for(let i=0;i<6;i++)box(d,m.bearing,[77,168+i*3.76,112+15.7*i],[59,5,9],1.94,[-.235,0,0]);
  }
  chine(h,m.skin,[[188,0,159,242,87,14,11],[236,0,156,303,107,34,16],[292,0,155,331,84,18,18],[306,0,161,311,71,12,18]]);
  const pod=intake(h,m,[0,236,348],.947);
  bar(h,m.panel,[0,330,284],[0,299,357],62,8,1.8,[0,1,0]);
  // The gunner operates a forward yoke at chest height.
  controls(h,m,{...c,crew:c.car==='gunner'?(c.crew==='empty'?'p2':c.crew):'empty'},
    {position:[0,315,-99],scale:.612,lean:.082,grip:[126,194,334],knee:[108,-21,244],foot:[116,-243,379],toe:.023,rake:-.236},
    [0,435,121]);
  const gun=group(h,'Sidecar repeater',[0,436,138]);
  bar(gun,m.under,[0,-209,109],[0,-7,12],28,44,2.41);
  bar(gun,m.edge,[0,-153,161],[0,-54,56],19,21,2.31);
  pivot(gun,m,[0,-30,23],28,71,m.edge,2);
  box(gun,m.bearing,[0,0,37],[99,77,147],8.14);
  box(gun,m.under,[0,0,81],[83,73,118],4.11);
  box(gun,m.edge,[0,36,66],[91,14,121],2.21);
  for(const s of sides) {
    box(gun,m.gun,[s*44,12,87],[19,43,112],2.4);
    box(gun,m.oxide,[s*48,23,117],[18,22,81],2.4);
    box(gun,m.under,[s*61,0,-19],[17,72,62],4.31);
    for(let j=0;j<4;j++)box(gun,m.bearing,[s*44,-14,j*22+29],[23,15,9],1.76);
  }
  bar(gun,m.metal,[0,12,133],[0,12,237],45,46,2.28,[0,1,0]);
  for(const z of [161,176,191,216])box(gun,m.under,[0,12,z],[49,51,7],1.7);
  barrel(gun,m,[0,12,229],167,12.71,m.bearing,1.45);
  return gun;
}
