import {CubicBezierCurve3,CurvePath,TubeGeometry,Vector3} from 'three';
import {box,cylinder,group,mesh,panel,ring,sides,tau} from '../model/geometry.js';
import {metal} from '../machines/hardware.js';
import {hinge,inventoryTag,screw,slide,tray,turned} from './hardware.js';

const turn=Math.PI/2;
const up=[-turn,0,0];

function shell(g,m) {
  // Independent shells around an inset radiator, with actual air
  // spaces between the vertical rails and a second layer of fins.
  tray(g,m.frame,[[0,698,370,7],[4,711,383,8],[10,720,392,8],[107,720,392,8],
    [112,717,389,7],[122,717,389,7]]).name='Generator skirt';
  tray(g,m.paint,[[265,711,383,8],[270,720,392,8],[389,720,392,8],
    [396,708,380,7]]).name='Power housing';
  box(g,m.dark,[0,194,0],[654,163,322],2.48);
  for(let j=0;j<13;j++){
    tray(g,j%2?m.frame:m.bearing,[[124+j*11,669,339,7],[126+j*11,677,347,8],
      [129+j*11,677,347,8],[131+j*11,669,339,7]],3);
  }
  for(const s of sides){
    const flank=group(g,'Cooling bank',[0,0,s*181],[0,s<0?Math.PI:0,0]);
    for(let j=0;j<12;j++){
      const x=(j-5.5)*59;
      const rib=group(flank,'Side fin',[x,193,0]);
      box(rib,m.edge,[0,0,-6],[30,148,28],2.38);
      box(rib,m.cover,[0,0,7],[23,143,8],1.94);
      for(const y of [-48,48])box(rib,m.frame,[0,y,11],[17,4,1.58],.56);
    }
    const end=group(g,'End radiator',[351*s,0,0],[0,s*turn,0]);
    for(let j=0;j<8;j++)
      box(end,m.edge,[(j-3.5)*48,193,-7],[24,148,22],2.3).name='End fin';
    // Pressed metal bands at the lips of both shells.
    for(const y of [83,292]){
      box(flank,m.frame,[0,y,14],[674,37,6],2.35);
      box(flank,m.dark,[0,y,17],[649,28,4],1.89);
      for(let j=0;j<8;j++){
        box(flank,m.edge,[(j-3.5)*93,y,19],[8,33,5],1.93);
        box(flank,m.frame,[(j-3.5)*93,y,21],[4,21,2],.62);
      }
      for(let j=0;j<7;j++){
        box(flank,m.bearing,[(j-3)*93,y+6,19],[75,6,4],.95);
        box(flank,m.frame,[(j-3)*93,y-7,19],[75,6,3],.92);
      }
    }
    box(flank,m.cover,[0,40,15],[634,8,3],.78);
    for(const d of sides){
      const foot=group(flank,'Power skid',[d*320,25,0]);
      box(foot,m.cover,[0,0,13],[47,32,13],2.49);
      screw(foot,m,[0,0,20],7,.21);
      for(const y of [67,318,372])screw(end,m,[d*149,y,9.4],6.44,s*d*2);
    }
    inventoryTag(flank,m,[212,351,16.47],1.85);
    for(const d of sides) {
      box(flank,m.frame,[d*305,345,16],[13,64,6],2.33);
      for(const y of [325,366])screw(flank,m,[d*305,y,19.12],4.5,.54);
    }
    box(g,m.cover,[0,396,s*161],[622,7,23],2.09);
    box(g,m.dark,[0,399.5,s*161],[584,3,11],.8);
  }
  for(let j=0;j<3;j++){
    const port=group(g,'Cell monitor',[-236+66*j,351,195]);
    cylinder(port,m.frame,[0,0,3],24,9,'z',24,28);
    cylinder(port,m.edge,[0,0,10],20.5,9,'z',20,28);
    cylinder(port,m.dark,[0,0,15],14,4,'z',14,28);
    cylinder(port,j?m.brass:m.redLamp,[0,0,17],7.4,2.75,'z',8.21,24);
    for(let i=0;i<6;i++) {
      const a=i*tau/6;
      cylinder(port,m.dark,[17.5*Math.sin(a),17.5*Math.cos(a),14.8],1.78,1.35,'z',1.88,8);
    }
  }
}

