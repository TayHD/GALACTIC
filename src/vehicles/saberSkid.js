import {box,cylinder,group,mix,ring,sides,surface,tube} from '../model/geometry.js';
import {bar,port,vent} from '../machines/hardware.js';
import {formed} from '../machines/sheet.js';
import {fasteners,flange,rivet} from './chassis.js';

// Each plate is described in plan. The upper face follows the same
// incline as the runner below, including the chamfer toward the outside.
export function deckPlate(g,mat,points,y,t=3) {
  const height=typeof y==='function'?y:()=>y;
  return formed(g,mat,points,t,(x,z,h)=>[x,z,h-height(x,z)],undefined,[Math.PI/2,0,0],2);
}

// Stations list the inner and outer chines, the two shoulders, the
// crown and edge heights, then the sole. The outer face falls away much
// farther than the inside. The leading section has almost no freeboard.
function shell(g,mat,rows) {
  const body=surface(g,mat,8,rows.length-1,(u,v,i,j)=>{
    const [z,a,b,c,d,y,h,f]=rows[j];
    const near=Math.max(f+10,y-(b-a)*.34);
    const [x,t]=[[c,y],[d,h],[d,f+8],[d-8,f],[a+7,f],[a,f+7],[a,near],[b,y]][i];
    return [x,t,z];
  },{wrap:true,caps:true,reverse:true});
  body.geometry=body.geometry.toNonIndexed();
  body.geometry.computeVertexNormals();
  return body;
}

function forefoot(g,m) {
  const bow=group(g,'Forward wedge');
  const pan=group(bow,'Runner prow');
  shell(pan,m.panel,[[307,252,324,470,624,114,71,2],[319,253,325,470,628,114,71,2],
    [455,260,332,468,590,114,64,3],[593,271,329,441,543,89,47,4],
    [622,274,327,436,532,83,44,4]]);
  shell(pan,m.oxide,[[621,276,329,434,530,81,42,6],[632,278,328,432,526,79,41,6]]);
  shell(pan,m.panel,[[630,275,326,435,529,82,43,5],[807,293,316,413,450,54,27,7],
    [834.5,298,315,410,437,49,24,8]]);
  const y=(x,z)=>116-.184*(z-455);
  deckPlate(bow,m.trim,[[332,455],[468,455],[438,592],[433,621],[329,621],[331,589]],y);
  deckPlate(bow,m.skin,[[340,464],[460,464],[427,612],[337,612]],(x,z)=>y(x,z)+1.9,2);
  deckPlate(bow,m.trim,[[324,313],[467,313],[468,452],[332,452]],115.7);
  deckPlate(bow,m.skin,[[325,320],[461,320],[460,444],[336,444]],117.4,1.8);
  deckPlate(bow,m.trim,[[471,456],[572,456],[520,585],[446,600]],
    (x,z)=>116.4-.262*(z-455)-.41*(x-468));
  deckPlate(bow,m.warning,[[472,464],[562,467],[554,481],[470,478]],
    (x,z)=>118.2-.262*(z-455)-.41*(x-468),2);
  // The narrow toe is a separate wear plate forward of the cross seam.
  deckPlate(bow,m.skin,[[332,640],[427,640],[405,824],[322,824]],
    (x,z)=>82-.162*(z-640),3);
  const cap=group(bow,'Nose bumper',[364,26,834.5]);
  box(cap,m.oxide,[0,0,-1],[112,26,1.7],.88);
  fasteners(cap,m,[-47,0,1],[47,0,1],6,2.17);
  for(const z of [395,541]) {
    const mount=group(bow,'Runner latch',[399,z>455?y(399,z)+1:118,z],[z>455?.182:0,0,0]);
    box(mount,m.edge,[0,1,0],[47,4,41],1.38);
    box(mount,m.trim,[0,3,0],[42,4,37],1.53);
    tube(mount,m.bearing,[[-11,4,-11],[-11,12,-7],[0,15,6],[11,12,-7],[11,4,-11]],2.71);
    for(const d of sides)rivet(mount,m,[d*16,5,12],2.7,'y');
  }
  bar(bow,m.oxide,[294,10,804],[275,8,620],6,8,1);
  fasteners(bow,m,[338,117,322],[343,117,442],5,2.14,'y');
}

