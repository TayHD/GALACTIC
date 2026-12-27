import {group,box,cylinder,panel,ring,tube,sides,V,tau,surface,mix} from '../model/geometry.js';
import {axial,bar,pivot,strut,port,vent,tooling,metal} from '../machines/hardware.js';
import {displayScale} from '../model/vehicleScale.js';
import {flange,chine,fasteners,rivet,republicFinish,working} from './chassis.js';
import {ballGun} from './walker.js';
import {suspension,walkerMeters} from './atteSuspension.js';
import {controls} from './cloneCrew.js';
import {facet,inset} from './turboPlate.js';
import {cabDeck,dressCell,dressRidge,gunArmor,hoodFittings,rearDeck,recoilGear,waistLines} from './atteDress.js';

// Horizontal hull stations follow the folds, including the end cuts.
// Each row starts at the roof and ends at the belly. Measuring Z for each
// vertex keeps the wedge-shaped overhang over the walking track.
const bow=[
  [[139,899,-83],[217,785,38],[310,584,124],[234,460,179],[149,445,161]],
  [[135,868,98],[218,771,235],[310,584,321],[233,460,301],[163,448,227]],
  [[137,829,218],[215,764,308],[310,584,367],[232,460,355],[164,447,308]],
  [[132,801,344],[211,754,393],[303,584,405],[217,490,391],[134,450,377]],
  [[108,727,486],[179,687,507],[284,584,524],[214,500,513],[109,473,495]],
  [[68,587,653],[127,587,662],[267,584,667],[217,519,636],[93,511,613]]
];
const stern=[
  [[91,627,-827],[159,615,-837],[269,568,-865],[230,499,-821],[152,482,-795]],
  [[116,781,-690],[184,690,-713],[289,568,-765],[228,491,-720],[142,471,-712]],
  [[129,814,-529],[207,742,-553],[302,568,-632],[238,500,-597],[159,470,-588]],
  [[132,843,-392],[212,756,-425],[305,568,-517],[239,448,-475],[142,417,-467]],
  [[137,865,-296],[219,769,-367],[306,568,-448],[236,442,-414],[131,417,-387]],
  [[137,888,-176],[218,789,-287],[306,568,-349],[231,443,-338],[131,421,-307]]
];

