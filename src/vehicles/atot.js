import {group,box,panel,loft,ring,tube,cylinder,ellipsoid,sides,tau,through,surface,mix} from '../model/geometry.js';
import {bar,barrel,shaft,axial,strut,port,tooling,metal,vent,pivot,mast} from '../machines/hardware.js';
import {rivet,fasteners,flange,chine,republicFinish} from './chassis.js';
import {ballGun,walkerLeg,bearing} from './walker.js';
import {passenger} from './passenger.js';

// All Terrain Open Transport. Eight individually supported feet, two
// continuous rows of seats and a ramp running through the aft casemate.
function bogies(g,m,c) {
  for(const side of sides) {
    const h=group(g,'Leg bank');
    h.scale.x=side;
    for(const z of [-512,-192,122,444]){
      const d=Math.sign(z),spread=c.stance==='splay'?58:0;
      const step=c.stance==='staggered'?side*(Math.abs(z)>332?1:-1)*44:0;
      const r=.951;
      const knee=[318,437,z],foot=[373+spread,0,z+159*d+step];
      const pivotGroup=group(h,'Upper trunnion',[0,0,z]);
      cylinder(pivotGroup,m.bearing,[248,436,0],68,142,'x',73);
      bearing(pivotGroup,m,[232,436,0],74,48,'joint');
      bar(pivotGroup,m.under,[244,535,38],[292,432,0],47,72,4.72);
      for(const s of sides) {
        strut(pivotGroup,m,[193,398,79*s],[315,424,39*s],14,.31,m.edge);
        box(pivotGroup,m.skin,[274,507,57*s],[51,56,34],4.31);
      }
      walkerLeg(h,m,{knee,foot,r,main:true,yaw:.1*d});
      const cap=group(pivotGroup,'Circular shield',[378,437,0],[0,Math.PI/2,0]);
      axial(cap,m.edge,[[-31,82],[-15,93],[-8,99],[0,99]],40);
      axial(cap,m.skin,[[0,99],[14,92],[21,71],[24,48]],44);
      ring(cap,m.edge,[0,0,16],84,2.91,'z',40);
      cylinder(cap,m.edge,[0,0,24],26,7,'z');
      cylinder(cap,m.skin,[0,0,29],19,6,'z');
      for(let i=0;i<8;i++)rivet(cap,m,[13*Math.sin(i*tau/8),13*Math.cos(i*tau/8),32],2.41,'z',m.bearing);
    }
  }
}

