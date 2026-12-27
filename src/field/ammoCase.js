import {box,cylinder,group,panel,sides,surface} from '../model/geometry.js';
import {hinge,inventoryTag,liftMark,rim,screw,slide,tray} from './hardware.js';

const H=352,step=131,corner=52;
const turn=Math.PI/2;

// A continuous strip with a rolled edge. The last straight run ends
// exactly on the split, so each half can travel with its own shell.
// Cross-section lies in XZ at the front, then follows the two bends.
function guard(g,mat,width,outer,straight,start,stop) {
  const r=corner,w=width/2,f=1.58,h=15;
  const profile=[[-w+f,r],[w-f,r],[w,r-f],[w,r-h+f],[w-f,r-h],[-w+f,r-h],[-w,r-h+f],[-w,r-f]];
  const path=[[start,straight,0]];
  for(let i=0;i<=10;i++)path.push([outer-r,straight,i*turn/10]);
  if(stop===undefined){
    for(let i=0;i<=10;i++)path.push([outer-r,-straight,turn+i*turn/10]);
    path.push([start,-straight,Math.PI]);
  }else path.push([outer-r,stop,turn]);
  const strip=surface(g,mat,profile.length,path.length-1,(u,v,i,j)=>{
    const [x,d]=profile[i],[y,z,a]=path[j];
    return [x,y+d*Math.sin(a),z+d*Math.cos(a)];
  },{wrap:true,caps:true});
  const {cut,normal}=strip.geometry.attributes;
  for(const [j,[y,z,a]] of path.entries())for(const [i,[x,d]] of profile.entries()){
    const t=profile.length*j+i;
    cut.setXY(t,w-Math.abs(x),Math.min(Math.abs(y-start)+Math.abs(Math.sin(a))*d,stop===undefined?Infinity:Math.abs(z-stop)));
    // Bias toward the adjacent flat face on both sides of the bevel.
    const across=Math.abs(x)===w?.966:.259;
    const up=(d>r-h/2?1:-1)*Math.sqrt(1-across*across);
    normal.setXYZ(t,Math.sign(x)*across,up*Math.sin(a),up*Math.cos(a));
  }
  return strip;
}

// Constant inset radii on all three planes. A deep lip returns down
// into the bin, leaving a hollow liner and room for the cell rack.
function shell(g,m,cap) {
  const y=cap?H-218:215;
  const curve=[];
  for(let i=0;i<=9;i++){
    const a=i*turn/9,r=38.5*Math.sin(a)+.7;
    curve.push([52-38.5*Math.cos(a),616+2*r,266+2*r,r]);
  }
  tray(g,m.cover,[...curve,[y-6,694.4,344.4,39.2],[y-2,693,343,38.5],[y,687,337,36],
    [y,660,310,25],[y-2,656,306,22],[y-6,655,305,21.5],
    [53,655,305,21.5],[42,646,296,17],[38,637,287,14]],10).name=cap?'Top shell':'Lower shell';

  for(let i=-2;i<=2;i++){
    const rib=group(g,cap?'Upper strap':'Lower strap',[i*step,0,0],[Math.PI,0,0]);
    guard(rib,m.frame,17,0,133,-y);
  }
  // Two independent cages stop at the inner hoops. Leave the middle
  // of the lid and the corresponding bottom recess clear.
  for(const z of [-91,0,91])for(const s of sides){
    const rib=group(g,cap?'Cap traverse':'Foot traverse',[0,.61,z],[Math.PI,s*turn,0]);
    guard(rib,m.frame,z===0?15:13,0,308,-y+.61,129);
  }
}

function wrapEnds(g,m,y) {
  for(const s of sides){
    const band=group(g,'End band',[0,y,0],[0,0,-turn*s]);
    guard(band,m.frame,17,360.57,133,262);
  }
}

