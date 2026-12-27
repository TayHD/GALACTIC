import {box,cylinder,group,sides,tube,V} from '../model/geometry.js';
import {bar} from '../machines/hardware.js';
import {hatch} from './chassis.js';
import {access,faceOf,louvers,openBay,plate,rail,screws} from './dress.js';

const up=[0,1,0];
// A cell that takes a hit stays bare, so the torn skin below it shows.
const hits={
  ready:[],
  damaged:['bow:r','waistFore','low:l','stern:r'],
  wreck:['glacis','bow:l','bow:r','waistAft','flankAft:r','low:l','low:r','high:r','stern:l','stern:r','sternRoof']
};
// Fittings for the bare armor of the A6. Quads match the hull stations in
// turboHull.js and leave the doors, guns, pods and visors clear.
export function turboDress(g,m,condition) {
  const h=group(g,'Hull fittings'),open=key=>!hits[condition].includes(key);
  const roof=(x0,x1,z0,y0,z1,y1)=>faceOf([[x0,y0,z0],[x1,y0,z0],[x1,y1,z1],[x0,y1,z1]],up);
  if(open('glacis')) {
    // Three courses on the bow slope, with treads up the middle.
    const s=roof(-168,168,738,629,868,577);
    plate(h,m.edge,s,[.02,.3,.1,.84]);screws(h,m,s,[.02,.3,.1,.84],3.2,3.4);
    plate(h,m.edge,s,[.7,.98,.1,.84]);screws(h,m,s,[.7,.98,.1,.84],3.2,3.4);
    access(h,m,s,[.35,.65,.12,.5],m.patch);
    for(const v of [.6,.7,.8])bar(h,m.under,s.at(.37,v,3),s.at(.63,v,3),7,4,1);
    for(const x of sides) {
      const lamp=group(h,'Bow lamp',s.at(x<0?.06:.94,.93,8));
      box(lamp,m.under,[0,0,0],[37,17,17],2.2);
      box(lamp,m.lamp,[0,1,8.7],[27,8,2],.8);
      box(lamp,m.edge,[0,10,2],[41,4,21],1.2);
    }
  }
  if(open('waistFore')) {
    // Engine deck on the long slope behind the main turret.
    const s=roof(-190,190,-311,675,-198,731);
    louvers(h,m,s,[.05,.33,.14,.86],9);louvers(h,m,s,[.67,.95,.14,.86],9);
    plate(h,m.patch,s,[.38,.62,.12,.88]);screws(h,m,s,[.38,.62,.12,.88],3.2,3.4);
    rail(h,m,s,[.42,.5],[.58,.5],12);
  }
  if(open('waistAft')) {
    const s=roof(-204,204,-190,735,-76,788);
    for(const [u0,u1] of [[.04,.27],[.73,.96]]) {
      plate(h,m.edge,s,[u0,u1,.1,.9]);
      for(let i=0;i<4;i++)bar(h,m.under,s.at(u0+.04,.24+i*.17,4.4),s.at(u1-.04,.24+i*.17,4.4),7,3,.8);
    }
    plate(h,m.skin,s,[.31,.69,.08,.92]);
    for(const u of [.41,.59]) {
      const lid=group(h,'Roof hatch',s.at(u,.5,4));
      lid.quaternion.setFromUnitVectors(V(0,1,0),V(...s.at(u,.5,5)).sub(V(...s.at(u,.5,4))).normalize());
      hatch(lid,m,25,false);
    }
  }
  if(open('sternRoof'))for(const x of sides) {
    const s=roof(x*112,x*186,-812,680,-762,680);
    plate(h,m.patch,s,[.05,.95,.06,.94]);
    const rack=group(h,'Antenna base',[x*158,684,-656]);
    cylinder(rack,m.under,[0,3,0],13,9,'y',11,20);
    cylinder(rack,m.bearing,[0,14,0],6,19,'y',4,14);
    tube(rack,m.black,[[0,20,0],[x*1,64,-3],[x*3,117,-11]],1.9,false,6).userData.relief=null;
  }
  // Loose strips around the hatch, mast and gun on the main roof.
  const top=roof(-205,-32,206,791,296,791);
  plate(h,m.edge,top,[.03,.6,.08,.9]);screws(h,m,top,[.03,.6,.08,.9],3.2,3.4);
  const fore=roof(50,204,358,791,398,791);
  for(const [a,b] of [[.02,.48],[.52,.98]])plate(h,m.patch,fore,[a,b,.08,.92]);

  for(const x of sides) {
    const side=group(h,x>0?'Left fittings':'Right fittings'),c=x>0?':l':':r';side.scale.x=x;
    const wall=(z0,w0,z1,w1,y0,y1)=>faceOf([[w0,y0,z0],[w1,y0,z1],[w1,y1,z1],[w0,y1,z0]],[1,0,0]);
    if(open('bow'+c)) {
      const s=wall(408,236,580,236,474,592);
      openBay(side,m,s,[.06,.44,.1,.92]);
      plate(side,m.patch,s,[.5,.95,.52,.92]);screws(side,m,s,[.5,.95,.52,.92],3.2,3.4);
      plate(side,m.edge,s,[.5,.95,.08,.44]);
    }
    // Between the door, pod and flank gun.
    if(open('high'+c)) {
      const s=wall(74,236.2,221,236.2,602,762);
      plate(side,m.skin,s,[.06,.94,.56,.95]);screws(side,m,s,[.06,.94,.56,.95],3.2,3.4);
      louvers(side,m,s,[.08,.5,.08,.48],6);access(side,m,s,[.56,.94,.08,.48],m.patch);
    }
    if(open('low'+c)) {
      const s=wall(199,236.2,398,236.2,474,574);
      access(side,m,s,[.04,.32,.1,.92],m.edge);plate(side,m.skin,s,[.37,.68,.1,.92]);
      louvers(side,m,s,[.73,.97,.12,.9],5);
    }
    // Two flank faces taper back toward the waist.
    const near=wall(-190,229.4,-76,235.8,474,712);
    if(open('flankAft'+c)) {
      plate(side,m.edge,near,[.08,.92,.72,.95]);
      openBay(side,m,near,[.14,.88,.34,.66]);
      plate(side,m.patch,near,[.08,.92,.06,.28]);screws(side,m,near,[.08,.92,.06,.28],3.2,3.4);
    }
    const far=wall(-311,211.6,-198,228.4,416,648);
    louvers(side,m,far,[.12,.88,.62,.93],7);
    plate(side,m.skin,far,[.08,.92,.3,.56]);access(side,m,far,[.12,.72,.05,.25],m.edge);
    if(open('stern'+c)) {
      const s=wall(-836,207,-690,207,404,476);
      plate(side,m.edge,s,[.04,.46,.12,.9]);access(side,m,s,[.52,.96,.12,.9],m.patch);
      const t=wall(-812,207,-644,207,592,652);
      plate(side,m.patch,t,[.04,.4,.1,.9]);louvers(side,m,t,[.46,.96,.12,.88],8);
      const u=wall(-630,205.8,-521,203.4,506,634);
      openBay(side,m,u,[.12,.88,.1,.9]);
      const lamp=group(side,'Running lamp',[210,520,-851],[0,Math.PI/2,0]);
      box(lamp,m.under,[0,0,0],[21,27,9],2);
      box(lamp,m.hot,[0,5,5],[13,9,2],.8);
      box(lamp,m.warning,[0,-7,5],[13,7,2],.8);
    }
  }
}
// Pressed ribs and lifting eyes on the gunner's dome.
export function domeRibs(dome,m,r) {
  const profile=[[0,1.006],[.07,1.012],[.345,.942],[.525,.822],[.69,.622],[.78,.4]];
  for(const a of [.95,1.75,2.55,-2.55,-1.75,-.95]) {
    const rib=group(dome,'Dome rib');
    tube(rib,m.edge,profile.map(([y,w])=>[Math.sin(a)*w*r,y*r+1,Math.cos(a)*w*r]),3.2,false,8,3);
  }
  for(const s of sides) {
    const eye=group(dome,'Lifting eye',[s*r*.5,r*.69,-r*.42],[0,s*.8,-s*.7]);
    tube(eye,m.bearing,[[-8,0,0],[-7,10,0],[7,10,0],[8,0,0]],2.8,false,8);
  }
}
