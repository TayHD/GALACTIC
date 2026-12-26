import {box,cylinder,group,panel,ring,loft,surface,tube,ellipsoid,sides,tau,through} from '../model/geometry.js';
import {port,pivot,bar,barrel,axial,metal,tooling,shaft,strut} from '../machines/hardware.js';
import {formed,facing} from '../machines/sheet.js';
import {flange,chine,rivet,fasteners} from './chassis.js';

// IG-227. No central hub. Two sets of idlers grip each hoop in its
// armored lower cradle. Ring coordinates are local to the canted wheel.
function wheel(g,m) {
  const h=group(g,'Hoop drive',[561,551,0],[0,0,-.256]);
  const rim=group(h,'Floating rim');
  function rolledMetal(mat,profile) {
    return surface(rim,mat,144,profile.length-1,(u,v,i,j)=>{
      const [x,r]=profile[j];
      return [x,r*Math.cos(u*tau),r*Math.sin(u*tau)];
    },{wrap:true});
  }
  rolledMetal(m.under,[[-31,547],[-37,544],[-39,538],[-39,479],[-32,464],[32,464],[39,479],[39,538],[37,544],[31,547],[-31,547]]);
  rolledMetal(m.bearing,[[-25,467],[-23,452],[-14,448],[14,448],[23,452],[25,467]]);
  rolledMetal(m.skin,[[-28,548],[-24,553],[-12,557],[12,557],[24,553],[28,548]]);
  for(const s of sides) {
    for(const [y,r,mat,x] of [[541,3.5,m.edge,36],[483,4.6,m.edge,38],[469,3.4,m.black,34]])ring(rim,mat,[x*s,0,0],y,r,'x',132);
    for(let j=0;j<16;j++) {
      const panelGroup=group(rim,'Rim segment',[0,0,0],[tau*j/16,0,0]);
      panelGroup.scale.x=s;
      const profile=[[-88,532],[89,532],[98,515],[91,488],[63,488],[54,503],[-67,503],[-74,490],[-95,490],[-96,517]];
      formed(panelGroup,m.skin,profile,7,(x,y,z)=>[x,y-Math.pow(x,2)/(2*y),z],[41,0,0],[0,Math.PI/2,0],4);
      box(panelGroup,m.edge,[48,496,87],[7,19,18],1.94,[.173,0,0]);
      rivet(panelGroup,m,[53,496,86],5,'x',m.under);
    }
  }
  for(let i=0;i<96;i++) {
    const seg=group(rim,'Traction block',[0,0,0],[tau*i/96,0,0]);
    panel(seg,m.rubber,[[-34,540],[-34,552],[-26,560],[-11,564],[11,564],[26,560],[34,552],[34,540]],32,1.21);
    box(seg,m.gun,[0,449,0],[37,11,12]);
    box(seg,m.gun,[0,449,14],[37,11,9]);
  }
  // Drive cradle profile angles upwards at its trailing end.
  const base=group(h,'Guide housing',[0,-311,0],[.141,0,0]);
  for(const d of sides) {
    const wall=group(base,'Guide plate',[d*83,0,0],[0,Math.PI/2,0]);
    const side=[[0,71],[-282,86],[-384,135],[-524,117],[-496,22],[-449,-49],[-345,-148],[-223,-105],[211,-91],[328,-132],[439,-21],[474,108],[360,137],[254,98]];
    panel(wall,m.under,side,61,5.5);
    panel(wall,m.skin,side.map(([x,y])=>[x*.965,y*.936]),19,3.7,[0,0,d*32]);
    panel(wall,m.verde,[[-259,55],[268,67],[200,-45],[-149,-76]],11,2.21,[0,0,d*39]);
    panel(wall,m.under,[[-257,37],[209,62],[148,11],[-177,-3]],8,2.31,[0,0,d*45]);
    panel(wall,m.edge,[[-338,42],[-295,96],[257,115],[327,75],[158,39],[-234,26]],14,2.4,[0,0,d*53]);
    panel(wall,m.bearing,[[-171,-27],[172,-7],[143,-60],[-134,-69]],8,1.73,[0,0,d*47]);
    for(let j=-5;j<=5;j++)box(wall,m.under,[23*j,-42+1.3*j,d*51],[8,32,5],1,[0,0,-.239]);
    for(const [x,y] of [[-308,-33],[309,16]]) {
      const cover=group(wall,'Idler cover',[x,y,d*42]);
      cover.scale.z=d;
      panel(cover,m.skin,[[-99,34],[-53,86],[66,81],[126,12],[57,-78],[-74,-54]],22,3.22);
      flange(cover,m,[0,0,21],76,27,'z',m.under,8);
      ring(cover,m.bearing,[0,0,42],54,6.8,'z');
      cylinder(cover,m.edge,[0,0,46],42,18,'z',40,24);
      for(const y of [-11,11])box(cover,m.under,[0,y,55],[51,6,6],1.82,[0,0,.046]);
      for(const a of [-68,68])rivet(cover,m,[a,40,14],5.11);
    }
    for(const a of [-1,1]) {
      bar(wall,m.under,[a*389,86,d*44],[a*367,-53,d*44],7,9,1.64);
      for(const j of [0,1,2])rivet(wall,m,[a*(407-26*j),49-j*42,d*42],6);
    }
  }
  chine(base,m.bearing,[[-371,0,44,101,78,10,13],[-202,0,29,84,89,14,12],[122,0,31,88,84,13,16],[364,0,53,108,74,12,12]]);
  for(const d of sides){
    const fair=group(base,'Turnout',[d*73,0,0]);
    const rail=[[0,101,-341],[0,147,-235],[0,163,7],[0,142,238],[0,89,367]];
    tube(fair,m.under,rail,22,false,16);
    tube(fair,m.edge,rail.map(([x,y,z])=>[x,y+4,z]),21,false,16);
    for(const z of [-302,302])box(fair,m.bearing,[0,104,z],[48,71,39],3,[.359*Math.sign(z),0,0]);
  }
  for(const [z,y] of [[340,47],[-341,73]])pivot(base,m,[0,y,z],53,136,m.bearing,0);
  for(const z of [-423,465]){
    const boot=group(base,'Guide collar',[0,61,z],[z<0?-.84:.97,0,0]);
    box(boot,m.under,[0,0,0],[169,48,103],5.5);
    box(boot,m.skin,[0,3,11],[157,52,68],4.31);
    for(const x of [-52,52])box(boot,m.edge,[x,33,9],[13,18,79],1.71);
  }
  return h;
}