function outer(g,mat,rows){
  // Match the sampling grid of the exterior plates. With just a single
  // diagonal per face the internal hull can cut through a twisted panel.
  const station=(i,j)=>{
    const [x,y,z]=rows[j][i<5?i:9-i];
    return V(i<5?x:-x,y,z);
  };
  const hull=surface(g,mat,60,6*(rows.length-1),(u,v,i,j)=>{
    const a=Math.floor(i/6),b=(a+1)%10,f=(i%6)/6;
    const k=Math.min(Math.floor(j/6),rows.length-2);
    const sample=q=>station(a,q).lerp(station(b,q),f);
    return sample(k).lerp(sample(k+1),j/6-k).toArray();
  },{wrap:true,caps:true,reverse:true});
  hull.geometry=hull.geometry.toNonIndexed();
  hull.geometry.computeVertexNormals();
  return hull;
}
// Make a thin panel between four fold points. Vertices interpolate in
// two directions to keep hatches attached on a slightly twisted face.
function armor(g,mat,points,d=3,border=0.01,normal=null) {
  const [bl,br,tr,tl]=points.map(p=>V(...p));
  const at=(u,v)=>bl.clone().lerp(br,u).lerp(tl.clone().lerp(tr,u),v);
  const a=at(.5,.5),n=at(1,.5).sub(a).cross(at(.5,1).sub(a)).normalize();
  let side=a.x*n.x+(a.y-622)*n.y+(a.z>500?.26:a.z< -600?-.27:0)*315*n.z;
  if(normal)side=normal.dot(n);
  if(side<0)n.negate();
  const map=(u,v,h)=>at(mix(border,1-border,u),mix(border,1-border,v)).addScaledVector(n,h).toArray();
  surface(g,mat,6,6,(u,v)=>map(u,v,d),{reverse:side<0});
  if(d>1)for(const [x,y,s,t] of [[0,0,0,1],[0,1,1,1],[1,1,1,0],[1,0,0,0]]){
    surface(g,mat,5,1,(u,v)=>map(mix(x,s,u),mix(y,t,u),d*v-.17),{reverse:side>0});
  }
  return map;
}
function plates(g,m,rows,rear) {
  for(const s of sides) {
    const h=group(g,'Outer plating');
    h.scale.x=s;
    for(let j=0;j<rows.length-1;j++){
      const left=rows[j],right=rows[j+1];
      for(let i=0;i<4;i++) {
        const a=[left[i+1],right[i+1],right[i],left[i]];
        const inner=rear?j===4:j===0;
        const mark=inner&&i<1;
        const dark=i===0&&!rear&&j===4;
        const f=armor(h,mark||dark?m.panel:i===3?m.edge:m.skin,a,5,.009);
        const dims=V(...a[0]).distanceTo(V(...a[1]));
        if(i<2&&dims>67){
          const count=Math.max(2,Math.floor(dims/32));
          for(let k=0;k<count;k++){
            const p=f(.1+.82*k/(count-1),.086,5.3);
            rivet(h,m,p,2.39,'x');
          }
        }
        dressCell(h,m,f,{rear,j,face:i});
        if(i===1&&(rear?j===4:j===0))hatch(h,m,f,rear);
        if(i===1&&inner&&rear){
          const u=rear?.72:.28;
          armor(h,m.panel,[f(.02,.78,6),f(.964,.78,6),f(.964,.948,6),f(.02,.948,6)],1.47,.02);
          tube(h,m.edge,[f(u,.1,7),f(u,.53,7),f(u,.91,7)],2.08);
        }
        if(i===1&&rear&&(j===1||j===2)){
          armor(h,m.panel,[f(.049,.03,5),f(.512,.031,5),f(.519,.91,5),f(.043,.91,5)],2,.021);
        }
        if(i===2&&!rear&&j===3){
          armor(h,m.edge,[f(.135,.08,5),f(.933,.08,5),f(.912,.299,5),f(.141,.299,5)],2.14,.02);
        }
      }
    }
  }
  // The widest fold wears a guard rail. Joints fall on the plate seams.
  for(const s of sides)for(let j=0;j<rows.length-1;j++) {
    const at=(k,t)=>{const [x,y,z]=rows[k][2];return [s*(x+3+t),y-1,z];};
    const [a,b]=[at(j,0),at(j+1,0)],pull=(p,q,t)=>p.map((v,i)=>mix(v,q[i],t));
    bar(g,m.edge,pull(a,b,.02),pull(a,b,.98),13,17,2.2,[0,1,0]);
    for(const t of [.14,.86])box(g,m.under,pull(a,b,t),[9,21,13],1.5);
  }
  // Ridge panel and the spine that takes the turret bearing.
  for(let i=0;i<rows.length-1;i++){
    const [a,b]=[rows[i][0],rows[i+1][0]];
    const mirror=([x,y,z])=>[-x,y,z];
    const f=armor(g,m.skin,[mirror(a),a,b,mirror(b)],4.77,.009);
    dressRidge(g,m,f,{rear,j:i});
    if(rear&&i===4||!rear&&i===0) {
      armor(g,m.panel,[f(.017,.01,5),f(.983,.01,5),f(.983,.99,5),f(.017,.99,5)],1.3);
    }
    if(rear&&i===2){
      armor(g,m.panel,[f(.45,.033,5),f(.55,.033,5),f(.976,.996,5),f(.024,.996,5)],1.6);
    }
    for(const s of [.068,.91]){
      tube(g,m.edge,[f(s,.076,6),f(s,.51,6),f(s,.92,6)],2.88);
      if(i>0)cylinder(g,m.under,f(s,.231,7),4.82,8,'y',4.82,10);
    }
  }
}
// Side armor and roof fittings of the driver's cab. The dark core stays
// visible as a gap between the glazed cheeks and the gun sockets.
function cabArmor(h,m) {
  for(const s of sides) {
    const side=group(h,'Cab armor');side.scale.x=s;
    // Flush cheek beside the glazing. It follows the taper of the core.
    const {h:wall,points}=facet(side,'Cab side',[[105,522,532],[90,522,634],[90,786,634],[105,820,532]],[1,0,0]);
    const field=(k,d,mat)=>inset(wall,mat,points.map(([x,y])=>[x*k,y*(1-(1-k)*.36)]),4,1.4,[0,0,d]);
    field(.96,3,m.skin);
    field(.7,6,m.edge);
    for(let i=0;i<5;i++)box(wall,m.under,[0,-88+i*15,9],[55,7,4],1);
    for(const y of [-10,8])box(wall,m.bearing,[0,y,9],[49,3,3],.8);
    // Paired work lamps on a guarded arm below the upper gun.
    const lamp=group(side,'Work lamp',[101,617,645]);
    box(lamp,m.under,[-9,0,-15],[27,34,27],2.4);
    for(const y of [-9,9]) {
      cylinder(lamp,m.bearing,[0,y,3],10,14,'z',10,22);
      cylinder(lamp,m.light,[0,y,10.6],7.6,2,'z',7.2,20);
    }
    box(lamp,m.edge,[0,21,1],[28,5,25],1.4);
    tube(side,m.bearing,[[74,861,452],[74,881,466],[74,874,566],[74,853,584]],3.4,false,8);
  }
  // Crew hatch, periscope and vents break the blank roof.
  box(h,m.edge,[0,866,505],[89,6,88],2);
  box(h,m.redEdge,[0,871,505],[73,7,72],2.4);
  for(const z of [482,528])box(h,m.under,[0,876,z],[42,4,8],1);
  cylinder(h,m.bearing,[0,862,586],15,19,'y',14,24);
  box(h,m.edge,[0,877,588],[27,14,22],2.2);
  box(h,m.window,[0,878,600],[19,7,3],.8);
}

