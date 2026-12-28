import {box,cylinder,group,mix,ring,sides,surface,tube} from '../model/geometry.js';
import {bar,port,vent} from '../machines/hardware.js';
import {formed} from '../machines/sheet.js';
import {facet,sheet} from './turboPlate.js';
import {armorPlate,cell,hingeLine,rubbedEdge} from './saberFit.js';
import {runnerDress} from './saberDress.js';
import {fasteners,flange,rivet} from './chassis.js';

// Each plate is described in plan. The upper face follows the same
// incline as the runner below, including the chamfer toward the outside.
export function deckPlate(g,mat,points,y,t=3) {
  const height=typeof y==='function'?y:()=>y;
  return formed(g,mat,points,t,(x,z,h)=>[x,z,h-height(x,z)],undefined,[Math.PI/2,0,0],2);
}

// A runner section is five flat faces around a dark core. Each station
// lists z, inner edge, crown edge, outer edge, crown, shoulder and sole.
// The faces are separate plates, so every fold is a real open seam.
function core(g,mat,rows,inset=8) {
  const last=rows.length-1;
  const body=surface(g,mat,5,last,(u,v,i,j)=>{
    const [z,a,c,d,t,h,f]=rows[j],k=inset;
    const [x,y]=[[c-k*.6,t-k],[d-k,h-k*.5],[d-k,f+1],[a+k,f+1],[a+k,t-k]][i];
    return [x,y,z+(j===0?k*.5:j===last?-k*.5:0)];
  },{wrap:true,caps:true,reverse:rows[0][0]<rows[last][0]});
  body.geometry=body.geometry.toNonIndexed();
  body.geometry.computeVertexNormals();
  return body;
}
// `cuts` lists openings for each stretch as {crown, slope, skirt}, given as
// [kind, [u0, u1, v0, v1], n]. U runs outward and V along the runner.
function plated(g,m,name,rows,{crown=m.skin,slope=m.skin,skirt=m.line,rail=m.low,lip=true,thick=6,ends=[true,true],cuts=[]}={}) {
  const h=group(g,name);
  core(h,m.under,rows);
  for(let i=0;i<rows.length-1;i++) {
    const [p,q]=[rows[i],rows[i+1]],open=cuts[i]??{};
    const [z,a,c,d,t,y,f]=p,[Z,A,C,D,T,Y,F]=q,mid=[(a+d)/2,(t+f)/2,(z+Z)/2];
    // Red skirts lose their paint along the upper edge and the corners.
    const worn=(corners,out,w,k)=>rubbedEdge(h,m,corners,out,{w,seed:i*7+k+Math.round(Math.abs(z))%23});
    if(skirt===m.line){worn([[D,Y,Z],[d,y,z],[d,f,z],[D,F,Z]],[1,0,0],6,1);worn([[a,t,z],[A,T,Z],[A,F,Z],[a,f,z]],[-1,0,0],5,2);}
    if(slope===m.line){worn([[d,y,z],[D,Y,Z],[C,T,Z],[c,t,z]],[1,1,0],5,3);worn([[C,T,Z],[c,t,z],[d,y,z],[D,Y,Z]],[1,1,0],4,4);}
    if(crown===m.line)worn([[A,T,Z],[C,T,Z],[c,t,z],[a,t,z]],[0,1,0],5,5);
    const plate=(corners,mat,list=[])=>armorPlate(group(h,'Plate'),m,mat,corners,mid,{depth:thick,face:1,cuts:list.map(([kind,at,n])=>[kind,cell(corners,at),n])});
    plate([[a,t,z],[c,t,z],[C,T,Z],[A,T,Z]],crown,open.crown);
    plate([[c,t,z],[d,y,z],[D,Y,Z],[C,T,Z]],slope,open.slope);
    // The impact skirt is a stack of two rails with a shadow between them.
    const s=mix(f,y,.34),S=mix(F,Y,.34);
    if(lip) {
      plate([[d,s+1,z],[D,S+1,Z],[D,Y,Z],[d,y,z]],skirt,open.skirt);
      plate([[d-4,f,z],[D-4,F,Z],[D-4,S-1.5,Z],[d-4,s-1.5,z]],rail);
    } else plate([[d,f,z],[D,F,Z],[D,Y,Z],[d,y,z]],skirt,open.skirt);
    plate([[a,f,z],[A,F,Z],[A,T,Z],[a,t,z]],skirt);
  }
  for(const [k,row,s] of [[0,rows[0],rows[0][0]>rows.at(-1)[0]?1:-1],[1,rows.at(-1),rows[0][0]>rows.at(-1)[0]?-1:1]]) {
    if(!ends[k])continue;
    const [z,a,c,d,t,y,f]=row;
    const points=[[a,f],[d,f],[d,y],[c,t],[a,t]].map(([x,v])=>[x+(x===a?3:-3),v+(v===f?2:-2)]);
    sheet(group(h,'End plate',[0,0,z-s*2],[0,s<0?Math.PI:0,0]),skirt,s<0?points.map(([x,v])=>[-x,v]).reverse():points,[],4,1,undefined,undefined,false);
  }
  return h;
}

