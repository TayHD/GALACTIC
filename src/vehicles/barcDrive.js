import {axial,bar,port,pivot} from '../machines/hardware.js';
import {box,clamp,cylinder,ellipsoid,group,mix,panel,ring,sides,tau,tube} from '../model/geometry.js';
import {facing,formed} from '../machines/sheet.js';
import {rivet} from './chassis.js';
import {hatchPlate,skinOver,skinPlate,wornBand} from './barcPanels.js';

function stripe(g,mat,shell,start,end,first,last,offset=1.18) {
  const run=typeof first==='function'?first:u=>mix(first,last,u);
  return facing(g,mat,shell,64,start,end,run,offset,Math.ceil(Math.abs(last-first)||32)).rotateX(Math.PI/2);
}

// The lip at the bottom of the duct projects farther forward than the
// brow. Preserve wall thickness across the curled rim and the return.
function mouth(h,m,fore) {
  const r=fore?58:52;
  const reach=fore?91:63;
  const bend=([x,z,y],{j,c})=>{
    const w=clamp(c);
    const t=[0,.04,.24,.66,.97,1,1,.962,.74,.38,.085,0][j];
    return [x,z+reach*t*w*w*(.74+.26*w),y+t*w*(fore?3:6)];
  };
  const d=fore?1:.893;
  const sizes=[[-96,68,64,0,2,.776],[-62,67,64,0,2,.78],[-35,65,64,0,1,.767],
    [-12,64,64,0,1,.749],[-2,63,63,0,1,.749],[1,62,62,0,1,.749],
    [2,59,59,0,1,.764],[1,57,57,0,1,.76],[-4,56.5,56.5,0,1,.774],
    [-17,55,55,0,1,.807],[-33,54,54,0,1,.885],[-54,54,54]];
  const rows=sizes.map(([z,x,y,a,b,p])=>[d*z,d*x,d*y,a,b,p]);
  const cowl=axial(h,m.shell,rows,64,bend,false);
  if(fore)cowl.name='Scoop shell';
  stripe(h,m.trim,cowl,4,7,0,64,.26);
  stripe(h,m.under,cowl,7,11,0,64,.546);
  if(fore)stripe(h,m.oxide,cowl,7,11,-18,18,.973);
  const at=skinOver(cowl),plates=group(h,'Cowl plates');
  if(m.plain&&!fore)stripe(h,m.panel,cowl,0,2,20,44,.72);
  if(!m.plain)for(const [i,[a,b]] of [[4,20],[20,32],[32,44],[44,60]].entries()) {
    skinPlate(plates,m.skin,at,[a,b,.04,1.45],{lift:1.3,gap:.4});
    skinPlate(plates,m.skin,at,[a,b,1.45,3.4],{lift:1.3,gap:.4});
    if(!fore&&i&&i<3)wornBand(plates,m.panel,at,[a,b,.25,1.2],{seed:i+7,rough:.22,lift:1.6});
  }
  cylinder(h,m.black,[0,0,-53*d],r-2,8,'z');
  cylinder(h,m.bearing,[0,0,-46*d],6,20,'z');
  ring(h,m.under,[0,0,-45*d],r-8,4.23,'z');
  const rotor=group(h,'Impeller',[0,0,-39*d]);
  for(let j=0;j<17;j++){
    const blade=group(rotor,'Fan blade',[0,0,0],[0,0,tau*j/17]);
    const tip=r-9;
    panel(blade,m.bearing,[[-1,9],[-4,25],[-15,tip-5],[-13,tip-1],[-2,tip],
      [4,tip-11],[7,15]],2.34,.82,[0,0,0],[0,.604,0]);
  }
  cylinder(rotor,m.under,[0,0,2],22,17,'z',21,36);
  const boss=group(rotor,'Impeller cone',[0,0,4]);
  axial(boss,m.edge,[[-4,21],[6,22],[14,21],[37,12],[41,6],[42,3]],36);
  ring(boss,m.bearing,[0,0,8],21.43,1.54,'z');
  ring(boss,m.under,[0,0,15],20.13,1,'z');
  for(let j=0;j<6;j++)rivet(boss,m,[16*Math.sin(j*tau/6),16*Math.cos(j*tau/6),23],1.61);
  return rotor;
}

