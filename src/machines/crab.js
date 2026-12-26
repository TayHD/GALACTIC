import {group,panel,ellipsoid,loft,box,cylinder,ring,tube,sides,surface,V,through,clamp,tau,mix,hose} from '../model/geometry.js';
import {port,linkage,pivot,bar,strut,shaft,axial,vent,barrel,tooling,metal,mast} from './hardware.js';
import {facing,formed} from './sheet.js';

// LM-432. The lower edge follows the paired facets of the dorsal carapace.
// Both actuator sets terminate in the asymmetrical hooked feet.
function carapace(g,m) {
  const core=group(g,'Carapace',[0,423,-54]);
  const sections=[
    [-337,24,15,0,-22,.8],[-317,83,37,0,-25,.68],[-245,142,61,0,-21,.73],
    [-138,187,88,0,-10,.81],[-25,212,104,0,2,.85],[123,232,101,0,14,.83],
    [189,214,89,0,20,.76],[237,163,60,0,31,.81],[272,107,38,0,38,.8],[283,59,14,0,38,.76]];
  axial(core,m.under,sections,40,([x,y,z])=>[x*.934,y,z+44]);
  axial(core,m.bearing,sections,32,([x,y,z])=>[x*.89,y,z+71]);
  const hull=axial(core,m.skin,sections,32,([x,y,z],{c})=>[x,y,z+Math.abs(x)*.167-c*7]);
  for(const d of sides) {
    const strip=(count,finish,width,offset)=>facing(core,finish,hull,32,0,9,q=>count+(q-.5)*width,offset,2).rotateX(Math.PI/2);
    for(const pos of [8,11,14])strip(d*pos,m.edge,.097,1.54);
    strip(d*10,m.rust,.34,1.69);
    tube(core,m.under,[[d*68,-27,-314],[d*137,-52,-244],[d*184,-38,-138],
      [d*212,-28,-25],[d*233,-20,123],[d*213,-11,188],[d*162,8,238]],3.51);
    const p=group(core,'Heat exchanger',[d*136,-56,-199],[0,d*1.972,0]);
    box(p,m.under,[0,0,-13],[89,46,48],2.36);
    vent(p,m,[0,0,11],71,37,6,[0,0,0],m.bearing);
    bar(core,m.bearing,[d*148,-81,-52],[d*147,-72,124],35,84,3.3,[0,1,0]);
    hose(core,m.black,[[d*118,-77,107],[d*162,-113,72],[d*151,-124,-72],[d*91,-77,-134]],13,10.2);
    port(core,m,[d*56,-38,-327],21,m.bearing,'-z',m.under);
  }
  const belly=group(g,'Belly turret',[0,310,21]);
  cylinder(belly,m.under,[0,26,0],114,44);
  cylinder(belly,m.gun,[0,8,0],82,42);
  ring(belly,m.bearing,[0,-2,0],81,8);
  for(let j=0;j<12;j++) {
    const r=group(belly,'Tooth',[0,0,0],[0,j*Math.PI/6,0]);
    box(r,m.under,[0,0,79],[22,27,11],1.41);
  }
}
function antennae(g,m) {
  const face=group(g,'Sensor head',[0,477,232],[-.161,.091,.025]);
  box(face,m.bearing,[0,-6,-44],[108,91,71],8);
  panel(face,m.edge,[[-15,-87],[15,-87],[101,60],[-99,60]],59,4.48,[0,0,-6]);
  const tri=[[-14,-74],[15,-74],[70,55],[-70,55]];
  panel(face,m.under,tri,26,2.11,[0,0,12],null,(x,y,z)=>[x,y,z-Math.abs(x)*.22]);
  panel(face,m.gun,[[-11,-66],[10,-66],[49,47],[-49,47]],13,1.78,[0,0,22]);
  for(const d of sides) {
    panel(face,m.bearing,[[d*85,57],[d*43,48],[d*14,-80],[d*35,-59]],29,1.6,[0,0,17]);
    bar(face,m.pin,[d*20,-73,30],[d*88,55,29],4,4,1);
    const stalks=[
      [[d*21,40,-16],[d*34,149,-33],6,5],
      [[d*46,46,-24],[d*81,124,-48],[d*106,227,-68]],
      [[d*74,49,-22],[d*138,139,-43],8,8]
    ];
    for(const [a,b,c,r] of stalks) {
      shaft(face,m.bearing,a,b,r??11,r??10);
      ellipsoid(face,m.under,a,[14,14,14],undefined,16);
      if(Array.isArray(c)) {
        shaft(face,m.alloy,b,c,11,9);
        ellipsoid(face,m.edge,b,[12,12,12],undefined,14);
        shaft(face,m.pin,V(...b).lerp(V(...c),.8).toArray(),c,9.7,9.7);
      } else if(c===8) {
        ellipsoid(face,m.bearing,b,[18,18,18],undefined,24);
        port(face,m,[b[0],b[1],b[2]+13],10,m.under,'z',m.edge);
      }
    }
  }
  for(const [y,r] of [[26,28],[-22,14]]) {
    const lens=port(face,m,[0,y,34],r,m.hot,'z',m.alloy);
    ellipsoid(lens,m.hot,[0,0,.35*r],[r*.48,r*.48,r*.215],undefined,24);
    ring(lens,m.bearing,[0,0,.38*r],r*.65,.075*r,'z',24);
  }
  box(face,m.black,[0,-53,25],[12,15,11],1);
  return face;
}

