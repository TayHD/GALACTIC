import {box,panel,cylinder,ring,group,surface as patchwork,tube,sides,through,mix,clamp} from '../model/geometry.js';
import {roofJoint} from './laatShell.js';
import {bar,shaft} from '../machines/hardware.js';
import {rivet,fasteners} from './chassis.js';
import {lap as plate,lapGrid as plates} from './lapped.js';

// These sections are sampled so that du x dv points into the ship. Wind the
// faces the other way. An inside-out hull hides under two sided studio
// shading, then turns nearly black when its exposure is baked.
const surface=(g,mat,nu,nv,fn,o={})=>patchwork(g,mat,nu,nv,fn,{...o,reverse:!o.reverse});
const lap=(g,mat,fn,cell,o={})=>plate(g,mat,fn,cell,{...o,reverse:true});
const lapGrid=(g,fn,us,vs,pick,o={})=>plates(g,fn,us,vs,pick,{...o,reverse:true});

// The doors bend around the belt of the pressure hull. Their tracks run
// the length of the bay. The forward leaf rides outside the aft one.
export const travel=state=>state==='open'?1:state==='half'?.5:0;
export const offsets=(front,t)=>front?[25*clamp(t*4),0,-356*t]:[0,0,-61*t];
export const rampStation=-332;
const tailLength=352;
const rake=1.05;
const sideProfile=[[150,39],[166,51],[176,75],[176,104],[168,134],
  [157,164],[142,196],[126,226],[113,256],[104,281],[100,304]];
const shell=(z,t,d=0)=>{
  const [x,y]=through(sideProfile,t);
  return [x+d,y,z];
};
const path=(n,f)=>Array.from({length:n},(_,i)=>f(i/(n-1)));

function leaf(g,m,front,state) {
  const part=group(g,front?'Forward leaf':'Aft leaf',offsets(front,travel(state)));
  const count=front?2:3;
  const left=front?-34:-305,right=front?255:-36;
  const point=(u,v,d)=>shell(mix(left,right,u),v,d);
  // Closed through-slots with separate rolled reveals on each side.
  for(let i=0;i<count;i++) {
    // Both leaves use the same slot pitch. The unslotted end of the
    // forward leaf overlaps the boarding recess behind the ball arm.
    const spacing=front?.29:1/count;
    const l=i*spacing,r=i===count-1?1:(i+1)*spacing;
    const z=mix(left,right,(i+.5)*spacing);
    const t=v=>.234+.568*v;
    const line=(side,v,d,size=1)=>{
      const round=clamp(Math.min(v,1-v)*14);
      return shell(z+side*(size*(10.4*Math.sqrt(1-(1-round)**2)+.31)),t(v),d);
    };
    for(const d of [0,-14]) {
      const face=d===0?m.skin:m.edge;
      for(const end of [0,1])surface(part,face,5,7,(u,v)=>
        point(mix(l,r,u),mix(end,t(end),v),d),{reverse:(end===1)!==(d!==0)});
      for(const s of sides) {
        surface(part,face,6,42,(u,v)=>{
          const edge=point(s<0?l:r,t(v),d);
          return line(s,v,d).map((x,k)=>mix(x,edge[k],u));
        },{reverse:(s<0)!==(d!==0)});
      }
    }
    for(const s of sides) {
      surface(part,m.under,4,42,(u,v)=>line(s,v,-14*u),{reverse:s>0});
      surface(part,m.edge,2,42,(u,v)=>line(s,v,.92,1+.23*u),{reverse:s<0});
      tube(part,m.edge,path(28,v=>line(s,v,1,1.1)),1.15,false,6,1);
    }
    for(const k of [.016,.986]) {
      const a=point(l,k,1),b=point(r,k,1);
      fasteners(part,m,a,b,5,1.28,'x');
    }
    for(const v of [.205,.738])for(const s of sides) {
      const head=shell(z+s*21,v,1);
      rivet(part,m,head,1.56,'x',m.bearing);
    }
    for(const v of [.49,.522])bar(part,m.edge,line(-1,v,-9),line(1,v,-9),2,2,.2);
  }
  for(const k of [0,1]) {
    surface(part,m.edge,3,26,(u,v)=>point(k,v,-u*14),{reverse:k===0});
    surface(part,m.edge,12,3,(u,v)=>point(u,k,-v*14),{reverse:k===1});
    surface(part,m.trim,3,33,(u,v)=>point(mix(k,.5,u*.056),v,1.3),{reverse:k===1});
    tube(part,m.under,path(36,v=>point(k,v,-1.1)),1.59,false,6,1);
  }
  // Ribbed armor stands off the pressed sheet. Mullions between the
  // slots, a kick plate below and a head rail above tie into one frame.
  const armor=(u0,u1,v0,v1,mat,lift=3.4)=>lap(part,mat,point,[u0,u1,v0,v1],{lift,gap:1,n:5,m:13,rim:m.edge});
  const slot=i=>front?(i+.5)*.29:(i+.5)/3,halfSlot=17/(right-left);
  const gates=[.035,...Array.from({length:count},(_,i)=>[slot(i)-halfSlot,slot(i)+halfSlot]).flat(),front?.72:.965];
  for(let i=0;i<gates.length;i+=2)armor(gates[i],gates[i+1],.215,.82,m.skin);
  const splits=front?[.035,.38,.72]:[.035,.5,.965];
  for(let i=0;i<2;i++) {
    armor(splits[i],splits[i+1],.03,.195,i===(front?1:0)?m.patch:m.edge);
    armor(splits[i],splits[i+1],.84,.965,m.edge);
  }
  if(front) {
    // Unslotted boarding end with a stencil free equipment hatch.
    armor(.735,.965,.03,.3,m.edge);
    armor(.735,.965,.32,.965,m.skin);
    lap(part,m.patch,(u,v,d)=>point(u,v,d+3.4),[.775,.9,.55,.78],{lift:2.2,gap:.8,rim:m.edge});
  }
  for(const u of splits.slice(0,-1))for(const v of [.055,.17,.865,.94])rivet(part,m,point(u+.035,v,4),2.2,'x');
  const handle=group(part,'Door pull',point(.93,.42,5.4),[.37,1.57,0]);
  box(handle,m.under,[0,0,0],[12,41,5],1);
  box(handle,m.gun,[0,0,3],[8,31,3],.83);
  box(handle,m.pin,[0,0,5],[2,26,2],.58);
  for(const v of [.057,.916]) {
    const axis=point(.5,v,-16);
    cylinder(part,m.bearing,axis,5,right-left-8,'z',5,12);
  }
  return part;
}

