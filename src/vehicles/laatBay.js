import {box,panel,cylinder,ring,group,surface,tube,sides,through,mix,clamp} from '../model/geometry.js';
import {roofJoint} from './laatShell.js';
import {bar,shaft} from '../machines/hardware.js';
import {rivet,fasteners} from './chassis.js';

// The doors bend around the belt of the pressure hull. Their tracks run
// the length of the bay. The forward leaf rides outside the aft one.
export const travel=state=>state==='open'?1:state==='half'?.5:0;
export const offsets=(front,t)=>front?[25*clamp(t*4),0,-356*t]:[0,0,-61*t];
export const rampStation=-332;
const tailLength=438;
const sideProfile=[[155,40,0],[177,52,3],[192,76,6],[199,109,14],[197,143,25],
  [187,178,39],[174,215,54],[163,248,64],[154,281,73],[145,314,83],[138,340,93]];
const shell=(z,t,d=0)=>{
  const a=through(sideProfile,t,1);
  return [a[0]+d,a[1],z+a[2]];
};
const path=(n,f)=>Array.from({length:n},(_,i)=>f(i/(n-1)));

function leaf(g,m,front,state) {
  const part=group(g,front?'Forward leaf':'Aft leaf',offsets(front,travel(state)));
  const count=front?2:3;
  const left=front?-68:-305,right=front?256:-70;
  const point=(u,v,d)=>shell(mix(left,right,u),v,d);
  // Closed through-slots with separate rolled reveals on each side.
  for(let i=0;i<count;i++) {
    // Both leaves use the same slot pitch. The unslotted end of the
    // forward leaf overlaps the boarding recess behind the ball arm.
    const spacing=front?.243:1/count;
    const l=i*spacing,r=i===count-1?1:(i+1)*spacing;
    const z=mix(left,right,(i+.5)*spacing);
    const t=v=>.163+.626*v;
    const line=(side,v,d,size=1)=>{
      const round=clamp(Math.min(v,1-v)*14);
      return shell(z+side*(size*(13.6*Math.sqrt(1-(1-round)**2)+.31)),t(v),d);
    };
    for(const d of [0,-14]) {
      const face=d===0?m.skin:m.edge;
      for(const end of [0,1])surface(part,face,5,7,(u,v)=>
        point(mix(l,r,u),mix(end,t(end),v),d));
      for(const s of sides) {
        surface(part,face,6,42,(u,v)=>{
          const edge=point(s<0?l:r,t(v),d);
          return line(s,v,d).map((x,k)=>mix(x,edge[k],u));
        });
      }
    }
    for(const s of sides) {
      surface(part,m.under,4,42,(u,v)=>line(s,v,-14*u));
      surface(part,m.edge,2,42,(u,v)=>line(s,v,.92,1+.23*u));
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
    surface(part,m.edge,3,26,(u,v)=>point(k,v,-u*14));
    surface(part,m.edge,12,3,(u,v)=>point(u,k,-v*14));
    surface(part,m.trim,3,33,(u,v)=>point(mix(k,.5,u*.056),v,1.3));
    tube(part,m.gun,path(36,v=>point(mix(k,.5,.061),v,1.23)),.76,false,6,1);
    tube(part,m.under,path(36,v=>point(k,v,-1.1)),1.59,false,6,1);
  }
  for(const v of [.085,.875]) {
    tube(part,m.under,path(9,u=>point(u,v,1.2)),.67,false,6,1);
    tube(part,m.trim,path(9,u=>point(u,v+.017,1.2)),1.33,false,6,1);
  }
  const handle=group(part,'Door pull',point(.945,.37,3),[.32,1.57,0]);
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
  for(const [x,y,z,r,len] of [[124,334,-72,6,866],[138,61,-41,5,562],[129,70,-41,4,561]]) {
    shaft(rails,m.pin,[x,y,z-len/2],[x,y,z+len/2],r);
    for(const k of [-.49,-.23,0,.27,.49]) {
      const shoe=group(rails,'Runner',[x,y,z+k*len]);
      box(shoe,m.bearing,[-6,0,0],[16,19,21],1.8);
      cylinder(shoe,m.under,[0,0,0],r*1.5,13,'z',r*1.5,14);
    }
  }
  bar(rails,m.edge,[139,54,rampStation+15],[139,54,263],17,16,1.8);
  // Angled end post and door stop. The canopy casing above the post
  // follows this same edge all the way down to the deck.
  for(const [z,side] of [[258,1],[-308,-1]]) {
    const mount=group(rails,'Door stop');
    const w=side===1?26:38;
    surface(mount,m.edge,4,30,(u,v)=>shell(z+side*w*u,v,-18));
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
    const end=rampStation-3.5-Math.max(0,y-55)*1.238;
    const bulge=Math.sin(Math.PI*v);
    const [width,run]=through([[x,z],[x-2,mix(z,end,.17)],[x-9,mix(z,end,.42)],
      [128+16*bulge,mix(z,end,.742)],[113+11*bulge,end-1],
      [96+14*bulge,end-8]],u);
    return [width+d,y,run];
  };
  for(const d of [0,-12])surface(cheek,d?m.under:m.skin,15,30,(u,v)=>p(u,v,d));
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
    surface(cheek,m.edge,5,4,(x,y)=>p(u+.074*x,.791+.073*y,1.36));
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
  roundedRoof(g,m);
  lowerRoll(g,m);
}

function roof(u,v,d=0) {
  // Run one smooth surface from the ramp jamb to the rear cockpit.
  // Cross sections share their front control line with the forward shell
  // so the highlight can continue across the junction.
  const a=v*Math.PI/2,c=Math.cos(a),s=Math.sin(a);
  const station=(z,w,top,lean=0,p=.88)=>[
    w*c**p-5*Math.sin(2*a),340+(top-340)*s,z+lean*s
  ];
  // Infer the last two shell frames from the tangent on the other
  // side of the join. Keep the rail level beneath the curved roof.
  const front=roofJoint(v);
  const f=roofJoint(v,.002);
  const step=f.map((n,i)=>(n-front[i])*(i===1?Math.sin(clamp(v/.39)*Math.PI/2):1));
  const near=front.map((n,i)=>n-step[i]*31);
  const far=front.map((n,i)=>n-step[i]*64);
  const guide=station(183,142,523,-10,.869);
  const blend=far.map((n,i)=>mix(n,guide[i],.25));
  const [x,y,z]=through([
    station(-677,106,507,48,.78),station(-604,122,563,23,.7),
    station(-459,133,600,0,.768),station(-270,139,601,0,.735),
    station(-83,141,594,-21),station(66,142,569,-25),
    blend,near,front,front.map((n,i)=>n+step[i]*31)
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
  for(const v of [.064,.233,.676]) {
    tube(fair,v===.064?m.edge:m.under,path(75,u=>roof(u,v,.76)),v===.064?1.37:.83,false,6,1);
  }
  for(const u of [.065,.115,.197,.276,.354,.446,.52,.626,.704,.808,.846,.923,.994]) {
    tube(fair,m.under,path(36,t=>roof(u,.026+.946*t,.72)),.81,false,6,1);
    for(const v of [.083,.214,.259,.483,.713,.933])rivet(fair,m,roof(u+.007,v,1.42),1.34,v<.51?'x':'y');
  }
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
    const [x,y]=through([[103,17],[127,17],[143,21],[156,28],[164,37],[162,41],[149,42]],v);
    const taper=1-.24*(clamp((.139-u)/.139)**2);
    return [x*taper+d*Math.sin(v*1.7),y-d*Math.cos(v*1.7),z];
  };
  surface(roll,m.skin,46,26,(u,v)=>point(u,v));
  for(const s of [.395,.81])tube(roll,m.bearing,path(24,t=>point(t,s,1.23)),1.67,false,7,1);
  for(const u of [.042,.155,.238,.346,.419,.539,.713,.812,.947]) {
    tube(roll,m.under,path(13,t=>point(u,t,.93)),.94,false,6,1);
    rivet(roll,m,point(u+.009,.623,.82),1.48,'x');
  }
}

function interior(parent,m) {
  const bay=group(parent,'Troop bay');
  box(bay,m.under,[0,49,-35],[285,12,594],4.1);
  // Flush floor plates, two strips of lashing points and raised scuff bars.
  for(let j=0;j<8;j++) {
    const z=217-73*j;
    box(bay,m.deck,[0,57,z],[163,6,71.4],1.52);
    for(const s of sides) {
      box(bay,m.bearing,[s*105,57,z],[41,6,71.4],.88);
      for(let k=-3;k<=3;k++)box(bay,m.under,[s*104,60,z+k*10],[35,1.7,3.5],.57);
      const eye=group(bay,'Tie-down',[s*71,60,z]);
      cylinder(eye,m.stock,[0,0,0],6,1.5,'y',6,12);
      ring(eye,m.bearing,[0,.91,0],4,1,'y',12);
      box(eye,m.pin,[0,1,0],[9,1.48,1.6]);
    }
  }
  for(const s of sides) {
    bar(bay,m.edge,[s*83,59,rampStation],[s*83,59,255],4,3,1);
    const h=group(bay,'Ceiling rails');h.scale.x=s;
    cylinder(h,m.pin,[69,297,-92],2.8,703,'z',2.8,16);
    for(const z of [-421,-225,-22,165,243])box(h,m.bearing,[69,314,z],[11,38,9],1.6);
    for(let j=0;j<8;j++) {
      const z=-386+j*82;
      const grab=group(h,'Hand grip',[69,296,z]);
      tube(grab,m.under,[[0,0,-3],[0,-14,-10],[0,-21,-9],[0,-22,8],[0,-17,11],[0,1,3]],1.51,false,6);
      cylinder(grab,m.gasket,[0,-22,0],2.12,16,'z',2.12,10);
    }
    for(let j=0;j<4;j++) {
      const z=-369+181*j;
      box(h,m.bearing,[101,330,z],[29,12,172],2.4);
      box(h,m.cabinLight,[98,323,z],[9,2,85],1.46);
      for(const side of sides)box(h,m.gun,[98,323,z+side*55],[18,3,10],.93);
    }
  }
  box(bay,m.bearing,[0,337,-125],[228,10,755],2);
  for(let j=0;j<8;j++) {
    const z=193-92*j;
    box(bay,m.under,[0,330,z],[103,7,84],2.32);
    for(const s of sides)box(bay,m.bearing,[s*28,326,z],[24,3,69],1.15);
  }
  const bulk=group(bay,'Forward bulkhead',[0,0,258],[0,Math.PI,0]);
  panel(bulk,m.under,[[-132,55],[-156,135],[-113,330],[113,330],[155,135],[133,55]],13,1.63);
  const door=[[-64,60],[-64,221],[-41,241],[41,241],[64,221],[64,60]];
  panel(bulk,m.edge,door,17,3,[0,0,8]);
  panel(bulk,m.stock,door.map(([x,y])=>[x*.89,y*.93+5]),7,2,[0,0,18]);
  box(bulk,m.deck,[0,145,23],[96,164,6],4);
  for(const y of [98,195])box(bulk,m.gun,[0,y,27],[76,3,3],1);
  box(bulk,m.bearing,[0,244,16],[112,14,13],2);
  box(bulk,m.cabinLight,[0,244,24],[88,6,3],2);
  for(const x of [-84,-42,0,42,84]) {
    cylinder(bulk,m.gun,[x,284,7],18,11,'z',18,20);
    cylinder(bulk,m.stock,[x,284,13],15,4,'z',15,18);
    ring(bulk,m.bearing,[x,284,16],13,2,'z',18);
  }
  return bay;
}

// Drop from the 55 cm door sill to the ground at the inspection hover
// height. Allow for the rolled lower edge of the ramp at its outer end.
export const hoverHeight=67/.967;
export const rampAngle=state=>state==='lower'?
  -Math.PI/2-Math.asin((55+hoverHeight-10.65)/tailLength):-Math.atan(1.238);

function aftRamp(parent,m,state) {
  const ramp=group(parent,'Loading ramp',[0,55,rampStation],[rampAngle(state),0,0]);
  const hull=[[-101,-3],[-114,46],[-111,294],[-97,tailLength],[97,tailLength],[111,294],[114,46],[101,-3]];
  panel(ramp,m.skin,hull,16,3).name='Ramp shell';
  panel(ramp,m.under,hull.map(([x,y])=>[x*.899,y*.97+3]),7,2,[0,0,10]);
  for(let i=0;i<11;i++) {
    const y=24+i*38.42;
    box(ramp,m.deck,[0,y,14],[160,35,4],1.2);
    for(let k=-1;k<=1;k++)box(ramp,m.bearing,[0,y+k*10,16],[149,3,2],.87);
  }
  box(ramp,m.edge,[0,350,-10],[167,137,9],2.6);
  box(ramp,m.deck,[0,349,-15],[139,109,6],1.86);
  for(const s of sides) {
    box(ramp,m.edge,[s*88,215,-8],[14,394,11],2.7);
    box(ramp,m.under,[s*48,138,-10],[10,213,4],1.94);
    cylinder(ramp,m.under,[s*89,4,0],14,62,'x');
    for(const y of [44,117,199,272,351,409])rivet(ramp,m,[s*91,y,-15],2.8,'z');
  }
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