function fastener(g,lid,m,c,s) {
  const x=s*step*1.5;
  const plate=group(g,'Anchor plate',[x,106,172]);
  box(plate,m.frame,[0,33,.43],[71,80,3.84],1.78);
  box(plate,m.dark,[0,42,3.3],[66,62,3],1.23);
  box(plate,m.cover,[0,41,5.39],[65,54,3],1.25);
  for(const d of sides){
    box(plate,m.edge,[26*d,0,7],[12,23,21],2.33);
    cylinder(plate,m.edge,[26*d,0,13],11,12,'x',11,20);
    screw(plate,m,[23*d,47,6.9],3.8,.72*d);
    liftMark(plate,m.decal,[0,36+d*7,6.9],14);
  }
  cylinder(plate,m.dark,[0,0,13],6,98,'x',6,24);
  cylinder(plate,m.edge,[0,0,13],8,38,'x',8,24);
  const keeper=group(lid,'Keeper',[x,247,172]);
  box(keeper,m.frame,[0,0,2],[66,34,8],2.5);
  for(const d of sides){
    screw(keeper,m,[27*d,10,6.5],3.8,.58*d);
    box(keeper,m.edge,[25*d,0,9],[11,16,18],2.2);
    cylinder(keeper,m.edge,[25*d,0,10],10,11,'x',10,24);
  }
  cylinder(keeper,m.dark,[0,0,10],6,39,'x',6,20);
  const lever=hinge(g,'Case latch',[x,106,185],s===1?'latch_l':'latch_r','x',
    c.lid==='open'?120:0,{open:120,issue:120,secure:0,release:120});
  for(const d of sides){
    panel(lever,m.frame,[[-7,-6],[6,-6],[6,76],[21,86],[23,94],[20,99],
      [7,111],[7,145],[-7,145],[-7,104],[8,93],[-7,83]],10,1.23,[d*41,0,0],[0,-turn,0]);
    cylinder(lever,m.edge,[d*41,0,0],10,13,'x',10,20);
    cylinder(lever,m.edge,[d*41,141,1],9.5,12,'x',9.5,20);
    cylinder(lever,m.edge,[d*41,94,16],11,14,'x',11,20);
    cylinder(lever,m.dark,[d*48,94,16],5,3,'x',5,16);
  }
  box(lever,m.frame,[0,141,12],[89,12,6],1.41);
  box(lever,m.brick,[0,141,15.2],[39,9,.84],.4);
  cylinder(lever,m.dark,[0,94,16],7.4,76,'x',7.4,24).name='Latch handle';
  for(let i=-4;i<=4;i++)cylinder(lever,m.seal,[i*6,94,16],8.41,4.2,'x',8.41,20);
}

function lidAssembly(g,m,c) {
  const shaft=hinge(g,'Ammunition lid',[0,217,-200],'lid','x',
    c.lid==='open'?-107:0,{secure:0,release:0,issue:-107,open:-107});
  const lid=group(shaft,'Case cap',[0,-217,200]);
  const upper=group(lid,'Upper shell',[0,H,0],[Math.PI,0,0]);
  shell(upper,m,true);
  wrapEnds(lid,m,258);
  for(const x of [-196.5,196.5]){
    const pivot=group(g,'Hinge knuckles',[x,217,-200]);
    for(const s of sides){
      box(pivot,m.frame,[s*31,-16,17],[14,55,26],2.27,[-.57,0,0]);
      cylinder(pivot,m.frame,[s*31,0,0],11,14,'x',11,24);
    }
    cylinder(pivot,m.dark,[0,0,0],6,83,'x',6,24);
    box(lid,m.frame,[x,235,-185],[44,49,20],2.26,[.7,0,0]);
    cylinder(lid,m.edge,[x,217,-200],11,44,'x',11,24);
    for(const s of sides){
      const grille=group(lid,'Cooling rib',[x,339,45*s]);
      box(grille,m.frame,[0,0,0],[106,5,66],2.37);
      box(grille,m.dark,[0,2,0],[91,2,52],.93);
      for(let j=-2;j<=2;j++)box(grille,m.cover,[16*j,3,0],[9.5,2,51],.79);
    }
  }
  for(const s of sides) {
    const front=group(lid,'Cap relief',[0,0,14*s],[0,s<0?Math.PI:0,0]);
    box(front,m.frame,[0,294,159],[545,10,10],1.39);
    box(front,m.frame,[0,254,159],[224,32,4],1.49);
    for(const d of sides){
      box(front,m.dark,[d*58,254,161],[90,23,2],.86);
      box(front,m.paint,[d*58,254,162],[85,19,1.5],.62);
      for(let j=-1;j<=1;j++)box(front,m.decal,[d*58+j*18,254,162.84],[11,12,.6],0,[0,0,-.52]);
    }
  }
  for(const d of sides){
    const hatch=group(lid,'Recess trim',[d*64,339.5,0],[-turn,0,0]);
    hatch.scale.x=d;
    panel(hatch,m.dark,[[16,-77],[27,-57],[27,57],[16,77],[19,58],[19,-58]],1.31,.41,[0,0,1.81]);
  }
  box(lid,m.frame,[0,338,0],[546,4,230],1.98);
  for(const d of sides)box(lid,m.cover,[d*66,340,0],[105,3,187],1.25);
  for(const d of sides)for(const side of sides){
    const corner=group(lid,'Shoulder',[296*d,270,side*172],[0,side===1?0:Math.PI,0]);
    corner.scale.x=d*side;
    // Curved return where the little horizontal bumper runs into the top rail.
    const arc=[];
    for(let i=0;i<=9;i++)arc.push([39*Math.sin(turn*i/9)-30,39*Math.cos(turn*i/9)-8]);
    for(let i=9;i>=0;i--)arc.push([31*Math.sin(turn*i/9)-30,31*Math.cos(turn*i/9)-8]);
    panel(corner,m.frame,arc,8,1.12);
  }
  box(lid,m.packing,[0,258,0],[635,112,281],2.39);
  for(let i=-2;i<=2;i++){
    box(lid,m.seal,[i*124,201.33,0],[110,6,229],2.13);
    for(const z of [-81,81])
      box(lid,m.frame,[i*124,198.34,z],[78,1,6],.48);
  }
  return lid;
}

