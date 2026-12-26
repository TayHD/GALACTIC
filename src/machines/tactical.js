import {formed} from './sheet.js';
import {buildStaff} from './electrostaff.js';
import {handle} from './droidWeapons.js';
import {group,panel,ellipsoid,loft,box,cylinder,ring,tube,sides,surface,V,mix,hose} from '../model/geometry.js';
import {port,linkage,pivot,bar,strut,shaft,axial,vent,barrel,tooling,metal} from './hardware.js';
import {joint} from './b1Limbs.js';

// The horizontal T-series visor is open underneath. Its two ranks of
// segmented lights sit behind the lower lip, separate from the moving chin.
function tSensors(g,m) {
  const h=group(g,'Faceted sensor hood',[0,1049,8],[-.024,.215,.041]);
  const chin=group(h,'Vocabulator',[0,-15,26],[-.118,0,0]);
  loft(chin,m.skin,[[-32,16,13],[-31,27,24],[-28,36,32],[-22,42,38],[-19,43,39],[-17,43,39],
    [-14,44,40],[-6,44,40],[9,42,40],[19,37,36],[27,23,26]],null,48);
  loft(chin,m.black,[[-19,43.21,39.33],[-18.6,43.88,39.98],[-14,44.68,40.65],[-13.5,44.34,40.36]],null,56);
  for(let i=-3;i<=3;i++) box(chin,m.led,[i*3.02,-16.22,40.28-i*i*.088],[1.52,2.61,.84],.22);
  pivot(h,m,[0,-11,-7],20,99,m.edge,1);
  // Swept, octagonal eye bar and its layered outer band
  function lip(g,mat,pos,w,d,b,t,r) {
    const xy=[[-w+r,d],[w-r,d],[w,d-r*1.1],[w,-d+r],[w-r,-d],[-w+r,-d],[-w,-d+r],[-w,d-r*1.1]];
    panel(g,mat,xy,t,b,[0,pos,7],[-Math.PI/2,0,0]);
  }
  lip(h,m.under,-1,87,58,1.6,6,14);
  lip(h,m.edge,3.6,89,60,1,5,14);
  lip(h,m.gun,8.7,91,66,1.64,6,17);
  lip(h,m.alloy,12.3,91,66,.65,1.6,17);
  // Angled lower wings, dark apertures and luminous ribs.
  for(const s of sides) {
    panel(h,m.under,[[57,-12],[81,-12],[90,9],[75,11],[62,6]].map(([x,y])=>[x*s,y]),88,1.27,[0,0,-4]);
    bar(h,m.gun,[s*86,-9,40],[s*81,8,54],8,24,1.2);
    const eye=group(h,'Photoreceptor array',[s*41,2.8,55],[0,s*.066,0]);
    panel(eye,m.black,[[-24,5],[24,5],[22,-4],[15,-12],[-15,-12],[-22,-4]],20,1.68,[0,-1,0]);
    panel(eye,m.pin,[[-19,4],[19,4],[18,-3],[13,-8],[-13,-8],[-18,-3]],1.75,.68,[0,-.7,10.96]);
    box(eye,m.lens,[0,0,12.2],[33.5,12.6,2.44],1.14);
    for(let j=-5;j<=5;j++) {
      const ht=10.6-Math.max(0,Math.abs(j)-3)*2.3;
      box(eye,m.opticGlow,[2.83*j,3-ht/2,13.73],[2.035,ht,1.58],.61);
    }
  }
  loft(h,m.skin,[[11,70,53,0,1,.405],[14,70,53,0,1,.42],[23,68,52,0,1,.436],
    [36,60,47,0,-.5,.45],[46,49,39,0,-1,.451],[49,43,36,0,-1,.45]],null,44);
  const bridge=group(h,'Crown access hatch',[0,16,54],[-.431,0,0]);
  const plate=[[-45,-3],[45,-3],[33,28],[-33,28]];
  panel(bridge,m.edge,plate,3,1.1);
  panel(bridge,m.black,plate.map(([x,y])=>[.94*x,.906*y]),1,.74,[0,0,2.37]);
  for(const s of sides) {
    panel(bridge,m.bearing,[[s*29,1],[s*3,1],[s*3,18],[s*14,18]],1,.33,[0,0,3.22]);
    box(bridge,m.skin,[s*39,13,3],[3.5,31,3],.8,[0,0,s*.327]);
    port(h,m,[s*65,26,-11],6.82,m.under,s===1?'x':'-x');
    for(let k=0;k<3;k++) box(h,m.gun,[s*64,22,-22-k*5],[5.1,11,2],.34,[0,0,s*.33]);
  }
  vent(h,m,[0,25,-50],63,19,4,[.273,Math.PI,0],m.edge);
  return h;
}

