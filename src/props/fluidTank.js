import {ExtrudeGeometry,Shape,Path,Vector2} from 'three';
import {box,cylinder,group,mesh,panel,ring,sides,tau} from '../model/geometry.js';
import {metal,shaft} from '../machines/hardware.js';
import {curvedPlate,depotMaterials,fastener,indicator,outline,plate,turned,up} from './fabrication.js';
import {transferLine} from './hose.js';

export const tankScale=.52,axisHeight=610;
const framePitch=1280;
const alongX=[0,0,Math.PI/2],forward=[Math.PI/2,0,0];

function truss(mount,m,x) {
  // Extrude the two boundaries together. The four oblique faces of the
  // hexagon protect the shell without filling the gap below the top bars.
  const frame=group(mount,'End frame',[x,0,0]);
  const corner=d=>Array.from({length:6},(_,i)=>{
    const a=tau*i/6,r=d/Math.cos(tau/12);
    return new Vector2(r*Math.cos(a),r*Math.sin(a));
  });
  const blank=new Shape(corner(582));
  blank.holes.push(new Path(corner(529).reverse()));
  const geo=new ExtrudeGeometry(blank,{depth:57,steps:1,bevelThickness:4,bevelSize:4,bevelSegments:2});
  mesh(frame,geo.translate(0,0,-28.5),m.trim,[0,0,0],[0,-tau/4,0]);
  for(let i=0;i<6;i++) {
    const foot=group(frame,'Cradle foot',[0,0,0],[tau*i/6,0,0]);
    box(foot,m.steel,[0,493,0],[62,84,80],5);
    box(foot,m.black,[0,468,0],[83,33,109],4);
    const joint=group(foot,'Brace end',[Math.sign(x)*32,552,0],[0,Math.sign(x)*tau/4,0]);
    panel(joint,m.cap,outline(90,26,14),6,2);
    for(const s of sides)fastener(joint,m,s*66,0,5,8);
    box(joint,m.trim,[0,0,4.8],[76,30,4],1.8);
  }
  for(const s of sides) {
    const cross=group(frame,'Longitudinal tie',[0,0,s*638],[0,s<0?Math.PI:0,0]);
    panel(cross,m.cap,outline(39,50,18),59,4);
    fastener(cross,m,0,0,34,14);
  }
}

function rails(g,m) {
  for(const s of sides) {
    truss(g,m,s*framePitch/2);
    for(const t of sides) {
      const support=group(g,'Stacking rail',[0,0,303*t],[s>0?0:Math.PI,0,0]);
      plate(support,m.trim,684,53,19,588,22,4);
      const contact=s>0?m.rim:m.gasket;
      plate(support,contact,205,45,12,602,16,3);
      for(const q of sides) {
        const end=group(support,'Stacking shoe',[q*544,0,0]);
        plate(end,contact,141,45,12,602,16,3);
        box(end,m.band,[q*11,589,0],[34,20,108],2);
        for(const k of sides) {
          const stud=group(end,'Side bolt',[q*80,589,k*52],[0,k<0?Math.PI:0,0]);
          fastener(stud,m,0,0,0,6);
        }
        const socket=group(support,'Crate seat',[303*q,0,0]);
        plate(socket,m.cap,101,102,26,588,23,3);
        plate(socket,contact,96,96,31,603,14,2.5);
      }
      const cheek=group(g,'Upper brace',[0,0,0],[0,0,s===1?0:Math.PI]);
      // Keep the diagonal members in one tangent plane. The central
      // clamp picks up the load between the two pressure bands.
      const p=[0,279,484*t];
      for(const q of sides)for(const [y,z] of [[532,349],[29,639]])
        shaft(cheek,m.steel,[q*625,y,t*z],p,13,13,14);
      const clamp=group(cheek,'Cross brace',p,[-t*tau/12,0,0]);
      box(clamp,m.trim,[0,0,0],[129,53,59],5);
      box(clamp,m.cap,[0,0,t*31],[114,42,13],3);
      const fast=group(clamp,'Tie plate',[0,0,t*38],[0,t===1?0:Math.PI,0]);
      for(const q of sides)fastener(fast,m,q*39,0,0,7);
      const brace=group(g,'Side rail',[0,s*199,t*542]);
      cylinder(brace,m.steel,[0,0,0],18,1254,'x',18,18);
      for(const q of sides)cylinder(brace,m.trim,[q*575,0,0],23,70,'x',23,16);
    }
  }
}