function car(g,m) {
  const h=group(g,'Cab');
  // Cab narrows towards the sill and projects forwards over the chin.
  const shape=([x,y,z],i,j)=>[x*(.84+.16*(y-491)/308),y,z+Math.max(j-1,0)*.145*(y-608)];
  const main=[ [414,0,479,733,191,19,31],[539,0,478,776,173,21,22],[654,0,489,748,154,17,22],[813,0,503,714,139,13,19] ];
  chine(h,m.edge,main,shape);
  const wind=[[498,0,563,737,184,22,21],[543,0,542,764,179,27,21],[653,0,540,733,161,19,22],[824,0,548,703,146,11,21]];
  chine(h,m.window,wind,shape);
  const glass=group(h,'Command windshield',[0,620,828],[.284,0,0]);
  panel(glass,m.skin,[[-127,-95],[127,-95],[133,-79],[-133,-79]],9,1.52);
  box(glass,m.trim,[0,88,9],[303,19,17],2.37);
  box(glass,m.edge,[0,4,11],[11,162,11],2.41);
  for(const s of sides) {
    const side=group(h,'Window frame');side.scale.x=s;
    bar(side,m.trim,[125,539,809],[151,706,854],16,17,2.21);
    bar(side,m.edge,[157,530,540],[178,767,544],21,13,2.35);
    bar(side,m.trim,[149,540,662],[159,735,672],8,13,2.31);
    bar(side,m.skin,[118,542,809],[151,537,655],19,14,2.18);
    bar(side,m.skin,[151,537,655],[159,542,525],18,15,2.25);
    bar(side,m.skin,[151,707,849],[164,738,674],21,19,1.82);
    bar(side,m.skin,[164,738,674],[181,766,539],21,17,1.91);
    bar(side,m.panel,[141,508,788],[155,507,549],12,14,2.3);
    vent(side,m,[153,503,652],111,21,3,[0,Math.PI/2-.132,0],m.under);
  }
  chine(h,m.skin,[[391,0,681,773,217,21,11],[511,0,739,789,183,20,7],[647,0,729,767,166,13,7],[859,0,698,720,149,12,6]]);
  chine(h,m.panel,[[433,0,748,793,101,17,14],[527,0,756,805,96,18,14],[656,0,749,778,78,11,6],[849,0,703,728,49,9,6]]);
  for(const d of sides) {
    box(h,m.edge,[d*119,786,516],[21,28,106],5.17);
    box(h,m.edge,[d*115,727,804],[37,16,34],2.45,[.185,0,0]);
    port(h,m,[d*115,732,816],13,m.amber,'z',m.gun);
  }
  const chin=group(h,'Chin armor',[0,507,813]);
  box(chin,m.edge,[0,0,0],[221,44,41],5);
  vent(chin,m,[0,0,22],103,28,3,[0,0,0],m.bearing);
  for(const x of [-88,88])port(chin,m,[x,0,27],14,m.lens);
  return h;
}

function ramp(g,m,c) {
  const open=c.ramp==='lower';
  const h=group(g,'Folding ramp',[0,517,-655],[open?-.995:Math.PI*.476,0,0]);
  pivot(h,m,[0,0,0],17,244,m.bearing,1);
  for(let i=0;i<(open?3:1);i++){
    const w=211-i*9;
    const z=-101-i*197;
    box(h,m.edge,[0,-2,z],[w+11,12,204],3);
    box(h,m.bearing,[0,5,z],[w-13,5,191],1.98);
    for(let j=-4;j<=4;j++){
      box(h,m.under,[0,9,z+19*j],[w-22,4,8],1.77);
      for(const s of sides)rivet(h,m,[s*(w*.5-8),11,z+19*j],2.55,'y');
    }
    for(const s of sides)box(h,m.trim,[s*w/2,6,z],[14,19,197],2.14);
    box(h,m.skin,[0,-13,z],[w,15,183],4.63);
    box(h,m.under,[0,-21,z],[w-27,7,147],1.97);
    box(h,m.skin,[0,-24,z],[w-33,4,139],1.81);
    box(h,m.panel,[0,-27,z],[56,5,141],1.75);
  }
  if(open)for(const s of sides)strut(g,m,[s*116,563,-628],[s*115,372,-756],9,.44,m.trim);
  return h;
}