function superSensors(g,m) {
  const h=group(g,'Triocular sensor assembly',[0,1032,8],[.045,.192,0]);
  // Shell wraps around and above the recessed eye cluster.
  axial(h,m.edge,[[-55,26,37,0,-3,.54],[-49,43,48,0,0,.54],[-26,52,54,0,0,.6],
    [4,54,54,0,-1,.6],[24,50,52,0,-2,.68],[32,32,38,0,-7,.52]],40);
  const visor=[[-51,0],[-53,18],[-50,34],[-42,47],[-31,58],[31,58],[42,47],[50,34],[53,18],[51,0]];
  const hood=group(h,'Cowl');
  for(const [mat,k,offset] of [[m.skin,1,0],[m.under,.957,1.4]]) {
    surface(hood,mat,visor.length-1,7,(u,v,j)=>{
      const [x,y]=visor[j];
      return [x*k*(.95+.05*v),y*k-2+5*v,(-26+v*(63+20*y/58)+offset)];
    });
  }
  for(let j=1;j<visor.length;j++) {
    const pt=i=>[visor[i][0],visor[i][1]+3,37+20*visor[i][1]/58];
    bar(hood,m.skin,pt(j-1),pt(j),2.54,4,.94);
  }
  panel(h,m.black,[[-49,8],[-47,33],[-29,52],[29,52],[47,33],[49,8],[38,-3],[-38,-3]],18,2.25,[0,1,29]);
  const jaw=group(h,'Mandible');
  loft(jaw,m.skin,[[-54,20,19,0,21,.43],[-52,27,26,0,21,.37],[-39,34,34,0,22,.35],
    [-20,36,38,0,25,.47],[-3,35,34,0,22,.5],[13,17,28,0,17,.51],[29,10,19,0,15,.57]],null,24);
  const beak=[[-27,1],[-19,24],[19,24],[27,1],[17,-20],[-17,-20]];
  panel(jaw,m.under,beak,16,1.85,[0,-32,50],[.29,0,0]);
  panel(jaw,m.black,beak.map(([x,y])=>[x*.837,y*.836]),8,1.6,[0,-32,57],[.266,0,0]);
  axial(jaw,m.gun,[[54,17,24,0,-34,.48],[66,14,24,0,-33,.62],[77,10,10,0,-36,.43],[78,9,8,0,-36,.31]],12);
  for(const s of sides) {
    pivot(h,m,[s*53,11,-6],22,14,m.skin,1);
    pivot(h,m,[s*29,-48,-17],16,30,m.bearing,0);
    panel(h,m.edge,[[s*24,-47],[s*40,-32],[s*48,-31],[s*51,-5],[s*45,8],[s*22,-1]],33,1.2,[0,0,16]);
    vent(h,m,[s*42,-17,34],14,27,6,[0,s*.248,0],m.gun);
    for(let i=0;i<3;i++)tube(h,m.black,[[s*43,-6-i*6,19],[s*45,-16-i*6,1],[s*45,-16-i*6,-24]],1.37);
  }
  for(const [x,y,r] of [[-30,10,11.9],[30,10,11.9],[0,33,12.4]]) {
    const optic=port(h,m,[x,y,42],r,m.amber,'z',m.bearing);
    ring(optic,m.brass,[0,0,r*.366],r*.538,1.1,'z',32);
    ellipsoid(optic,m.amber,[0,0,r*.34],[r*.46,r*.46,r*.132],undefined,24);
    ellipsoid(optic,m.glint,[0,0,r*.448],[r*.33,r*.33,r*.058],undefined,24);
  }
  box(h,m.under,[0,-10,-51],[66,50,12],2.21);
  vent(h,m,[0,-2,-58],56,26,6,[0,Math.PI,0]);
  return h;
}