function strap(g,m,o) {
  const band=group(g,'Tank band',[0,o,0]);
  turned(band,m.black,[[428,-39],[439,-39],[443,-34],[443,34],[439,39],[428,39],[428,-39]],72);
  turned(band,m.steel,[[441,-31],[452,-31],[456,-27],[456,27],[452,31],[441,31],[441,-31]],72);
  for(let i=0;i<12;i++) {
    const fast=group(band,'Band anchor',[0,0,0],[0,tau*(i+.5)/12,0]);
    curvedPlate(fast,m.rim,457,0,0,59,48,5,2);
    fastener(fast,m,0,0,459,8);
  }
}

function shell(g,m) {
  // Positive local Y runs to the service end at negative world X.
  const drum=group(g,'Pressure shell',[0,0,0],alongX);
  const jacket=group(drum,'Tank jacket');
  turned(jacket,m.jacket,[[406,-834],[427,-808],[431,-774],[431,774],[427,808],[406,834]],80);
  for(const s of sides) {
    const end=group(drum,'Spun end',[0,0,0],[s>0?0:Math.PI,0,0]);
    turned(end,m.enamel,[[416,757],[436,770],[433,815],[424,858],[400,905],[361,947],
      [306,983],[262,999],[0.1,999]],80);
    for(const o of [415,735,790]) {
      const r=o===415?434:440;
      turned(end,m.rim,[[r-9,o-8],[r,o-8],[r+3,o-5],[r+3,o+5],[r,o+8],[r-9,o+8]],80);
    }
    turned(end,m.black,[[423,813],[435,814],[430,847],[420,847]],80);
    for(const offset of [206,framePitch/2])strap(drum,m,s*offset);
  }
  for(let i=0;i<8;i++) {
    const a=tau*i/8;
    curvedPlate(drum,m.trim,432,0,a,254,314,17,3);
    curvedPlate(drum,m.blue,442,0,a,221,272,12,3);
    const face=group(drum,'Service panel',[0,0,0],[0,a,0]);
    if(!(i%4)) {
      const sign=i===0?1:-1;
      const unit=group(face,'Gauge housing',[0,0,447],[0,0,sign<0?Math.PI:0]);
      panel(unit,m.steel,outline(103,110,14),26,3);
      panel(unit,m.trim,outline(95,100,12),8,2,[0,0,16]);
      const gauge=group(unit,'Gauge window',[-47,0,21]);
      box(gauge,m.black,[0,0,0],[68,184,11],2);
      indicator(gauge,m,[0,0,7],1.05);
      for(const j of [-1,0,1]) {
        box(unit,m.black,[55,j*50,21],[46,27,6],2);
        for(const s of sides)box(unit,m.rim,[55,j*50+7*s,25],[37,5,7],1,[0,-.29,0]);
      }
    } else for(let j=-2;j<=2;j++)
      curvedPlate(drum,m.black,449,j*32,a,119,14,6,2);
    for(const s of sides)for(const t of sides) {
      const rivet=group(face,'Stud',[0,t*116,0],[0,s*.18,0]);
      fastener(rivet,m,0,0,448,7);
    }
  }
}

// The outlet and cap dock share a common axis and seat depth. Both
// stand outside the circular recess swept by the valve wheel.
export const outlet=[304,-170,42],dock=[304,170,42];

function socket(end,m,seat,blind) {
  const [x,y]=seat;
  const block=group(end,blind?'Cap socket':'Outlet socket',[x,y,0],forward);
  turned(block,m.trim,[[30,-116],[51,-116],[51,-12],[67,-9],[67,1],[57,6],[57,32],
    [52,36],[49,36],[45,41],[32,41],[30,38],[30,-116]],48);
  turned(block,m.steel,[[53,20],[61,22],[61,28],[57,32],[53,32],[53,20]],40);
  turned(block,m.gasket,[[32,40],[46,40],[46,42.2],[32,42.2],[32,40]],48);
  if(blind)cylinder(block,m.black,[0,1,0],31,5,'y',31,32);
  else {
    cylinder(block,m.black,[0,-22,0],31,5,'y',31,32);
    for(let j=-1;j<=1;j++)box(block,m.rim,[0,-17,j*13],[41,4,4],1);
  }
  for(const s of sides)for(const t of sides)
    fastener(group(end,'Port flange',[x+s*44,y+t*44,4]),m,0,0,0,5);
}

