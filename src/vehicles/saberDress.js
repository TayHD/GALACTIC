import {box,cylinder,group,sides,tube} from '../model/geometry.js';
import {rivet} from './chassis.js';
import {faceOf} from './dress.js';
import {armorPlate,cell,hingeLine,rubbedEdge} from './saberFit.js';

const up=[0,1,0],slant=[1,2,0];
// Loose fittings of one runner. Its hatches and vents are cut into the
// plates in saberSkid.js.
export function runnerDress(g,m) {
  const h=group(g,'Runner fittings');
  const fall=faceOf([[490,142,-694],[625,79,-694],[524,43,-832],[452,77,-832]],slant,2);
  const lamp=group(h,'Running lamp',fall.at(.5,.87,1));
  box(lamp,m.under,[0,0,0],[37,7,13],2);
  box(lamp,m.hot,[0,3.6,0],[24,2,8],1);
  // Hose pair along the inner edge feeds the drive from the nose.
  for(const [x,r] of [[266,5.4],[279,4]])tube(h,m.black,[[x+4,111,296],[x+2,121,268],[x,123,60],[x-2,123,-70],[x-3,112,-112]],r,false,8,3);
  for(const z of [232,96,-34])box(h,m.bearing,[272,121,z],[31,11,9],1.6);
}

// Side deck beside the hull: three flush plates with one long red field.
export function sideDeck(side,m,y) {
  const h=group(side,'Deck plates'),top=8,p=(x,z)=>[x,y(x,z)+top,z],o=(x0,x1,z0,z1)=>[p(x0,z0),p(x1,z0),p(x1,z1),p(x0,z1)];
  const plate=(mat,line,cuts=[])=>armorPlate(h,m,mat,line.map(q=>p(...q)),[200,40,-100],{depth:14,cuts});
  plate(m.band,[[153,-645],[278,-635],[332,-555],[333,-262],[153,-262]],[['hatch',o(196,304,-392,-296)]]);
  plate(m.band,[[37,-191],[153,-240],[153,-262],[333,-262],[334,60],[37,60]],[['vent',o(214,310,-190,-110),7],['field',o(214,310,-60,20)]]);
  plate(m.band,[[37,60],[334,60],[334,300],[84,300],[73,289],[37,261]],[['hatch',o(196,310,120,236)]]);
  // One pale band crosses the wide end of the deck.
  plate(m.skin,[[84,300],[334,300],[334,352],[143,352]]);
  plate(m.band,[[143,352],[334,352],[334,426],[316,443],[253,443]]);
  // Boots and the recoil of the guns wear the long outer edge and the bow.
  const worn=(a,b,c,d,w,seed)=>rubbedEdge(h,m,[p(...a),p(...b),p(...c),p(...d)],up,{w,seed,lift:.6});
  worn([333,60],[333,-262],[60,-262],[60,60],8,3);worn([334,300],[334,60],[100,60],[100,300],8,4);
  worn([332,-262],[332,-555],[160,-555],[160,-262],7,5);
  worn([253,442],[316,442],[316,352],[253,352],8,6);worn([150,358],[250,440],[330,360],[240,300],7,7);
  worn([333,426],[333,352],[180,352],[180,426],7,8);worn([38,60],[38,258],[200,258],[200,60],6,9);
  hingeLine(h,m,p(322,-540),p(326,-290),9,2.6);
  const store=group(h,'Stowage roll',[272,y(272,-500)+20,-500]);
  cylinder(store,m.webbing,[0,0,0],12,83,'z',12,20);
  for(const z of [-30,0,30])cylinder(store,m.black,[0,0,z],12.9,5,'z',12.9,20);
}

// Roof of the cabin.
export function cabinDress(g,m) {
  const h=group(g,'Cabin fittings outside');
  const brow=[[-60,343,-270],[60,343,-270],[55,316,-154],[-55,316,-154]];
  armorPlate(h,m,m.skin,brow,[0,200,-210],{depth:5,face:3.5,sink:4.6,cuts:[['hatch',cell(brow,[.1,.9,.08,.46])],['vent',cell(brow,[.1,.9,.58,.9]),6]]});
}
export function breechDress(carrier,m) {
  const h=group(carrier,'Breech cover'),top=[[-31,52,-98],[31,52,-98],[31,52,32],[-31,52,32]];
  armorPlate(h,m,m.skin,top,[0,0,-30],{depth:5,face:3,sink:4.4,cuts:[['vent',cell(top,[.14,.86,.08,.42]),6],['hatch',cell(top,[.14,.86,.54,.92])]]});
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