function core(g,m,superior) {
  const h=group(g,'Neck and clavicles');
  cylinder(h,m.black,[0,966,-9],22,107);
  for(let k=0;k<5;k++) cylinder(h,m.bearing,[0,944+15*k,-9],24,6);
  const width=superior?25:20;
  for(const s of sides) {
    shaft(h,m.under,[s*width,933,15],[s*(width+1),1013,12],6.2);
    shaft(h,m.pin,[s*width,949,15],[s*(width+1),998,13],5.15);
    shaft(h,m.black,[s*width,950,-21],[s*width,1010,-24],6);
  }
  pivot(h,m,[0,999,-10],20,61,m.bearing,0);
  const hip=group(g,'Pelvic cradle',[0,631,0]);
  cylinder(hip,m.bearing,[0,46,0],49,34);
  cylinder(hip,m.black,[0,62,0],44,18);
  if(!superior) {
    cylinder(h,m.edge,[0,977,0],43,8);
    const t=group(g,'Command chassis',[0,803,-5]);
    loft(t,m.edge,[[2,115,71,0,2,.26],[9,119,74,0,2,.26],[68,124,75,0,1,.32],[98,119,71,0,-5,.42],
      [135,103,64,0,-11,.56],[160,88,56,0,-12,.62],[165,78,46,0,-9,.54]],null,40);
    // Raised panels wrap from the lower chest to the back.
    for(const s of sides) {
      const path=[[-75,4],[-79,69],[-68,114],[-43,153],[-30,165],[16,164],[43,151],[64,127],[73,93],[79,53],[77,4]];
      panel(t,m.skin,path,30,1.6,[s*89,0,0],[0,Math.PI/2,0],
        (x,y,z)=>[x,y,z-s*Math.max(0,y-102)*.269]);
      pivot(t,m,[s*122,113,-3],39,38,m.edge,1);
      panel(t,m.skin,[[s*111,5],[s*121,8],[s*120,68],[s*101,75],[s*96,43],[s*14,43],[s*14,11]],8,1.5,[0,0,77]);
      box(t,m.under,[s*112,26,-2],[17,31,148],2.27);
      box(t,m.edge,[s*85,51,80],[13,6,2],.52);
      cylinder(t,m.pin,[s*98,57,83],3.1,2,'z',3.1,12);
    }
    panel(t,m.skin,[[-80,4],[-86,48],[86,48],[80,4]],11,1.6,[0,0,76]);
    box(t,m.under,[0,6,83],[59,15,5],1.24);
    vent(t,m,[0,9,86],52,11,2,undefined,m.alloy);
    panel(t,m.edge,[[-57,0],[-64,98],[-44,158],[44,158],[64,101],[57,0]],17,2.4,[0,0,-73]);
    port(t,m,[0,105,-84],30,m.bearing,'-z',m.under);
    vent(t,m,[0,42,-84],80,43,6,[0,Math.PI,0],m.edge);
    cylinder(t,m.under,[0,-6,0],80,21);
    const belly=group(g,'Abdominal heat sink',[0,736,-8]);
    box(belly,m.under,[0,-11,0],[111,132,86],6);
    for(const y of [-31,11,45])box(belly,m.bearing,[0,y,-3],[145,33,103],5);
    pivot(belly,m,[0,6,-44],19,157,m.edge,0);
    const screen=group(belly,'Fin plate',[0,-9,54],[.198,0,0]);
    box(screen,m.black,[0,0,0],[123,140,18],2);
    for(let j=-3;j<=3;j++) {
      box(screen,m.alloy,[j*18,0,10],[9,142,21],1.25);
      box(screen,m.bearing,[j*18,48,19],[5,13,5],1);
    }
    for(const s of sides)box(screen,m.bearing,[0,s*66,10],[126,15,23],1.35);
    cylinder(hip,m.edge,[0,0,0],55,114,'x',55,36);
    panel(hip,m.skin,[[-49,36],[-24,67],[38,67],[53,33],[53,-33],[32,-54],[-22,-54],[-49,-32]],70,2.2,[0,0,0],[0,Math.PI/2,0]);
  } else {
    const t=group(g,'Command chassis',[0,807,0]);
    pivot(t,m,[0,107,0],36,302,m.alloy,1);
    loft(t,m.under,[[1,85,54,0,2,.42],[21,117,62,0,4,.46],[64,122,66,0,2,.58],
      [108,95,61,0,-3,.56],[136,73,50,0,-5,.5]],null,32);
    box(t,m.bearing,[0,137,0],[103,22,84],3.22);
    for(const s of sides) {
      // The two dark horizontal cutouts are actual gaps in the breast plate.
      const section=[[44,10],[105,18],[126,30],[128,74],[100,110],[67,136],[29,141],[29,85],[40,81],[89,76],[89,65],[44,61]];
      const curve=(x,y,z)=>[x,y,z-.0125*Math.max(0,y-83)**2-.00323*x*x];
      formed(t,m.skin,section.map(([x,y])=>[x*s,y]),56,curve,[0,0,58]);
      formed(t,m.edge,[[46,13],[47,60],[89,66],[126,59],[124,27],[104,19]].map(([x,y])=>[x*s,y]),9,curve,[0,0,85]);
      formed(t,m.black,[[19,-2],[42,1],[43,61],[90,67],[87,76],[32,84],[17,76]].map(([x,y])=>[x*s,y]),23,curve,[0,0,69]);
      box(t,m.alloy,[s*25,143,17],[11,33,63],1.72);
      pivot(t,m,[s*76,22,-23],33,45,m.skin,0);
      box(t,m.edge,[s*65,-22,-5],[22,46,58],2.41);
      bar(t,m.bearing,[s*73,24,36],[s*73,-43,-13],16,27,2.3);
      for(let k=0;k<3;k++)box(t,m.under,[s*72,58+8*k,-59],[54,4,4],.94,[0,-s*.322,0]);
    }
    loft(t,m.skin,[[-8,12,15,0,61,.4],[-6,22,28,0,59,.43],[0,28,34,0,57,.42],
      [74,28,36,0,57,.41],[85,29,35,0,55,.42],[126,32,30,0,32,.36],[145,30,22,0,19,.38]],null,24);
    box(t,m.under,[0,133,49],[37,13,7],.8,[.495,0,0]);
    box(t,m.edge,[0,60,-53],[123,160,31],4);
    port(t,m,[0,64,-74],31,m.under,'-z',m.skin);
    for(const k of [-8,121])box(t,m.bearing,[0,k,-69],[131,12,4],1.17);
    loft(t,m.black,[[-102,38,37],[-92,59,53],[-63,61,66],[-10,67,72],[30,79,66]],null,32);
    for(let k=-2;k<=2;k++)box(t,m.bearing,[k*20,-34,64-k*k*3],[15,110-Math.abs(k)*14,17],1.39,[.17,.13*k,0]);
    for(let k=0;k<3;k++)box(t,m.alloy,[0,-39-21*k,-32],[132,13,62],2.1);
    cylinder(hip,m.black,[0,7,0],30,208,'x');
    loft(hip,m.bearing,[[-36,27,33],[-28,51,41],[18,83,65],[45,68,54],[53,49,46]],null,30);
    formed(hip,m.skin,[[-93,41],[-53,52],[0,37],[53,52],[93,41],[84,23],[28,-26],[0,-39],[-28,-26],[-85,23]],20,
      (x,y,z)=>[x,y,z-.327*Math.abs(x)+y*.15],[0,0,56]);
    formed(hip,m.edge,[[-41,33],[0,26],[41,33],[19,-19],[0,-33],[-19,-19]],7,(x,y,z)=>[x,y,z-.32*Math.abs(x)+y*.144],[0,0,68]);
  }
}