function grips(g,m,c) {
  for(const s of sides){
    const mount=group(g,'Generator end',[388*s,342,0]);
    mount.scale.x=s;
    const loop=hinge(mount,'Carry grip',[0,0,0],s>0?'right':'left','z',
      c.handles==='out'?0:-90,{rest:-90,carry:0});
    for(const d of sides){
      const base=group(mount,'Trunnion',[0,0,d*86]);
      box(base,m.frame,[-27,0,d*24],[12,65,46],2.4);
      box(base,m.frame,[-9,0,d*26],[46,36,20],2.38);
      cylinder(base,m.bearing,[1,0,d*27],20,26,'z',20,28);
      cylinder(base,m.edge,[0,0,d*15],10,69,'z',10,28);
      cylinder(base,m.dark,[0,0,d*50],11.7,6,'z',11,6);
      const arm=group(loop,'Handle link',[0,0,d*86],[turn,0,0]);
      turned(arm,m.edge,[[-12,12],[-12,17],[-9,20],[9,20],[12,17],[12,12]],28,true);
      box(arm,m.cover,[34,0,0],[39,21,27],2.4);
      cylinder(arm,m.edge,[55,0,0],21,24,'y',21,24);
      cylinder(arm,m.frame,[55,14*d,0],12,7,'y',12,8);
    }
    cylinder(loop,m.frame,[55,0,0],14,175,'z',14,24).name='End handle';
    cylinder(loop,m.seal,[55,0,0],15,140,'z',15,24);
    for(const j of [-4,-3,3,4])cylinder(loop,m.edge,[55,0,j*15],15.7,3.4,'z',15.7,24);
  }
}

function readout(g,m){
  const mount=group(g,'Gauge',[198,396,0]);
  tray(mount,m.dark,[[-2,149,152,6],[4,149,152,6],[12,144,147,5],[16,138,140,4]]);
  box(mount,m.edge,[0,17,0],[138,3,140],1.22).name='Gauge bezel';
  box(mount,m.glassFace,[0,18,0],[129,3,131],1.41);
  const display=group(mount,'Charge indicator',[0,20,0],up);
  for(const x of [-23,5]){
    for(const s of sides){
      box(display,m.lcd,[x+s*9,0,0],[4,28,1],.46);
      box(display,m.lcd,[x,14*s,0],[19,4,1],.46);
    }
  }
  box(display,m.lcd,[-44,0,0],[4,31,1],.45);
  box(display,m.lcd,[-47,13,0],[8,4,1],.46);
  for(const s of sides)ring(display,m.lcd,[38+7*s,-8*s,0],4.05,1.56,'z',17);
  box(display,m.lcd,[38,0,0],[3,33,1],.46,[0,0,-.59]);
  for(let i=0;i<9;i++)box(display,i===0?m.caution:m.lcd,[(i-4)*11,-38,0],[7.5,5,1],.39);
  for(let i=0;i<3;i++)box(display,m.frame,[(i-1)*36,39,0],[28,4,1],.4);
  for(const x of [-47,48])for(const z of [-99,99]){
    const lock=group(mount,'Service screw',[x,0,z],up);
    screw(lock,m,[0,0,0],7,1.14*x);
  }
}

function terminal(g,m) {
  const tower=group(g,'Terminal',[-183,396,0]);
  const skirt=group(tower,'Socket dome',undefined,[0,tau/16,0]);
  turned(skirt,m.dark,[[-1,119],[3,122],[6,122],[6,79],[12,76],[52,50],[59,49]],8);
  // The game version leaves alternating facets open. Expose the
  // inner socket and its stacked rings between the four cover plates.
  for(let i=0;i<4;i++){
    const guard=group(tower,'Dome facet',undefined,[0,(2*i+1)*tau/8,0]);
    panel(guard,m.frame,[[-45,7],[45,7],[19,57],[-19,57]],4,1.21,undefined,
      undefined,(x,y,z)=>[x,y,110.96-(y-7)*1.276+z]);
    ring(tower,m.bearing,[0,15+i*9,0],76.5-i*5.9,3.24,'y',40);
  }
  turned(tower,m.dark,[[50,48],[54,51],[62,51],[66,47],[70,45]],48);
  for(let i=0;i<8;i++){
    const rib=group(tower,'Dome rib',undefined,[0,(i+.5)*tau/8,0]);
    panel(rib,m.cover,[[47,6],[122,6],[119,11],[52,59],[47,59]],12,1.94,undefined,[0,-turn,0]);
  }
  cylinder(tower,m.cover,[0,91,0],44,62,'y',44,48);
  cylinder(tower,m.bearing,[0,120,0],45,8,'y',45,48);
  cylinder(tower,m.edge,[0,124,0],42,4,'y',40,48).name='Socket crown';
  cylinder(tower,m.frame,[0,126,0],34,1.38,'y',34,48);
  for(let i=0;i<4;i++){
    const a=tau*(i+.5)/4;
    const bolt=group(tower,'Crown stud',[26*Math.sin(a),126.63,26*Math.cos(a)],up);
    screw(bolt,m,[0,0,0],3.83,a);
  }
  const port=group(tower,'Feed port',[0,95,0],[turn,0,0]);
  turned(port,m.dark,[[28,26],[38,28],[51,28],[54,26],[54,19],[51,18],[38,18]],36,true);
  turned(port,m.edge,[[49,27],[51,28],[57,28],[60,26],[60,20],[57,18],[52,18]],36,true);
  cylinder(port,m.seal,[0,44,0],18,5,'y',18,32);
  for(let i=0;i<3;i++){
    const a=i*tau/3;
    cylinder(port,m.brass,[10*Math.sin(a),49,10*Math.cos(a)],3.54,8,'y',3.03,16);
  }
  const duct=group(g,'Control duct',[0,396,0]);
  cylinder(duct,m.frame,[-15,0,0],15,308,'x',15,28);
  for(const x of [-76,68,107])cylinder(duct,m.cover,[x,0,0],16.76,9,'x',16.76,26);
}

