import {b2Arm} from './b2Arms.js';
import {b2Jets} from './b2Flight.js';
import {b2Body,hipCenter} from './b2Body.js';
import {tooling,bar,strut,pivot,linkage,rimmed} from './hardware.js';
import {hull,casting,flank,seat,trace} from './shell.js';
import {facets} from './sheet.js';
import {box,sides,cylinder,ring,tube,loft,group,hose} from '../model/geometry.js';

const thigh=l=>hull([
  [22,29,30,28],[40,33,33,30],[70,36,40,36],[118,41,49,45],[168,45,55,54],
  [212,46,54,58],[l-34,45,50,55],[l-6,44,49,51],[l+18,41,46,47],[l+33,33,36,37],[l+42,18,24,25]],.9);
const greave=d=>hull([
  [16,25,25,24],[34,26,27,25],[66,26,28,25],[98,28,31,29],[122,33,35,46],[150,38,38,57],
  [184,41,41,61],[212,40,42,56],[d-36,36,40,44],[d-20,30,33,33]],.84);

function thighArmor(upper,m,s,l) {
  const form=thigh(l),pin=Math.PI/2;
  loft(upper,m.bearing,[[22,24,17,0,2],[44,22,20,0,2],[l-110,24,28,0,-2],[l-40,25,30,0,-2],[l,22,26]],null,30);
  // Front and rear shells part along the outside. The inner face is open.
  casting(upper,m.skin,form,{a:flank(s,v=>-1.12+.22*Math.sin(Math.PI*v),v=>1.50-.30*v),y:[a=>50+4*Math.cos(a),l+30],nu:28,nv:26,t:8,bevel:2.4,lift:1.6});
  casting(upper,m.skin,form,{a:flank(s,v=>1.60-.30*v,v=>Math.PI+1.05-.2*Math.sin(Math.PI*v)),y:[56,l+33],nu:26,nv:26,t:8,bevel:2.4});
  casting(upper,m.edge,form,{a:flank(s,-1.2,Math.PI+1.1),y:[a=>26+9*Math.abs(Math.cos(a)),a=>40+7*Math.abs(Math.cos(a))],nu:38,nv:2,t:9,bevel:2.2,lift:3});
  casting(upper,m.edge,form,{a:flank(s,-.55,1.11),y:[64,112],nu:18,nv:5,t:5,bevel:1.8,lift:5.4});
  // Hip disk on the outside of the shell, over the end of the axle.
  const hub=group(upper,'Hip cover',form(s*pin,l,-2));
  cylinder(hub,m.under,[0,0,0],38,8,'x',38,40);
  ring(hub,m.edge,[s*3,0,0],33,4,'x',44);
  cylinder(hub,m.bearing,[s*4,0,0],27,4,'x',26,36);
  cylinder(hub,m.edge,[s*6.5,0,0],14,4,'x',12.5,28);
  for(let i=0;i<6;i++){const a=i*Math.PI/3;cylinder(hub,m.metal,[s*6.4,20.5*Math.cos(a),20.5*Math.sin(a)],2.5,2.4,'x',2.5,6);}
  // Rams and a loom on the open inner face, and a pair behind the knee.
  strut(upper,m,[-s*20,34,13],[-s*36,l-36,15],10.5,.44,m.edge);
  strut(upper,m,[-s*20,34,-13],[-s*36,l-36,-17],10.5,.40,m.under);
  hose(upper,m.black,[[-s*24,30,0],[-s*37,90,-2],[-s*41,170,0],[-s*37,l-30,-2]],4.6,5,10);
  for(const y of [.34,.62])box(upper,m.edge,[-s*37,l*y,-1],[7,10,42],2);
  tube(upper,m.under,trace(form,t=>[s*(.62-.2*Math.sin(Math.PI*t)),130+(l-150)*t],1.7,24),1.25);
  for(const [a,y] of [[.95,138],[.95,l-30],[-.45,l-20],[2.2,84],[2.2,l-26]]) {
    const pinned=seat(upper,'Thigh bolt',form,s*a,y,1.6);
    cylinder(pinned,m.under,[0,0,0],3.3,3,'z',3,14);
  }
  const step=seat(upper,'Access latch',form,s*2.3,l*.6,0);
  box(step,m.under,[0,0,0],[24,44,4],1.4);
  for(let i=0;i<3;i++)box(step,m.edge,[0,-12+i*12,2.4],[17,6,3],.9);
}

