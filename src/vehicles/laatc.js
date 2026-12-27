import {group,box,cylinder,ring,loft,tube,sides} from '../model/geometry.js';
import {displayScale} from '../model/vehicleScale.js';
import {bar,shaft,axial,metal,tooling,vent} from '../machines/hardware.js';
import {republicFinish,flange,rivet} from './chassis.js';
import {glazing} from './laatSystems.js';
import {carrierCab} from './laatcCab.js';
import {liftBank} from './laatcWing.js';
import {grab,payload} from './laatcLift.js';
import {shell,seam,skin,panelLine} from './aero.js';

const girder=[
  [-531,76,698,806,.47],[-504,108,677,877,.43],[-389,154,718,1024,.49],
  [-292,165,797,1098,.6],[-49,166,817,1108,.59],[153,156,822,1083,.61],
  [317,136,824,1061,.75],[496,132,817,1038,.74],[666,123,804,1019,.798],
  [772,119,793,1003,.72],[891,114,784,970,.7],[974,107,767,942,.73],
  [1041,87,748,902,.75]
];

function spine(g,m) {
  const beam=group(g,'Load beam');
  const p=shell(beam,m.skin,girder,72);
  seam(beam,m.edge,t=>p(0,.19+.791*t,1),1.68,51);
  for(const l of [.184,.323,.441,.562,.64,.706,.78,.815,.887]) {
    seam(beam,m.under,t=>p(t*Math.PI*2,l,1.14),1.82,62);
    if(l===.64||l===.78) {
      skin(beam,m.edge,(u,v,h)=>p(u*Math.PI*2,l+v*.012,h*4.5),72,4,true);
      for(let k=0;k<24;k++)rivet(beam,m,p(k*Math.PI/12,l+.006,4.63),1.63);
    }
  }
  for(const s of sides) {
    for(const a of [.729,1.356,2.068])seam(beam,m.edge,t=>p(s*a,.477+t*.448,1),1.56,31);
    for(const v of [.537,.667,.8])panelLine(beam,m,p,s*.93,s*1.62,v,v+.088,1.2,1,1.94,'x');
    const h=group(beam,'Longeron');h.scale.x=s;
    const collar=group(h,'Service coupling',[149,825,638]);
    flange(collar,m,[-25,0,0],59,22,'x',m.under);
    cylinder(collar,m.edge,[-7,0,0],33,15,'x',35,32);
    ring(collar,m.bearing,[0,0,0],26,4.1,'x');
    cylinder(collar,m.bearing,[2,0,0],13,8,'x');
    for(let j=0;j<3;j++) {
      const y=797-j*17;
      tube(h,j===2?m.bearing:m.under,[[121,910-j*18,164],[154,881-j*18,268],[159,866-j*21,401],
        [142,847-j*19,503],[137,y+83,561],[137,y+23,591],[129,y,629],[125,y,728],
        [119,y,920],[103,y-14,989],[111,686,1069]],6.42,false,10,4);
      tube(h,m.bearing,[[131,927-j*12,171],[176,948-j*14,214],[163,929-j*15,279],[118,914-j*15,304]],7.9);
    }
    for(const z of [370,467,722,781,889,951]) {
      const high=z<600;
      box(h,m.under,[high?144:117,high?849:784,z],[28,73,12],2.25);
      box(h,m.edge,[high?157:128,high?849:784,z],[6,62,8],1.2);
    }
    box(h,m.bearing,[94,798,317],[29,46,818],3,[.044,0,0]);
    bar(h,m.under,[105,783,629],[105,739,1023],21,19,2.2);
    for(const z of [147,237,361,413,494]) {
      cylinder(h,m.bearing,[134,830,z],18,64,'y');
      ring(h,m.edge,[134,807,z],18,3);
    }
  }
  const rear=group(beam,'Rear heat exchanger',[0,896,-491],[.581,Math.PI,0]);
  box(rear,m.under,[0,0,-38],[204,279,113],11);
  rear.scale.y=.91;
  box(rear,m.edge,[0,0,9],[186,297,32],7.93);
  for(const s of sides) {
    box(rear,m.skin,[s*42,2,26],[79,264,11],3.8);
    vent(rear,m,[s*42,36,33],58,164,15,[0,0,0],m.bearing);
    for(let i=0;i<4;i++)box(rear,m.under,[s*(19+16*i),-83,34],[10,44,5],2.15);
  }
  bar(rear,m.bearing,[0,-139,28],[0,142,28],9,9,2.18);
  box(rear,m.warning,[0,-124,35],[59,11,3],1.1);
  const tail=group(beam,'Tail gimbal',[0,696,-493],[0,Math.PI,0]);
  axial(tail,m.bearing,[[-86,54],[-27,60],[-14,56],[6,47],[16,31],[24,15]],40);
  cylinder(tail,m.black,[0,0,68],6,122,'z');
  cylinder(tail,m.edge,[0,0,146],4,80,'z');
  ring(tail,m.under,[0,0,182],4.2,1.2,'z');
  return beam;
}

