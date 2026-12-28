import {group,box,cylinder,panel,sides,tau} from '../model/geometry.js';
import {bar} from '../machines/hardware.js';
import {cutPlate,depotMaterials,fastener,indicator,outline,plate,rim,up} from './fabrication.js';

// The two cases use the same 900 mm stations, end caps and lifting sockets.
// Each face has its own plane. Local +Z points out through the armor.
export const seat=838;
export const openLid={y:450,z:-480,angle:-Math.PI/2};
const centers=wide=>wide?[-450,450]:[0];

function coupling(face,m,x,name) {
  const socket=group(face,'Coupling socket',[x,0,0]);
  cylinder(socket,m.rim,[0,0,-24],121,10,'z',116,48);
  cylinder(socket,m.trim,[0,0,-18],111,11,'z',103,48);
  cylinder(socket,m.black,[0,0,-12.5],94,3,'z',91,48);
  cylinder(socket,m.bearing,[0,0,-11],48,2,'z',48,32);
  const cap=group(socket,name,[0,0,-10]);
  cylinder(cap,m.rim,[0,0,2],85,4,'z',82,36);
  cylinder(cap,m.cap,[0,0,4],79,5,'z',75,36);
  cylinder(cap,m.trim,[0,0,6.5],46,1,'z',45,24);
  cylinder(cap,m.blue,[0,0,7],41,1,'z',39,12);
  for(let i=0;i<6;i++) {
    const a=i*tau/6;
    fastener(cap,m,60*Math.sin(a),60*Math.cos(a),6.25,7.5);
  }
  for(const s of sides) {
    box(cap,m.black,[s*29,0,7.55],[9,24,1.5],.7);
    box(cap,m.rim,[s*28,0,8.14],[3,19,.9],.4);
    box(socket,m.rim,[0,s*102,-12.5],[18,10,3],.9);
  }
  cylinder(cap,m.black,[0,0,7.48],15,1,'z',14.5,6);
  cylinder(cap,m.bearing,[0,0,8],10,1,'z',10,6);
  box(cap,m.ceramic,[0,71,6.73],[10,6,1],.4);
  return cap;
}

// The inside corner of every skin follows the socket. There is no decal
// over the cross. It is the unplated casting between adjacent quadrants.
const relief=[[30,122],[64,108],[92,86],[111,59],[122,30]];
function quadrant(g,m,x,s,t,top=false) {
  const corner=top?[[412,30],[412,385],[385,412],[30,412]]:
    [[421,30],[421,379],[30,379]];
  const path=[...relief,...corner].map(([a,b])=>[x+s*a,t*b]);
  // Openings stay clear of the diagonal rib and of the stacking pads.
  const at=([a,b,w,h])=>[x+s*a,t*b,w,h];
  const vents=(top?[0,1,2]:[0,1,2,3]).map(i=>at(top?[184,48+i*26,78,13]:[322,55+i*31,146,16]));
  const pocket=at(top?[82,184,62,78]:[113,240,102,88]);
  cutPlate(g,m.blue,path,[...vents,pocket],20,5,[0,0,top?-15:-18]);
  recess(g,m,vents,pocket,top?0:-3,s*t>0);
  if(!top) {
    bar(g,m.trim,[x+s*93,t*91,-3],[x+s*409,t*372,-3],3.4,1.05,.38);
    box(g,m.band,[x+s*226,t*344,-2.76],[389,54,1.5],.65);
    for(const d of [48,394])fastener(g,m,x+s*d,t*289,-3.1,6.5);
  }
}