// Layer the hatch onto the same fold as the hull. All three locking
// dogs are carried by the hatch and stand clear of its upper bevel.
function hatch(g,m,f,rear) {
  const door=group(g,rear?'Aft side door':'Fore side door',f(.5,.012,5));
  const local=(u,v,h)=>V(...f(u,v,h)).sub(door.position).toArray();
  const normal=V(...f(.5,.5,1)).sub(V(...f(.5,.5,0)));
  function sheet(mat,from,to,bottom,top,h) {
    armor(door,mat,[[from,bottom],[to,bottom],[to,top],[from,top]].map(([u,v])=>local(u,v,h)),1.6,0,normal);
  }
  sheet(m.under,.03,.965,.017,.832,5.4);
  sheet(m.edge,.042,.95,.02,.821,7.7);
  sheet(rear?m.edge:m.trim,.061,.934,.023,.791,10);
  sheet(m.skin,.082,.916,.029,.766,12);
  if(rear) {
    sheet(m.under,.162,.809,.053,.531,14.4);
    sheet(m.edge,.176,.788,.054,.504,17);
    sheet(m.skin,.221,.75,.062,.462,20);
  } else {
    for(const u of [.265,.5,.735]) {
      bar(door,m.under,local(u,.358,16),local(u,.693,16),23,19,2.03);
      bar(door,m.edge,local(u,.529,23),local(u,.686,23),17,17,1.92);
      bar(door,m.bearing,local(u,.391,26),local(u,.534,26),17,16,1.65);
    }
  }
  for(const u of [.15,.79]) {
    const a=local(u-.095,.016,9),b=local(u+.095,.016,9);
    bar(door,m.bearing,a,b,9,9,1.82);
  }
}

