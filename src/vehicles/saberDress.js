import {box,cylinder,group,sides,tube} from '../model/geometry.js';
import {bar} from '../machines/hardware.js';
import {rivet} from './chassis.js';
import {access,faceOf,louvers,openBay,plate,rail,screws} from './dress.js';

const up=[0,1,0],slant=[1,2,0];
// One side of the tank, built on the mirrored runner. Coordinates match
// the plates in saberSkid.js. Each face keeps a margin to its seams.
export function runnerDress(g,m,at) {
  const h=group(g,'Runner fittings');
  const crown=(z0,z1)=>{
    const [[,a,c,,t],[,A,C,,T]]=[at(z0),at(z1)];
    return faceOf([[a,t,z0],[c,t,z0],[C,T,z1],[A,T,z1]],up);
  };
  const slope=(z0,z1)=>{
    const [[,,c,d,t,y],[,,C,D,T,Y]]=[at(z0),at(z1)];
    return faceOf([[c,t,z0],[d,y,z0],[D,Y,z1],[C,T,z1]],slant);
  };
  // Shoulder, main wedge and toe carry three different layouts.
  const back=faceOf([[253,114.5,313],[467,114.5,313],[467,114.5,398],[256,114.5,398]],up);
  plate(h,m.patch,back,[.06,.5,.12,.88]);screws(h,m,back,[.06,.5,.12,.88],3.2,3);
  louvers(h,m,back,[.56,.94,.14,.86],7);
  const wedge=crown(398,602);
  access(h,m,wedge,[.06,.44,.5,.92],m.edge);
  plate(h,m.skin,wedge,[.52,.94,.5,.92]);screws(h,m,wedge,[.52,.94,.5,.92],3.2,3);
  plate(h,m.skin,wedge,[.06,.4,.08,.42]);
  const side=slope(398,602);
  openBay(h,m,side,[.16,.84,.1,.44]);
  plate(h,m.patch,side,[.1,.9,.5,.68]);
  plate(h,m.skin,side,[.1,.9,.72,.93]);screws(h,m,side,[.1,.9,.72,.93],3.2,3);
  const toe=crown(609,778);
  plate(h,m.edge,toe,[.1,.9,.08,.46]);
  for(let i=0;i<4;i++)bar(h,m.black,toe.at(.22+i*.16,.15,4),toe.at(.22+i*.16,.38,4),6,2,.5);
  const tip=slope(609,778);
  plate(h,m.skin,tip,[.12,.88,.08,.48]);plate(h,m.panel,tip,[.12,.88,.56,.92]);
  // The bay roof has walkway treads, a vent pair and boarding steps.
  const deck=faceOf([[247,115.5,-120],[455,115.5,-120],[465,115.5,304],[251,115.5,304]],up);
  louvers(h,m,deck,[.34,.9,.44,.62],8);
  plate(h,m.patch,deck,[.34,.9,.66,.9]);screws(h,m,deck,[.34,.9,.66,.9],3.2,3);
  rail(h,m,deck,[.62,.7],[.62,.86],11);
  const flank=faceOf([[453,115,-120],[540,95,-120],[540,95,304],[467,115,304]],slant);
  for(const [v0,v1] of [[.03,.2],[.23,.4],[.6,.77],[.8,.97]])plate(h,m.panel,flank,[.1,.9,v0,v1]);
  plate(h,m.under,flank,[.12,.88,.43,.57],2);
  for(const v of [.46,.5,.54])bar(h,m.bearing,flank.at(.2,v,4),flank.at(.8,v,4),5,5,1);
  // Stern block: access to the burner, layered cover and marker lamps.
  const burner=faceOf([[253,146,-618],[495,146,-618],[490,142,-688],[254,142,-688]],up,2);
  access(h,m,burner,[.06,.44,.1,.9],m.panel);louvers(h,m,burner,[.52,.94,.14,.86],8);
  const fall=faceOf([[490,142,-694],[625,79,-694],[524,43,-832],[452,77,-832]],slant,2);
  plate(h,m.panel,fall,[.1,.9,.08,.42]);plate(h,m.oxide,fall,[.1,.9,.5,.76]);
  const lamp=group(h,'Running lamp',fall.at(.5,.87,3));
  box(lamp,m.under,[0,0,0],[37,9,13],2);
  box(lamp,m.hot,[0,5,0],[24,3,8],1);
  // Hose pair along the inner edge feeds the drive from the nose.
  for(const [x,r] of [[266,5.4],[279,4]])tube(h,m.black,[[x+4,111,296],[x+2,121,268],[x,123,60],[x-2,123,-70],[x-3,112,-112]],r,false,8,3);
  for(const z of [232,96,-34])box(h,m.edge,[272,121,z],[31,13,9],1.6);
}