function shinArmor(shin,m,s,d) {
  const form=greave(d),back=Math.PI;
  strut(shin,m,[0,d-25,-5],[0,12,-8],17,.57,m.under);
  loft(shin,m.bearing,[[10,16,14,0,2],[60,17,17,0,2],[130,18,19,0,-6],[200,21,23,0,-8],[d-34,18,19]],null,26);
  for(const x of sides) {
    strut(shin,m,[x*15,14,-19],[x*23,d-62,-34],8.6,.46,m.edge);
    bar(shin,m.edge,[x*25,-2,2],[x*25,74,2],9,30,2.4);
  }
  // Shin plate, its knee guard and the calf. The calf ends in a hard step.
  casting(shin,m.skin,form,{a:[v=>-1.26-.12*v,v=>1.26+.12*v],y:[a=>24+20*Math.abs(Math.sin(a)),a=>d-48+20*Math.cos(a)],nu:30,nv:28,t:8,bevel:2.4});
  casting(shin,m.edge,form,{a:[-1.12,1.12],y:[a=>d-58+18*Math.cos(a),a=>d-31+12*Math.cos(a)],nu:24,nv:5,t:8,bevel:2.4,lift:3.4});
  casting(shin,m.skin,form,{a:[back-1.40,back+1.40],y:[a=>112+30*Math.pow(Math.abs(Math.sin(a)),2),a=>d-46+14*Math.cos(a)],nu:30,nv:18,t:10,bevel:2.6,lift:1.4});
  casting(shin,m.under,form,{a:[back-1.1,back+1.1],y:[101,140],nu:22,nv:4,t:8,lift:-7});
  // Raised spine down the front, with a seam to each side.
  casting(shin,m.edge,form,{a:[v=>-.13-.12*v,v=>.13+.12*v],y:[52,d-66],nu:6,nv:20,t:5,bevel:2,lift:4.4});
  for(const x of sides) {
    tube(shin,m.under,trace(form,t=>[x*(.62+.1*t),48+(d-116)*t],.1,20),1.25);
    tube(shin,m.under,trace(form,t=>[back+x*(.5+.1*t),136+(d-196)*t],1.5,16),1.25);
    for(const y of [64,d-84]) {
      const pinned=seat(shin,'Shin bolt',form,x*1.0,y,0);
      cylinder(pinned,m.under,[0,0,0],3.1,3,'z',2.8,14);
    }
  }
  const slot=seat(shin,'Calf louvre',form,back,170,1);
  box(slot,m.recess,[0,0,0],[24,42,4],1.2);
  for(let i=0;i<5;i++)box(slot,m.edge,[0,-16+i*8,1.6],[22,3,4],.6,[-.5,0,0]);
}