function forefoot(g,m) {
  const bow=group(g,'Forward wedge');
  // The outside edge runs straight, turns once and tapers to a blunt toe.
  const at=z=>{const u=(z-398)/(834.5-398);return [z,mix(256,298,u),mix(467,408,u),mix(627,437,u),mix(114,53,u),mix(70,33,u),mix(2,5,u)];};
  const foot=group(bow,'Runner prow');
  plated(foot,m,'Wedge shoulder',[[313,253,467,627,115,70,2],at(398),at(602)],{cuts:[
    {},{crown:[['tow',[.50,.80,.14,.36]],['hatch',[.16,.84,.5,.88]]],slope:[['doors',[.2,.8,.16,.62]]]}]});
  plated(foot,m,'Wedge toe',[at(609),at(778)],{slope:m.line,cuts:[{crown:[['tow',[.34,.70,.60,.86]]]}]});
  plated(foot,m,'Toe cap',[at(782),at(834.5)],{crown:m.line,slope:m.line});
  runnerDress(g,m,at);
  return bow;
}

function channel(g,m) {
  const bay=group(g,'Runner channel');
  // The roof overhangs an open bay. A sill carries the wedge and the pod.
  plated(bay,m,'Channel roof',[[309,251,466,540,115,95,83],[-126,246,452,540,115,95,83]],{lip:false,ends:[false,false],skirt:m.line,slope:m.line,
    cuts:[{crown:[['hatch',[.3,.86,.08,.34]],['vent',[.3,.86,.62,.84],8]]}]});
  box(bay,m.under,[366,43,92],[236,82,437],2);
  box(bay,m.under,[430,8,92],[236,13,437],2);
  box(bay,m.low,[549,8,92],[9,15,432],1.6);
  const face=group(bay,'Bay radiator',[486,49,92],[0,Math.PI/2,0]);
  box(face,m.black,[0,0,-3],[424,66,6]);
  for(let i=0;i<25;i++)box(face,m.bearing,[-198+i*16.5,0,4],[5,59,11],.8);
  for(const x of [-211,-70,70,211]){
    box(face,m.edge,[x,0,9],[13,70,17],1.6);
    box(face,m.trim,[x,24,18],[8,12,3],.8);
  }
  for(const y of [-33,33])box(face,m.edge,[0,y,7],[424,7,15],1.2);
  // One stout damper crosses the bay. Its pins sit in forged brackets.
  const h=group(bay,'Power conduit',[601,44,94]);
  cylinder(h,m.metal,[0,0,40],12.5,390,'z',12.5,28);
  cylinder(h,m.under,[0,0,-92],20,252,'z',20,32);
  cylinder(h,m.skin,[0,0,-104],21.5,143,'z',21.5,32);
  for(const z of [-207,-180,-29,28,204])cylinder(h,m.bearing,[0,0,z],z===28?24:23,z===28?17:9,'z',z===28?22:23,32);
  cylinder(h,m.edge,[0,0,175],18,52,'z',18,28);
  for(const z of [-213,218]) {
    box(h,m.edge,[-23,0,z],[65,37,18],2.2);
    cylinder(h,m.bearing,[0,0,z],17,23,'z',17,24);
    box(h,m.under,[-55,-6,z],[29,50,25],2);
  }
  tube(bay,m.black,[[505,24,-118],[549,24,-70],[552,22,80],[507,24,301]],6,false,8);
}