function sideStructure(g,m,c) {
  // Wide upper longeron and two lower rails, inset behind the leaves.
  const rails=group(g,'Door guides');
  for(const [x,y,z,r,len] of [[89,304,-72,5,660],[137,61,-41,5,562],[129,70,-41,4,561]]) {
    shaft(rails,m.pin,[x,y,z-len/2],[x,y,z+len/2],r);
    for(const k of [-.49,-.23,0,.27,.49]) {
      const shoe=group(rails,'Runner',[x,y,z+k*len]);
      box(shoe,m.bearing,[-6,0,0],[16,19,21],1.8);
      cylinder(shoe,m.under,[0,0,0],r*1.5,13,'z',r*1.5,14);
    }
  }
  bar(rails,m.edge,[139,54,rampStation+15],[139,54,263],17,16,1.8);
  // Curved end post and door stop. The canopy casing above the post
  // follows this same edge all the way down to the deck.
  for(const [z,side] of [[256,1],[-307,-1]]) {
    const mount=group(rails,'Door stop');
    const w=side===1?18:25;
    surface(mount,m.edge,4,30,(u,v)=>shell(z+side*w*u,v,-18),{reverse:side<0});
    surface(mount,m.under,4,30,(u,v)=>shell(z,v,-18-u*13));
    tube(mount,m.gun,path(21,t=>shell(z,t,-16)),3);
    tube(mount,m.pin,path(21,t=>shell(z+side*8,t,-18)),2.7);
    for(const v of [.07,.2,.4,.55,.7,.89])rivet(mount,m,shell(z+side*9,v,-15),2.58,'x');
  }
  leaf(g,m,true,c.doors);
  leaf(g,m,false,c.doors);

  // The rear shell ends at the ramp jamb. Continue the inflection in
  // the side skin rather than closing the back with a vertical box.
  const cheek=group(g,'Aft quarter');
  const p=(u,v,d=0)=>{
    const [x,y,z]=shell(-302,v,-20);
    const end=rampStation-3.5-Math.max(0,y-55)*rake;
    const bulge=Math.sin(Math.PI*v);
    const [width,run]=through([[x,z],[x+1,mix(z,end,.17)],[x+3,mix(z,end,.42)],
      [103+45*bulge,mix(z,end,.742)],[96+21*bulge,end-1],
      [86+7*bulge,end-8]],u);
    return [width+d,y,run];
  };
  for(const d of [0,-12])surface(cheek,d?m.under:m.skin,15,30,(u,v)=>p(u,v,d),{reverse:d===0});
  for(const t of [0,1])surface(cheek,m.edge,4,30,(u,v)=>p(t,v,-u*12));
  for(const u of [.15,.8]) {
    tube(cheek,m.edge,path(21,v=>p(u,v,1.86)),2.33,false,6,1);
    for(const v of [.13,.22,.82,.91])rivet(cheek,m,p(u,v,3),1.83,'x');
  }
  // Aft service door. Its sloping edge follows the fold into the ramp
  // rather than interrupting the curve when the bay is closed.
  const outline=[[.23,.459],[.45,.382],[.563,.392],[.683,.486],
    [.736,.832],[.68,.902],[.333,.902],[.269,.853],[.23,.459]];
  for(const [mat,lift,r] of [[m.bearing,1.32,1.23],[m.trim,2.27,.65]]) {
    tube(cheek,mat,path(56,t=>p(...through(outline,t,.21),lift)),r,false,6,1);
  }
  for(const u of [.34,.577]) {
    surface(cheek,m.edge,5,4,(x,y)=>p(u+.074*x,.791+.073*y,1.36),{reverse:true});
    for(const k of [.009,.065])rivet(cheek,m,p(u+k,.826,2.11),1.32,'x');
  }
  for(let j=0;j<5;j++) {
    const u=.419+.037*j;
    tube(cheek,m.under,path(8,v=>p(u+.007*v,.704+.062*v,1.42)),1.67,false,6,1);
  }
  // The two ends of the hinge are capped where the lower sill turns up.
  cylinder(cheek,m.bearing,[126,55,rampStation],13.4,16,'x',13.4,28);
  cylinder(cheek,m.edge,[135,55,rampStation],11.1,3,'x',10.6,28);
  cylinder(cheek,m.under,[137,55,rampStation],5.6,2,'x',5.5,8);
  hydraulicBay(g,m);
  header(g,m);
  roundedRoof(g,m);
  lowerRoll(g,m);
}

