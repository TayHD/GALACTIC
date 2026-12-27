import {box,cylinder,group,panel,ring,sides,surface,tau,tube} from '../model/geometry.js';
import {metal} from '../machines/hardware.js';
import {hinge,inventoryTag,screw,sector,slide,turned} from './hardware.js';

const axle=319,turn=Math.PI/2;

function cradle(g,m) {
  const foot=group(g,'Tubular skid',[0,32,0]);
  for(const z of sides){
    cylinder(foot,m.edge,[0,0,z*145],24.5,613,'x',24.5,40);
    for(const x of sides){
      const run=group(foot,'Skid sleeve',[x*218,0,z*145],[0,0,-turn]);
      turned(run,m.caution,[[-90,29],[-87,31.7],[-86,31.7],[-85,30],[-81,30],[-80,32],
        [80,32],[81,30],[85,30],[86,31.7],[87,31.7],[90,28],[90,23],[-90,23]],40,true);
      for(const s of sides)ring(run,m.dark,[0,s*83,0],30.5,1.48,'y',32);
      const corner=group(foot,'Return bend');
      corner.scale.set(x,1,z);
      tube(corner,m.edge,[[304,0,145],[317,0,142],[327,0,133],[350,0,96],
        [354,0,84],[356,0,71],[356,0,54]],24.5,false,24,5);
      cylinder(corner,m.caution,[341,0,110],28,65,'z',28,24).rotation.y=-.522;
    }
  }
  for(const s of sides){
    cylinder(foot,m.edge,[s*356,0,0],25,142,'z',25,36);
    cylinder(foot,m.caution,[s*356,0,0],31.9,117,'z',31.9,36);
    for(const d of sides){
      cylinder(foot,m.dark,[s*356,0,d*58],32,7,'z',32,32);
      cylinder(foot,m.edge,[s*356,0,d*63],28,5,'z',27,32);
    }
  }
}

function bracket(g,m,side) {
  const p=group(g,'Bearing stand',[side*356,0,0],[0,side*turn,0]);
  panel(p,m.caution,[[-56,47],[-53,65],[-38,84],[38,84],[54,66],[56,47]],21,2);
  for(const s of sides){
    box(p,m.caution,[s*32,171,0],[12,184,17],2.11);
    box(p,m.frame,[s*31,174,-8],[9,205,6],1.76);
    box(p,m.edge,[s*32,172,8],[6.4,152,2],.68);
  }
  box(p,m.caution,[0,158,0],[67,14,17],2.34);
  box(p,m.caution,[0,234,0],[68,14,17],2.34);
  const hub=group(p,'Bearing boss',[0,axle,0]);
  box(hub,m.frame,[0,0,-56],[105,112,34],2.45);
  panel(hub,m.caution,[[-61,-62],[-64,-53],[-64,52],[-51,69],
    [53,69],[65,55],[65,-59],[56,-68],[-52,-68]],20,3.4,[0,0,-35]);
  panel(hub,m.dark,[[-49,-70],[-54,-56],[-34,14],[-20,26],[21,26],
    [35,12],[54,-56],[49,-70]],27,2.25,[0,0,-10]);
  panel(hub,m.caution,[[-39,-86],[-55,-63],[-29,11],[-19,22],[18,22],
    [29,11],[54,-62],[39,-86]],12,2.46,[0,0,5]);
  for(const x of sides)for(const y of sides)
    screw(hub,m,[x*49,y*50,-22],6.1,x*y*.43);
  cylinder(hub,m.dark,[0,0,10],22,8,'z',21,36);
  cylinder(hub,m.edge,[0,0,18],18,11,'z',17,8);
  cylinder(hub,m.seal,[0,0,24],12,2,'z',12,22);
  cylinder(hub,m.frame,[0,0,25],9,4,'z',8.5,6);
  if(side<0)inventoryTag(hub,m,[0,-51,14.1],.95);
}

function brake(g,m,c) {
  const p=group(g,'Brake guide',[0,axle-108,0]);
  // The guide is hollow. The shoe retracts into it, clear of the
  // annular brake track, before the barrel can turn.
  const boss=group(p,'Brake carrier',[0,0,0],[0,0,-turn]);
  turned(boss,m.frame,[[322,20],[324,25],[343,25],[348,26],[354,26],
    [354,18],[324,18]],32,true);
  for(const s of sides)box(p,m.dark,[345,0,s*27],[14,31,18],2.35);
  const button=slide(p,'Brake release',[264.25,0,0],'release','x',c.lock==='set'?0:28,
    {set:0,free:28,turn:28});
  const pin=group(button,'Brake shoe',undefined,[0,0,-turn]);
  turned(pin,m.packing,[[0,20],[3,23],[10,23],[12,18]],32);
  turned(pin,m.edge,[[9,13],[13,17],[16,17],[20,12],[67,12],[71,11]],28);
  turned(pin,m.brick,[[29,12],[30,17],[43,17],[45,14]],32);
}

