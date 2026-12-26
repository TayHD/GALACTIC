import {box,panel,cylinder,ring,group,patch,surface,tube,sides,through,mix,clamp} from '../model/geometry.js';
import {bar,shaft} from '../machines/hardware.js';
import {rivet,fasteners} from './chassis.js';

// The doors bend around the belt of the pressure hull. Their tracks run
// the length of the bay. The forward leaf rides outside the aft one.
export const travel=state=>state==='open'?1:state==='half'?.5:0;
export const offsets=(front,t)=>front?[25*clamp(t*4),0,-356*t]:[0,0,-61*t];
const sideProfile=[[149,53,0],[164,64,1],[176,94,11],[189,130,23],[192,152,31],
  [190,168,37],[176,212,55],[160,257,71],[145,303,87],[134,334,98],[131,342,102]];
const shell=(z,t,d=0)=>{
  const a=through(sideProfile,t,.43);
  return [a[0]+d,a[1],z+a[2]];
};
const path=(n,f)=>Array.from({length:n},(_,i)=>f(i/(n-1)));

function leaf(g,m,front,state) {
  const part=group(g,front?'Forward leaf':'Aft leaf',offsets(front,travel(state)));
  const count=front?2:3;
  const left=front?-83:-410,right=front?256:-85;
  const point=(u,v,d)=>shell(mix(left,right,u),v,d);
  // Closed through-slots with separate rolled reveals on each side.
  for(let i=0;i<count;i++) {
    const l=i/count,r=(i+1)/count;
    const z=mix(left,right,(l+r)/2);
    const t=v=>.167+.643*v;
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
  for(const [x,y,z,r,len] of [[124,334,-72,6,866],[138,61,-114,5,758],[129,70,-114,4,753]]) {
    shaft(rails,m.pin,[x,y,z-len/2],[x,y,z+len/2],r);
    for(const k of [-.49,-.23,0,.27,.49]) {
      const shoe=group(rails,'Runner',[x,y,z+k*len]);
      box(shoe,m.bearing,[-6,0,0],[16,19,21],1.8);
      cylinder(shoe,m.under,[0,0,0],r*1.5,13,'z',r*1.5,14);
    }
  }
  bar(rails,m.edge,[139,54,-523],[139,54,263],17,16,1.8);
  // Angled end post and door stop. The canopy casing above the post
  // follows this same edge all the way down to the deck.
  for(const [z,side] of [[258,1],[-441,-1]]) {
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
    const [x,y,z]=shell(-398,v,-20);
    return [mix(x,94+25*Math.sin(Math.PI*v),u)+d,y,
      mix(z,-550-106*v,u)+8*Math.sin(Math.PI*u)*v];
  };
  for(const d of [0,-12])surface(cheek,d?m.under:m.skin,15,30,(u,v)=>p(u,v,d));
  for(const t of [0,1])surface(cheek,m.edge,4,30,(u,v)=>p(t,v,-u*12));
  for(const u of [.15,.8]) {
    tube(cheek,m.edge,path(21,v=>p(u,v,1.86)),2.33,false,6,1);
    for(const v of [.13,.22,.82,.91])rivet(cheek,m,p(u,v,3),1.83,'x');
  }
  const fair=group(g,'Bay header');
  for(const [t,b] of [[0,1],[1,.73]]) {
    const d=t===0?3:-4;
    patch(fair,t===0?m.skin:m.under,[
      [[105+d,338,-669],[121+d,338,-541],[131+d,338,-298],[134+d,338,-33],[136+d,338,238],[132+d,338,355],[123+d,344,424]],
      [[98+d,400,-669],[116+d,418,-548],[127+d,425,-299],[130+d,419,-41],[131+d,392,232],[123+d,373,352],[119+d,353,418]],
      [[81+d,513,-622],[102+d,537,-536],[111+d,558,-292],[113+d,544,-26],[107+d,476,195],[87+d,429,315],[66+d,388,412]]
    ],b*.22,7);
  }
  tube(fair,m.edging,[[105,338,-669],[121,338,-541],[131,338,-298],[134,338,-33],[136,338,238],[132,338,355],[123,344,424]],3.51);
  for(let i=0;i<8;i++) {
    const z=301-99*i;
    box(fair,m.under,[z< -330?131:136,352,z],[5,10,41],1);
    box(fair,m.trim,[z< -330?134:139,352,z],[3,7,33],.7);
    if(i>3)bar(fair,m.edge,[134,360,z],[121,488+z*.017,z-20],6.4,3.5,1.5);
  }
}

function interior(parent,m) {
  const bay=group(parent,'Troop bay');
  box(bay,m.under,[0,49,-128],[285,12,780],4.1);
  // Flush floor plates, two strips of lashing points and raised scuff bars.
  for(let j=0;j<10;j++) {
    const z=217-76*j;
    box(bay,m.deck,[0,57,z],[163,6,74.4],1.52);
    for(const s of sides) {
      box(bay,m.bearing,[s*105,57,z],[41,6,74.4],.88);
      for(let k=-3;k<=3;k++)box(bay,m.under,[s*104,60,z+k*10],[35,1.7,3.5],.57);
      const eye=group(bay,'Tie-down',[s*71,60,z]);
      cylinder(eye,m.stock,[0,0,0],6,1.5,'y',6,12);
      ring(eye,m.bearing,[0,.91,0],4,1,'y',12);
      box(eye,m.pin,[0,1,0],[9,1.48,1.6]);
    }
  }
  for(const s of sides) {
    bar(bay,m.edge,[s*83,59,-521],[s*83,59,255],4,3,1);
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

export const rampAngle=state=>state==='lower'?-1.917:-.486;

function aftRamp(parent,m,state) {
  const ramp=group(parent,'Loading ramp',[0,55,-518],[rampAngle(state),0,0]);
  const hull=[[-101,-3],[-114,46],[-111,213],[-97,311],[97,311],[111,213],[114,46],[101,-3]];
  panel(ramp,m.skin,hull,16,3);
  panel(ramp,m.under,hull.map(([x,y])=>[x*.899,y*.97+3]),7,2,[0,0,10]);
  for(let i=0;i<8;i++) {
    const y=23+i*37;
    box(ramp,m.deck,[0,y,14],[160,35,4],1.2);
    for(let k=-1;k<=1;k++)box(ramp,m.bearing,[0,y+k*10,16],[149,3,2],.87);
  }
  box(ramp,m.edge,[0,247,-10],[167,107,9],2.6);
  box(ramp,m.deck,[0,244,-15],[139,77,6],1.86);
  for(const s of sides) {
    box(ramp,m.edge,[s*88,145,-8],[14,262,11],2.7);
    box(ramp,m.under,[s*48,93,-10],[10,118,4],1.94);
    cylinder(ramp,m.under,[s*89,4,0],14,62,'x');
    for(const y of [44,117,199,272])rivet(ramp,m,[s*91,y,-15],2.8,'z');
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