function roof(u,v,d=0) {
  // Run one smooth surface from the ramp jamb to the rear cockpit.
  // Cross sections share their front control line with the forward shell
  // so the highlight can continue across the junction.
  const a=v*Math.PI/2,c=Math.cos(a),s=Math.sin(a);
  const station=(z,w,top,lean=0,p=.88)=>[
    w*c**p-2.5*Math.sin(2*a),304+(top-304)*s,z+lean*s
  ];
  // Infer the last two shell frames from the tangent on the other
  // side of the join. Keep the rail level beneath the curved roof.
  const front=roofJoint(v);
  const f=roofJoint(v,.002);
  const step=f.map((n,i)=>(n-front[i])*(i===1?Math.sin(clamp(v/.39)*Math.PI/2):1));
  const near=front.map((n,i)=>n-step[i]*22);
  const far=front.map((n,i)=>n-step[i]*47);
  const guide=station(158,99,441,-5,.53);
  const blend=far.map((n,i)=>mix(n,guide[i],.25));
  const [x,y,z]=through([
    station(-589,95,444,10,.45),station(-525,99,510,12,.37),
    station(-433,100,528,0,.33),station(-258,98,530,0,.34),
    station(-101,97,531,-7,.36),station(35,98,487,-7,.427),
    blend,near,front,front.map((n,i)=>n+step[i]*22)
  ],u*8/9);
  return [x+d*c,y+d*s,z];
}
function roundedRoof(g,m) {
  const fair=group(g,'Bay header');
  surface(fair,m.skin,88,44,(u,v)=>roof(u,v));
  surface(fair,m.under,38,5,(u,v)=>roof(u,v*.152,-6));
  surface(fair,m.edge,58,3,(u,v)=>roof(u,0,-7*v));
  tube(fair,m.edging,path(75,t=>roof(t,.009,1.6)),3.34,false,8,1);
  // Inset service bays follow the crown and the continuous lower rail.
  lapGrid(fair,roof,[.03,.115,.24,.354,.52,.665,.808,.9,.992],[.085,.36,.69,.985],
    (i,j)=>j===0&&(i===2||i===5)?m.patch:j===1&&i===4?m.edge:m.skin,{lift:2.3,gap:1.5,n:12,m:10});
  for(const u of [.125,.25,.364,.53,.675,.818])for(const v of [.12,.325,.4,.65])rivet(fair,m,roof(u,v,2.6),2,v<.51?'x':'y');
  for(const t of [.187,.267,.327,.39,.451,.509,.573,.655,.749,.851,.932]) {
    const w=t>.72?.021:.013;
    for(const [mat,d,n] of [[m.bearing,1.67,1],[m.edge,3.24,.77]]) {
      surface(fair,mat,6,4,(u,v)=>roof(t+(2*u-1)*w*n,.041+(2*v-1)*.018*n,d));
    }
    for(const s of sides)rivet(fair,m,roof(t+s*w*.75,.041,3.37),1.39,'x');
  }
}