function blaster(g,m) {
  const rail=group(g,'Light cannon',[102,142,328]);
  axial(rail,m.under,[[0,4,3],[30,12,5],[91,16,10],[174,18,18],[207,18,15],[226,12,10]]);
  bar(rail,m.bearing,[-49,43,119],[0,2,119],15,25,1.78);
  bar(rail,m.edge,[-41,31,180],[0,7,180],15,28,2.06);
  box(rail,m.bearing,[0,-4,177],[29,24,97],3.66);
  box(rail,m.under,[0,-18,154],[34,17,57],2.4);
  const lower=group(rail,'Return sleeve',[-5,-41,159]);
  cylinder(lower,m.bearing,[0,0,25],9.2,120,'z');
  for(const z of [-19,2,26,34]){
    ring(lower,m.black,[0,0,z],9.1,1.3,'z');
    bar(lower,m.under,[0,0,z],[0,24,z],11,8,1.19);
  }
  ring(lower,m.alloy,[0,0,85],9.3,1.72,'z');
  cylinder(lower,m.black,[0,0,86],7.2,3,'z');
  cylinder(rail,m.under,[0,0,232],11.1,78,'z');
  for(const z of [202,214,226,255]){
    cylinder(rail,m.bearing,[0,0,z],13.1,6,'z');
    ring(rail,m.black,[0,0,z-6],11,1.2,'z');
  }
  const gun=group(rail,'Forward barrel',[0,0,238]);
  axial(gun,m.gun,[[0,7.9],[35,7.9],[101,6.7],[116,8.4],[152,8.47],
    [168,8.03],[168,5.6],[146,5.25]],28,null,false);
  cylinder(gun,m.black,[0,0,156],5.87,3,'z');
  for(let j=0;j<8;j++)ring(gun,m.bearing,[0,0,41+j*7],7.84,1.04,'z',21);
  bar(rail,m.edge,[1,11,250],[-17,54,278],6,8,1.18);
}

function cheek(g,m) {
  const anchor=group(g,'Fin axle',[98,217,522]);
  cylinder(anchor,m.bearing,[-2,0,0],15,107,'x');
  ring(anchor,m.under,[12,0,0],16,3,'x');
  const h=group(anchor,'Steering vane',[43,0,0]);
  // Local X runs aft along the blade. Bend the outer cheek around the
  // hinge while leaving daylight between its aft edge and the intake.
  const profile=[[-108,2],[-99,18],[-73,27],[-10,34],[54,36],[121,32],[157,27],
    [157,-6],[111,-16],[19,-27],[-43,-27],[-96,-17]];
  const form=(x,y,t)=>[x,y,t+6+.123*x-.0071*y*y-.00043*(x-41)**2];
  const blade=(mat,shape,z,w)=>formed(h,mat,shape,w,(x,y,t)=>form(x,y,t+z),undefined,[0,Math.PI/2,0],6);
  blade(m.under,profile,-4,13);
  blade(m.skin,profile,2,8);
  blade(m.trim,profile.map(([x,y])=>[(x-21)*.964+21,(y-4)*.9+4]),6.6,1.74);
  blade(m.skin,profile.map(([x,y])=>[(x-21)*.938+21,(y-4)*.853+4]),7.61,1.54);
  blade(m.panel,[[-99,1],[-93,11],[-49,20],[-42,-20],[-91,-12]],9.15,2);
  blade(m.trim,[[-96,6],[-62,8],[-62,-9],[-93,-6]],10.4,2);
  blade(m.oxide,[[-82,3],[-65,4],[-65,-4],[-82,-3]],11.5,1.41);
  blade(m.edge,[[-6,31],[-2,31],[1,-23],[-3,-23]],9.11,1.57);
  for(const [x,y] of [[-53,13],[-48,-14],[142,22],[139,-4],[4,24],[6,-17]]) {
    const p=form(x,y,9.38);
    rivet(h,m,[p[2],y,-x],2.03,'x');
  }
  for(const z of [-87,-58,-30,31,49]){
    const p=form(-z,0,-6);
    box(h,m.bearing,[p[2],3,z],[13,36,4],1.7);
  }
}