function joint(g,m) {
  const h=group(g,'Flexible sleeve',[0,636,-121]);
  axial(h,m.under,[[-246,163,155,0,10,.608],[-127,195,207,0,4,.68],[132,198,202,0,0,.68],[268,161,176,0,0,.664]],60);
  // Corrugations are real, overlapping sections of bellows.
  for(let j=-6;j<=6;j++) {
    const z=22*j;
    axial(h,j===-6||j===6?m.oxide:m.copper,[[z-8,189,201,0,6,.664],[z-5,197,208,0,7,.667],[z,202,214,0,7,.67],[z+6,197,209,0,7,.664],[z+9,190,201,0,6,.649]],52);
    rivet(h,m,[0,219,z],5.31,'y');
  }
  for(const s of sides) {
    const wall=group(h,'Drive rack',[0,117,0]);
    wall.scale.x=s;
    cylinder(wall,m.under,[197,-1,0],131,124,'x',108,48);
    cylinder(wall,m.bearing,[268,-1,0],95,111,'x',84,39);
    flange(wall,m,[248,-1,0],106,37,'x',m.oxide);
    const rail=[[-172,28],[176,38],[185,-161],[-183,-158]];
    panel(wall,m.bearing,rail,41,4.23,[166,-22,0],[0,Math.PI/2,0]);
    for(const z of [-1,1]) {
      bar(wall,m.oxide,[177,-22,z*66],[169,-16,z*245],26,28,2.47,[0,1,0]);
      bar(wall,m.under,[217,-27,z*46],[203,-57,z*237],28,44,2.13,[0,1,0]);
      strut(wall,m,[179,-68,z*55],[190,-104,z*289],18.4,.32,m.bearing);
      tube(wall,m.gun,[[215,-72,z*97],[227,-87,z*154],[244,-134,z*211],[206,-133,z*285]],9);
    }
    for(let j=0;j<5;j++)box(wall,m.under,[179,0,112+19*j],[25,92,9],1.82);
  }
  box(h,m.under,[0,-196,12],[263,47,513],8);
  for(let i=0;i<9;i++)box(h,m.bearing,[0,-219,-114+i*29],[201,18,16],1.31);
}

// All four front guns are in ball seats, above and below the glacis.