function lowerRoll(g,m) {
  // The two lower rails sit in a recess under the return of the sill.
  // Carry the radius around the aft post and forward pressure bulkhead.
  const roll=group(g,'Keel return');
  const point=(u,v,d=0)=>{
    const z=mix(rampStation-6,269,u);
    const [x,y]=through([[103,10],[119,12],[133,16],[145,25],[153,34],[154,40],[143,44]],v);
    const taper=1-.24*(clamp((.139-u)/.139)**2);
    const raised=mix(y,44,.93*clamp((-z-136)/202)**1.52);
    return [x*taper+d*Math.sin(v*1.7),raised-d*Math.cos(v*1.7),z];
  };
  surface(roll,m.skin,46,26,(u,v)=>point(u,v));
  for(const s of [.395,.81])tube(roll,m.bearing,path(24,t=>point(t,s,1.23)),1.67,false,7,1);
  lapGrid(roll,(u,v,d)=>point(u,v,d),[.03,.2,.39,.58,.77,.965],[.42,.79],(i)=>i%2?m.edge:m.skin,{lift:2,gap:1.4});
}

// Below the rails, the outboard runners mark the usable loading width.
// Diagonal wear bars alternate at the joins between the floor panels.
function floorMarkings(bay,m) {
  for(const s of sides) {
    const plate=group(bay,'Deck tread');plate.scale.x=s;
    for(let j=0;j<8;j++) {
      const z=217-73*j;
      box(plate,m.edge,[18,60.25,z],[1.3,.57,69]);
      for(const d of [-26,26])box(plate,m.under,[46,60.3,z+d],[33,.67,1.8]);
      for(let k=-3;k<=3;k++)box(plate,m.under,[104,60.6,z+k*9],[29,1.7,3.6],0,[0,.28*(j%2?1:-1),0]);
    }
    for(const z of [-295,-149,-3,143]) {
      box(plate,m.exchanger,[118,60.9,z-29],[7,.9,6]);
      box(plate,m.edge,[19,60.8,z+21],[4,.65,3]);
    }
  }
}

// Cables, rollers and the folding step warning are all above the swept
// volume of the two moving leaves. The grab rail sits on the cabin side.
function header(g,m) {
  const h=group(g,'Threshold beam',[0,305,-15]);
  box(h,m.edge,[99,6,75],[8,12,385],1.07);
  for(let i=0;i<16;i++) {
    const z=-103+i*24;
    box(h,m.under,[103.5,6,z],[1,13,9],0,[-.54,0,0]);
  }
  for(const z of [-52,75,201]) {
    tube(h,m.bearing,[[80,-6,z-38],[80,-17,z-32],[80,-18,z+32],[80,-6,z+38]],2.45,false,8,2);
    for(const k of sides) {
      box(h,m.gun,[81,-7,z+k*37],[12,17,11],1.5);
      cylinder(h,m.pin,[87,-9,z+k*37],4.1,6,'x',4.1,12);
    }
  }
  shaft(h,m.under,[13,-18,-271],[13,-18,256],3.27,3.27,12);
  for(const z of [-251,-159,-67,25,117,209]) {
    box(h,m.edge,[13,-14,z],[14,14,7],1.33);
    rivet(h,m,[13,-21,z],1.7,'y');
  }
}