function crown(g,m) {
  const dome=group(g,'Dorsal power unit',[0,1176,-280]);
  dome.scale.set(1.084,.86,.847);
  loft(dome,m.under,[[-182,106,177,0,34,.55],[18,111,217,0,4,.55],[42,129,227,0,0,.59]],null,56);
  for(const s of sides) {
    for(let i=0;i<2;i++) {
      const y=i*22;
      tube(dome,m.bearing,[[s*93,34,-159],[s*131,29,-140],[s*154,y-4,-93],[s*155,y-4,83],[s*138,12,134],[s*102,21,178]],10.22);
    }
    axial(dome,m.under,[[-281,22,21,s*65,25],[-197,32,31,s*75,28],[-128,23,27,s*56,26]]);
    ring(dome,m.edge,[s*65,25,-281],21,3.61,'z');
  }
  loft(dome,m.bearing,[[29,163,260,0,2,.58],[47,177,271,0,1,.57],[64,179,269,0,2,.58]],null,64);
  loft(dome,m.skin,[[60,178,267,0,1,.58],[73,181,269,0,1,.58],[94,168,253,0,3,.62],
    [113,142,208,0,7,.69],[118,134,183,0,8,.703]],null,64);
  box(dome,m.under,[0,116,61],[227,14,167],6.9);
  for(let j=0;j<7;j++) {
    box(dome,m.bearing,[0,123,j*22],[202,6,16],1.6);
    box(dome,m.edge,[0,126,j*22-4],[193,5,6],1.17);
  }
  for(const s of sides) {
    const mast=group(dome,'Telemetry mast',[s*104,102,-136]);
    box(mast,m.edge,[0,3,0],[24,22,53],3.1);
    box(mast,m.bearing,[0,13,0],[14,13,48],1.81);
    for(const t of sides){
      const l=t<0?88:61;
      cylinder(mast,m.under,[0,l*.5+15,t*12],4,l,'y',6,14);
      shaft(mast,m.edge,[0,15+l,t*12],[0,28+l,t*12],4,2);
    }
  }
}
export function laatc(root,m,c) {
  republicFinish(tooling(m,0xdad9ce,0xacaeaa,0x49494a,.226));
  m.olive=metal('Carrier cowl',0x7c805a,.489,.352,1);
  m.deck=metal('Anti-slip tread',0x46484a,.661,.281,.76);
  glazing(m);
  const display=.633;
  const frame=group(root,'LAAT/c',[0,c.load==='atte'?83:-152,-412*display]);
  frame.scale.setScalar(display);
  displayScale(root,.01,display,frame.position.toArray());
  const beam=spine(frame,m);
  const cab=carrierCab(frame,m,c);
  crown(frame,m);
  for(const s of sides) {
    const bank=group(frame,'Lifting bank');bank.scale.x=s;
    liftBank(bank,m);
    grab(bank,m,c.load==='open');
  }
  payload(frame,m,c);
  return {head:cab,weapon:beam};
}
