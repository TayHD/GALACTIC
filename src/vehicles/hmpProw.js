import {group,sides,box,panel,tube,cylinder,ring,surface,mix,V} from '../model/geometry.js';
import {bar,pivot,port,axial,strut,barrel} from '../machines/hardware.js';
import {chine,rivet} from './chassis.js';
import {plating} from './panels.js';
import {hmpAngles} from './hmpJoints.js';
import {ballDetail,boomDetail,chinDetail,hoodDetail,spineDetail} from './hmpDetail.js';

function boom(g,m,fine) {
  const boom=group(g,'Neck spar');
  chine(boom,m.under,[
    [96,0,-63,89,68,12,15],[298,0,-128,106,70,16,19],[456,0,-152,77,62,17,14],
    [599,0,-196,22,83,13,18],[699,0,-208,-3,102,15,19]
  ]);
  for(const s of sides) {
    const wall=group(boom,'Longeron');
    wall.scale.x=s;
    panel(wall,m.indigo,[[-246,-17],[-421,22],[-633,-12],[-713,-182],[-630,-203],[-257,-104]],13,2,
      [61,0,0],[0,Math.PI/2,0],(x,y,z)=>[x,y,z+Math.max(-x-468,0)*.146]);
    // Three armor flitches over the longeron, joints left open.
    for(const [mat,path] of [[m.blue,[[-262,-26],[-400,6],[-400,-90],[-262,-94]]],
      [m.plate,[[-411,8],[-522,-6],[-522,-126],[-411,-94]]],[m.blue,[[-533,-10],[-626,-22],[-626,-170],[-533,-132]]]])
      panel(wall,mat,path,10,2,[73,0,0],[0,Math.PI/2,0],(x,y,z)=>[x,y,z+Math.max(-x-468,0)*.146]);
    for(let i=0;i<4;i++)box(wall,m.black,[85,-30-i*14,460],[5,7,62],1);
    if(fine)boomDetail(wall,m);
    bar(wall,m.blue,[62,-107,295],[92,-193,658],16,21,2);
    bar(wall,m.edge,[46,87,366],[72,14,624],9,17,1.9);
    strut(wall,m,[63,-69,345],[81,-126,606],8,.43,m.black);
  }
  // Ventral maintenance covers run up to the yaw bearing.
  const hatch=group(boom,'Bridge covers',[0,-153,448],[.277,0,0]);
  box(hatch,m.under,[0,0,0],[131,18,238],4);
  for(let i=-2;i<=2;i++)box(hatch,m.edge,[0,-9,i*44],[121,9,39],2);
}