function bridge(g,m) {
  const h=group(g,'Suspension arm');
  for(const z of [-96,93]) {
    const a=[86,358,z],b=[388,231,z*1.22];
    pivot(h,m,b,54,86,m.under,1);
    bar(h,m.under,a,b,61,59,3.74);
    bar(h,m.edge,[102,381,z],[381,262,z*1.22],53,16,1.76);
    bar(h,m.skin,[118,343,z],[362,242,z*1.22],72,45,2);
    const d=Math.sign(z);
    strut(h,m,[125,392,z+30*d],[404,284,156*d],12,.49,m.under);
    tube(h,m.black,[[121,315,z],[141,286,z],[265,259,z],[397,175,z]],7.13);
  }
  const shroud=group(h,'Saddle',[211,358,0],[0,0,-.405]);
  box(shroud,m.under,[0,0,0],[133,71,237],7);
  box(shroud,m.skin,[0,34,0],[142,33,259],6);
  for(let i=0;i<5;i++)box(shroud,m.edge,[42-21*i,51,0],[8,6,176],1.1);
  for(const z of [-117,117])fasteners(shroud,m,[-53,51,z],[52,51,z],4,4,'y');
  return h;
}

function hull(g,m,c) {
  const torso=group(g,'Droid core',[0,362,0]);
  chine(torso,m.under,[[-215,0,-37,62,53,13,15],[-157,0,-104,104,88,31,21],[-31,0,-119,111,109,19,27],[153,0,-96,116,102,26,24],[197,0,-76,76,83,28,12]]);
  box(torso,m.black,[0,-18,197],[148,99,19],7.22);
  for(let j=-6;j<=6;j++)box(torso,m.bearing,[j*11,-19,209],[7,77,11],2.13);
  box(torso,m.under,[0,-89,13],[146,66,239],16.81);
  const shroud=group(torso,'Ocular hood');
  const dome=loft(shroud,m.skin,[[27,134,226,0,3],[33,142,239],[45,143,240],[66,140,235],[94,131,222],[114,119,205],
    [149,99,162],[171,71,114],[184,47,76],[189,26,38],[191,4,8]],([x,y,z],{c,j})=>{
      const cut= Math.max(0,1-Math.abs(x)/69);
      return [x,y+(c>0?Math.pow(cut,.72)*Math.max(0,89-16*j):0),z-33*Math.pow(Math.max(0,1-Math.abs(x)/66),2)*Math.max(0,c)];
    },80);
  const segment=(material,from,to,d)=>facing(shroud,material,dome,80,0,9,(u,v)=>from+u*(to-from),d,Math.ceil(to-from)*3);
  segment(m.verde,-9,9,1.6);
  segment(m.under,-2.7,2.7,2.4);
  segment(m.edge,-1.9,1.9,3);
  segment(m.under,36,44,2.21);
  segment(m.edge,37,43,3);
  // The eye is recessed into the chevron, below the overhanging brow.
  axial(shroud,m.under,[[62,113,89,0,58],[147,109,74,0,65],[202,81,61,0,66],[216,58,45,0,53],[224,48,23,0,39]],32);
  panel(shroud,m.black,[[-61,44],[0,123],[62,44]],16,3.31,[0,0,212]);
  port(shroud,m,[0,78,222],33,m.hot,'z',m.bearing);
  ring(shroud,m.black,[0,78,234],20,1.99,'z',24);
  for(const s of sides) {
    const edge=group(shroud,'Visor return');
    edge.scale.x=s;
    tube(edge,m.under,[[0,121,224],[17,114,226],[32,95,231],[55,54,233],[66,38,228]],9.17,false,14);
    tube(edge,m.verde,[[0,127,225],[17,120,227],[32,101,232],[56,60,234],[68,41,226]],6.92,false,12);
    port(edge,m,[34,139,180],7,m.hot,'z',m.under);
    const chin=group(edge,'Chin prong',[0,0,213],[0,.242,0]);
    panel(chin,m.skin,[[26,31],[67,47],[79,21],[34,-46],[27,-47]],62,3.71);
    panel(chin,m.edge,[[27,31],[67,45],[76,22],[33,-46],[27,-46]],7,2.53,[0,0,32]);
    panel(chin,m.under,[[35,26],[65,36],[66,24],[34,-27]],5,1.84,[0,0,38]);
    for(const y of [4,17])box(chin,m.alloy,[47,y,42],[15,4,6],1.28,[0,0,.225]);
    // Multi-plane red heat-exchanger louvers follow the shell normals.
    for(let i=9;i<=15;i++) {
      const from=s===1?i:-i-1;
      facing(shroud,m.oxide,dome,80,3,8,u=>from+u*.984,2.23,3);
      facing(shroud,m.ventRed,dome,80,3,8,u=>from+.06+u*.77,(u,v)=>3+4*u*Math.sin(v*Math.PI),3);
    }
    segment(m.under,s>0?21:-22,s>0?22:-21,1.82);
    facing(shroud,m.verde,dome,80,1,8,(u,v)=>s*(18+v*.39)+u*.44,2.15,2);
    for(let i=0;i<3;i++)facing(shroud,m.under,dome,80,2,8,u=>s*(28+i*.79)+u*.27,1.81,2);
  }
  const posterior=group(shroud,'Rear vents',[0,31,-226],[0,Math.PI,0]);
  box(posterior,m.bearing,[0,-34,0],[105,73,14],3.77);
  for(let i=0;i<5;i++)box(posterior,m.black,[0,-8-i*11,8],[84,5,4],1.07);
  // Concealed light blaster and the two thin rails visible below it.
  const gun=group(torso,'Retractable blaster',[0,-118,76],[c.cannon==='down'?.15:-.038,0,0]);
  pivot(gun,m,[0,-8,12],32,89,m.bearing,1);
  box(gun,m.under,[0,-27,55],[53,61,133],4);
  if(c.cannon!=='retract') {
    barrel(gun,m,[0,-34,91],184,11,m.gun,1.16);
    for(const s of sides){
      bar(gun,m.edge,[s*23,-34,73],[s*13,-34,279],11,57,2.08,[0,1,0]);
      cylinder(gun,m.bearing,[s*21,-34,232],9,23,'x');
    }
  }
  return shroud;
}