// Raised courses on the red deck beside the hull.
export function deckDress(side,m,y) {
  const h=group(side,'Deck fittings');
  const cell=(a,b,z0,z1)=>{
    const p=(x,z)=>[x,y(x,z)+12.2,z];
    return faceOf([p(a[0],z0),p(b,z0),p(b,z1),p(a[1],z1)],up,0);
  };
  const front=cell([163,196],307,136,292);
  plate(h,m.panel,front,[.06,.95,.08,.46]);
  louvers(h,m,front,[.3,.94,.54,.92],7);
  const mid=cell([205,176],307,8,112);
  access(h,m,mid,[.06,.48,.12,.88],m.panel);plate(h,m.patch,mid,[.55,.94,.12,.88]);screws(h,m,mid,[.55,.94,.12,.88],3.2,3);
  const aft=cell([236,226],307,-184,-14);
  plate(h,m.panel,aft,[.08,.92,.6,.94]);
  plate(h,m.oxide,aft,[.08,.92,.06,.4]);
  const store=group(h,'Stowage roll',[272,y(272,-256)+22,-256]);
  cylinder(store,m.webbing,[0,0,0],12,83,'z',12,20);
  for(const z of [-30,0,30])cylinder(store,m.black,[0,0,z],12.9,5,'z',12.9,20);
  box(store,m.under,[0,-10,0],[31,5,95],1.2);
}

// Roof of the cabin and both gun housings.
export function cabinDress(g,m) {
  const h=group(g,'Cabin fittings outside');
  const brow=faceOf([[-60,342.5,-270],[60,342.5,-270],[55,315.6,-154],[-55,315.6,-154]],up);
  access(h,m,brow,[.08,.92,.08,.44],m.skin);louvers(h,m,brow,[.12,.88,.54,.9],8);
  for(const s of sides) {
    const roof=faceOf([[s*112,361,-636],[s*171,361,-636],[s*171,361,-586],[s*112,361,-586]],up);
    plate(h,m.patch,roof,[.05,.95,.06,.94]);
    for(let i=0;i<4;i++)bar(h,m.under,roof.at(.2+i*.2,.2,4),roof.at(.2+i*.2,.8,4),5,2,.5);
  }
}
export function breechDress(carrier,m) {
  const top=faceOf([[-29,51.8,-96],[29,51.8,-96],[29,51.8,30],[-29,51.8,30]],up,0);
  const h=group(carrier,'Breech cover');
  louvers(h,m,top,[.1,.9,.06,.42],6);access(h,m,top,[.1,.9,.5,.94],m.edge);
}
export function visionBlocks(ring,m) {
  for(const a of [.75,1.45,2.2,-2.2,-1.45,-.75]) {
    const p=group(ring,'Vision block',[Math.sin(a)*119,8,Math.cos(a)*119],[0,a,0]);
    box(p,m.under,[0,0,0],[29,17,17],2);
    box(p,m.window,[0,2,8.6],[21,8,2],.7);
    box(p,m.edge,[0,10,1],[31,4,20],1.1);
    for(const s of sides)rivet(p,m,[s*11,-6,8.6],1.9);
  }
}