export function barcBow(frame,m) {
  const h=group(frame,'Forward pod');
  const body=axial(h,m.shell,[[331,27,17,0,251,.559],[369,48,33,0,242,.613],
    [412,61,50,0,229,.665],[455,71,63,0,217,.724],[485,74,68,0,211,.755],
    [536,76,70,0,208,.767],[579,73,68,0,207,.779],[622,68,64,0,207,.776],
    [657,63,60,0,205,.782]],64,([x,z,y],{j,c})=>[x,z+(j>0&&j<6?c*22:0),y+clamp(-c)*[24,25,27,21,13,0,0,0,0][j]]);
  const at=skinOver(body),plates=group(h,'Pod plates'),around=[[2,16],[16,26],[26,38],[38,48],[48,62],[62,66]];
  if(m.plain) {
    for(const j of [2,4])stripe(h,m.panel,body,j,j+1,0,64);
    stripe(h,m.edge,body,5,6,26,38,.44);
  } else for(const [i,[a,b]] of around.entries()) {
    for(const [c,d] of [[.02,1.5],[1.5,3.5],[3.5,5.2]])skinPlate(plates,m.skin,at,[a,b,c,d]);
    const flank=i===1||i===3;
    if(flank)hatchPlate(plates,m,at,[a,b,5.2,6.8],[a+2.4,b-2.4,5.5,6.5]);
    else skinPlate(plates,i===2?m.edge:m.skin,at,[a,b,5.2,6.8]);
    skinPlate(plates,m.skin,at,[a,b,6.8,7.98]);
    wornBand(plates,m.panel,at,[a,b,2,3],{seed:i+1});
    wornBand(plates,m.panel,at,[a,b,4,5],{seed:i+9});
  }
  const intake=group(h,'Nose scoop',[0,205,718]);
  mouth(intake,m,true);
  for(const d of sides) {
    const wall=group(h,'Fore stabilizer');
    wall.scale.x=d;
    const nav=group(wall,'Marker lamp',[61,195,679],[0,-.027,.063]);
    ellipsoid(nav,m.edge,[0,0,0],[7,8,28]);
    ellipsoid(nav,m.trim,[2,0,0],[6,6,24]);
    box(nav,m.bearing,[4,0,23],[6,8,6],1.5);
    box(nav,m.amber,[5,0,26],[4,4,3],.67);
    cheek(wall,m);
    blaster(wall,m);
  }
  return h;
}

function nacelle(g,m) {
  const pod=group(g,'Rear compressor',[172,316,-327]);
  const shell=axial(pod,m.shell,[[-307,11,12,0,8],[-280,27,29,0,7],[-201,47,48,0,4,.87],
    [-146,56,54,0,4,.811],[-86,61,58,0,2,.776],[-70,59,56,0,2,.78]],64);
  const at=skinOver(shell),plates=group(pod,'Nacelle plates');
  if(!m.plain)for(const [a,b] of [[2,17],[17,32],[32,47],[47,62],[62,66]]) {
    skinPlate(plates,m.skin,at,[a,b,.6,2]);
    if(a===32)hatchPlate(plates,m,at,[a,b,2,4.4],[a+3,b-3,2.5,3.7]);
    else skinPlate(plates,m.skin,at,[a,b,2,4.4]);
  }
  mouth(pod,m,false);
  cylinder(pod,m.under,[0,8,-294],21,39,'z',16);
  port(pod,m,[0,8,-313],19,m.black,'-z',m.bearing);
  cylinder(pod,m.under,[64,0,-109],14,46,'x');
  ring(pod,m.edge,[64,0,-109],15,3,'x');
  const fin=group(pod,'Vector fin',[82,0,-109]);
  const profile=[[-96,-38],[-84,2],[-79,35],[-58,41],[10,43],
    [78,42],[187,37],[224,32],[235,24],[231,10],[205,-12],[33,-37],[-75,-43]];
  const plate=(mat,coords,z,t)=>formed(fin,mat,coords,t,(x,y,n)=>{
    const curve=.001192*Math.max(0,x-9)**2+.0049*y*y;
    return [x,y,z+n-curve];
  },undefined,[0,Math.PI/2,0],8);
  plate(m.under,profile,-4,10).name='Vane substrate';
  plate(m.skin,profile,3,9);
  plate(m.trim,profile.map(([x,y])=>[x*.961+2,y*.93]),7.64,1.84);
  plate(m.skin,profile.map(([x,y])=>[x*.945+3,y*.871]),8.7,1.65);
  plate(m.panel,[[-29,2],[123,2],[123,22],[112,22],[112,11],[-29,11]],9.66,2.2);
  for(const x of [-42,144,153])plate(m.under,[[x,-9],[x+4,-9],[x+4,18],[x,18]],9.7,2);
  for(const x of [-68,76,171]){
    const p=10-.001192*Math.max(0,x-9)**2;
    rivet(fin,m,[p,0,-x],2.49,'x');
  }
  const base=group(pod,'Aft cradle',[22,80,-128]);
  bar(base,m.bearing,[0,-38,0],[0,0,0],20,34,1.95);
  pivot(base,m,[0,0,0],19,29,m.bearing,0);
  const gun=group(base,'Rear blaster',[0,0,0],[.055,0,0]);
  axial(gun,m.under,[[-222,1.31],[-208,7.1],[-171,11],[-42,18],[-14,19],[9,18.4],[20,16]],30);
  ring(gun,m.bearing,[0,0,-16],18.9,1.69,'z');
  cylinder(gun,m.edge,[0,0,27],13,39,'z',11);
  const tube=group(gun,'Rear barrel',[0,0,29]);
  axial(tube,m.gun,[[0,7.67],[39,6.54],[70,5.53],[72,7.09],[95,6.78],
    [95,4.18],[78,4.08]],24,null,false);
  cylinder(tube,m.black,[0,0,84],4.67,2,'z');
  for(let i=0;i<6;i++)ring(tube,m.bearing,[0,0,23+6*i],6.31,1.05,'z',24);
  const sight=group(gun,'Ranging scope',[15,32,9]);
  bar(sight,m.bearing,[-9,-24,-8],[-3,0,2],9,9,1.59);
  cylinder(sight,m.under,[0,0,-9],9,81,'z');
  ring(sight,m.edge,[0,0,25],9,1.29,'z');
  port(sight,m,[0,0,32],8.6,m.window,'z',m.bearing);
  return gun;
}