function cannon(g,m,heavy) {
  const weapon=group(g,heavy?'Heavy laser cannon':'Paired blaster mount',[0,282,44],[-.078,.014,0]);
  pivot(weapon,m,[0,0,0],66,222,m.edge,2);
  box(weapon,m.under,[0,8,31],[116,96,139],6);
  box(weapon,m.gun,[0,3,-53],[142,77,55],3.43);
  vent(weapon,m,[0,4,-81],81,53,7,[0,Math.PI,0]);
  for(const d of heavy?[0]:sides) {
    const b=group(weapon,'Cannon',[d*41,0,38]);
    if(!heavy)b.scale.set(.688,.688,.86);
    for(const [z,r,len,mat] of [[46,48,99,m.bearing],[89,49,12,m.under],[116,42,43,m.gun],[140,47,14,m.bearing]])cylinder(b,mat,[0,0,z],r,len,'z');
    barrel(b,m,[0,0,118],193,28,m.under,1.36);
    for(let i=0;i<4;i++)ring(b,m.bearing,[0,0,147+i*16],31,3.92,'z',22);
    box(b,m.gun,[0,27,234],[54,32,123],3.41);
    box(b,m.bearing,[0,13,275],[102,86,53],5.37);
    box(b,m.edge,[0,19,280],[97,84,47],2);
    port(b,m,[0,-6,315],35,m.black,'z',m.under);
    box(b,m.under,[0,42,304],[47,14,6],1.2);
    box(b,m.black,[0,41,307],[36,5,3],.93);
    for(const s of sides)box(b,m.under,[s*47,8,274],[12,63,34],2.26);
  }
  for(const s of sides) {
    strut(weapon,m,[s*72,9,-42],[s*62,14,131],13,.27,m.gun);
    hose(weapon,m.under,[[s*87,-31,-6],[s*73,-71,-64],[s*51,-69,-91],[s*43,-26,-68]],7.72);
  }
  return weapon;
}

