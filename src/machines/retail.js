import {group,loft,box,panel,cylinder,tube,ring,sides,ellipsoid,hose} from '../model/geometry.js';
import {tooling,metal,shaft,strut,linkage,bar,barrel,port,pivot,mast,axial,vent} from './hardware.js';

// Heavy Retail Caucus sentry. The hull is a horizontal drum, not a
// humanoid chest. The cannon pivots hang below the barrel end caps.
function drum(g,m) {
  const h=group(g,'Barrel hull',[0,878,-7]);
  axial(h,m.edge,[[-239,78],[-224,108],[-218,124],[-196,131],[-162,146],[-75,154],[24,162],
    [64,163],[123,147],[149,128],[170,112]],64);
  for(let i=0;i<3;i++) {
    const z=-181+i*38;
    const r=144+i*6;
    cylinder(h,m.under,[0,0,z],r,19,'z');
    ring(h,m.brass,[0,0,z+9],r,2.14,'z');
    ring(h,m.edge,[0,0,z-9],r,4,'z');
  }
  axial(h,m.skin,[[-84,158],[-80,163],[-61,166],[18,166],[66,163],[103,156],[131,144],[164,119],[176,108]],64);
  for(let i=0;i<32;i++) {
    const rib=group(h,'Hull facets',[0,0,0],[0,0,i*Math.PI/16]);
    tube(rib,m.edge,[[0,165,-76],[0,167,21],[0,163,64],[0,156,103],[0,144,131],[0,118,164]],1.15);
    cylinder(rib,m.under,[0,167,-66],2.7,4,'y',2.7,8);
    if(i%2===0)box(rib,m.bearing,[0,118,-217],[19,9,27],1.44);
  }
  for(const d of [-1,1]){
    const f=group(h,d===1?'Forward sensor':'Rear condenser',[0,0,d>0?173:-217],[0,d===1?0:Math.PI,0]);
    cylinder(f,m.bearing,[0,0,0],114,12,'z');
    cylinder(f,m.under,[0,0,8],109,14,'z');
    ring(f,m.edge,[0,0,16],102,4,'z');
    if(d===1) {
      panel(f,m.edge,[[-32,-70],[-48,16],[-48,48],[-29,68],[15,72],[41,56],[53,27],[45,3],[5,-65],[-10,-78]],9,3.41,[0,0,17],[0,0,-.271]);
      port(f,m,[0,32,35],45,m.optics,'z',m.edge);
      ellipsoid(f,m.optics,[0,32,43],[28,28,23]);
      port(f,m,[0,-42,28],25,m.under,'z',m.edge);
      cylinder(f,m.edge,[0,-41,37],11,4,'z');
    } else {
      cylinder(f,m.edge,[0,0,20],84,17,'z');
      vent(f,m,[0,0,31],95,74,10,[0,0,0],m.under);
    }
  }
  for(const s of sides) {
    const rotor=pivot(h,m,[s*155,0,-115],76,87,m.skin,1);
    cylinder(rotor,m.under,[s*42,0,0],53,27,'x');
    cylinder(rotor,m.bearing,[s*59,0,0],38,25,'x');
    const side=group(h,'Access slot',[s*162,0,16],[0,s*Math.PI/2,0]);
    vent(side,m,[0,0,5],58,37,6,[0,0,0],m.edge);
  }
  return h;
}