// Fill the openings of one panel. Slats lean inside the vents. The
// pocket holds a pull bar on one diagonal and a stock plate on the other.
function recess(g,m,vents,[x,y,w,h],face,pull) {
  const k=group(g,'Panel recess',[0,0,face]);
  for(const [u,v,a,b] of vents) {
    box(k,m.black,[u,v,-14],[a+12,b+10,2]);
    box(k,m.rim,[u,v,-8],[a+4,3.2,9],.8,[.5,0,0]);
  }
  box(k,pull?m.black:m.trim,[x,y,-14],[w+12,h+12,2]);
  if(pull) {
    cylinder(k,m.bearing,[x,y,-6.5],4.6,h+8,'y',4.6,14);
    box(k,m.band,[x,y,-6.5],[11.5,h*.5,11.5],2).name='Pull grip';
  } else {
    box(k,m.ceramic,[x,y,-10.5],[w*.74,h*.7,5],1);
    for(let i=0;i<3;i++)box(k,m.trim,[x-w*.05,y+(i-1)*h*.18,-7.8],[w*(i?.5:.36),h*.06,1]);
    box(k,m.signal,[x+w*.27,y+h*.18,-7.8],[w*.1,h*.12,1.2]);
  }
}

function middle(g,m,t,top=false) {
  const line=relief.map(([x,y])=>[x-450,y*t]);
  const path=[...line,...[...line].reverse().map(([x,y])=>[-x,y]),
    [420,t*(top?412:379)],[-420,t*(top?412:379)]];
  // A service hatch sits in its own opening between the two locks.
  const hatch=[0,t*(top?172:122),top?300:250,top?108:122],[,y,w,h]=hatch,face=top?0:-3;
  cutPlate(g,m.blue,path,[hatch],20,5,[0,0,face-15]);
  const door=group(g,'Service hatch',[0,y,face]);
  box(door,m.black,[0,0,-14],[w+12,h+12,2]);
  box(door,m.cap,[0,0,-9],[w-12,h-12,10],2);
  box(door,m.trim,[-w*.2,0,-3.4],[w*.38,h*.62,1.6],.6);
  for(let i=-2;i<=2;i++)box(door,m.rim,[-w*.2,i*h*.11,-2.4],[w*.33,h*.045,2],.6);
  box(door,m.ceramic,[w*.24,h*.16,-3.4],[w*.3,h*.24,1.4],.5);
  box(door,m.band,[w*.24,-h*.2,-3.4],[w*.3,h*.12,1.4],.5).name='Hatch label';
  for(const a of sides)for(const b of sides)fastener(door,m,a*(w/2-16),b*(h/2-16),-3.6,5.5);
  if(!top) {
    for(const s of sides) {
      bar(g,m.trim,[s*357,t*91,-3],[s*41,t*372,-3],3.4,1.05,.38);
      fastener(g,m,s*402,t*289,-3.1,6.5);
    }
    box(g,m.band,[0,t*344,-2.76],[838,54,1.5],.65);
  }
}

function skin(g,m,wide,top=false) {
  const along=top?413:381;
  for(const x of centers(wide)) {
    for(const t of sides) {
      box(g,m.trim,[x,t*(along+104)/2,-25],[54,along-102,9],2).name='Upright channel';
      if(!top) {
        const guide=group(g,'Lock guide',[x,t*203,-20.5]);
        box(guide,m.rim,[0,0,0],[30,140,6],2.2);
        box(guide,m.black,[0,0,3],[18,118,3],1.2);
        box(guide,m.trim,[0,0,5],[10,92,4],1.5);
        for(const s of sides)fastener(g,m,x,t*(341+18*s),-20.5,7);
      }
      for(const s of sides) {
        if(!wide||x*s>0)quadrant(g,m,x,s,t,top);
      }
      const span=wide&&t*x<0?450:424;
      box(g,m.trim,[x+t*(span+104)/2,0,-25],[span-102,54,9],2);
    }
    coupling(g,m,x,top?'Lid plug':'Rotary lock');
  }
  if(wide)for(const t of sides)middle(g,m,t,top);
}