function hood(g,m,fine) {
  const face=group(g,'Sensor hood');
  chine(face,m.indigo,[
    [554,0,-175,23,72,12,14],[652,0,-193,19,125,24,29],
    [749,0,-192,-11,99,18,24],[801,0,-193,-43,97,17,21],
    [844,0,-192,-66,104,13,17],[889,0,-162,-92,47,9,14],[905,0,-155,-105,13,6,6]
  ]);
  for(const s of sides) {
    const cheek=group(face,'Optic housing');
    cheek.scale.x=s;
    // Two independent trapezoidal cheeks stop on either side of the
    // raised center keel. Their outer corners flare at the temples.
    const patch=(u,v)=>{
      const w=148-35*v;
      return [mix(28,w,u),38-112*v-19*u+32*u*v,648+242*v-54*u*v];
    };
    const lining=plating(cheek,(u,v)=>patch(u,1-v));
    surface(cheek,m.under,8,9,(u,v)=>patch(u,1-v));
    for(const d of [0,1])surface(cheek,m.blue,10,2,(u,v)=>{
      const [x,y,z]=patch(d,u);
      return [x,y-v*32,z];
    },{reverse:d===0});
    lining.tile(m.skin,.025,.979,.024,.523,5.8,10,8,6.5);
    lining.tile(m.edge,.024,.979,.539,.99,5.6,10,8,6);
    lining.tile(m.skin,.105,.839,.604,.916,12,7,7,7);
    lining.tile(m.under,.083,.766,.167,.231,7.3,6,2,2);
    for(const v of [.102,.155])lining.tile(m.recess,.096,.592,v,v+.029,7.7,5,1,2.2);
    for(const v of [.32,.94])for(const u of [.071,.92]){
      const cap=lining.at('Face bolt',u,v,5);
      rivet(cap,m,[0,0,1],2.67);
    }
    if(fine)hoodDetail(cheek,m,lining);
    const eye=group(cheek,'Infrared slit');
    const p=V(31,-92,893),q=V(113,-67,840);
    const offset=(v,y,z)=>v.clone().add(V(0,y,z)).toArray();
    bar(eye,m.under,offset(p,0,-6),offset(q,0,-6),38,17,2.31,[.49,.35,1]);
    bar(eye,m.bearing,p.toArray(),q.toArray(),24,12,1.9,[.49,.35,1]);
    bar(eye,m.recess,offset(p,1,4),offset(q,1,4),13,11,1.3,[.49,.35,1]);
    bar(eye,m.ruby,offset(p,3,8),offset(q,3,8),7.7,8.1,1.3,[.49,.35,1]);
    bar(eye,m.line,offset(p,3,11),offset(q,3,11),2.5,3.6,.6,[.49,.35,1]);
    bar(cheek,m.bearing,[23,-153,899],[122,-189,843],8,16,1.9,[0,0,1]);
    for(let i=0;i<3;i++){
      const x=74+i*12;
      box(cheek,m.gun,[x,-160-i*5,880-i*8],[10,14,7],1.16,[.18,.552,-.344]);
    }
  }
  // A low bridge crosses the annular opening before dropping steeply
  // to a point between the two sensor strips.
  const spine=group(face,'Dorsal spine');
  const profile=[
    [200,0,104,130,25,4,5],[286,0,101,133,28,5,6],[431,0,82,128,27,4,5],
    [599,0,23,85,25,4,6],[742,0,-45,16,24,4,6],[873,0,-99,-55,21,4,5],
    [901,0,-131,-84,18,4,5],[916,0,-161,-132,14,4,4]
  ];
  chine(spine,m.under,profile);
  chine(spine,m.edge,profile.map(([z,x,b,t,w])=>[z,x,t-8,t+4,w-3,2,3]));
  if(fine)spineDetail(spine,m,profile);
  box(spine,m.edge,[0,-121,915],[31,75,11],2,[-.31,0,0]);
  for(const s of sides) {
    tube(spine,m.bearing,profile.map(([z,x,b,t,w])=>[s*(w-4),t+1,z]),1.32);
    bar(spine,m.indigo,[s*25,99,408],[s*67,17,653],17,32,2.2);
  }
}

function cheekGun(g,m,s,c,fine) {
  const cup=group(g,s<0?'Right turret':'Left turret',[s*183,-151,752],[0,s*.692,0]);
  axial(cup,m.blue,[[-133,58,74],[-84,84,97],[-48,96,108],[-4,106,111],[7,101,104]],52);
  cylinder(cup,m.under,[0,0,7],104,9,'z',103,56);
  ring(cup,m.edge,[0,0,13],98,4.6,'z',64);
  const angles=hmpAngles(c,s);
  // Place yaw at the lower seat of the cup, pitch at the center of
  // the ball. The vertical axis is unchanged. Coincident pivots make
  // FBX readers infer a nearly zero length and lose the turret roll.
  const turn=group(cup,'Azimuth',[0,-94,9],[0,angles.cheekYaw,0]);
  const aim=group(turn,'Gun ball',[0,94,0],[angles.gunPitch,0,0]);
  axial(aim,m.edge,[[-38,83,83],[-11,94,94],[7,96,96],[32,90,90],[52,80,80],
    [68,67,67],[83,44,44],[90,23,23]],64);
  ring(aim,m.under,[0,0,29],91,1.87,'z',60);
  axial(aim,m.edge,[[30,91,91],[53,81,81],[68,68,68],[82,49,49],[90,28,28],[92,22,22]],56);
  // Three thick shell plates leave a Y of dark joints around the guns.
  const ball=(u,v)=>{
    const rows=[[30,91],[53,81],[68,68],[82,49]],z=mix(33,80,v);
    const j=rows.findIndex(r=>r[0]>=z),[a,b]=[rows[j-1],rows[j]],r=mix(a[1],b[1],(z-a[0])/(b[0]-a[0]));
    return [-r*Math.sin(u*2*Math.PI),r*Math.cos(u*2*Math.PI),z];
  };
  const shell=plating(aim,ball);
  shell.tile(m.skin,-.15,.15,.02,.9,6,16,7);
  for(const [a,b] of [[.175,.485],[.515,.825]])shell.tile(m.plate,a,b,.02,.74,5,16,6);
  shell.tile(m.blue,-.045,.045,.02,.6,9,4,4,3);
  if(fine)ballDetail(cup,aim,m,shell);
  for(const d of sides) {
    tube(aim,m.under,[[d*80,3,54],[d*71,3,65],[d*51,4,81],[d*44,5,84],[d*35,12,87]],1.26);
    const gun=group(aim,'Cheek blaster',[d*21,-13,84]);
    barrel(gun,m,[0,0,0],199,6.7,m.gun);
    for(let i=0;i<4;i++)cylinder(gun,m.bearing,[0,0,3+i*6],13-.54*i,4,'z');
    cylinder(gun,m.edge,[0,0,41],8.2,32,'z');
  }
  box(aim,m.black,[0,11,91],[14,61,8],1.8,[-.19,0,0]);
  for(let i=0;i<4;i++)box(aim,m.bearing,[0,5+i*9,97-i*1.78],[11,3,4],.72);
}

