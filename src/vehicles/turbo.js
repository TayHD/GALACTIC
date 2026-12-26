import {group,box,panel,loft,ring,tube,cylinder,ellipsoid,sides,tau,through,surface,mix} from '../model/geometry.js';
import {bar,barrel,shaft,axial,strut,port,tooling,metal,vent,pivot,mast} from '../machines/hardware.js';
import {rivet,fasteners,flange,chine,republicFinish} from './chassis.js';

// HAVw A6 running gear. Spacing, hub sizes and cabin breaks follow the
// broadside views. Tyre shoulders, drain grooves and pads are actual mesh.
function wheel(g,m,z,index,turn) {
  const steer=[-.126,-.068,0,.068,.126][index];
  const h=group(g,'Road wheel',[319,162,z],[.63*index,turn*steer,0]);
  h.rotation.order='YXZ';
  cylinder(h,m.black,[0,0,0],151,151,'x',151,48);
  const profile=[[-81,129],[-80,143],[-74,152],[-65,157],[-51,157],[-47,147],[-43,157],[-20,157],[-16,147],[-12,157],
    [12,157],[16,147],[20,157],[43,157],[47,147],[51,157],[65,157],[74,152],[80,143],[81,129]];
  const outer=loft(h,m.tire,profile,null,68);
  outer.rotateZ(-Math.PI/2);
  for(let j=0;j<32;j++) {
    const t=group(h,'Tread shoe',[0,0,0],[tau*j/32,0,0]);
    for(const x of [-58,-31.5,0,31.5,58])box(t,m.tread,[x,158,Math.abs(x)*.051],[x===0?23:20,6.2,24],0,[0,-.094*Math.sign(x),0]);
  }
  for(const d of sides){
    const face=group(h,'Hub cap');face.scale.x=d;
    cylinder(face,m.under,[75,0,0],139,16,'x',134,52);
    cylinder(face,m.skin,[84,0,0],133,11,'x',129,53);
    cylinder(face,m.gun,[89,0,0],96,16,'x',92,41);
    ring(face,m.edge,[90,0,0],99,2.47,'x',48);
    ring(face,m.under,[87,0,0],129,2.91,'x',48);
    cylinder(face,m.bearing,[98,0,0],72,8,'x',66,40);
    cylinder(face,m.black,[101,0,0],62,6,'x',60,40);
    box(face,m.under,[106,0,0],[9,28,111],2.32);
    box(face,m.bearing,[111,0,0],[4,15,97],1.85);
    if(d<0)continue;
    for(let j=0;j<18;j++){
      const a=group(face,'Rim section',[0,0,0],[tau*j/18,0,0]);
      box(a,m.under,[89.3,115,0],[1.47,28,1.84]);
      if(j%2===0)rivet(a,m,[97,81,0],3.19,'x',m.edge);
    }
  }
}
function undercarriage(g,m,c){
  const h=group(g,'Drive train');
  chine(h,m.under,[[-841,0,112,374,131,13,27],[-694,0,74,388,163,22,27],
    [676,0,74,388,169,23,28],[843,0,104,367,148,21,34]]);
  for(const s of sides) {
    const d=group(h,'Suspension');d.scale.x=s;
    const p=group(h,'Chassis plate',[0,235,846*s],[0,s<0?Math.PI:0,0]);
    box(p,m.bearing,[0,0,0],[257,237,24],5.12);
    box(p,m.edge,[0,13,14],[221,207,11],3.51);
    for(const x of [-72,72]){
      box(p,m.under,[x,21,25],[31,215,15],2);
      box(p,m.bearing,[x,0,31],[16,151,7],1.5);
    }
    flange(p,m,[0,5,22],41,14,'z',m.bearing,7);
    for(let j=0;j<5;j++) {
      const z=(j-2)*359;
      const mount=group(d,'Hydropneumatic suspension',[0,0,z]);
      cylinder(mount,m.black,[172,174,0],66,197,'x');
      cylinder(mount,m.bearing,[221,170,0],91,34,'x');
      ring(mount,m.under,[218,170,0],92,7,'x');
      ellipsoid(mount,m.under,[208,287,0],[41,43,38]);
      strut(mount,m,[212,383,-37],[210,178,29],36,.482,m.under);
      strut(mount,m,[192,356,44],[209,181,-31],26,.511,m.bearing);
      for(const k of sides) {
        pivot(mount,m,[171,332,k*103],36,67,m.bearing,0);
        bar(mount,m.bearing,[178,331,k*103],[218,184,k*19],27,33,2.5);
      }
      wheel(d,m,z,j,c.steer==='right'?s:0);
    }
  }
  for(const z of [-632,-392,-146,112,354,602])box(h,m.bearing,[0,74,z],[279,17,73],3.64);
  return h;
}