// The lift drive is a five sided housing on the runner. Air enters under
// its hood and leaves through a separate block behind an open joint.
function drivePod(tail,m) {
  const pod=group(tail,'Drive cowl');
  const row=(z,t=166)=>[z,342,552,629,t,98,32];
  plated(pod,m,'Pod housing',[row(-196),row(-588)],{thick:7,skirt:m.line,lip:false,ends:[false,true],cuts:[{
    crown:[['vent',[.16,.84,.08,.3],9],['hatch',[.16,.84,.42,.86]]],slope:[['vent',[.2,.8,.12,.3],5],['vent',[.2,.8,.4,.58],5],['vent',[.2,.8,.68,.86],5]],
    skirt:[['vent',[.28,.72,.24,.78],4]]}]});
  // Hood cheeks close the wedge between the louvers and the first plate.
  const front=[[346,113,-148],[622,72,-148],[622,97,-168],[551,164,-196],[346,164,-196]];
  const mouth=group(pod,'Drive intake');
  surface(mouth,m.black,5,1,(u,v,i,j)=>{
    const [x,y,z]=front[i];
    return [x,y-(j?6:0),z-(j?60:5)];
  },{wrap:true,caps:true,reverse:true});
  const lean=Math.atan2(48,50);
  const louver=group(mouth,'Intake louvers',[448,137,-168],[-lean,0,0]);
  for(let i=0;i<6;i++)box(louver,m.bearing,[0,-29+i*11.6,5],[191,4,13],.9,[.42,0,0]);
  for(const x of [-97,0,97])box(louver,m.edge,[x,0,6],[9,70,16],1.4);
  bar(mouth,m.panel,[343,166,-197],[555,166,-197],13,12,1.8,[0,1,0]);
  bar(mouth,m.panel,[552,166,-197],[629,98,-170],13,12,1.8,[0,0,1]);
  bar(mouth,m.panel,[343,112,-147],[343,164,-194],13,12,1.8,[1,0,0]);
  bar(mouth,m.panel,[629,98,-170],[629,56,-141],12,13,1.8,[1,0,0]);
  bar(mouth,m.panel,[343,112,-144],[629,70,-140],12,13,1.8,[0,0,1]);
  const cheek=(points,out,mat)=>{
    const {h,points:edge}=facet(pod,'Hood cheek',points,out);
    sheet(h,mat,edge,[],6,.8,[0,0,-3],undefined,false);
  };
  cheek([[629,33,-141],[629,33,-197],[629,98,-197],[629,98,-169]],[1,0,0],m.panel);
  cheek([[629,98,-169],[629,98,-197],[553,165,-197],[554,164,-195]],[1,1,0],m.skin);
  cheek([[342,33,-141],[342,33,-197],[342,166,-197],[342,112,-147]],[-1,0,0],m.panel);
  // Grips and a hinge line for the long service cover.
  const service=group(tail,'Side access panel',[477,43,-365]);
  hingeLine(service,m,[-116,124.6,-196],[-116,124.6,190],14,2.4);
  for(const z of [-150,-20,110])tube(service,m.rubbed,[[60,123.5,z-12],[60,129,z-8],[60,129,z+8],[60,123.5,z+12]],1.8,false,7,3);
}