function hydraulicBay(g,m) {
  // Recessed accumulator bottles in the forward wall behind the door
  // controls. The cable returns and shutoff handles clear the floor.
  const wall=group(g,'Door hydraulics',[0,0,245],[0,Math.PI,0]);
  panel(wall,m.gun,[[-111,65],[-116,101],[-107,167],[-90,224],[-69,222],[-69,65]],7,1.55);
  box(wall,m.bearing,[-88,146,4],[34,122,9],1.8);
  box(wall,m.under,[-88,146,9],[28,115,4],1.57);
  for(const x of [-94,-81]) {
    cylinder(wall,m.pin,[x,145,15],5.2,76,'y',5.2,14);
    cylinder(wall,m.edge,[x,190,15],3.3,17,'y',3.3,12);
    for(const y of [108,176])cylinder(wall,m.gun,[x,y,15],6.5,6,'y',6.5,12);
    tube(wall,m.black,[[x,199,15],[x,205,15],[x,211,10],[x,212,2]],2.23,false,7,2);
  }
  for(const y of [87,208]) {
    box(wall,m.bearing,[-88,y,9],[32,11,9],1.17);
    for(const x of [-98,-78])rivet(wall,m,[x,y,14],2.43,'z');
  }
  tube(wall,m.under,[[-92,106,12],[-92,99,17],[-107,92,17],[-112,76,8],[-113,58,8]],2.87,false,7,2);
  box(wall,m.edge,[-125,114,3],[17,44,7],1.36);
  for(const y of [101,127])cylinder(wall,m.bearing,[-125,y,10],5,10,'z',5,12);
  cylinder(wall,m.gasket,[-125,114,14],3.5,29,'y',3.5,12);
}

function interior(parent,m) {
  const bay=group(parent,'Troop bay');
  box(bay,m.under,[0,49,-35],[285,12,594],4.1);
  floorMarkings(bay,m);
  // Flush floor plates with two strips of lashing points.
  for(let j=0;j<8;j++) {
    const z=217-73*j;
    box(bay,m.deck,[0,57,z],[163,6,71.4],1.52);
    for(const s of sides) {
      box(bay,m.bearing,[s*105,57,z],[41,6,71.4],.88);
      const eye=group(bay,'Tie-down',[s*71,60,z]);
      cylinder(eye,m.stock,[0,0,0],6,1.5,'y',6,12);
      ring(eye,m.bearing,[0,.91,0],4,1,'y',12);
      box(eye,m.pin,[0,1,0],[9,1.48,1.6]);
    }
  }
  for(const s of sides) {
    bar(bay,m.edge,[s*83,59,rampStation],[s*83,59,255],4,3,1);
    const h=group(bay,'Ceiling rails',[0,-16,0]);h.scale.x=s;
    cylinder(h,m.pin,[69,297,-92],2.8,703,'z',2.8,16);
    for(const z of [-421,-225,-22,165,243])box(h,m.bearing,[69,310,z],[11,35,9],1.6);
    for(let j=0;j<8;j++) {
      const z=-386+j*82;
      const grab=group(h,'Hand grip',[69,296,z]);
      tube(grab,m.under,[[0,0,-3],[0,-14,-10],[0,-21,-9],[0,-22,8],[0,-17,11],[0,1,3]],1.51,false,6);
      cylinder(grab,m.gasket,[0,-22,0],2.12,16,'z',2.12,10);
    }
    for(let j=0;j<4;j++) {
      const z=-369+181*j;
      box(h,m.bearing,[77,321,z],[17,10,172],2.4);
      box(h,m.cabinLight,[77,315,z],[9,2,85],1.46);
      for(const side of sides)box(h,m.gun,[77,315,z+side*55],[14,3,10],.93);
    }
  }
  box(bay,m.bearing,[0,308,-125],[180,10,755],2);
  for(let j=0;j<8;j++) {
    const z=193-92*j;
    box(bay,m.under,[0,301,z],[103,7,84],2.32);
    for(const s of sides)box(bay,m.bearing,[s*28,297,z],[24,3,69],1.15);
  }
  const bulk=group(bay,'Forward bulkhead',[0,0,258],[0,Math.PI,0]);
  panel(bulk,m.under,[[-132,55],[-151,124],[-101,241],[-78,308],[78,308],[101,241],[151,124],[132,55]],13,1.63);
  const door=[[-64,60],[-64,221],[-41,241],[41,241],[64,221],[64,60]];
  panel(bulk,m.edge,door,17,3,[0,0,8]);
  panel(bulk,m.stock,door.map(([x,y])=>[x*.89,y*.93+5]),7,2,[0,0,18]);
  box(bulk,m.deck,[0,145,23],[96,164,6],4);
  for(const y of [98,195])box(bulk,m.gun,[0,y,27],[76,3,3],1);
  for(const s of sides) {
    box(bulk,m.under,[s*26,146,27],[31,75,3],1.17);
    for(let j=0;j<8;j++)box(bulk,m.bearing,[s*26,115+j*9,29],[26,5,4],.63,[-.2,0,0]);
    box(bulk,m.bearing,[s*53,145,18],[8,32,8],1.22);
    box(bulk,m.warning,[s*53,145,22],[5,17,3],.46);
  }
  box(bulk,m.bearing,[0,244,16],[112,14,13],2);
  box(bulk,m.cabinLight,[0,244,24],[88,6,3],2);
  for(const x of [-62,-21,21,62]) {
    cylinder(bulk,m.gun,[x,276,7],18,11,'z',18,20);
    cylinder(bulk,m.stock,[x,276,13],15,4,'z',15,18);
    ring(bulk,m.bearing,[x,276,16],13,2,'z',18);
  }
  return bay;
}

