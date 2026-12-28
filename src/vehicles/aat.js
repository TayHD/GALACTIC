import {tankAngles} from './tankJoints.js';
import {group,panel,loft,box,cylinder,ring,tube,sides,clamp} from '../model/geometry.js';
import {port,pivot,axial,barrel,tooling,metal,mast} from '../machines/hardware.js';
import {chassisScale} from '../model/exportScale.js';
import {rivet,domeLid} from './chassis.js';
import {loftMap,plating} from './panels.js';
import {b1Commander} from './droidCrew.js';
import {bow,repulsors,driver} from './aatHull.js';
import {defoliator} from './ddt.js';
import {lowAat} from './aatBody.js';
import {gunDetail,repeaterDetail,turretDetail} from './aatDetail.js';

// All three barrels on a side elevate together. The tapered axle ends
// in a rotating collar. Keep the fixed inner taper on the hull.
function flankWeapons(g,m,s,fine) {
  const yoke=group(g,s<0?'Starboard repeater':'Port repeater',[s*148,638,-135]);
  const fixed=group(yoke,'Fixed axle');
  fixed.scale.x=s;
  pivot(fixed,m,[27,0,0],69,83,m.edge,1);
  cylinder(fixed,m.under,[73,0,0],66,25,'x');
  cylinder(fixed,m.skin,[153,0,0],72,152,'x',37,48);
  for(const [x,r] of [[89,71],[206,43],[222,39]])ring(fixed,m.edge,[x,0,0],r,1.8,'x');
  cylinder(fixed,m.bearing,[231,0,0],35,12,'x');
  const pivotPoint=group(yoke,'Sponson',[s*240,0,0]);
  const cradle=group(pivotPoint,'Repeater housing',[s*26,0,7]);
  axial(cradle,m.edge,[[-60,18,26],[-54,25,38],[-29,26,41],[47,26,39],[75,25,35]],36);
  axial(cradle,m.skin,[[-59,17,10,0,27],[-44,26,19,0,27],
    [51,26,18,0,27],[79,24,17,0,27],[87,17,12,0,27]],28);
  if(fine)repeaterDetail(fixed,cradle,m);
  const splitter=group(cradle,'Gun shield',[0,-1,1]);
  box(splitter,m.under,[0,0,44],[53,8,60],1.45);
  for(let i=0;i<5;i++)box(splitter,m.edge,[0,2,28+i*8],[56,4,4],.8);
  for(const [x,y,r,length] of [[0,25,9.4,233],[13,-19,7.4,119],[-13,-19,7.4,113]]) {
    const gun=group(cradle,'Light blaster',[x,y,71]);
    cylinder(gun,m.edge,[0,0,18],1.52*r,57,'z',1.31*r);
    barrel(gun,m,[0,0,21],length-21,r,m.alloy,1.031);
    for(const z of [48,82])ring(gun,m.under,[0,0,z],r*1.04,1.39,'z',18);
  }
}