function face(g,m,c) {
  const h=group(g,'Forward casemate');
  // Four staggered ball turrets. The lower pair can depress independently.
  for(const s of sides) {
    const wall=group(h,'Fire control');
    wall.scale.x=s;
    const yaw=c.fire==='split'?.43:.041;
    const pair=group(wall,'Upper socket',[141,718,501]);
    axial(pair,m.edge,[[-113,42,52],[-72,63,63],[-2,62,62],[21,58,58]],36);
    axial(pair,m.bearing,[[-51,62,61],[-7,63,60],[13,62,60],[24,61,60],[33,59,58]],40);
    ballGun(pair,m,[0,0,46],yaw,c.fire==='split'?-.149:0,1.047,true);
    const low=group(wall,'Lower socket',[138,488,522]);
    axial(low,m.under,[[-111,36,48],[-69,46,48],[8,50,47],[21,51,49]],32);
    ballGun(low,m,[0,0,41],yaw*.92,c.fire==='split'?.223:0,1.019,true);
    box(wall,m.under,[158,568,595],[184,21,102],4.63);
    box(wall,m.edge,[157,575,599],[192,17,112],3.12);
    fasteners(wall,m,[96,575,656],[242,575,656],7,3.2);
    // Deep oxide plate under the upper gun, in the sloping front face.
    const bed=[[78,591,666],[247,591,667],[202,736,460],[83,739,457]];
    const f=armor(wall,m.oxide,bed,5,.008);
    armor(wall,m.panel,[f(.043,.076,5),f(.922,.076,5),f(.931,.962,5),f(.038,.968,5)],3,.01);
    for(const t of [.072,.899])rivet(wall,m,f(t,.112,9),2.85);
    const vanes=group(wall,'Bow louvers',[233,549,619],[.39,.64,0]);
    for(let i=0;i<6;i++)box(vanes,m.under,[i*11,0,0],[5,42,7],.8);
    // Triangular cabin glazing rising behind the four guns.
    const glazed=[[-344,809],[-451,825],[-536,789],[-576,716],[-544,697],[-449,711]];
    panel(wall,m.under,glazed,18,2.81,[115,0,0],[0,Math.PI/2,0]);
    panel(wall,m.window,glazed.map(([x,y])=>[-468+(x+468)*.929,759+(y-759)*.893]),15,2.18,[125,0,0],[0,Math.PI/2,0]);
    bar(wall,m.trim,[133,834,456],[204,737,414],9,18,1.74);
    bar(wall,m.under,[134,834,447],[204,737,405],3,18,.88);
  }
  chine(h,m.under,[[227,0,490,831,84,17,18],[418,0,497,862,113,15,24],[528,0,507,855,105,21,29],[603,0,507,847,90,17,25],[640,0,512,792,86,16,36]]);
  chine(h,m.oxide,[[422,0,709,865,107,10,11],[526,0,718,862,99,8,16],[622,0,733,849,87,9,17],[654,0,748,846,78,11,12]]);
  cabArmor(h,m);
  cabDeck(h,m);
  // Long sloped black viewport, with a separate nose guard and entry step.
  const nose=group(h,'Pilot viewport',[0,720,639],[.04,0,0]);
  const guard=group(nose,'Sight guard');guard.scale.x=.89;
  const rim=[[-79,129],[79,129],[79,-56],[72,-108],[-72,-108],[-79,-56]];
  panel(nose,m.panel,rim,39,3.83);
  panel(nose,m.oxide,[[-58,119],[58,119],[55,-103],[-55,-103]],11,1.91,[0,0,22]);
  panel(nose,m.under,[[-49,101],[49,101],[45,-101],[-45,-101]],14,2.01,[0,0,25]);
  panel(nose,m.window,[[-41,91],[41,91],[38,-98],[-38,-98]],9,1.17,[0,0,31]);
  // Armored frame bars split the tall pane. The brow throws a shadow on it.
  for(const y of [33,-29])box(nose,m.under,[0,y,38],[84,6,7],1.2);
  for(const s of sides)bar(nose,m.oxide,[s*49,104,37],[s*46,-101,37],11,13,2);
  box(nose,m.oxide,[0,107,42],[117,14,29],2.4);
  for(const s of sides)box(nose,m.redEdge,[s*72,24,25],[13,171,9],2);
  for(const s of sides)for(let i=0;i<4;i++)box(nose,m.under,[s*72,72-i*13,31],[8,6,3],.7);
  box(nose,m.redEdge,[0,133,0],[62,29,47],5.63);
  for(const s of sides){
    box(nose,m.skin,[s*62,-74,11],[35,85,48],3.71);
    box(nose,m.edge,[s*21,-84,36],[12,56,9],2.24);
    bar(guard,m.bearing,[s*99,-19,32],[s*38,-48,53],7,9,1.44);
    bar(guard,m.edge,[s*97,-19,37],[s*101,-106,51],8,9,1.48);
    bar(guard,m.trim,[s*105,-14,14],[s*103,-29,46],8,9,1.64);
    tube(guard,m.trim,[[s*105,-14,26],[s*101,-18,43],[s*36,-44,56],[0,-55,58]],4.61);
    fasteners(nose,m,[s*70,-22,21],[s*70,102,21],5,3.44);
  }
  bar(guard,m.edge,[0,-56,57],[0,-109,58],9,9,1.3);
  box(nose,m.edge,[0,-117,26],[178,18,82],2.32);
  box(nose,m.bearing,[0,-142,11],[159,32,73],3.31);
  for(let j=-5;j<=5;j++)box(nose,m.edge,[14*j,-137,55],[5,29,41],1.13);
  box(nose,m.under,[0,-166,-39],[151,23,121],3.45);
  return h;
}