function stopper(cap,m) {
  cylinder(cap,m.gasket,[0,0,-10],27,21,'z',28,32);
  cylinder(cap,m.rim,[0,0,3],48,5,'z',49,40);
  cylinder(cap,m.band,[0,0,10],52,13,'z',51,12);
  cylinder(cap,m.trim,[0,0,17],39,3,'z',38,36);
  panel(cap,m.cap,outline(32,10,4),9,1.5,[0,0,22]);
  for(const s of sides) {
    fastener(cap,m,s*21,0,28,5);
    box(cap,m.ceramic,[0,s*45,16],[7,6,1.5],.5);
  }
}

function wheel(rotor,m) {
  cylinder(rotor,m.bearing,[0,0,-6],23,16,'z',23,32);
  cylinder(rotor,m.rim,[0,0,13],51,26,'z',47,36);
  cylinder(rotor,m.trim,[0,0,29],39,8,'z',37,12);
  ring(rotor,m.steel,[0,0,19],185,14,'z',64);
  for(let i=0;i<8;i++) {
    const arm=group(rotor,'Wheel spoke',[0,0,0],[0,0,i*tau/8]);
    panel(arm,m.cap,[[-23,42],[23,42],[13,162],[26,185],[-26,185],[-13,162]],15,3,[0,0,16]);
    panel(arm,m.trim,[[-9,65],[9,65],[4,146],[-4,146]],2,1,[0,0,27]);
    fastener(arm,m,0,54,26,6);
    if(i===0)box(arm,m.band,[0,177,18],[43,35,37],4);
  }
  cylinder(rotor,m.black,[0,0,36],21,7,'z',20,8);
  box(rotor,m.ceramic,[0,0,40],[9,22,2],1);
}

function endcaps(frame,m,line) {
  let cap;
  for(const s of sides) {
    const service=s<0;
    const end=group(frame,service?'Delivery end':'Inspection end',[s*1000,0,0],[0,s*tau/4,0]);
    const shoulder=group(end,'End bezel',[0,0,0],forward);
    turned(shoulder,m.steel,[[219,-9],[266,-9],[266,0],[260,18],[242,18],[234,12],
      [226,12],[219,5],[219,-9]],72);
    cylinder(end,m.black,[0,0,2],230,8,'z',230,64);
    cylinder(end,m.trim,[0,0,6],213,5,'z',213,56);
    for(let i=0;i<16;i++) {
      const a=tau*i/16;
      fastener(end,m,250*Math.cos(a),250*Math.sin(a),18,8);
    }
    if(service) {
      const seat=group(end,'Valve bearing',[0,0,0],forward);
      turned(seat,m.bearing,[[24.5,5],[39,5],[41,21],[39,23],[24.5,23],[24.5,5]],40);
      wheel(group(end,'Valve wheel',[0,0,24]),m);
      socket(end,m,outlet,false);
      socket(end,m,dock,true);
      cap=group(end,'Dust cap',line==='sealed'?outlet:dock);
      stopper(cap,m);
    } else {
      cylinder(end,m.rim,[0,0,20],97,23,'z',92,48);
      cylinder(end,m.cap,[0,0,34],79,15,'z',75,12);
      cylinder(end,m.black,[0,0,44],33,8,'z',32,12);
      for(let i=0;i<10;i++){
        const vane=group(end,'End plate rib',[0,0,0],[0,0,i*tau/10]);
        panel(vane,m.steel,[[-10,87],[10,87],[18,214],[-18,214]],18,3,[0,0,18]);
        fastener(vane,m,0,59,41,7);
      }
    }
  }
  return cap;
}

export function fluidTank(model,m,{line}) {
  depotMaterials(m);
  m.steel=metal('Truss steel',0x596271,.342,.7,1.1);
  m.enamel=metal('Spun end',0x9fa5a8,.408,.38,1.49);
  m.jacket=metal('Pressure vessel',0x333f52,.439,.45,1.31);
  const root=group(model,'Transfer tank');
  root.scale.setScalar(tankScale);
  const frame=group(root,'Tank frame',[0,axisHeight,0]);
  rails(frame,m);
  shell(frame,m);
  const cap=endcaps(frame,m,line);
  if(line==='hose')transferLine(root,m);
  return {head:frame,weapon:cap};
}
