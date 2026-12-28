import {group,box,cylinder,ellipsoid,loft,ring,sides,tau} from '../model/geometry.js';
import {bar,linkage} from '../machines/hardware.js';
import {facets} from '../machines/sheet.js';
import {turned} from '../props/fabrication.js';
import {rivet} from './chassis.js';
import {rideHeight,wheel as brokenWheel,wheelbase} from './turboGear.js';

// Same pillar, axle and ram stations as before. Only the bodies are new.
const pillar=202,track=319,anchor=[188,350,96],ball=[-12,10,26];

// A tall balloon tire with round shoulders and four deep grooves.
const section=[[-62,92],[-76,95],[-83,107],[-84,124],[-80,140],[-71,151],[-60,156],[-46,157],[-44,143],[-34,143],[-32,158],
  [-16,158],[-14,143],[-5,143],[-3,158],[3,158],[5,143],[14,143],[16,158],[32,158],[34,143],[44,143],
  [46,157],[60,156],[71,151],[80,140],[84,124],[83,107],[76,95],[62,92]];

export function wheel(h,m) {
  loft(h,m.tire,section,null,52).rotateZ(-Math.PI/2);
  for(let i=0;i<30;i++) {
    const t=group(h,'Tread shoe',[0,0,0],[tau*(i+.5)/30,0,0]);
    for(const s of sides) {
      box(t,m.tread,[s*64,144,0],[31,16,22],0,[0,s*.14,-s*.4]);
      box(t,m.tread,[s*24,155,-10],[16,8,20]);
    }
  }
  // Deep steel dish, pale domed cap and one broad raised bar.
  const face=group(h,'Hub cap',[0,0,0],[0,0,-Math.PI/2]);
  turned(face,m.bearing,[[93,60],[97,74],[92,80],[87,76],[83,50],[70,46]],44);
  turned(face,m.foot,[[74,44],[74,56],[69,61],[50,67],[48,64],[.1,64]],40);
  box(h,m.under,[66,0,0],[6,34,98],2);
  box(h,m.bearing,[71,0,0],[9,20,84],3);
  for(let i=0;i<10;i++) {
    const a=tau*(i+.5)/10;
    rivet(h,m,[54,80*Math.cos(a),80*Math.sin(a)],6,'x',m.edge);
  }
  // Hub motor and brake drum on the inboard side.
  cylinder(h,m.under,[-20,0,0],91,86,'x',91,36);
  cylinder(h,m.gun,[-70,0,0],78,20,'x',86,32);
  cylinder(h,m.bearing,[-82,0,0],54,8,'x',58,28);
}

export function station(side,m,i,{travel=0,steer=0,spin=0,state='ready',lost=false}={}) {
  const mount=group(side,'Suspension station',[0,0,wheelbase[i]]);
  // Cast shoulder from the keel out over the tire. It carries the pillar.
  const slab=(x,y0,y1,z,c)=>[[x,y1,z-c],[x,y1-c,z],[x,y0+c,z],[x,y0,z-c],[x,y0,-z+c],[x,y0+c,-z],[x,y1-c,-z],[x,y1,-z+c]];
  facets(mount,m.bearing,[slab(150,282,396,72,16),slab(178,326,396,64,16),slab(212,360,396,56,14),slab(252,364,394,42,12)]);
  cylinder(mount,m.under,[pillar,318,0],33,106,'y',33,32);
  for(const y of [276,338])cylinder(mount,m.bearing,[pillar,y,0],36,17,'y',36,32);
  for(const z of sides)rivet(mount,m,[240,398,z*22],7,'y',m.edge);

  const carrier=group(mount,'Suspension carrier',[pillar,rideHeight+travel,0]);
  cylinder(carrier,m.pin,[0,108,0],23,206,'y',23,28);
  for(const y of [52,66,80])ring(carrier,m.black,[0,y,0],25,4.5,'y',24);
  cylinder(carrier,m.bearing,[0,0,0],30,92,'y',30,28);
  ellipsoid(carrier,m.bearing,ball,[20,20,20],null,16);

  const knuckle=group(carrier,'Steering knuckle',[0,0,0],[0,steer,0]);
  for(const y of sides)facets(knuckle,m.under,[[-30,30],[8,44],[30,40]].map(([x,z])=>
    [[x,y*22,z],[x,y*46,z*.8],[x,y*46,-z*.8],[x,y*22,-z]]));
  bar(knuckle,m.bearing,[2,34,-28],[6,34,-62],12,14,2);
  if(lost)cylinder(knuckle,m.char,[41,0,0],21,30,'x',17,18);
  else {
    const road=group(knuckle,'Road wheel',[track-pillar,0,0],[spin,0,0]);
    if(state==='ready')wheel(road,m);
    else brokenWheel(road,{...m,skin:m.foot},state);
  }

  // Brake ram on a round trunnion under the hull shelf.
  const [bx,by,bz]=[pillar+ball[0],rideHeight+travel+ball[1],ball[2]];
  cylinder(mount,m.under,[180,anchor[1],anchor[2]],44,52,'x',44,32);
  cylinder(mount,m.bearing,[212,anchor[1],anchor[2]],38,14,'x',34,32);
  cylinder(mount,m.edge,[220,anchor[1],anchor[2]],16,8,'x',14,20);
  const [housing,length]=linkage(mount,'Radius ram',anchor,[bx,by,bz]);
  ellipsoid(housing,m.bearing,[0,0,0],[27,27,27],null,18);
  cylinder(housing,m.under,[0,62,0],19,96,'y',19,24);
  cylinder(housing,m.bearing,[0,106,0],22,16,'y',22,24);
  const [rod]=linkage(carrier,'Radius rod',ball,[anchor[0]-pillar,anchor[1]-rideHeight-travel,anchor[2]]);
  cylinder(rod,m.pin,[0,length*.5-15,0],11,length-34,'y',11,18);
  return mount;
}