function cellRack(g,m,c) {
  const rack=group(g,'Cell rack');
  box(rack,m.packing,[0,43,0],[640,14,265],2.43);
  for(let i=0;i<6;i++){
    const x=(i-2.5)*124;
    box(rack,m.packing,[x,113,0],[16,152,246],2.27);
    box(rack,m.dark,[x,189,0],[13,4,233],1.52);
    for(const d of sides)
      cylinder(rack,m.edge,[x,191,d*100],3.8,1.34,'y',3.42,12);
  }
  for(const d of sides)box(rack,m.packing,[0,113,125*d],[633,152,18],2.37);
  if(c.contents==='empty')return;
  for(let i=-2;i<=2;i++){
    const take=i===0?116:0;
    const holder=slide(rack,'Supply insert',[i*124,49.94,0],'insert_'+(i+3),'y',0,
      {secure:0,release:0,open:0,issue:take});
    const can=group(holder,'Insert',undefined,[0,turn,0]);
    box(can,m.frame,[0,63,0],[221,126,101],5);
    for(const y of [28,42])box(can,m.paint,[0,y,0],[222,y===28?5:11,102],2.4);
    box(can,m.dark,[0,126,0],[219,4,99],1.98);
    box(can,m.caution,[0,130,0],[215,5,97],2.35);
    for(const d of sides) {
      box(can,m.cover,[d*70,135,0],[74,6,94],2.25);
      box(can,m.cover,[0,135,d*41],[68,6,12],1.85);
    }
    box(can,m.seal,[0,132.4,0],[65,1.3,70],.57);
    cylinder(can,m.edge,[0,137,0],4.55,75,'z',4.55,16);
    const tag=group(can,'Charge plate',[0,138,0],[-turn,0,0]);
    for(const d of sides) {
      box(tag,m.frame,[d*92,0,0],[12,74,2],.93);
      for(const b of sides)screw(tag,m,[d*92,b*30,1],2.62,.5*d+i);
    }
    for(let j=0;j<3;j++)box(tag,m.caution,[53+9*j,0,.12],[5,61,1.1],.45,[0,0,-.13]);
    box(tag,m.dark,[-62,0,.5],[32,55,2],.88);
    for(let j=-2;j<=2;j++)box(tag,j===2?m.brick:m.edge,[-62,j*9,1.71],[21,6,1.5],.67);
  }
}

export function ammoCase(g,m,c) {
  shell(g,m,false);
  wrapEnds(g,m,78);
  wrapEnds(g,m,169);
  rim(g,m.seal,[[214,688,338,36],[217,687,337,36],
    [218,681,331,34],[218,662,312,27],[214,661,311,26]],8);
  const lid=lidAssembly(g,m,c);
  // Narrow secondary grooves follow the three corner belts.
  rim(g,m.frame,[[118,693,343,39],[118,695.6,345.6,40],[121.67,695.6,345.6,40],[122,693,343,39]],10);
  for(const s of sides){
    const front=group(g,'Front apron',[0,0,14*s],[0,s<0?Math.PI:0,0]);
    box(front,m.frame,[0,47,159],[545,10,10],1.44);
    for(const d of sides){
      box(front,m.frame,[65.5*d,83,159],[110,35,5],2.15);
      box(front,m.dark,[65.5*d,83,161],[100,25,2],.91);
      box(front,m.cover,[65.5*d,83,162],[97,20,2],.92);
      for(let i=0;i<2;i++)box(front,m.frame,[65.5*d,143+i*42,158.56],[100,15,3],1.27);
      box(front,m.frame,[d*300,125,158.7],[11,107,7],1.27);
    }
    const end=group(g,'End plate',[s*347,130,0],[0,s*turn,0]);
    for(const d of sides) {
      const shield=group(end,'Stamp',[0,0,0]);shield.scale.x=d;
      panel(shield,m.frame,[[10,-62],[63,-42],[63,69],[10,70]],4,1.49,[0,0,1]);
      panel(shield,m.cover,[[16,-55],[57,-39],[57,64],[16,65]],2,1.18,[0,0,4]);
    }
    fastener(g,lid,m,c,s);
  }
  inventoryTag(g,m,[65.5,83,177.42],.877);
  cellRack(g,m,c);
}