function legs(g,m,s,sup) {
  const h=group(g,s<0?'Right locomotor':'Left locomotor');
  const hip=[s*(sup?99:79),637,-5];
  const knee=[s*(sup?126:99),sup?399:365,32-s*44];
  const ankle=[s*(sup?154:114),sup?74:58,-29-s*56];
  const foot=group(h,'Pedal',ankle,[0,.143*s+.089,0]);
  pivot(h,m,hip,sup?35:42,sup?38:36,m.under,1);
  pivot(h,m,knee,sup?33:31,sup?60:44,m.bearing,2);
  const [upper,len]=linkage(h,'Femur',knee,hip);
  const [lower,n]=linkage(h,'Lower leg',ankle,knee);
  if(!sup) {
    loft(upper,m.edge,[[18,14,19,0,0,.38],[46,19,23,0,-3,.32],[89,23,38,0,-5,.36],
      [178,26,41,0,-7,.4],[len-41,27,40,0,-5,.37],[len-13,24,38,0,-6,.34]],null,24);
    box(upper,m.skin,[s*23,165,-1],[5,155,39],1.4);
    panel(upper,m.skin,[[-38,len+28],[-18,len+50],[25,len+54],[45,len+29],[47,len+9],[29,len+29],[0,len+38],[-24,len+29],[-45,len+2]],56,1.5,[0,0,0],[0,Math.PI/2,0]);
    pivot(upper,m,[0,len,-4],31,54,m.bearing,0);
    for(const s2 of sides)shaft(lower,m.bearing,[s2*11,-9,0],[s2*11,n-25,0],8);
    loft(lower,m.skin,[[22,44,58,0,-6,.36],[29,45,57,0,-7,.36],[64,36,47,0,-7,.4],
      [138,24,35,0,-9,.4],[215,22,30,0,-5,.39],[n-41,22,31,0,1,.34],[n-13,20,25,0,1,.44]],null,32);
    loft(lower,m.under,[[14,39,49,0,-6,.44],[23,42,54,0,-6,.38]],null,24);
    panel(lower,m.edge,[[-9,144],[18,152],[49,204],[51,247],[43,278],[18,282]],46,2.08,[0,0,0],[0,Math.PI/2,0]);
    box(lower,m.edge,[0,96,35],[10,131,9],1.6,[-.169,0,0]);
    shaft(foot,m.bearing,[0,-38,0],[0,51,0],19);
    pivot(foot,m,[0,-14,0],21,52,m.under,1);
    for(const d of sides) {
      const toe=group(foot,d===1?'Toe':'Heel',[0,0,0],[0,d===1?0:Math.PI,0]);
      panel(toe,m.edge,[[0,-14],[-32,-19],[-(d>0?82:48),-46],[-(d>0?84:49),-54],[-15,-54],[4,-29]],d>0?33:51,1.75,[0,0,0],[0,Math.PI/2,0]);
      box(toe,m.under,[0,-55.5,d>0?49:32],[d>0?37:53,5,d>0?73:40],1.3);
    }
    for(const d of sides) {
      panel(foot,m.skin,[[18,-53],[17,-27],[-1,-14],[-17,-31],[-25,-54]],16,1.52,[d*29,0,0],[0,Math.PI/2,0]);
      box(foot,m.under,[d*29,-56,4],[20,4,42],.84);
    }
  } else {
    loft(upper,m.skin,[[13,31,33,0,-4,.45],[44,34,36,0,1,.42],[67,34,39,0,6,.5],[104,25,37,0,8,.47],[154,31,39,0,5,.42],[len-41,36,42,0,-1,.49],[len-11,34,36,0,-3,.5]],null,28);
    const side=group(upper,'Outer thigh plate',[s*29,0,0],[0,s*Math.PI/2,0]);
    const path=[[-32,100],[-34,182],[-10,226],[16,224],[37,183],[37,89],[19,54],[-19,54]];
    panel(side,m.edge,path,9,1.76);
    panel(side,m.skin,path.map(([x,y])=>[x*.886,146+(y-146)*.85]),5,.81,[0,0,5]);
    panel(upper,m.edge,[[-26,79],[0,47],[26,79],[24,149],[0,101],[-24,149]],5,1.28,[0,0,47]);
    bar(upper,m.skin,[-39,len+39,0],[39,len+16,0],11,64,2.15);
    pivot(upper,m,[0,len,0],28,53,m.bearing,0);
    for(const k of sides)shaft(lower,m.black,[k*15,7,0],[k*15,n-17,0],12);
    loft(lower,m.edge,[[15,36,45,0,1,.44],[33,38,47,0,1,.42],[86,29,34,0,2,.44],
      [145,24,29,0,1,.5],[200,24,36,0,-5,.38],[253,31,41,0,-4,.4],[n-55,31,37,0,-3,.41]],null,24);
    box(lower,m.bearing,[0,n-58,0],[59,14,65],2.3);
    panel(lower,m.skin,[[37,263],[-35,263],[-48,227],[-23,179],[27,160],[51,194]],49,2.28,[0,1,0],[0,Math.PI/2,0]);
    panel(lower,m.skin,[[-19,19],[0,38],[19,19],[7,99],[7,153],[-7,153],[-7,99]],5,1.7,[0,0,33],null,(x,y,z)=>[x,y,z+Math.max(0,90-y)*.205]);
    pivot(foot,m,[0,1,0],28,66,m.bearing,1);
    panel(foot,m.skin,[[47,-68],[23,-22],[10,15],[-8,17],[-30,-19],[-108,-42],[-109,-68],[-30,-68],[-19,-47],[9,-54],[11,-68]],52,1.72,[0,0,0],[0,Math.PI/2,0]);
    box(foot,m.edge,[0,-40,68],[59,14,87],2.44,[.272,0,0]);
    for(const k of sides) {
      box(foot,m.under,[0,-70,k===1?70:-31],[59,8,k===1?84:38],1.73);
      pivot(foot,m,[k*27,-40,31],13,11,m.under,1);
    }
  }
}

