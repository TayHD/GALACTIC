import {group,box,cylinder,panel,tube,ring,sides,tau} from '../model/geometry.js';
import {chassisScale} from '../model/exportScale.js';
import {bar,port} from './hardware.js';
import {jacket} from './blasters.js';
import {buildStaff} from './electrostaff.js';

export const handleRake=-.42;

function telescope(g,m) {
  const scope=group(g,'Sight tube',[0,97,0]);
  for(const [a,b,r,r2,mat] of [[-28,-12,9.8,10.6,m.gun],[-12,-4,7.6,7.6,m.black],
    [-4,14,11.1,10.9,m.bearing],[14,36,10.93,6.5,m.gun],[36,55,5.68,5.68,m.black]]) {
    cylinder(scope,mat,[(a+b)/2,0,0],r,b-a,'x',r2,28);
  }
  for(const [x,r] of [[-9,12.2],[37,7.67],[51,7.2]]) {
    cylinder(scope,m.bearing,[x,0,0],r,3.6,'x',r,32);
    ring(scope,m.metal,[x+1.7,0,0],r-.53,.7,'x',32);
  }
  port(scope,m,[-27,0,0],9.35,m.lens,'-x',m.black);
  port(scope,m,[54,0,0],6.14,m.lens,'x',m.bearing);
  cylinder(scope,m.gun,[-3,11,0],3.67,3.6);
  const mount=group(g,'Scope bracket');
  box(mount,m.black,[17,76,0],[61,5,19],.8);
  box(mount,m.bearing,[17,79,0],[59,2.1,12],.7);
  for(const x of [-9,40]) {
    box(mount,m.gun,[x,86,0],[4,17,12],.63);
    cylinder(mount,m.pin,[x,82,0],1.44,13,'z',1.42,12);
  }
}

function handle(g,m) {
  const h=group(g,'Pistol grip',[0,0,0],[0,0,handleRake]);
  panel(h,m.gun,[[-14,-37],[9,-37],[12,-34],[11,-17],[11,18],[12,26],[17,35],
    [19,43],[-16,41],[-11,25],[-11,-14],[-14,-28]],17.6,1.23);
  for(const d of sides) {
    panel(h,m.stock,[[-8,-33],[7,-33],[8,-22],[8,16],[6,21],[-6,21],[-8,13]],1.5,.64,[0,0,d*9.19]);
    for(const y of [-10,-6])box(h,m.recess,[0,y,d*10.52],[16,1.3,.7],.27);
    for(const y of [-29,27]){
      cylinder(h,m.bearing,[0,y,d*9.64],3.28,2.1,'z',3.11,20);
      box(h,m.black,[0,y,d*10.75],[4.6,.81,.37],.13,[0,0,-.65]);
    }
  }
  const bow=group(h,'Trigger guard');
  tube(bow,m.bearing,[[9,9,0],[31,9,0],[40,12,0],[43,23,0],[38,58,0]],1.77,false,10);
  tube(bow,m.black,[[22,52,0],[21,34,0],[24,24,0],[20,16,0]],1.64,false,10);
}

function pistol(g,m) {
  const pistol=group(g,'RG-4D');
  handle(pistol,m);
  const body=group(pistol,'Barrel jacket and receiver',[0,60,0]);
  const segment=(a,b,r,mat)=>cylinder(body,mat,[(a+b)/2,0,0],r,b-a,'x',r,36);
  segment(-70,-61,14.3,m.black);
  segment(-63,-37,11.9,m.metal);
  segment(-48,92,15.5,m.gun);
  for(const [x,r] of [[-59,12.2],[-48,14.46],[-42,15.76],[88,15.81],[99,12.84],[108,11.7]]) {
    segment(x-1.7,x+1.7,r,m.bearing);
    ring(body,m.black,[x+1.63,0,0],r-.47,.8,'x',32);
  }
  for(let i=0;i<32;i++) {
    const tooth=group(body,'Cap ridge',[-66,0,0],[tau*i/32,0,0]);
    box(tooth,m.bearing,[0,14.23,0],[8.9,2.25,1.73],.5);
  }
  segment(84,105,13,m.gun);
  segment(102,173,5.1,m.black);
  jacket(body,m,106,172,10.86,5,4,true);
  segment(171,177,10.6,m.gun);
  port(body,m,[176,0,0],8.8,m.recess,'x',m.bearing);
  for(const d of sides){
    bar(body,m.bearing,[169,8,d*5.2],[176,23,d*5.2],2.84,2.36,.7);
    bar(body,m.black,[168,10,d*5.2],[172,18,d*5.2],1.74,2,.64);
    cylinder(body,m.pin,[94,0,d*13],3.24,3,'z',3.24,18);
  }
  const receiver=group(pistol,'Lower receiver');
  panel(receiver,m.gun,[[-10,38],[29,33],[65,33],[72,39],[89,42],[88,55],[-13,55]],23,1.3);
  for(const d of sides) {
    panel(receiver,m.black,[[-10,38],[30,34],[31,46],[-10,46]],1.86,.75,[0,0,d*12.5]);
    tube(receiver,m.bearing,[[-39,70,d*12],[-42,63,d*15.2],[-43,56,d*15],[-30,55,d*15],[16,55,d*15]],.95);
    for(const x of [15,73])cylinder(receiver,m.metal,[x,57,d*15.68],2.53,2.08,'z',2.53,16);
    box(receiver,m.bearing,[38,59,d*15.34],[18,5.68,1.94],.86);
  }
  const counter=group(receiver,'Power cell',[71,57,-20],[0,Math.PI,0]);
  box(counter,m.black,[0,0,0],[32,16,18],1.29);
  box(counter,m.bearing,[0,2,0],[29,12,20],.85);
  box(counter,m.recess,[0,1,10],[23,5,2],.51);
  for(let i=-4;i<=4;i++)box(counter,m.hot,[i*2.39,1,11.03],[1.74,2.82,.69],.19);
  telescope(pistol,m);
  return pistol;
}

// Each piece is calibrated on its original carrier. All command sockets
// place the grip at the origin, with the bore or upper staff tip along +X.
export function commandWeapon(g,m,config) {
  const weapon=group(g,'Command weapon');
  const staff=config.weapon==='staff';
  const body=staff?buildStaff(weapon,m,false):pistol(weapon,m);
  const ratio=chassisScale(staff?'magna':'tactical')/chassisScale(config.machine);
  body.scale.setScalar(ratio);
  if(staff) {
    body.rotation.z=-Math.PI/2;
    body.position.x=-64*ratio;
  }
  return weapon;
}