// Both ends have a driving station. The forward cabin narrows across
// the windscreen and the reverse cabin leans back above the end wheels.
function front(g,m){
  const h=group(g,'Forward cabin');
  chine(h,m.skin,[[403,0,387,790,236,23,13],[584,0,387,704,236,18,13],[731,0,386,632,206,14,13],[875,0,384,574,156,9,12]]);
  const roof=group(h,'Sloped roof',[0,685,647],[.423,0,0]);
  box(roof,m.edge,[0,0,0],[274,19,456],8);
  box(roof,m.skin,[0,11,0],[239,9,436],5);
  for(const x of [-114,114])fasteners(roof,m,[x,15,-190],[x,15,194],8,3.9,'y');
  const nose=group(h,'Bow plate',[0,473,874]);
  panel(nose,m.trim,[[-152,-63],[-143,-83],[-66,-83],[-53,-32],[53,-32],[66,-83],[143,-83],[152,-63],[152,36],[-152,36]],8,1.65,[0,0,6]);
  panel(nose,m.panel,[[-81,-89],[81,-89],[54,-22],[-54,-22]],9,1.98,[0,0,11]);
  for(let i=-3;i<=3;i++)box(nose,m.oxide,[i*14,-55,16],[1.38,62,3]);
  box(nose,m.edge,[0,48,9],[321,61,14],2.1);
  box(nose,m.window,[0,48,17],[313,45,6],2);
  box(nose,m.trim,[0,81,12],[318,7,14],1.78);
  box(nose,m.panel,[0,91,7],[291,7,6],1.26);
  for(const x of [-103,-51,0,51,103])box(nose,m.black,[x,48,21],[1.83,46,3]);
  for(const s of sides) {
    const p=group(h,'Side window');p.scale.x=s;
    for(const [z0,z1,x0,x1] of [[558,584,236,236],[584,731,236,206],[731,875,206,156]]) {
      const dx=x1-x0,dz=z1-z0,d=Math.hypot(dx,dz);
      const frame=group(p,'Transparisteel',[.5*(x0+x1),521,.5*(z0+z1)],[0,Math.PI/2+Math.atan2(dx,dz),0]);
      box(frame,m.trim,[0,0,3],[d+1,60,9],1.43);
      box(frame,m.window,[0,0,8],[d-5,44,5],1.12);
    }
    const trim=(x,z,y0,y1)=>{
      box(p,m.edge,[x,(y0+y1)*.5,z],[4,y1-y0,3],.6);
      for(const y of [y0+9,y1-9])rivet(p,m,[x+1,y,z],2.7,'x');
    };
    for(const [x,z,y] of [[236,457,736],[236,583,682],[206,731,608],[159,866,562]]) {
      trim(x,z,403,490);trim(x,z,554,y);
    }
    bar(p,m.trim,[237,741,479],[237,690,583],8,12,1,[1,0,0]);
    bar(p,m.trim,[237,690,583],[206,618,731],8,12,1,[1,0,0]);
    bar(p,m.trim,[206,618,731],[157,564,872],8,12,1,[1,0,0]);
    bar(p,m.edge,[237,575,469],[237,575,583],4,4,.7);
    bar(p,m.edge,[237,575,583],[206,575,731],4,4,.7);
    for(const y of [407,429,451]){
      bar(p,m.edge,[235,y,590],[223,y+7,659],9,9,1);
      bar(p,m.trim,[227,y+7,641],[206,y+9,739],7,8,1);
    }
    panel(p,m.trim,[[-558,492],[-558,551],[-469,551]],8,1.6,[238,0,0],[0,Math.PI/2,0]);
    panel(p,m.window,[[-552,500],[-552,544],[-488,544]],4,1,[244,0,0],[0,Math.PI/2,0]);
    panel(p,m.edge,[[-449,398],[-577,398],[-580,470],[-449,546]],6,1,[236,0,0],[0,Math.PI/2,0]);
    const side=group(p,'Forward repeater mount',[187,441,794],[0,1.236,0]);
    panel(side,m.edge,[[-67,-42],[71,-42],[71,38],[29,38]],9,1.42,[0,0,9]);
    port(side,m,[-26,-17,15],19,m.black,'z',m.under);
    for(const y of [-28,-6,16])box(side,m.trim,[63,y,16],[93,12,8],1.97);
    box(nose,m.edge,[s*111,-11,14],[63,39,7],2.33);
    box(nose,m.panel,[s*124,7,15],[59,6,8]);
    for(let j=0;j<5;j++)box(nose,m.under,[s*(94+9*j),-9,18],[4,9,4]);
    rivet(nose,m,[s*132,-61,14],5.51);
  }
  return h;
}