function channel(g,m) {
  const inset=group(g,'Runner channel');
  shell(inset,m.skin,[[-131,246,302,451,503,115,94,1],[-92,247,302,451,502,115,94,1],
    [305,252,324,467,502,114,94,2],[316,253,324,467,502,114,94,2]]);
  const face=group(inset,'Service couplers',[503,52,95],[0,Math.PI/2,0]);
  box(face,m.under,[0,0,-6],[451,88,16],2.71);
  for(const x of [-194,-91,8,111,188]){
    box(face,m.edge,[x,-1,5],[10,81,11],2.02);
    for(const y of [-26,29])rivet(face,m,[x,y,11],2.91);
  }
  for(const x of [-157,-128,-49,39,95,124,156])port(face,m,[x,-2,3],12,m.bearing);
  const h=group(inset,'Power conduit',[601,44,94]);
  cylinder(h,m.bearing,[0,0,0],15.7,472,'z');
  for(const [z,len] of [[-181,104],[50,99],[187,86]]){
    cylinder(h,m.under,[0,0,z],19.7,len,'z',19.7,28);
    for(const d of sides){
      cylinder(h,m.edge,[0,0,z+d*(len*.5-6)],20.3,6,'z');
      ring(h,m.black,[0,0,z+d*(len*.5-13)],20.4,1.82,'z');
    }
    fasteners(h,m,[19,1,z-21],[19,1,z+21],4,2.31,'x');
  }
  for(const z of [-91,141]){
    cylinder(h,m.edge,[0,0,z],21.5,15,'z');
    box(h,m.bearing,[-49,2,z],[98,16,11],2.37);
  }
  tube(inset,m.under,[[529,81,-133],[496,91,-103],[496,91,286],[528,73,323]],4);
  bar(inset,m.edge,[454,117,-103],[465,116,299],6,6,1,[0,1,0]);
  deckPlate(inset,m.trim,[[373,-91],[437,-91],[450,303],[387,303]],115.9);
  deckPlate(inset,m.skin,[[316,-102],[366,-102],[380,301],[327,301]],115.6);
  fasteners(inset,m,[430,118,-89],[441,118,294],9,1.91,'y');
}

function stern(g,m) {
  const tail=group(g,'Aft skid');
  shell(tail,m.panel,[[-703,246,307,468,626,118,70,1],[-675,247,308,469,631,119,70,0],
    [-135,246,302,451,631,116,71,0],[-117,246,302,451,625,116,70,1]]);
  shell(tail,m.oxide,[[-732,258,319,460,617,105,61,6],[-699,256,321,459,617,109,66,5]]);
  shell(group(tail,'Stern cap'),m.skin,[[-834.5,309,348,454,524,81,46,15],[-782,263,325,460,595,99,60,9],
    [-729,249,310,463,624,116,69,3]]);
  const top=(x,z)=>117.74-.005*(z+117);
  const outer=(x,z)=>top(x,z)-.261*(x-451+(z+135)*.033);
  deckPlate(tail,m.trim,[[314,-679],[464,-679],[451,-138],[309,-138]],top);
  deckPlate(tail,m.skin,[[326,-665],[452,-665],[441,-148],[321,-148]],(x,z)=>top(x,z)+2.5,3);
  deckPlate(tail,m.trim,[[469,-676],[616,-676],[614,-148],[452,-148]],outer,3.5);
  deckPlate(tail,m.skin,[[478,-663],[606,-663],[602,-160],[458,-160]],(x,z)=>outer(x,z)+2.89);
  // The raised aft skirt slopes back down ahead of the exhaust vanes.
  const cowl=group(tail,'Drive cowl');
  shell(cowl,m.panel,[[-661,348,392,524,611,125,80,43],
    [-576,345,397,557,621,164,109,41],[-206,346,396,558,621,164,109,41],
    [-141,358,401,535,619,121,78,49]]);
  deckPlate(cowl,m.oxide,[[399,-570],[552,-570],[552,-212],[399,-212]],164.6);
  deckPlate(cowl,m.panel,[[404,-562],[547,-562],[547,-218],[404,-218]],166.4);
  const service=group(tail,'Side access panel',[477,43,-365]);
  box(service,m.under,[0,118,0],[201,8,246],3);
  box(service,m.edge,[0,122,0],[192,7,235],2.8);
  box(service,m.skin,[0,126,0],[176,5,223],1.92);
  for(const z of [-96,96]){
    box(service,m.under,[-62,128,z],[37,4,12],.92);
    fasteners(service,m,[-29,129,z],[79,129,z],5,2.61,'y');
  }
  for(let j=0;j<5;j++)box(service,m.bearing,[9,130,24+j*9],[117,5,4],1.12);
  box(service,m.oxide,[0,92,0],[181,48,238],3.6);
  const ventFace=group(service,'Side cooler',[150,53,0],[0,Math.PI/2,0]);
  box(ventFace,m.oxide,[0,0,-11],[229,45,22],2);
  vent(ventFace,m,[0,0,0],219,38,6,undefined,m.bearing);
  for(const x of [-102,102])box(ventFace,m.edge,[x,2,-5],[9,46,17],1.48);
  const aft=group(tail,'Exhaust slots',[401,45,-834],[0,Math.PI,0]);
  box(aft,m.under,[0,-2,-1],[143,51,5],2.02);
  vent(aft,m,[0,0,2],134,43,6);
  for(const x of [-51,-17,17,51]) {
    const vane=group(aft,'Exhaust vane',[x,0,0]);
    box(vane,m.panel,[0,1,-6],[12,69,27],1.88);
    box(vane,m.panel,[0,43,-32],[12,8,59],1.63,[.317,0,0]);
    rivet(vane,m,[0,-21,8],2.24);
  }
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
  // Parting strips at the two ends of the lower service recess.
  for(const [z,a,b] of [[-120,457,620],[311,474,616]]) {
    const button=group(h,'Service cap',[0,0,z]);
    bar(button,m.oxide,[a,112,0],[b,69,0],8,11,1.32);
    for(const d of [.12,.86])rivet(button,m,[mix(a,b,d),mix(114,71,d),0],3,'y');
  }
  return h;
}