function rack(g,m,c) {
  const h=group(g,'Missile yoke',[101,482,-66],[0,0,-.96]);
  cylinder(h,m.bearing,[0,75,0],46,183);
  cylinder(h,m.under,[0,43,0],58,71);
  ring(h,m.edge,[0,69,0],53,7);
  cylinder(h,m.skin,[0,89,0],51,27);
  const r=group(g,'Concussion missile battery',[240,596,-65],[c.posture==='salvo'?-.332:-.122,0,-.639]);
  box(r,m.bearing,[0,0,-39],[192,192,27],11.41);
  box(r,m.under,[0,0,12],[196,196,37],11.4);
  // A four-by-four rack with individual exhausts and recessed tube mouths.
  for(const j of [-1.5,-.5,.5,1.5]) for(const k of [-1.5,-.5,.5,1.5]){
    const l=group(r,'Launch tube',[j*51,k*51,0]);
    axial(l,m.under,[[-119,17],[-102,23],[-51,23],[-47,25],[52,25],[62,22],[115,22],[128,20]],20);
    for(const z of [-59,-14,45])cylinder(l,m.skin,[0,0,z],25.61,13,'z',25.61,18);
    cylinder(l,m.bearing,[0,0,106],23,19,'z',23,21);
    port(l,m,[0,0,-121],16,m.black,'-z',m.bearing);
    ring(l,m.edge,[0,0,126],18,2.48,'z',20);
    cylinder(l,m.black,[0,0,129],15.8,3,'z',15.8,18);
    if(c.payload==='empty'||c.payload==='partial'&&(j+k<0||j===k))continue;
    axial(l,m.warhead,[[127,14],[142,14],[151,13],[163,7],[169,1.6]],18);
    cylinder(l,m.bearing,[0,0,145],14,4,'z',14,18);
  }
  return r;
}

export function hailfire(g,m,c) {
  tooling(m,0x998069,0xc3aa8d,0x504440,.494);
  m.verde=metal('Heat-treated plate',0x635d59,.397,.54,1.16);
  m.oxide=metal('Oxide backing',0x462c25,.52,.4,.89);
  m.ventRed=metal('Vent slat',0x9a4638,.429,.45,1.03);
  m.rubber=metal('Traction pad',0x77554a,.51,.4,1.32);
  m.warhead=metal('Warhead',0xb6ab97,.362,.582,1.091);
  const head=hull(g,m,c);
  let weapon;
  for(const s of sides) {
    const side=group(g,s===1?'Port wheel':'Starboard wheel');
    side.scale.x=s;
    wheel(side,m);
    bridge(side,m);
    weapon=rack(side,m,c);
  }
  return {head,weapon};
}