// A shallow rotating shell. Its front forks straddle the trunnion.
// The upper and lower side plates follow the tilt of the gun mantlet.
function gunDeck(h,m,fine) {
  const rows=[[0,157,182,0,-23,.79],[8,165,190,0,-26,.79],
    [32,180,199,0,-31,.91],[81,182,200,0,-35,.89],
    [108,172,184,0,-31,.84],[127,142,152,0,-24,.76],
    [137,119,125,0,-23,.86],[138,108,110,0,-22,.91]];
  const bevel=([x,y,z],{j,c})=>[x,y+(j>1?0:clamp(c)*18),z];
  loft(h,m.skin,rows,bevel,68,[true,false]);
  loft(h,m.edge,rows.slice(0,3).map(([y,w,d,...q])=>[y-3,w*.98,d*.98,...q]),bevel,60);
  // Turret armor hangs in two courses with a groove at the widest point.
  // Leave the front open for the forks and the gun to swing between them.
  const side=plating(h,loftMap(rows,8,127,([x,y,z],{j,c})=>[x,y+(j>1?0:clamp(c)*18),z]));
  for(const s of sides)for(const [i,[a,b]] of [[.2,.29],[.3,.395],[.405,.495]].entries()) {
    const [u,w]=s>0?[a,b]:[1-b,1-a];
    side.tile(m.plate,u,w,.03,.2,7,7,3,9);
    side.tile(i===1?m.plate:m.skin,u,w,.29,.8,9,7,6,11);
  }
  side.tile(m.under,.2,.8,.215,.275,2,44,1);
  if(fine)turretDetail(h,m,side);
  loft(h,m.under,[[-14,150,170,0,-23,.8],[-2,158,180,0,-24,.8]],null,48);
  for(const s of sides) {
    const p=group(h,'Rear pod',[s*113,68,-169],[0,-s*.54,0]);
    axial(p,m.edge,[[-58,22],[-51,26],[-31,30],[-12,31],[46,24]],32);
    port(p,m,[0,0,-56],22,m.under,'-z',m.skin);
    const cheek=group(h,'Turret cheek');
    cheek.scale.x=s;
    // The inside is vertical at the pin. Turn out towards the rear pod.
    const fork=group(cheek,'Trunnion fork');
    axial(fork,m.skin,[[-143,26,25,129,61,.72],[-84,37,47,145,64,.71],
      [14,48,62,132,66,.57],[107,48,67,113,71,.52],[186,40,64,110,73,.4],
      [239,23,56,109,74,.31],[315,17,42,103,76,.39],[340,17,28,103,76,.45],
      [350,16,5,103,76,.72]],36);
    tube(fork,m.edge,[[162,96,-93],[178,96,-17],[165,96,87],
      [151,98,154],[139,105,211],[126,109,242]],2.02);
    for(let i=0;i<4;i++)rivet(fork,m,[127+8*i,134-i*1.41,115-i*22],3,'y');
    mast(h,m,[s*117,98,-109],s<0?171:146,2.17,m.edge,[-.051,0,0]);
  }
  const aft=group(h,'Aft port',[0,67,-217]);
  axial(aft,m.edge,[[-38,23],[-35,26],[-6,33],[17,32]]);
  port(aft,m,[0,0,-37],21,m.under,'-z',m.skin);
}

function mainGun(g,m,fine) {
  pivot(g,m,[0,0,0],34,250,m.edge,2);
  axial(g,m.under,[[-77,43,36],[-34,70,45],[4,71,44],[82,62,37],[134,56,34],[210,43,29],[253,29,23]],36);
  axial(g,m.skin,[[-69,46,21,0,16,.62],[-27,75,40,0,17,.48],[13,78,41,0,16,.52],
    [96,66,34,0,13,.6],[165,56,29,0,9,.65],[241,39,14,0,9,.7],[258,28,11,0,10,.8]],40);
  for(const s of sides) {
    const side=group(g,'Mantlet cheek');
    side.scale.x=s;
    panel(side,m.edge,[[9,53],[84,-2],[178,0],[223,18],[158,33],[88,45]],9,1.38,
      [70,0,0],[0,-Math.PI/2,0],(u,v,z)=>[u,v,z+.173*u]);
    tube(side,m.under,[[76,39,0],[69,13,54],[58,13,117],[48,23,179]],2.1);
  }
  // Slab-sided shroud over the breech, with a cooling slot down the top.
  const hood=group(g,'Gun shroud',[0,62,4],[Math.PI/2+.125,0,0]);
  panel(hood,m.plate,[[-64,-30],[64,-30],[60,70],[34,206],[-34,206],[-60,70]],10,2);
  for(const s of sides)panel(hood,m.edge,[[s*10,20],[s*44,20],[s*40,78],[s*10,78]],6,1.2,[0,0,-8]);
  for(let i=0;i<4;i++)box(hood,m.black,[0,102+i*22,-6],[34-i*3,9,4],0);
  const barrel=group(g,'Long cannon',[0,0,0]);
  axial(barrel,m.under,[[198,25],[247,23],[272,19],[322,16]],32);
  axial(barrel,m.skin,[[298,16],[304,19],[588,18],[609,17],[626,14]],40);
  // Run the bore through the sleeve and the flared muzzle so all
  // three detail levels share a continuous gun between the collars.
  axial(barrel,m.gun,[[238,17],[314,15],[587,14],[618,11],[643,11],
    [882,10],[934,10],[972,9],[1029,8.5],[1040,8.45]],32);
  for(const [z,r,l,f] of [[277,21,9,m.bearing],[306,21,9,m.edge],[589,19,18,m.edge],
    [621,14,14,m.under],[907,14,39,m.edge],[933,12,11,m.bearing],[954,12,14,m.under]]) {
    cylinder(barrel,f,[0,0,z],r,l,'z');
  }
  axial(barrel,m.alloy,[[958,11],[967,14],[978,14],[1034,10],[1041,9]],28);
  port(barrel,m,[0,0,1041],8.27,m.recess,'z',m.bearing);
  for(const s of sides)box(barrel,m.under,[s*12,0,990],[3,5,32],1.18);
  if(fine)gunDetail(g,m,hood,barrel);
}