function tail(g,m,c) {
  const rear=group(g,'Troop compartment');
  for(const s of sides) {
    const wall=group(rear,'Rear gun');
    wall.scale.x=s;
    const socket=group(wall,'Upper socket',[125,697,-733],[0,Math.PI,0]);
    axial(socket,m.under,[[-94,57,68],[-68,76,74],[8,65,65],[35,60,58]],40);
    ballGun(wall,m,[125,697,-753],Math.PI-(c.fire==='split'?.32:.047),0,.964,true);
    const grille=group(wall,'Rear cooling vanes',[146,598,-854],[.343,Math.PI,0]);
    box(grille,m.edge,[0,0,-8],[59,77,26],3.23);
    vent(grille,m,[0,0,8],51,65,10,[0,0,0],m.bearing);
    for(const x of [14,-14])box(grille,m.skin,[x,0,11],[3,59,4],1.18);
    for(let i=0;i<5;i++)box(wall,m.bearing,[134+i*21,525,-848],[12,27,22],2.07);
    box(wall,m.under,[77,511,-825],[89,32,28],4.26);
  }
  const ramp=group(rear,'Troop access',[0,580,-859],[.393,Math.PI,0]);
  box(ramp,m.under,[0,0,-34],[196,144,82],6.3);
  box(ramp,m.edge,[0,0,6],[178,128,26],3.22);
  box(ramp,m.trim,[0,4,21],[171,112,9],1.91);
  for(const s of sides) {
    const x=s*41;
    cylinder(ramp,m.under,[x,-7,29],5.39,87);
    for(const y of [-39,5,29])box(ramp,m.edge,[x,y,34],[17,14,15],1.86);
    box(ramp,m.under,[s*81,6,26],[3,97,4],.7);
  }
  fasteners(ramp,m,[-69,50,27],[69,50,27],6,2.95);
  box(rear,m.under,[0,458,-653],[257,48,274],7.51);
  for(let j=0;j<6;j++)box(rear,m.bearing,[0,434,-771+j*42],[183,15,23],1.89);
}

// High central ridge over the recoil mechanism. The two roof planes and
// swept side cheeks stop ahead of the gunner's head, leaving the seat open.
function shield(h,m) {
  const roof=group(h,'Cannon hood');
  const stations=[
    [[0,132,-98],[53,107,-102],[81,71,-208],[86,56,-212]],
    [[0,139,-79],[55,113,-72],[95,93,-67],[117,49,-67]],
    [[0,169,-31],[55,134,-30],[101,104,-30],[126,42,-15]],
    [[0,96,66],[42,79,72],[72,67,77],[90,45,62]]
  ];
  for(const s of sides) {
    const side=group(roof,'Hood sheet');side.scale.x=s;
    for(let i=1;i<stations.length;i++) {
      const [a,b]=[stations[i-1],stations[i]];
      const [aa,bb]=[a,b].map(row=>row.map(([x,y,z])=>[x,y-6,z]));
      const n=V(1,1,0);
      for(let k=0;k<3;k++){
        const corners=(a,b)=>[a[k+1],b[k+1],b[k],a[k]];
        armor(side,m.under,corners(aa,bb),1,.001,n);
        const surface=armor(side,i===3?m.panel:i===2?m.edge:m.skin,corners(a,b),3.7,.003,n);
        if(i===1)bar(side,m.bearing,a[k],a[k+1],5,5,1.01);
        if(i===2&&k===2)armor(side,m.panel,[surface(.165,.01,4),surface(.999,.01,4),
          surface(.999,.94,4),surface(.712,.51,4)],1.1,0,n);
      }
      bar(side,m.bearing,a[3],b[3],5.7,9.4,.92);
    }
    const brace=group(side,'Mantlet cheek',[69,0,0],[0,Math.PI/2,0]);
    panel(brace,m.bearing,[[-77,38],[-52,67],[86,48],[78,-7],[-31,-7]],16,1.34);
    for(let i=0;i<7;i++)box(brace,m.edge,[-14+13*i,22,10],[8,39,6],1.37);
    bar(side,m.under,[64,11,-41],[114,51,-44],17,18,1.86);
  }
  tube(h,m.black,[[0,8,94],[0,-36,139],[0,-41,188],[0,-27,218],[0,2,234]],5.5);
}