function flange(g,m,side) {
  const f=group(g,'Reel end',undefined,[0,0,-side*turn]);
  turned(f,m.dark,[[187,37],[187,222],[192,234],[203,235],[209,219],
    [216,167],[235,149],[236,36]],96,true);
  turned(f,m.caution,[[187,215],[187,237],[190,241],[206,241],[213,235],
    [223,211],[219,202],[204,204],[198,213]],96,true).name='Outer flange';
  turned(f,m.frame,[[193,234],[194,241.2],[200,241.2],[201,234]],96,true);
  turned(f,m.caution,[[223,64],[236,158],[249,152],[260,139],[264,132],
    [264,82],[270,74],[272,47],[267,37],[225,37]],80,true);
  turned(f,m.dark,[[262,84],[264.12,85],[264.12,96],[262,97]],72,true);
  ring(f,m.edge,[0,261,0],136,2.46,'y',80);
  for(let j=0;j<4;j++){
    const cast=group(f,'Radial boss',undefined,[0,j*turn,0]);
    sector(cast,m.caution,.633,[[138,251],[155,251],[209,227],[215,220],
      [212,207],[151,209],[134,238]]);
    sector(cast,m.dark,.444,[[163,249],[201,233],[201,228],[163,244]]);
    sector(cast,m.frame,.368,[[168,248],[195,236],[195,231],[168,244]]);
    for(const sign of sides){
      const rib=group(cast,'Reinforcing web',undefined,[0,.287*sign,0]);
      sector(rib,m.caution,.072,[[137,254],[160,249],[213,227],
        [216,218],[205,217],[140,233]],3);
    }
    sector(cast,m.edge,.396,[[222,219],[226,218],[226,213],[222,212]]);
    const bolt=group(cast,'Spindle nut',[0,272,59],[-turn,0,0]);
    screw(bolt,m,[0,0,0],6.5,j*.419);
  }
  turned(f,m.frame,[[222,22],[222,44],[235,51],[275,42],[281,34],
    [281,22]],48,true);
  turned(f,m.edge,[[277,22],[277,30],[280,33],[282,32],[282,22]],44,true);
}

// One continuous helical cable, with each cross section normal to its
// tangent. Pitch exceeds the 38 mm jacket diameter even on the inner arc.
function winding(g,m) {
  const radius=196.25,start=-167.5,end=162.5,loops=8.25;
  const run=end-start,angle=loops*tau;
  const pitch=run/angle;
  const leadOut=10;
  const cable=group(g,'Cable winding');
  const jacket=surface(cable,m.jacket,20,660,(u,v)=>{
    const a=angle*v,b=tau*u;
    // Ease the outer quarter-turn off the core. Without this relief the
    // socket bands cut into the previous wrap just below the tangent.
    const q=Math.max(0,1-(angle-a)/turn);
    const r=radius+leadOut*q*q*(3-2*q);
    const slope=leadOut*6*q*(1-q)/turn;
    const flat=Math.hypot(r,pitch),full=Math.hypot(flat,slope);
    const dr=19*Math.cos(b),ds=19*Math.sin(b);
    const radial=r+dr*flat/full;
    const arc=(pitch*ds-r*dr*slope/full)/flat;
    return [start+v*run-(r*ds+pitch*dr*slope/full)/flat,
      Math.cos(a)*radial-Math.sin(a)*arc,Math.sin(a)*radial+Math.cos(a)*arc];
  },{wrap:true,caps:true});
  jacket.name='Coiled lead';
  // Downward tangent to the last wrap. A recessed socket accepts the
  // free three-contact plug on the generator cable.
  const tip=group(cable,'Line socket',[end,0,radius+leadOut],[Math.PI,0,0]);
  cylinder(tip,m.jacket,[0,36,0],19,77,'y',19,32);
  turned(tip,m.seal,[[67,18],[75,20],[77,21],[97,21],[99,18]],36);
  for(const y of [77,91])ring(tip,m.brick,[0,y,0],21,2.65,'y',32);
  turned(tip,m.edge,[[96,20],[99,22],[120,22],[121,20],[121,18],
    [119,17.5],[96,17.5]],36,true);
  cylinder(tip,m.dark,[0,99,0],17.5,5,'y',17.5,28);
  for(let j=0;j<3;j++){
    const a=tau*j/3;
    const pin=group(tip,'Contact recess',[8*Math.sin(a),101,8*Math.cos(a)]);
    turned(pin,m.brass,[[0,5],[2,4.6],[2,3.4],[0,3.3]],18,true);
  }
}

export function cableReel(g,m,c){
  m.jacket=metal('Cable rubber',0x29282a,.51,.032,.33);
  cradle(g,m);
  for(const s of sides)bracket(g,m,s);
  cylinder(g,m.frame,[0,axle,0],19,692,'x',19,44);
  brake(g,m,c);
  const drum=hinge(g,'Winding drum',[0,axle,0],'drum','x',
    c.lock==='turn'?-90:0,{set:0,free:0,turn:-90});
  const core=group(drum,'Reel core',undefined,[0,0,-turn]);
  turned(core,m.frame,[[-191,22],[-191,172],[-187,177],[-175,177],
    [175,177],[187,177],[191,172],[191,22]],80,true);
  for(const s of sides)flange(drum,m,s);
  if(c.cable==='full')winding(drum,m);
}