// Leave the coaming open around the operator. A blind disk at the
// rim would cut through both the waist and the arms.
function station(g,m,c,n=64) {
  const cup=group(g,'Cupola');
  const open=c.hatch==='open',r=94;
  loft(cup,m.edge,[[-19,110],[-3,112],[6,109],[12,103],[12,88],[5,85],[-19,85]],null,n,false);
  loft(cup,m.black,[[-18,86],[-58,86],[-66,69]],null,n,[false,true]);
  ring(cup,m.edge,[0,12,0],96,7,'y',Math.min(n,52));
  ring(cup,m.bearing,[0,9,0],88,3.4,'y',Math.min(n,52));
  for(let j=0;j<16;j++) {
    const a=j*Math.PI/8;
    rivet(cup,m,[Math.sin(a)*106,9,Math.cos(a)*106],2.67,'y',m.bearing);
  }
  domeLid(cup,m,r,open,n);
  if(open)b1Commander(g,c,chassisScale('b1')/chassisScale('aat'));
}

function turret(g,m,c) {
  const {yaw,pitch}=tankAngles(c);
  const h=group(g,'Rotating gun platform',[0,747,-552],[0,yaw,0]);
  const fine=c.detail!=='light';
  gunDeck(h,m,fine);
  station(group(h,'Command hatch',[0,138,-22]),m,c);
  const gun=group(h,'Main cannon',[0,76,313],[pitch,0,0]);
  mainGun(gun,m,fine);
  return {head:h,weapon:gun};
}

export function aat(g,m,c) {
  const specialist=c.machine==='ddt';
  if(specialist)tooling(m,0x85868b,0x626771,0x43414a,.394);
  else tooling(m,0x7a6545,0x3f3125,0x271f19,.36);
  // Matte field paint. The plates need tone and edges, not gloss.
  Object.assign(m.skin,{metalness:.16,roughness:.6});
  Object.assign(m.edge,{metalness:.26,roughness:.54});
  // One livery. Neighbouring plates differ by less than a tenth in value,
  // so joints and shadow describe the armor and not a color pattern.
  m.plate=metal('Second hull course',specialist?0x7b7c82:0x725e40,.64,.17,1.3);
  m.steel=metal('Worn fitting',0x4d4a40,.42,.6,1.1);
  m.steel.userData.matter='steel';
  m.bare=metal('Chipped alloy',specialist?0x5b6066:0x5c5648,.48,.66,.5);
  m.bare.userData.matter='steel';
  m.pale=metal('Stencil paint',specialist?0xaeb0ab:0xa8966f,.68,.08,1.2);
  m.trim=metal('Pale cap',0x8f7a57,.55,.18,1.07);
  if(specialist)m.trim=metal('Hatch trim',0xaaa796,.442,.36,1.11);
  // Distant levels come from a build without the small fittings, which would
  // turn into dark holes when the mesh is simplified.
  // The new low hull. The earlier one stays the default until this is approved.
  if(c.hull==='low')return lowAat(g,m,c,station);
  const fine=c.detail!=='light';
  bow(g,m,fine);
  repulsors(g,m,fine);
  driver(g,m,fine);
  for(const s of sides)flankWeapons(g,m,s,fine);
  return specialist?defoliator(g,m,c,station):turret(g,m,c);
}