function battery(g,m,c,heavy=false){
  const saddle=group(g,'Cannon ring',heavy?[0,858,219]:[0,870,237]);
  box(saddle,m.bearing,[0,-5,-79],[201,33,314],6.31);
  for(const s of sides)bar(saddle,m.under,[s*85,7,6],[s*187,-72,-72],19,34,3.74);
  cylinder(saddle,m.under,[0,4,0],97,27);
  cylinder(saddle,m.alloy,[0,17,0],83,21);
  cylinder(saddle,m.skin,[0,52,0],73,62);
  ring(saddle,m.edge,[0,28,0],74,3.46);
  ring(saddle,m.under,[0,73,0],73,3.23);
  const h=group(saddle,'Projectile cannon',[0,82,0],[0,c.turret==='turn'?-.59:0,0]);
  cylinder(h,m.bearing,[0,13,0],71,54);
  for(let j=0;j<34;j++) {
    const fin=group(h,'Cooling plate',[0,0,0],[0,tau*j/34,0]);
    box(fin,m.edge,[0,19,71],[6,41,5],1.07);
  }
  const pivotGroup=group(h,'Cannon on trunnion',[0,28,heavy?78:75],[c.turret==='rise'?-.184:heavy?0:-.014,0,0]);
  pivot(pivotGroup,m,[0,0,0],36,133,m.bearing,1);
  const gun=group(pivotGroup,'Mass driver');
  if(heavy)gun.scale.set(.807,.807,1.026);
  cylinder(gun,m.under,[0,0,72],33,95,'z');
  cylinder(gun,m.bearing,[0,0,139],29,157,'z');
  for(let j=0;j<7;j++) {
    const z=66+j*17;
    cylinder(gun,m.panel,[0,0,z],39,8,'z',39,36);
    ring(gun,m.oxide,[0,0,z+5],35,2.53,'z',28);
  }
  axial(gun,m.panel,[[167,31],[182,45],[191,49],[244,48],[263,43],[279,42]],44);
  for(const z of [207,249])ring(gun,m.oxide,[0,0,z],47,2,'z');
  axial(gun,m.bearing,[[272,34],[287,34],[338,32],[567,23],[602,24],[611,19],[621,15],[631,17],[714,14],[729,13]],50);
  ring(gun,m.black,[0,0,729],11.6,2.08,'z',28);
  cylinder(gun,m.recess,[0,0,730],9,4,'z');
  for(const z of [294,542,577,592,649,692])cylinder(gun,m.alloy,[0,0,z],z<360?36:z<612?25:17,7,'z');
  // Coaxial sight above the breech and its separate lens.
  const sight=group(gun,'Sighting unit',heavy?[0,0,-72]:[0,0,0]);
  box(sight,m.under,[0,46,-9],[63,67,119],6.32);
  cylinder(sight,m.metal,[0,66,32],24,179,'z');
  for(const z of [67,97,119])ring(sight,m.bearing,[0,66,z],24,2.52,'z',23);
  port(sight,m,[0,66,130],18,m.tinted,'z',m.under);
  recoilGear(pivotGroup,m);
  if(heavy){shield(h,m);hoodFittings(h,m);}
  else for(const s of sides) {
    const guard=group(h,'Splinter shield',[s*61,46,14],[0,Math.PI/2,s*.13]);
    const outline=[[-133,-8],[-159,28],[-82,69],[-24,69],[71,45],[104,6],[81,2],[14,17],[-46,18]];
    panel(guard,m.skin,outline,23,2.16);
    panel(guard,m.panel,[[-133,-7],[-155,27],[-82,67],[-8,59],[17,35],[-27,17]],24,1.52);
    panel(guard,m.oxide,[[-142,18],[-83,58],[-28,57],[-106,34]],26,1.52);
    bar(guard,m.edge,[4,28,s*12],[87,12,s*12],6,7,1.19);
    for(const x of [26,48,76])rivet(guard,m,[x,20,s*12],2.31);
  }
  chine(h,m.skin,[[-253,0,-13,16,38,6,9],[-217,0,-26,18,54,8,6],[-158,0,-21,21,48,11,9],
    [-148,0,-21,19,17,6,6],[-78,0,-33,17,17,6,6],[-60,0,-31,17,39,9,10],[0,0,-22,17,59,8,11]]);
  const seat=group(h,'Gunner seat',[0,18,-175]);
  box(seat,m.under,[0,1,0],[65,11,73],2.21);
  box(seat,m.gun,[0,33,-36],[68,76,15],4.02,[-.073,0,0]);
  box(seat,m.skin,[0,35,-47],[76,82,14],2.03,[-.093,0,0]);
  box(seat,m.under,[0,74,-52],[49,17,17],2.21);
  box(h,m.bearing,[0,68,-88],[63,28,39],3.24,[.18,0,0]);
  for(const s of sides) {
    bar(h,m.under,[s*21,-15,-147],[s*28,-41,-96],11,11,1.34);
    box(h,m.under,[s*33,-37,-119],[27,8,53],1.66);
    box(h,m.edge,[s*49,5,-173],[9,13,81],1.33);
  }
  const {helmet}=controls(h,m,c,{position:[0,41,-171],scale:heavy?.20:.23,lean:.274,grip:[149,185,331],knee:[124,-47,225],foot:[143,-322,187],toe:.085},[0,78,-80])||{};
  return {weapon:gun,head:helmet||h};
}
export function atte(g,m,c) {
  republicFinish(tooling(m,0xd5d4ca,0xadaea8,0x464646,.324));
  m.bolt=m.edge;
  m.patch=metal('Grey service panel',0x8f918d,.47,.21,1.2);
  m.webbing=metal('Load webbing',0x776b51,.94,0,.9);
  m.copper=metal('Sleeve ribs',0x75645a,.498,.481,1.181);
  m.light=metal('Lamp glass',0xf0e6c4,.22,.1,.05,0xf6dfae);
  m.light.emissiveIntensity=.7;
  m.redEdge=metal('Cockpit flange',0x812e2c,.419,.35,1.18);
  displayScale(g,walkerMeters);
  const hull=group(g,'AT-TE hull',[0,-226,0]);
  const front=group(hull,'Front hull'),rear=group(hull,'Rear hull');
  for(const [section,rows] of [[rear,stern],[front,bow]]){
    outer(section,m.edge,rows).name=section===rear?'Stern shell':'Bow shell';
    plates(section,m,rows,section===rear);
  }
  joint(hull,m);
  waistLines(hull.getObjectByName('Flexible sleeve'),m);
  rearDeck(rear,m);
  suspension(g,m,c);
  face(front,m,c);
  tail(rear,m,c);
  const parts=battery(front,m,c,true);
  for(const ball of hull.getObjectsByProperty('name','Gimbal'))gunArmor(ball,m);
  working(hull,'Barrel','Projectile cannon');
  return parts;
}
