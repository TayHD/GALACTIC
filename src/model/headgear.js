import {headset} from './deckCrew.js';
import {techComlink} from './commandoKit.js';
import {commando} from './katarnHelmet.js';
import {phaseTwo} from './phaseTwo.js';
import {group,loft,box,ellipsoid,panel,patch,cylinder,ring,tube,surface,sides,tau,insetScrew,bell,clamp,mix} from './geometry.js';
import {helmet as phaseOne} from './helmet.js';

import {flightHelmet} from './pilot.js';
import {airborne} from './airborne.js';

import {macroVisor,commandVisor} from './visors.js';
import {recon} from './scout.js';

import {environmentHelmet} from './environment.js';

function headAccessory(g,m,key,helmet) {
  if(key==='dual')techComlink(g,m);
  if(key==='headset')headset(g,m);
  if(key==='finder'||key==='aerial') {
    const stalk=group(g,'Helmet rangefinder',[-77,104,-1],[.01,-.02,.094]);
    cylinder(stalk,m.gun,[0,0,0],14,15,'x');
    cylinder(stalk,m.stripe,[-8,0,0],12,4,'x');
    box(stalk,m.alloy,[-2,61,0],[3.05,121,6.5],.76);
    box(stalk,m.gun,[-2,11,0],[5.5,21,9],1);
    if(key==='finder') {
      const scope=group(stalk,'Finder optics',[-2,120,0],[0,-Math.PI/2,0]);
      const profile=[[-11,1],[-11,10],[-8,12],[32,12],[33,8],[29,2],[12,1],[5,-7],[-6,-7]];
      const housing=m.stock;
      panel(scope,housing,profile,12,.73);
      for(const s of sides) {
        panel(scope,m.moulding,[[-9,2],[-9,9],[-7,10],[25,10],[10,4],[3,-4],[-4,-4]],1,.52,[0,0,s*6.56]);
      }
      box(scope,m.alloy,[20,.7,0],[13,2,9],.5);
      box(scope,m.lens,[32.8,7,0],[2,6,11],.47);
      box(scope,m.light,[34.1,7,0],[1,1.35,5],.31);
      box(scope,m.graphite,[0,13,0],[14,3,8],1);
      cylinder(scope,m.red,[-2,15,0],2.51,1.64);
    } else {
      cylinder(stalk,m.graphite,[-2,125,0],3.8,23);
    }
  }
  if(key==='visor')commandVisor(g,m,helmet==='p1'||helmet==='arc1');
  if(key==='binocs'||key==='scope')macroVisor(g,m,key==='binocs');
}

export function buildHead(parent,m,{helmet,optic}) {
  const type=helmet==='katarnPassive'?'katarn':helmet;
  const useP1=['p1','arc1','pilot','driver','gunner','spec','scuba'].includes(type);
  const g=useP1?phaseOne(parent,m,type==='arc1',type==='scuba',
    ['pilot','driver','spec'].includes(type),type==='spec'):group(parent,'Helmet',[0,921,6],[.002,.119,0]);
  if(type==='katarn')g.position.y-=4;
  g.name='Helmet • '+type;
  if(type==='katarn') commando(g,m);
  else if(['p2','hybrid','welded','barc','engineer','bacara','arcGunner'].includes(type)) phaseTwo(g,m,type);
  else if(['air','purge'].includes(type)) airborne(g,m,type==='purge',type==='air');
  else if(['scout','arf','arf2'].includes(type)) recon(g,m,type);
  else if(['marine','snow','desert'].includes(type)) environmentHelmet(g,m,type);
  else if(['flight','closed','stealth','pilot','driver','spec','gunner'].includes(type)) flightHelmet(g,m,type);

  if(optic!=='none') {
    const mount=group(g,'Optional optics');
    if(optic==='aerial'&&['arcGunner','arf2'].includes(type))mount.scale.x=-1;
    headAccessory(mount,m,optic,type);
    if(type==='katarn'&&optic==='dual') {
      // Fit the antenna base over the smaller temple coupling.
      const radio=mount.getObjectByName('Dual commlink');
      radio.position.set(74,132,5);
      radio.scale.set(.86,.74,.76);
    }
    if(type==='spec'&&['finder','aerial'].includes(optic)) {
      const stalk=mount.getObjectByName('Helmet rangefinder');
      stalk.position.set(-80,102,-5);
      stalk.rotation.z=.022;
      stalk.scale.y=1.05;
    }
    if(type==='arcGunner'&&optic==='finder') {
      const stalk=mount.getObjectByName('Helmet rangefinder');
      stalk.rotation.z=.014;
      stalk.position.set(-77,109,1);
      stalk.scale.y=1.012;
      stalk.getObjectByName('Finder optics').scale.set(1.26,1.07,1.42);
    }
  }
  return g;
}