function rear(g,m){
  const end=group(g,'Reverse cabin');
  chine(end,m.edge,[[-537,0,372,656,191,19,14],[-357,0,378,662,176,16,26],[-267,0,404,681,211,21,23]]);
  const h=group(end,'Rear armor',[0,0,0],[0,Math.PI,0]);
  const slope=([x,y,z],i,j)=>[x,y,z-(j===2?(y-373)*.269:0)];
  chine(h,m.skin,[[516,0,372,679,203,16,19],[637,0,372,679,207,16,23],[881,0,373,679,207,16,21]],slope);
  const shield=group(h,'Reverse visor',[0,530,839],[-.263,0,0]);
  box(shield,m.edge,[0,26,3],[398,65,13],1.54);
  box(shield,m.window,[0,26,11],[391,48,8],1.72);
  box(shield,m.trim,[0,64,12],[401,6,14],1.15);
  panel(shield,m.trim,[[-171,-91],[-159,-12],[156,-12],[171,-91]],7,1.21,[0,0,4]);
  fasteners(shield,m,[-147,-64,8],[147,-64,8],8,3.6);
  for(const d of sides){
    const s=group(h,'Rear panel');
    s.scale.x=d;
    panel(s,m.edge,[[-668,391],[-858,391],[-833,486],[-622,487],[-562,432]],9,2.07,[208,0,0],[0,Math.PI/2,0]);
    panel(s,m.window,[[-565,531],[-839,531],[-826,580],[-566,580]],6,1.54,[210,0,0],[0,Math.PI/2,0]);
    box(s,m.edge,[211,586,691],[12,9,263],1.89);
    box(s,m.trim,[217,555,657],[9,52,8],2.15);
    box(s,m.panel,[215,478,723],[8,21,196],2.26);
    box(s,m.oxide,[221,477,654],[7,21,13],2);
    for(const z of [610,654,798])rivet(s,m,[215,425,z],6.25,'x');
    box(s,m.edge,[195,521,417],[26,258,153],7);
    box(s,m.trim,[207,529,412],[16,204,124],5);
    fasteners(s,m,[214,579,374],[214,579,439],4,4.16,'x');
    for(const z of [353,465])box(s,m.under,[217,492,z],[21,167,12],2.44);
    for(const z of [387,435])cylinder(s,m.gun,[209,663,z],14,32,'y',17);
    vent(s,m,[219,444,413],61,24,3,[0,Math.PI/2,0],m.bearing);
  }
}
function battery(g,m,p,c,rear=false) {
  const base=group(g,'Cupola',p,[0,rear?Math.PI:0,0]);
  const r=rear?89:103;
  cylinder(base,m.under,[0,0,0],r+16,35,'y',r+3);
  cylinder(base,m.bearing,[0,24,0],r+3,24,'y',r-7);
  ring(base,m.edge,[0,34,0],r-9,6.2);
  const gun=group(base,'Laser mount',[0,39,0],[0,c.battery==='sweep'?(rear?.49:-.632):0,0]);
  const shell=group(gun,'Turret ball',[0,6,0],[c.battery==='rise'?-.355:0,0,0]);
  ellipsoid(shell,m.bearing,[0,0,0],[r-16,r-14,r-16]);
  ring(shell,m.gun,[0,0,0],r-16,3.15,'x',54);
  for(const d of sides){
    cylinder(gun,m.under,[d*(r-21),-8,0],35,26,'x');
    cylinder(gun,m.edge,[d*(r-11),-8,0],31,19,'x');
    cylinder(gun,m.skin,[d*(r-4),-8,0],23,11,'x');
  }
  const cannon=group(shell,'Laser cannon',[0,15,r-31]);
  cylinder(cannon,m.gun,[0,0,0],33,38,'z');
  cylinder(cannon,m.bearing,[0,0,23],29,39,'z',21);
  if(rear)barrel(cannon,m,[0,0,23],134,13.4,m.gun,1.42);
  else for(const s of sides)barrel(cannon,m,[s*14,0,31],154,9.8,m.gun,1.27);
  return shell;
}
function center(g,m,c){
  const h=group(g,'Armored compartment');
  chine(h,m.skin,[[-315,0,382,673,211,19,15],[-194,0,383,733,229,21,12],[-72,0,384,791,236,17,17],[403,0,384,791,236,16,16]]);
  for(const s of sides){
    const a=group(h,'Port armor');
    a.scale.x=s;
    const wall=group(a,'Embarkation door',[238,0,0],[0,Math.PI/2,0]);
    box(wall,m.under,[-72,583,-1],[311,384,8],2);
    box(wall,m.trim,[-72,581,5],[299,376,8],2.07);
    panel(wall,m.skin,[[-184,404],[-154,412],[-18,412],[24,457],[69,457],[69,763],[-184,763]],7,1.91,[0,0,12]);
    panel(wall,m.edge,[[-218,503],[-154,503],[-112,537],[-112,698],[-218,698]],7,1.48,[0,0,19]);
    box(wall,m.panel,[-195,451,19],[450,25,6],1.24);
    box(wall,m.oxide,[-42,451,22],[12,25,3]);
    for(const k of [-161,-17]){
      box(wall,m.under,[k,404,19],[46,31,12],2.5);
      cylinder(wall,m.edge,[k,399,29],11,73,'x');
    }
    for(const x of [-217,73])fasteners(wall,m,[x,476,12],[x,736,12],7,3.92);
    const small=group(a,'Rear flank',[229,546,-189],[0,1.68,0]);
    panel(small,m.edge,[[-93,-153],[105,-153],[105,134],[-93,221]],7,1.42,[0,0,-4]);
    panel(small,m.skin,[[-89,-128],[84,-128],[84,111],[-89,191]],8,1.31,[0,0,4]);
    box(small,m.under,[18,56,11],[155,7,4],1);
    vent(small,m,[18,7,11],139,66,7,[0,0,0],m.edge);
    box(a,m.trim,[235,593,318],[27,385,161],3.6);
    box(a,m.panel,[249,451,327],[14,25,183],1.49);
    for(const z of [253,395])box(a,m.edge,[247,592,z],[17,368,9],1.92);
    const door=group(a,'Missile pod',[249,650,324],[0,.0,c.pods==='deploy'?.286:0]);
    const ext=c.pods==='deploy'?109:0;
    box(door,m.under,[ext*.5-12,0,0],[ext+46,129,172],5);
    box(door,m.skin,[ext+9,0,0],[34,137,183],6);
    if(ext){
      box(door,m.edge,[58,0,0],[88,117,182],5);
      for(const y of [-33,0,33]) {
        cylinder(door,m.black,[62,y,92],16,19,'z');
        ring(door,m.under,[62,y,103],15,3.4,'z');
        cylinder(door,m.panel,[62,y,105],11,21,'z',3);
      }
      strut(a,m,[259,548,329],[357,616,325],13,.531,m.bearing);
    }
    for(const z of [-42,-8,26])rivet(door,m,[ext+28,17,z],7.62,'x');
    for(const z of [-35,35])box(door,m.under,[ext+29,-26,z],[9,38,8],2);
    // Paired lateral guns on independent spherical trunnions.
    const flank=group(a,'Side turret',[247,668,5],[0,Math.PI/2,0]);
    flange(flank,m,[0,0,12],83,28,'z',m.bearing,9);
    ellipsoid(flank,m.bearing,[0,0,26],[62,62,34]);
    const fork=group(flank,'Turret fork',[0,0,64],[0,c.battery==='sweep'?-.318:0,0]);
    for(const d of sides) {
      bar(fork,m.gun,[0,0,-27],[0,d*49,7],16,22,2.26,[1,0,0]);
      barrel(fork,m,[0,d*32,-4],96,9,m.bearing,1.26);
    }
  }
  box(h,m.edge,[0,790,111],[391,13,348],6.55);
  for(const d of sides) {
    box(h,m.skin,[d*141,799,131],[95,9,289],3.83);
    for(let i=0;i<7;i++)box(h,m.under,[d*141,805,100+i*17],[74,6,11],1.57);
  }
  return h;
}

