import {group,box,cylinder,ring,tube,sides,tau} from '../model/geometry.js';
import {axial,bar,shaft} from '../machines/hardware.js';
import {rivet} from './chassis.js';
import {wingHeight,fanOffset} from './arcWing.js';

function intake(h,m) {
  const lip=group(h,'Inlet lip',[0,0,190]);
  axial(lip,m.skin,[[-124,105],[-115,108],[-56,108],[-41,107]],64,null,false);
  axial(lip,m.panel,[[-42,107],[-31,106],[-21,104],[-9,98],[-2,91],[0,85],[0,83]],64,null,false);
  axial(lip,m.edge,[[0,83],[-1,80],[-5,78],[-18,77],[-51,69],[-65,67]],64,null,false);
  ring(lip,m.bearing,[0,0,-1],81,2.43,'z',64);
  ring(lip,m.bearing,[0,0,-42],107,1.04,'z',64);
  for(const z of [-51,-94])ring(lip,m.edge,[0,0,z],108,1.2,'z',56);
  for(let i=0;i<24;i++){
    const s=group(lip,'Inlet vane',[0,0,0],[0,0,tau*(i+.5)/24]);
    bar(s,m.under,[0,69,-58],[0,77,-15],2.46,2.12,.48,[0,1,0]);
    rivet(s,m,[0,107,-45],1.52,'y');
    if(i%4===0)box(s,m.bearing,[0,108,-78],[1.56,1.64,53]);
  }
  cylinder(lip,m.black,[0,0,-67],74,10,'z');
  const rotor=group(lip,'Compressor',[0,0,-58]);
  for(let i=0;i<28;i++){
    const fin=group(rotor,'Blade',[0,0,0],[0,0,tau*i/28]);
    box(fin,m.bearing,[0,44,4],[9,47,6],.9,[0,.57,-.152]);
  }
  axial(rotor,m.bearing,[[-6,26],[9,25],[22,22],[31,14],[34,7]],36);
  ring(rotor,m.alloy,[0,0,21],22,1.52,'z',36);
  // Diagonal center splitter. The two banks mirror each other.
  const cross=group(lip,'Diagonal intake brace',[0,0,-18],[0,0,-Math.PI/4]);
  box(cross,m.bearing,[0,0,0],[14,163,18],3.1);
  box(cross,m.edge,[0,0,8],[10,155,9],2.11);
  for(const s of sides){
    box(cross,m.skin,[0,s*73,7],[23,13,13],1.85);
    for(let i=0;i<4;i++)rivet(cross,m,[0,s*(22+i*14),13],1.44);
  }
}

function core(h,m) {
  axial(h,m.under,[[-261,45],[-219,65],[-118,67],[-82,79],[-57,91],[3,99],[74,98],[96,97]],48);
  axial(h,m.skin,[[-41,96],[-26,101],[-18,106],[-14,108],[66,108],[74,106]],64);
  for(const z of [-13,19,51,67])ring(h,m.edge,[0,0,z],107,1.76,'z',56);
  for(const z of [-234,-224,-218,-198,-145,-127,-113,-102,-91,-79,-58]) {
    const r=z<-91?69:z< -62?78:88;
    cylinder(h,m.bearing,[0,0,z],r,8,'z',r,36);
    ring(h,m.black,[0,0,z+3],r,1.87,'z',40);
  }
  for(let j=0;j<20;j++){
    const c=group(h,'Cooling block',[0,0,0],[0,0,tau*(j+.5)/20]);
    box(c,m.edge,[0,89,-46],[23,28,29],2.1);
    box(c,m.bearing,[0,103,-47],[16,3,8],.9);
    const z=j%2?-187:-167;
    shaft(c,m.bearing,[0,86,-56],[0,67,z],6,4);
    if(j%2===0) {
      tube(c,m.alloy,[[8,92,-55],[9,79,-87],[11,74,-108],[14,75,-129]],3.08,false,8,2);
      box(c,m.under,[0,66,-165],[15,16,24],1.33);
    }
    if(j%4===0){
      box(c,m.edge,[0,108,44],[26,4,33],1.17);
      for(const s of sides)rivet(c,m,[s*8,111,53],1.63,'y');
    }
  }
  for(let i=0;i<3;i++)ring(h,m.alloy,[0,0,-188+i*12],67,1.96,'z',38);
}

function nozzle(h,m,c) {
  const aft=group(h,'Exhaust assembly',[-13,0,-537],[0,Math.PI,0]);
  axial(aft,m.skin,[[-321,60],[-302,65],[-288,58],[-270,45],[-170,45],[-150,43],[-138,39]],48);
  for(const z of [-247,-159])ring(aft,m.edge,[0,0,z],44.7,1.53,'z',42);
  for(let j=0;j<8;j++){
    const panel=group(aft,'Service line',[0,0,0],[0,0,tau*j/8]);
    box(panel,m.edge,[0,44,-194],[2.33,3.45,94],.79);
    box(panel,m.bearing,[0,37,-121],[4,6,34],.72);
  }
  axial(aft,m.under,[[-147,36],[-86,37],[-71,43],[-42,44],[-27,34],[-6,27],[3,25],[2,21],[-20,18]],44,null,false);
  axial(aft,m.edge,[[-106,35],[-99,41],[-93,47],[-52,47],[-47,41],[-44,34]],44);
  for(const z of [-130,-118,-86,-62,-44,-38,-22,-11]) {
    const radius=z<-92?37:z<-50?47:z< -34?36:z<-13?31:27;
    ring(aft,m.bearing,[0,0,z],radius,2.98,'z',36);
  }
  cylinder(aft,m.black,[0,0,-14],22,7,'z');
  const glow=c.drive==='active'?m.jet:m.bearing;
  cylinder(aft,glow,[0,0,-9],16,3,'z');
  ring(aft,glow,[0,0,-5],19,1.18,'z');
  for(let i=0;i<8;i++) {
    const vane=group(aft,'Exhaust finger',[0,0,0],[0,0,tau*i/8]);
    bar(vane,m.bearing,[0,32,-25],[0,26,3],12,5,1.15,[0,1,0]);
  }
}

export function arcEngine(g,m,c) {
  const engine=group(g,'ARC engine',[fanOffset,wingHeight,0]);
  intake(engine,m);
  core(engine,m);
  nozzle(engine,m,c);
  // The front and rear attachments pass through the hot section at
  // separate heights, leaving the exposed barrel visible in plan.
  for(const z of [62,-128,-204]) {
    const x=z===62?-92:-104;
    box(engine,m.under,[x,0,z],[103,51,48],4.56);
    box(engine,m.edge,[x,23,z],[83,12,43],2.81);
    for(const d of sides)cylinder(engine,m.bearing,[x+d*20,30,z],7,5,'y',7,12);
  }
  for(const y of [-36,36]){
    tube(engine,m.black,[[-98,y,77],[-135,y,41],[-139,y,-91],[-122,y,-155],[-59,y,-161]],7.2);
    shaft(engine,m.edge,[-105,y,-69],[-82,y,-126],6.4);
  }
}