function digits(g,m,s,pointing) {
  // Palm extends along positive Z. Each finger has three separate links.
  const h=group(g,'Manipulator',[0,0,0]);
  const fist=pointing?m.under:m.edge;
  box(h,fist,[0,0,25],[24,56,51],2.09);
  box(h,m.under,[9*s,0,25],[12,43,37],1.7);
  box(h,m.edge,[14*s,0,26],[4,29,29],.84);
  cylinder(h,m.gun,[15*s,0,27],10,6,'x',10,8);
  for(let i=-1;i<=1;i++) {
    const y=19*i;
    const straight=pointing&&i===1;
    const pts=[[0,y,46],[s*(straight?1:-7),y,74],[s*(straight?2:pointing?-31:-20),y,straight?96:pointing?75:91],
      [s*(straight?3:pointing?-47:-34),y,straight?117:pointing?57:95]];
    for(let j=0;j<3;j++) {
      const end=pts[j+1],start=pts[j];
      const [joint,sz]=linkage(h,'Finger link',start,end,[0,1,0]);
      box(joint,fist,[0,sz*.52,0],[13-j,sz-2,16-2*j],1.32);
      cylinder(h,m.black,start,6.15,15.72,'y',6,12);
      cylinder(h,m.alloy,start,3.52,16.37,'y',3.52,10);
    }
  }
  const thumb=[[-s*6,20,15],[-s*31,24,24],[-s*46,20,40],[-s*47,13,54]];
  for(let j=0;j<3;j++) {
    ellipsoid(h,m.black,thumb[j],[8,8,8],undefined,12);
    bar(h,fist,thumb[j],thumb[j+1],14,13,1.42,[0,1,0]);
  }
  return h;
}
function issueWeapon(g,m,style,wrist) {
  const pistol=style==='pistol';
  const h=group(g,pistol?'Blaster pistol':'Shock staff',wrist,pistol?[.209,-.474,.052]:[.03,-.5,-.12]);
  const grip=group(h,'Grip',[0,0,32],[0,-Math.PI/2,0]);
  handle(grip,m,[0,0,0],1);
  if(pistol) {
    panel(grip,m.stock,[[-12,-45],[11,-45],[22,40],[-9,40]],21,1.72);
    box(grip,m.gun,[30,45,0],[151,37,39],2.03);
    box(grip,m.bearing,[40,69,0],[116,13,34],1.83);
    box(grip,m.black,[60,75,0],[105,6,19],1.15);
    for(const s of sides) {
      box(grip,m.metal,[18,45,s*19],[57,21,6],1.32);
      for(let j=0;j<3;j++)box(grip,m.recess,[62+j*11,45,s*20],[5,17,2],.72);
      cylinder(grip,m.black,[-23,46,s*20],6,3,'z',6,10);
    }
    tube(grip,m.bearing,[[5,-13,0],[39,-13,0],[49,-3,0],[49,32,0]],3.1);
    barrel(grip,m,[100,46,0],81,14,m.gun,1.17).rotation.y=Math.PI/2;
    cylinder(grip,m.gun,[78,76,0],8,78,'x',8,22);
    port(grip,m,[120,76,0],11,m.lens,'x',m.bearing);
  } else {
    const staff=buildStaff(grip,m,false);
    staff.scale.setScalar(.855);
    staff.position.set(1,-163,0);
    staff.rotation.set(.06,.1,-.261);
  }
  return h;
}