export function barcStern(frame,m) {
  const tail=group(frame,'Rear fairing');
  // The slanted cut fits the seat instead of carrying a second straight
  // backing plate. Sweep the oxide band around the curved shoulder.
  const hull=axial(tail,m.shell,[[-844,4,3,0,291],[-825,24,19,0,300],
    [-771,51,48,0,313,.89],[-708,69,69,0,322,.85],[-606,82,95,0,329,.83],
    [-526,87,108,0,335,.77],[-483,87,115,0,336,.745],
    [-463,88,116,0,337,.735],[-430,86,116,0,335,.704],
    [-391,82,105,0,327,.66],[-357,73,97,0,314,.632],[-301,64,54,0,268,.737],
    [-276,51,32,0,249,.835]],64,([x,z,y],{c,j})=>[x,z+(j>8?clamp(-c)*-39:j>3?c*41:0),y]);
  stripe(tail,m.black,hull,0,2,5,59,.86);
  stripe(tail,m.trim,hull,0,1,0,64,1.3);
  const at=skinOver(hull),plates=group(tail,'Fairing plates');
  if(m.plain)for(const j of [5,7])stripe(tail,m.panel,hull,j,j+1,0,64);
  else for(const [i,[a,b]] of [[2,16],[16,26],[26,38],[38,48],[48,62],[62,66]].entries()) {
    const flank=i===1||i===3,rows=[2,3.35,4.8,6.5,9];
    for(let j=0;j<4;j++) {
      const cell=[a,b,rows[j],rows[j+1]];
      if(flank&&j===1)hatchPlate(plates,m,at,cell,[a+2.2,b-2.2,3.65,4.5]);
      else skinPlate(plates,m.skin,at,cell);
    }
    if(!flank&&i!==2)skinPlate(plates,m.skin,at,[a,b,10,11.95]);
    wornBand(plates,m.panel,at,[a,b,5,6],{seed:i+3});
    wornBand(plates,m.panel,at,[a,b,7,8],{seed:i+13,rough:.16});
  }
  stripe(tail,m.under,hull,9,10,6,58,.95);
  for(const s of sides){
    const side=group(tail,'Rear vector pod');side.scale.x=s;
    const trim=s>0?16:48;
    for(const [c,d] of [[2.05,3.3],[3.4,4.7]])stripe(tail,m.panel,hull,c<3?2:4,c<3?3:5,trim+(s>0?-1.5:.4),trim+(s>0?-.4:1.5),2.35);
    bar(side,m.edge,[51,277,-542],[179,292,-469],52,111,5.41,[0,1,0]);
    bar(side,m.under,[67,301,-370],[164,302,-426],31,41,3.74);
    tube(side,m.bearing,[[68,310,-357],[99,319,-386],[103,345,-415],[148,351,-473]],5.23);
    cylinder(side,m.under,[111,287,-454],16,29,'x');
    cylinder(side,m.edge,[117,295,-403],17,57,'z');
    nacelle(side,m);
  }
}