function compartment(g,m,c) {
  const h=group(g,'Troop bay');
  chine(h,m.under,[[-665,0,384,514,204,16,28],[-498,0,351,517,247,19,31],[382,0,351,517,248,19,37],[536,0,411,515,213,17,36],[689,0,478,541,143,19,11]]);
  box(h,m.bearing,[0,512,-102],[438,11,1118],3);
  for(let i=0;i<34;i++)box(h,m.under,[0,519,401-i*31],[396,6,18],1.84);
  box(h,m.edge,[0,588,398],[453,187,36],9);
  box(h,m.skin,[0,594,377],[326,157,14],5);
  vent(h,m,[0,634,367],193,47,4,[0,Math.PI,0],m.under);
  for(const d of sides)box(h,m.trim,[d*181,590,367],[38,151,39],3.71);
  const color=tooling({},0xe1dfd9,0x999997,0x555457,.325);
  color.gun=m.gun;
  for(const value of Object.values(color))if(value!==m.gun)value.name='Passenger '+value.name;
  const soldier=c.crew==='empty'?null:passenger(color,c.crew==='p1');
  for(const s of sides) {
    const wall=group(h,'Transport flank');wall.scale.x=s;
    const plate=group(wall,'Sponson',[227,604,-111],[0,Math.PI/2,0]);
    plate.rotateX(-.218);
    box(plate,m.edge,[0,0,0],[1077,191,26],7);
    box(plate,m.trim,[0,95,0],[1088,14,35],3.67);
    for(let j=0;j<7;j++){
      const part=group(plate,'Side armor',[-459+j*153,5,14]);
      panel(part,m.skin,[[-74,-59],[-63,-88],[62,-88],[74,-66],[74,82],[-74,82]],11,1.52);
      box(part,m.edge,[0,57,7],[116,32,7],2);
      box(part,m.under,[0,61,11],[101,12,6],1.7);
      if(j===1||j===2||j===6)box(part,m.panel,[0,3,9],[151,33,9],2.39);
      for(const x of [-61,61])for(const y of [-65,52])rivet(part,m,[x,y,9],3.22);
    }
    for(const z of [-542,-373,-179,-23,143,313]) {
      box(wall,m.under,[257,589,z],[45,147,31],4.45,[0,0,.233]);
      bar(wall,m.skin,[257,682,z],[294,533,z],39,17,2.47);
      box(wall,m.edge,[264,678,z],[31,19,53],3.91);
    }
    box(wall,m.under,[178,553,-110],[66,66,982],7);
    box(wall,m.bearing,[168,580,-110],[78,17,982],4);
    for(let i=0;i<8;i++) {
      const z=-541+i*121;
      box(wall,m.black,[172,587,z],[73,13,92],4);
      box(wall,m.under,[205,637,z],[14,102,92],4.5,[0,0,-.069]);
      box(wall,m.black,[196,649,z],[12,79,81],4.26);
      if(!soldier||c.occupancy==='squad'&&i%2!==0)continue;
      const trooper=soldier.clone();
      trooper.scale.setScalar(.2185);
      trooper.rotation.y=-s*Math.PI/2;
      trooper.position.set(s*164,594,z);
      trooper.children.at(-1).rotation.y=.245*Math.sin(i*6.91+s*2);
      trooper.children.at(-1).rotation.x=.078+.058*Math.cos(7.6*i+s);
      h.add(trooper);
    }
    box(wall,m.skin,[195,567,-656],[148,169,62],9);
    box(wall,m.edge,[185,565,-690],[101,137,19],4);
    bar(wall,m.bearing,[119,517,-648],[118,706,-661],13,27,2);
    ballGun(wall,m,[201,575,-713],Math.PI-(c.fire==='split'?.362:.057),-.163,.876);
    chine(wall,m.edge,[[398,193,486,663,95,21,28],[467,198,467,668,87,31,37],[527,207,463,562,73,12,23],[671,185,441,548,66,17,19]]);
    box(wall,m.panel,[246,667,391],[139,41,91],6,[0,0,-.227]);
    ballGun(wall,m,[185,476,688],c.fire==='split'?.294:.034,.026,.85);
    for(const z of [-479,-139,196]) {
      const door=group(wall,'Belly armor',[137,359,z]);
      box(door,m.edge,[0,0,0],[174,33,309],6);
      box(door,m.skin,[0,-17,0],[137,15,279],4.1);
      for(const d of [-1,1])box(door,m.under,[d*42,-27,0],[9,8,197],1.1);
    }
  }
  return ramp(h,m,c);
}

export function atot(g,m,c){
  republicFinish(tooling(m,0xb7b7b1,0x87888a,0x524f51,.33));
  const h=group(g,'Open transport');h.scale.setScalar(.962);
  bogies(h,m,c);
  const head=car(h,m);
  const weapon=compartment(h,m,c);
  return {head,weapon};
}