function claw(g,m,base,knuckle,end,up) {
  // Each segment is creased on both axes. The longitudinal ridge and the
  // two wide facets are deliberately flat instead of smoothing into a tube.
  for(const [a,b,tip] of [[knuckle,base,false],[knuckle,end,true]]) {
    const [shield,L]=linkage(g,tip?'Talon':'Claw shield',a,b,[0,0,1]);
    const sections=tip?[
      [5,52,44,0,11],[14,61,52,0,13],[L*.43,48,44,0,22],[L*.75,30,32,0,18],[L,9,13,0,13]]:
      [[0,58,53,0,10],[8,63,58,0,11],[L*.38,60,49,0,15],[L*.79,44,41,0,7],[L+8,27,31,0,0],[L+44,6,8,0,-4]];
    const center=loft(shield,m.skin,sections,null,8);
    center.geometry=center.geometry.toNonIndexed();
    center.geometry.computeVertexNormals();
    loft(shield,m.under,[[10,42,41,0,-7],[L*.42,39,39,0,0],[L*.76,25,24,0,-7],[L-9,17,17,0,-8]],null,12);
    for(const idx of [0,2,6]) {
      const seam=sections.map(([h,w,d,a,b])=>[a+w*Math.sin(idx*Math.PI/4),h,b+d*Math.cos(idx*Math.PI/4)]);
      tube(shield,idx===0?m.rust:m.edge,seam,idx===0?2.89:2.21);
    }
    if(!tip) {
      for(let j=0;j<6;j++)box(shield,m.under,[0,L*.4+j*11,-29],[51-2*j,6,23],1.21);
      shaft(shield,m.bearing,[0,-9,-8],[0,L+9,-8],20);
    } else {
      const pad=group(shield,'Contact claw',[0,L-28,-14]);
      panel(pad,m.under,[[-19,-44],[19,-44],[21,33],[17,47],[-17,47],[-22,27]],39,2.26);
      panel(pad,m.bearing,[[-18,-33],[18,-33],[15,44],[-16,44]],8,1.32,[0,0,-24]);
      pivot(pad,m,[0,-9,-8],14,54,m.under,1);
      box(pad,m.pin,[0,50,-4],[36,12,38],1.52);
    }
  }
  pivot(g,m,knuckle,31,94,m.edge,1);
}
function leg(g,m,s,j,six,lifted) {
  const front=j===0;
  const middle=j===2;
  const raised=front&&lifted;
  const turn=front?(six?.686:.924):middle?1.604:six?2.523:2.219;
  const offset=front?53:middle?-34:-84;
  const h=group(g,(front?'Fore':middle?'Middle':'Rear')+(s<0?' right':' left')+' leg',[0,0,offset],[0,s*turn,0]);
  const hip=[s*9,420,180],elbow=raised?[-24*s,432,375]:[s*27,front?292:276,319];
  const peak=raised?[-44*s,698,426]:[s*31,middle?548:582,563];
  const knuckle=raised?[-61*s,667,625]:[s*26,295,middle?719:708];
  const base=raised?[-68*s,541,822]:[s*16,29,middle?694:632];
  const support=group(h,'Coxa',[0,416,171]);
  pivot(support,m,[0,0,0],32,62,m.under,2);
  const [a,L]=linkage(h,'Inboard strut',hip,elbow);
  loft(a,m.bearing,[[0,28],[20,25],[L*.37,21],[L-43,21],[L-15,25],[L,24]],null,24);
  ring(a,m.pin,[0,L-52,0],22,2.6);
  const [lever,N]=linkage(h,'Box beam',elbow,peak);
  box(lever,m.gun,[0,19,0],[85,116,81],4.22);
  pivot(h,m,elbow,28,100,m.bearing,1);
  shaft(lever,m.under,[0,-12,0],[0,N-7,0],26);
  for(const d of sides) {
    panel(lever,m.edge,[[-44,-16],[-45,48],[-18,N-9],[0,N+14],[19,N+3],[43,49],[38,-32]],13,1.88,[d*34,0,0],[0,Math.PI/2,0]);
    panel(lever,m.bearing,[[-32,57],[-11,N-30],[12,N-27],[32,59]],4,1.2,[d*42,0,0],[0,Math.PI/2,0]);
    bar(lever,m.pin,[d*43,52,28],[d*43,N-26,10],3,6,.92);
  }
  pivot(h,m,peak,26,83,m.under,2);
  const outer=V(...knuckle).lerp(V(...peak),.392).toArray();
  outer[2]-=25;
  strut(h,m,elbow,outer,14,.36,m.bearing);
  pivot(h,m,outer,14,65,m.under,1);
  claw(h,m,peak,knuckle,base,raised);
}
export function crab(g,m,c) {
  tooling(m,0xa54f32,0x77695c,0x383637,.51);
  m.rust=metal('Copper seam',0xc47d4a,.422,.53,1.08);
  m.skin.roughness=.46;
  carapace(g,m);
  const head=antennae(g,m);
  const weapon=cannon(g,m,c.weapon==='laser');
  const six=c.frame==='six';
  for(const s of sides)for(let j=0;j<(six?3:2);j++)
    leg(g,m,s,j,six,c.posture==='strike'&&s>0);
  return {head,weapon};
}