// Drop from the 55 cm door sill to the ground at the inspection hover
// height. Allow for the rolled lower edge of the ramp at its outer end.
export const hoverHeight=67/.967;
export const rampAngle=state=>state==='lower'?
  -Math.PI/2-Math.asin((55+hoverHeight-10.65)/tailLength):-Math.atan(rake);

function aftRamp(parent,m,state) {
  const ramp=group(parent,'Loading ramp',[0,55,rampStation],[rampAngle(state),0,0]);
  const hull=[[-101,-3],[-112,46],[-106,228],[-92,tailLength],[92,tailLength],[106,228],[112,46],[101,-3]];
  panel(ramp,m.skin,hull,16,3).name='Ramp shell';
  panel(ramp,m.under,hull.map(([x,y])=>[x*.899,y*.97+3]),7,2,[0,0,10]);
  for(let i=0;i<9;i++) {
    const y=24+i*37.8;
    box(ramp,m.deck,[0,y,14],[160,35,4],1.2);
    for(let k=-1;k<=1;k++)box(ramp,m.bearing,[0,y+k*10,16],[149,3,2],.87);
  }
  box(ramp,m.edge,[0,272,-10],[161,120,9],2.6);
  box(ramp,m.deck,[0,271,-15],[133,95,6],1.86);
  for(const s of sides) {
    box(ramp,m.edge,[s*84,174,-8],[14,316,11],2.7);
    box(ramp,m.under,[s*48,122,-10],[10,172,4],1.94);
    box(ramp,m.bearing,[s*58,122,-10],[4,172,4],1.42);
    box(ramp,m.bearing,[s*67,122,-11],[2,172,3],.73);
    for(const x of [32,65]) {
      box(ramp,m.under,[s*x,307,-14],[23,19,6],1.25);
      cylinder(ramp,m.edge,[s*x,307,-18],7,4,'z',6,12);
      cylinder(ramp,m.bearing,[s*x,307,-21],4,4,'z',4,8);
    }
    cylinder(ramp,m.under,[s*89,4,0],14,62,'x');
    for(const y of [39,111,192,249,312])rivet(ramp,m,[s*87,y,-15],2.8,'z');
  }
  box(ramp,m.black,[0,260,-19],[83,42,3],1.65);
  for(let i=-5;i<=5;i++)box(ramp,m.edge,[i*7,260,-22],[3.2,37,5],.62,[0,.294,0]);
  cylinder(ramp,m.pin,[0,0,0],9,265,'x');
  return ramp;
}

export function troopBay(parent,m,c) {
  const bay=interior(parent,m);
  for(const s of sides) {
    const g=group(parent,'Boarding station');g.scale.x=s;
    sideStructure(g,m,c);
  }
  aftRamp(parent,m,c.ramp);
  return bay;
}