export function jaw(g,m,s) {
  const h=group(g,'Lower cheek');
  h.scale.x=s;
  // The two tapered lower blades curve in around the chin socket.
  const at=(u,v)=>{
    const w=1-v;
    return [mix(47+51*w,35+68*w,u)+18*Math.sin(Math.PI*v),-192-90*v+24*(1-u),
      704+133*v+u*(108-47*v)];
  };
  surface(h,m.blue,13,16,at);
  const low=(u,v)=>{
    const [x,y,z]=at(u,v);
    return [x-6,y-5,z];
  };
  surface(h,m.indigo,13,16,low);
  for(const s of [0,1]){
    surface(h,m.edge,16,1,(u,v)=>at(s,u).map((x,i)=>mix(x,low(s,u)[i],v)),{reverse:s===0});
    surface(h,m.edge,12,1,(u,v)=>at(u,s).map((x,i)=>mix(x,low(u,s)[i],v)),{reverse:s===1});
  }
  tube(h,m.bearing,Array.from({length:15},(_,i)=>at(1,i/14)),2.02);
  strut(h,m,[93,-181,780],[79,-245,838],5,.6,m.edge);
}

export function chin(g,m,c,fine) {
  const angles=hmpAngles(c);
  const turret=group(g,'Chin turret',[0,-226,766],[0,angles.chinYaw,0]);
  cylinder(turret,m.under,[0,13,0],52,81,'y',57,44);
  ring(turret,m.edge,[0,-19,0],52,5);
  const gun=group(turret,'Chin trunnion',[0,-12,0],[angles.chinPitch,0,0]);
  pivot(gun,m,[0,0,0],33,83,m.bearing,2);
  axial(gun,m.gun,[[-47,27,27],[10,31,31],[54,28,26],[81,17,17]],26);
  for(const s of sides) {
    box(gun,m.edge,[s*19,-4,32],[22,33,91],3);
    for(let i=0;i<5;i++)box(gun,m.black,[s*28,3,18+10*i],[7,22,5],1,[.24,0,0]);
  }
  const barrel=group(gun,'Center barrel');
  cylinder(barrel,m.bearing,[0,0,107],16,132,'z');
  for(const z of [78,91,104,144,158,173])ring(barrel,m.edge,[0,0,z],16,2.37,'z',24);
  cylinder(barrel,m.edge,[0,0,263],10,198,'z',8.67,26);
  cylinder(barrel,m.gun,[0,0,358],11,35,'z');
  axial(barrel,m.bearing,[[369,10.7],[376,15],[396,14.4],[400,12.8]],28);
  ring(barrel,m.edge,[0,0,399.55],12.4,1.37,'z',28);
  cylinder(barrel,m.recess,[0,0,400],9.8,1,'z');
  if(fine)chinDetail(gun,barrel,m);
  return gun;
}

export function hmpProw(g,m,c,fine=true) {
  const head=group(g,'Forward pod');
  boom(head,m,fine);
  hood(head,m,fine);
  for(const s of sides) {
    jaw(head,m,s);
    cheekGun(head,m,s,c,fine);
  }
  const weapon=chin(head,m,c,fine);
  return {head,weapon};
}