function casing(body,m,wide,w) {
  const tub=group(body,'Cargo well');
  plate(tub,m.trim,w-2,448,27,33,58,6);
  plate(tub,m.liner,w-52,398,18,65,12,2);
  rim(tub,m.trim,w-25,425,25,443,772,34,3);
  rim(tub,m.liner,w-57,393,11,449,766,8,1);
  rim(tub,m.rim,w-14,436,27,831,12,51,2);
  rim(tub,m.gasket,w-28,422,22,837,2,13,.45);
  for(const x of centers(wide)) {
    const floor=group(tub,'Dunnage',[x,71,0],up);
    panel(floor,m.gasket,outline(361,361,44),5,2.4,[0,0,2.4]);
    for(let j=-3;j<=3;j++)
      box(floor,m.graphite,[j*92,0,8],[65,642,6],2.4);
    for(const s of sides)for(const t of sides) {
      const foot=group(tub,'Stacking pad',[x+s*303,0,t*303],up);
      panel(foot,m.gasket,outline(86,86,25),6,2,[0,0,5]);
    }
    const base=group(tub,'Base casting',[x,4,0],[Math.PI/2,0,0]);
    panel(base,m.liner,outline(304,304,143),1.2,.7);
    panel(base,m.trim,outline(264,264,123),.8,.6,[0,0,1.3]);
    for(const s of sides) {
      box(base,m.rim,[0,s*330,1],[330,17,3],1);
      box(base,m.rim,[s*330,0,1],[17,330,3],1);
      for(const t of sides)fastener(base,m,s*178,t*178,2.25,9);
    }
  }
  for(const s of sides)for(const t of sides) {
    const rail=group(tub,'Corner post',[s*(w-24),0,t*426]);
    rail.scale.set(s,1,t);
    panel(rail,m.cap,[[-10,-22],[-2,-22],[22,2],[22,10],[-10,10]],
      756,1.8,[0,450,0],up);
    for(const side of sides) {
      const catchPlate=group(rail,'Corner shield',[10,450+side*346,10],[0,Math.PI/4,0]);
      box(catchPlate,m.band,[0,0,1.35],[34,50,2.3],1.1);
      fastener(catchPlate,m,0,0,2.47,5);
    }
  }
  for(let j=0;j<4;j++) {
    const a=j*Math.PI/2,h=j%2?w:450;
    const face=group(body,'Cargo face',[h*Math.sin(a),450,h*Math.cos(a)],[0,a,0]);
    skin(face,m,wide&&!(j%2));
    if(!j)indicator(face,m,[w-81,227,-4.1],.94).scale.z=.48;
  }
}

function cover(g,m,wide,w) {
  plate(g,m.cap,w,450,26,14,28,5);
  plate(g,m.trim,w-73,377,21,-6,15,2);
  rim(g,m.rim,w-90,360,24,-16,8,17,1.5);
  for(const x of centers(wide)) {
    const rib=group(g,'Lid brace',[x,-15,0],up);
    for(const s of sides) {
      box(rib,m.liner,[0,0,0],[882,36,14],2,[0,0,s*.774]);
    }
  }
  rim(g,m.cap,w-1,449,28,43,35,41,5);
  const top=group(g,'Cover skin',[0,62,0],up);
  skin(top,m,wide,true);
  for(const s of sides)for(const t of sides)
    fastener(top,m,s*(w-26),t*424,-1.5,8);
}

export function crate(model,m,spec) {
  depotMaterials(m);
  const wide=spec.machine==='cargoBox',w=wide?900:450;
  const body=group(model,'Container');
  casing(body,m,wide,w);
  if(spec.lid!=='closed') {
    for(const cap of body.getObjectsByProperty('name','Rotary lock'))cap.rotation.z=Math.PI/2;
  }
  let lid;
  if(spec.lid!=='off') {
    lid=group(model,'Removable lid',[0,seat,0]);
    cover(lid,m,wide,w);
    if(spec.lid==='open') {
      lid.position.set(0,openLid.y,openLid.z);
      lid.rotation.x=openLid.angle;
    }
  }
  return {head:body,weapon:lid||body};
}