export function powerUnit(g,m,c){
  m.lcd=metal('Charge gauge',0xadd4de,.268,.125,.1,0x7aa7b1);
  m.glassFace=metal('Recessed glass',0x0f171e,.174,.37,.14);
  m.redLamp=metal('Power indicator',0xb95431,.265,.21,.19,0xff4818);
  m.brass=metal('Terminal brass',0xb09462,.293,.689,.54);
  shell(g,m);
  grips(g,m,c);
  terminal(g,m);
  readout(g,m);
  if(c.lead!=='bare')lead(g,m,c);
}

// One smooth hose. The two end fittings belong to their respective
// joints and the intermediate rings follow arc length along the curve.
function lead(g,m,c) {
  const carrier=slide(g,'Lead coupler',[-183,491,60],'plug','z',c.lead==='free'?98:0,
    {connect:0,release:98,route:0});
  const socket=group(carrier,'Cable assembly',[183,-491,-60]);
  const start=group(socket,'Cable ferrule',[-183,491,60],[turn,0,0]);
  cylinder(start,m.seal,[0,-2,0],16.6,7.6,'y',16.6,36);
  turned(start,m.dark,[[.17,25],[3,26],[29,26],[42,22],[67,20]],42);
  turned(start,m.bearing,[[.17,23],[.17,28],[4,30],[16,30],[20,28],[20,25],[2,25],[2,23]],42,true);
  for(let i=0;i<4;i++)ring(start,i===0?m.caution:m.frame,[0,25+9*i,0],25-i,1.87,'y',28);
  for(let i=0;i<6;i++)ring(start,m.seal,[0,67+5*i,0],18.72,1.74,'y',28);
  const path=new CurvePath();
  let old=new Vector3(-183,491,120);
  const bend=(a,b,c)=>{
    const next=new Vector3(...c);
    path.add(new CubicBezierCurve3(old,new Vector3(...a),new Vector3(...b),next));
    old=next;
  };
  bend([-183,491,247],[-245,402,320],[-245,231,320]);
  bend([-245,101,320],[-200,19,431],[-91,19,481]);
  bend([18,19,531],[103,19,497],[159,19,465]);
  bend([208,19,437],[244,32,432],[292,32,432]);
  const cable=group(socket,'Output hose');
  // Raised corrugations keep the far cable readable in silhouette.
  // Preserve the radius of the crests where they touch the ground and
  // use the same frame on both sides of the texture seam.
  const steps=432,n=20,profile=new TubeGeometry(path,steps,19,n,false);
  const {position,normal}=profile.attributes;
  const radial=new Vector3();
  for(let j=0;j<=steps;j++){
    const angle=tau*j/6;
    const inset=.67*(1-Math.cos(angle));
    const slope=.67*Math.sin(angle)*tau*steps/(6*path.getLength());
    for(let i=0;i<=n;i++){
      const k=j*(n+1)+i;
      radial.fromBufferAttribute(normal,k);
      position.setXYZ(k,position.getX(k)-radial.x*inset,
        position.getY(k)-radial.y*inset,position.getZ(k)-radial.z*inset);
      radial.addScaledVector(profile.tangents[j],slope).normalize();
      normal.setXYZ(k,radial.x,radial.y,radial.z);
    }
  }
  const hose=mesh(cable,profile,m.seal);
  hose.name='Flexible lead';
  const sections=12;
  cable.userData.flex={
    key:'lead',points:Array.from({length:sections+1},(_,i)=>path.getPointAt(i/sections).toArray()),
    poses:{route:[[8,-11],[9,-14],[10,9]]}
  };
  const end=group(cable,'Free connector',old.toArray(),[0,0,-turn]);
  turned(end,m.seal,[[-8,19],[-1,21],[28,23],[33,25],[38,25]],32);
  for(let i=0;i<=4;i++)ring(end,m.frame,[0,7+i*5,0],21+i*.37,1.11,'y',26);
  turned(end,m.cover,[[33,24],[39,29],[77,29],[80,30],[88,30]],40);
  turned(end,m.dark,[[84,25],[86,32],[97,32],[100,29],[100,16],[94,14],[86,16]],40,true);
  ring(end,m.caution,[0,46,0],28.75,1.75,'y',32);
  for(let i=0;i<12;i++){
    const fin=group(end,'Grip flute',undefined,[0,tau*i/12,0]);
    box(fin,m.frame,[0,65,29],[8,24,3.17],1.35);
  }
  cylinder(end,m.edge,[0,104,0],17,21,'y',16,32);
  cylinder(end,m.dark,[0,115,0],14,2,'y',14,26);
  for(let i=0;i<3;i++){
    const a=tau*i/3;
    cylinder(end,m.brass,[8*Math.sin(a),116,8*Math.cos(a)],3,3,'y',3,16);
  }
}