function exhaust(tail,m) {
  // Nothing covers the coupling ring in the gap ahead of this block.
  for(const [x,y,r] of [[430,94,43],[548,68,29]]) {
    cylinder(tail,m.bearing,[x,y,-600],r,42,'z',r,32);
    for(const z of [-593,-608])ring(tail,m.edge,[x,y,z],r+1,3.5,'z',32);
  }
  const cap=group(tail,'Stern cap');
  plated(cap,m,'Exhaust block',[[-614,252,497,628,147,82,3],[-690,254,490,625,142,79,4],[-834.5,309,452,524,77,43,15]],
    {thick:7,crown:m.skin,slope:m.line,skirt:m.line,cuts:[{crown:[['hatch',[.1,.46,.14,.86]],['vent',[.56,.9,.14,.86],7]],slope:[['vent',[.12,.88,.2,.8],3]]},{}]});
  const aft=group(tail,'Exhaust slots',[391,47,-834],[0,Math.PI,0]);
  box(aft,m.black,[0,-3,-3],[127,43,9],1.6);
  for(let i=0;i<5;i++)box(aft,m.scorch??m.bearing,[0,-18+i*8,1],[121,3,8],.7,[-.4,0,0]);
  // Four stiff vanes stand off the sloping back and run over its edge.
  const fall=Math.atan2(65,144.5);
  for(const x of [-54,-18,18,54]) {
    const vane=group(aft,'Exhaust vane',[x,0,0]);
    box(vane,m.edge,[0,2,0],[9,60,13],1.7);
    box(vane,m.edge,[0,55,-44],[9,17,104],1.7,[fall,0,0]);
  }
}

function stern(g,m) {
  const tail=group(g,'Aft skid');
  // A dark sled ties the open joints together below the armor.
  plated(tail,m,'Pod sill',[[-120,246,451,629,116,68,0],[-590,246,470,629,118,68,0]],{crown:m.edge,slope:m.line,lip:true});
  box(tail,m.under,[437,40,-603],[352,72,38],3);
  drivePod(tail,m);
  exhaust(tail,m);
  // The underside of the wedge stays clear of the coil rims.
  for(const [z,r] of [[-545,101],[-97,77],[199,83],[498,62]]){
    const foot=group(g,'Lift coil',[388,13+r*.134,z],[-Math.PI,0,0]);
    const pad=flange(foot,m,[0,0,0],r,13,'y',m.bearing,12);
    port(pad,m,[0,0,10],.62*r,m.black,'z',m.under);
    ring(pad,m.metal,[0,0,r*.176],r*.45,3.6,'z',32);
    const y=foot.position.y-(z>305?4:z>0?1:0);
    cylinder(foot,m.under,[0,y-2,0],r,7,'y',r*.95,40);
    ring(foot,m.bearing,[0,y-1,0],.87*r,3.37);
    ring(foot,m.edge,[0,y-1.4,0],.67*r,2.34);
    cylinder(foot,m.black,[0,y,0],.58*r,6,'y',.55*r,36);
    for(const d of sides)for(let i=0;i<4;i++){
      const a=(i+.5)*Math.PI/4;
      rivet(foot,m,[d*r*.739*Math.sin(a),y+1.32,r*.739*Math.cos(a)],2.61,'y',m.bearing);
    }
  }
  for(const z of [-338,54,357]){
    const seal=group(g,'Belly seal',[384,z<0?0:z<150?1:3,z],[Math.PI,0,0]);
    box(seal,m.oxide,[0,0,0],[178,5,79],1.9);
    box(seal,m.bearing,[0,2,0],[159,3,61],1.33);
    vent(seal,m,[0,4,0],121,48,6,[-Math.PI/2,0,0],m.under);
  }
}

export function saberSkid(g,m,s) {
  const h=group(g,'Runner');
  h.scale.x=s;
  forefoot(h,m);
  channel(h,m);
  stern(h,m);
  return h;
}