function arms(g,m,s,sup,spec) {
  const h=group(g,s<0?'Right arm':'Left arm');
  const side=s===-1;
  const armed=side&&spec.weapon!=='none';
  const aim=!side&&spec.posture==='point';
  const elbowHigh=armed||aim;
  const a=[s*(sup?182:144),916,-8];
  const wrist=aim?[351,939,342]:armed?spec.weapon==='staff'?[-270,747,141]:[-258,777,273]:[s*(sup?206:197),551,54];
  if(!sup && aim)wrist[0]=299;
  const elbow=joint(a,wrist,196,202,[s*.88,elbowHigh?-1.52:-.79,-1.14]);
  const [upper,L]=linkage(h,'Shoulder shell',a,elbow);
  const [lower,N]=linkage(h,'Forearm',elbow,wrist);
  shaft(h,m.black,[s*103,a[1],a[2]],a,21);
  pivot(h,m,a,sup?29:31,sup?40:33,m.bearing,1);
  pivot(h,m,elbow,sup?25:23,sup?43:30,m.under,2);
  if(sup) {
    loft(upper,m.skin,[[-25,7,17,0,1,.77],[-19,20,30,0,0,.82],[-6,26,36],[14,29,38],[49,26,34],[92,19,26],
      [144,15,20],[158,12,18]],null,32);
    box(upper,m.edge,[0,70,-28],[17,62,6],1.7,[.132,0,0]);
    cylinder(upper,m.black,[0,L-33,0],15,59);
    cylinder(lower,m.black,[0,87,0],15,149);
    loft(lower,m.skin,[[28,19,19,0,0,.41],[33,23,24,0,0,.5],[65,20,22,0,0,.4],
      [N-48,17,18,0,0,.394],[N-27,18,18,0,0,.37]],null,24);
    box(lower,m.edge,[0,64,-19],[16,52,9],1.59,[.087,0,0]);
    shaft(lower,m.under,[0,N-45,0],[0,N,0],13);
  } else {
    cylinder(upper,m.under,[0,L*.51,0],12,L);
    loft(upper,m.skin,[[27,14,18,0,0,.33],[41,17,19,0,1,.39],[L-31,11,14,0,0,.41]],null,20);
    box(upper,m.edge,[0,L*.5,15],[11,L*.53,5],1);
    cylinder(lower,m.black,[0,N*.5,0],14,N);
    loft(lower,m.edge,[[21,28,29,0,-1,.79],[31,30,29,0,-1,.83],[N-39,36,39,0,0,.72],
      [N-32,38,40,0,0,.78],[N-25,35,37,0,0,.78]],null,32);
    cylinder(lower,m.under,[0,N-26,0],36,9);
    for(const d of sides)cylinder(lower,m.alloy,[d*27,47,0],12,7,'x',12,24);
  }
  ellipsoid(h,m.black,wrist,[18,18,18],undefined,20);
  if(armed)return issueWeapon(h,m,spec.weapon,wrist);
  const fingers=digits(h,m,s,aim);
  fingers.position.set(...wrist);
  if(aim)fingers.rotation.set(-.074,.43,0);
  else fingers.rotation.set(1.318,0,s*.062);
  return fingers;
}

export function tactical(g,m,spec) {
  const sup=spec.machine==='superTac';
  if(sup)tooling(m,0xd7d6c8,0x8c9079,0x3e454d,.363);
  else tooling(m,0xe0ccac,0x797478,0x544c47,.36);
  m.opticGlow.emissiveIntensity=4.8;
  m.led=metal('Speech light',0xd4f1ff,.22,.19,0,0x60c6ff);
  m.glint=metal('Optical core',0xffe3ae,.22,.32,0,0xffbb42);
  m.glint.emissiveIntensity=3.15;
  core(g,m,sup);
  const head=sup?superSensors(g,m):tSensors(g,m);
  const weapon=arms(g,m,-1,sup,spec);
  arms(g,m,1,sup,spec);
  for(const s of sides)legs(g,m,s,sup);
  return {head,weapon};
}