// Broad shoe: a heel, a hinged instep and two separate toes. The sole keeps
// its length either side of the ankle because walking is planted from it.
function foot(h,m,s,heel) {
  const f=group(h,'Foot',heel,[0,s*.107,0]);
  pivot(f,m,[0,0,0],27,68,m.edge,1);
  const shoe=group(f,'Tread and toe');
  // Eight-sided sections across the foot. Rows run from the heel forward.
  const block=rows=>rows.map(([z,w,lo,hi,x=0,k=.7])=>[[x-w,lo,z],[x+w,lo,z],[x+w,lo+(hi-lo)*.55,z],[x+w*k,hi,z],
    [x-w*k,hi,z],[x-w,lo+(hi-lo)*.55,z]]);
  facets(shoe,m.skin,block([[-46,24,-50,-26],[-40,34,-54,-10],[-20,39,-54,2],[-4,39,-54,-4]]));
  facets(shoe,m.bearing,block([[-10,33,-54,-10],[20,38,-54,-14],[58,40,-54,-26]]));
  box(shoe,m.under,[0,-57,-22],[76,8,48],2.4);
  for(let i=0;i<4;i++)box(shoe,m.edge,[0,-58,-39+i*11],[80,6,5],1);
  // Two lapped plates over the instep.
  facets(shoe,m.skin,block([[2,41,-46,4],[8,43,-47,8],[30,45,-47,-3],[35,44,-46,-7]]));
  facets(shoe,m.skin,block([[33,42,-46,-12],[38,46,-48,-9],[62,49,-48,-20],[67,47,-46,-24]]));
  for(const x of sides) {
    bar(shoe,m.edge,[x*38,-4,0],[x*42,-32,50],7,12,2);
    strut(shoe,m,[x*17,14,14],[x*21,-16,56],6.6,.4,m.edge);
    cylinder(shoe,m.bearing,[x*46,-34,50],8,6,'x',7,20);
    const toe=group(shoe,'Toe',[x*25.5,0,67.2],[0,x*.05,0]);
    cylinder(toe,m.bearing,[0,-39,2],12,42,'x',12,22);
    facets(toe,m.under,block([[0,20,-61,-40],[8,22,-61,-34],[50,21,-61,-38],[64,15,-60,-46]]));
    const cap=group(toe,'Toe cap');
    facets(cap,m.skin,block([[4,21,-51,-24],[9,23.5,-53,-20],[30,23.5,-53,-26],[34,22.5,-52,-29]]));
    facets(cap,m.edge,block([[35,21,-51,-31],[39,23,-53,-28],[58,20,-53,-37],[67,14,-52,-46],[69,11,-51,-49]]));
    for(let i=0;i<4;i++)box(toe,m.edge,[0,-58,10+i*13],[45,6,6],1);
    tube(cap,m.under,[[-15,-19.4,12],[-15,-23.4,28]],1.2);
    tube(cap,m.under,[[15,-19.4,12],[15,-23.4,28]],1.2);
  }
}

function leg(g,m,s) {
  const h=group(g,s>0?'Left leg':'Right leg');
  const hip=[s*83,hipCenter[1],hipCenter[2]];
  const knee=[s*96,328,32+s*19];
  const heel=[s*98,61,-24+s*29];
  const bearing=pivot(h,m,hip,39,50,m.edge,0);
  bearing.name='Hip bearing';
  cylinder(bearing,m.bearing,[s*27,0,0],36,8,'x');
  const [upper,l]=linkage(h,'Thigh housing',knee,hip);
  thighArmor(upper,m,s,l);
  const pin=pivot(h,m,knee,38,62,m.skin,0);
  pin.name='Knee bearing';
  for(const side of sides) {
    rimmed(pin,m,side*33,38);
    for(let i=0;i<6;i++){const a=(i+.5)*Math.PI/3;cylinder(pin,m.metal,[side*34.6,23*Math.cos(a),23*Math.sin(a)],2.2,2.6,'x',2.2,6);}
  }
  for(const x of [-12,12])ring(pin,m.under,[x,0,0],37.6,1.6,'x',40);
  const [shin,d]=linkage(h,'Lower leg',heel,knee);
  shinArmor(shin,m,s,d);
  foot(h,m,s,heel);
}
export function b2(g,m,config) {
  tooling(m,0x7d8188,0x8a8c90,0x3d3e43,.66);
  // Forged gunmetal shells, with brighter machined parts between them.
  m.skin.userData.matter='steel';
  const head=b2Body(g,m,config.pack);
  for(const s of sides) leg(g,m,s);
  if(['jet','boost'].includes(config.pack)) b2Jets(g,m,config.pack==='boost');
  const weapon=b2Arm(g,m,-1,config);
  b2Arm(g,m,1,config);
  return {head,weapon};
}