function arm(g,m,s,c) {
  const h=group(g,s<0?'Right battery':'Left battery',[s*236,878,-122],[0,0,.045*s]);
  pivot(h,m,[0,0,0],46,49,m.edge,0);
  const lever=group(h,'Drop arm',[0,0,0],[-.217,0,0]);
  box(lever,m.edge,[0,-76,3],[39,187,67],6);
  for(const d of sides)box(lever,m.under,[0,-77,d*29],[16,167,9],1.7);
  box(lever,m.skin,[s*17,-56,0],[21,145,44],2.36);
  for(let j=0;j<3;j++)box(lever,m.black,[s*29,-39-j*27,0],[4,11,19],.93);
  mast(h,m,[0,40,1],172,2.41,m.bearing,[.061,0,0]);
  const carrier=group(lever,'Elevating turret',[0,-168,3],[.217+(c.posture==='down'?.615:c.posture==='guard'&&s===1?.436:-.04),s*(c.posture==='guard'?.336:.055),0]);
  pivot(carrier,m,[0,0,0],45,77,m.bearing,2);
  box(carrier,m.skin,[s*33,0,20],[34,118,113],4.76);
  for(const d of sides) {
    const beam=group(carrier,'Paired laser',[s*33,d*49,44]);
    axial(beam,m.edge,[[-65,25],[-52,29],[-27,32],[29,32],[51,26],[72,24]],24);
    cylinder(beam,m.skin,[0,0,161],22,211,'z',20);
    for(const z of [67,86,249,257])ring(beam,m.bearing,[0,0,z],22.2,2.77,'z',22);
    axial(beam,m.edge,[[250,21],[282,16],[291,9]],28);
    barrel(beam,m,[0,0,274],57,8,m.bearing,.869);
    box(beam,m.under,[s*28,0,19],[13,41,59],2.1);
  }
  return carrier;
}
function leg(g,m,s) {
  const h=group(g,s<0?'Right leg':'Left leg');
  const hip=[s*88,384,4],knee=[s*231,462,47-s*46],ankle=[s*289,93,-86-s*87];
  const [upper,L]=linkage(h,'Upper link',hip,knee);
  pivot(h,m,hip,42,109,m.bearing,2);
  loft(upper,m.edge,[[14,31,34,0,0,.45],[34,32,41,0,0,.43],[L-34,19,32,0,0,.55],[L-8,23,31]],null,20);
  for(const d of sides) {
    bar(upper,m.under,[d*19,21,23],[d*12,L-6,22],11,13,1.72);
    strut(h,m,[s*43,459,d*24],[s*204,482,knee[2]+d*22],9,.45,m.bearing);
  }
  pivot(h,m,knee,56,82,m.edge,2);
  const [lower,N]=linkage(h,'Variable strut',ankle,knee);
  loft(lower,m.under,[[0,26],[49,30],[103,24],[245,27],[N-15,25]],null,24);
  cylinder(lower,m.pin,[0,175,0],31,163);
  loft(lower,m.skin,[[N-176,32,34,0,0,.46],[N-158,42,43,0,0,.45],[N-44,51,48,0,0,.56],[N-13,37,41,0,0,.67]],null,32);
  loft(lower,m.edge,[[26,32,36,0,0,.52],[107,42,41,0,-3,.51],[123,38,37,0,0,.61]],null,24);
  for(const y of [45,53,106,N-163,N-132])ring(lower,m.under,[0,y,0],40,3);
  strut(lower,m,[0,8,-53],[0,N-12,-49],14,.525,m.bearing);
  for(const y of [17,N-19])pivot(lower,m,[0,y,-42],18,62,m.brass,1);
  const foot=group(h,'Foot',ankle,[0,s*.179,0]);
  pivot(foot,m,[0,0,0],33,84,m.edge,2);
  panel(foot,m.edge,[[-59,-86],[-47,-31],[-21,23],[23,23],[43,-39],[139,-64],[143,-84]],79,2.33,[0,0,0],[0,-Math.PI/2,0]);
  box(foot,m.under,[0,-88,45],[88,10,212],2);
  for(const d of sides) {
    bar(foot,m.skin,[d*27,-25,38],[d*29,-61,139],27,19,2.4,[0,1,0]);
    box(foot,m.bearing,[d*35,-78,-11],[23,21,118],2.04);
  }
}
export function retail(g,m,c) {
  tooling(m,0xaf8764,0x997659,0x564335,.45);
  m.optics=metal('Central optics',0x652313,.38,.48,.27,0x330600);
  const base=group(g,'Rotary waist');
  cylinder(base,m.edge,[0,398,0],84,185);
  cylinder(base,m.under,[0,521,0],39,67);
  for(const [y,r,t] of [[326,63,22],[362,84,16],[476,89,18],[501,51,10],[526,54,8],[551,41,12],[579,63,33]])cylinder(base,m.bearing,[0,y,0],r,t);
  box(base,m.bearing,[0,681,-17],[115,162,124],5);
  pivot(base,m,[0,637,-17],68,126,m.edge,1).rotation.y=Math.PI/2;
  for(const s of sides) {
    bar(base,m.skin,[s*52,619,-12],[s*52,748,-3],40,126,3);
    for(const x of [23,38])box(base,m.edge,[s*x,674,53],[8,103,13],2.3);
    leg(g,m,s);
  }
  const head=drum(g,m);
  const weapon=arm(g,m,-1,c);
  arm(g,m,1,c);
  return {head,weapon};
}