function tower(g,m,c){
  const p=group(g,'Observation mast',[0,766,255]);
  const tall=c.scope==='raised';
  cylinder(p,m.under,[0,16,0],69,49);
  flange(p,m,[0,35,0],58,17,'y',m.edge,10);
  const height=tall?298:83;
  cylinder(p,m.bearing,[0,height*.5+19,0],21,height-21);
  cylinder(p,m.black,[0,height*.713,0],15,height*.672);
  if(tall){
    cylinder(p,m.edge,[0,125,0],27,137);
    for(const d of sides)bar(p,m.under,[d*32,55,-13],[d*24,295,-13],11,16,1.52);
    for(const y of [89,174,213,274])ring(p,m.black,[0,y,0],26,4.1);
    for(let i=0;i<5;i++)box(p,m.bearing,[0,104+i*37,-28],[64,5,13],1.49);
  }
  const eye=group(p,'Survey array',[0,height+38,0],[0,.233,0]);
  box(eye,m.edge,[0,-3,0],[104,72,86],11);
  box(eye,m.skin,[0,21,4],[124,44,99],7);
  box(eye,m.gun,[0,18,52],[108,26,14],3);
  for(const d of sides){
    port(eye,m,[d*28,16,59],11,m.lens,'z',m.edge);
    cylinder(eye,m.bearing,[d*55,-12,0],19,13,'x');
  }
  if(tall)mast(eye,m,[38,36,-18],96,2.1,m.edge);
  return eye;
}
export function turbo(g,m,c){
  republicFinish(tooling(m,0xc7c7c3,0x908f8d,0x534f4f,.373));
  m.tire=metal('Armored tire',0x302f2d,.617,.21,.92);
  m.tread=metal('Tread face',0x403e3c,.662,.26,1.3);
  const h=group(g,'Juggernaut');h.scale.setScalar(.926);
  undercarriage(h,m,c);rear(h,m);center(h,m,c);
  const head=front(h,m);
  battery(h,m,[0,677,-672],c,true);
  const weapon=battery(h,m,[0,729,521],c);
  tower(h,m,c);
  const top=group(h,'Roof blaster',[0,808,5],[0,c.battery==='sweep'?1.306:-.584,0]);
  cylinder(top,m.bearing,[0,0,0],84,34,'y',69);
  box(top,m.under,[0,43,0],[66,62,91],7);
  const turret=group(top,'Yoke',[0,79,11],[c.battery==='rise'?-.441:-.119,0,0]);
  pivot(turret,m,[0,0,0],37,95,m.bearing,1);
  cylinder(turret,m.bearing,[0,0,58],33,106,'z');
  barrel(turret,m,[0,0,90],147,14.67,m.gun,1.27);
  return {head,weapon};
}
