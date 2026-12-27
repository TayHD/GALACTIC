import {box,cylinder,group,mix,ring,sides,surface,tau,through,tube} from '../model/geometry.js';
import {axial,bar,pivot} from '../machines/hardware.js';
import {fasteners,rivet} from './chassis.js';
import {plating} from './panels.js';

const rake=.587,C=Math.cos(rake),S=Math.sin(rake);
const rx=111.8,ry=127/C,split=.592;
const sill=54,center=238,top=365;
const lip=y=>735-(y-sill)*S/C;
export const lidAngle=open=>open?-1.564:-rake;
export const rampAngle=open=>open?1.605:-rake;
export const blasterPitch=raised=>raised?-.239:0;

function cover(g,m,open) {
  const y=top+25*S,z=lip(top)+25*C;
  const hinge=group(g,'Upper hatch',[0,y,z],[lidAngle(open),0,0]);
  pivot(hinge,m,[0,0,0],12,138,m.edge,2);
  for(const s of sides) {
    bar(g,m.edge,[s*78,369,467],[s*78,y,z],12,19,1.76,[0,1,0]);
    pivot(g,m,[77.52*s,y,z],14,9,m.edge,2);
    // Twin straps carry the dome over the transverse shaft.
    const strap=group(hinge,'Hatch strap',[s*32,0,0]);
    bar(strap,m.edge,[0,0,0],[0,-37,2],23,12,1.86);
    bar(strap,m.skin,[0,0,5],[0,-39,12],19,10,1.52);
    cylinder(strap,m.skin,[0,0,0],15,22,'x');
    for(const y of [-17,-29])rivet(strap,m,[0,y,10-y*.19],1.8,'z',m.edge);
  }
  const door=group(hinge,'Domed hatch',[0,-ry,-19]);
  axial(door,m.under,[[-12,rx-8,ry-9],[-7,rx-3,ry-4],[-1,rx,ry],[3,rx,ry]],72);
  const dome=(u,v)=>{
    const a=-tau*u,b=v*1.565,rad=Math.cos(b);
    return [rx*Math.sin(a)*rad,ry*Math.cos(a)*rad,3+46*Math.sin(b)];
  };
  surface(door,m.skin,80,27,dome,{wrap:true,caps:[false,true]});
  const face=(x,y,d=0)=>[x*rx,y*ry,3+d+46*Math.sqrt(Math.max(0,1-x*x-y*y))];
  for(const s of sides) {
    const path=[[.965,.056],[.655,.047],[.485,-.26],[.263,-.722],[.093,-.736],[0,-.736]];
    const groove=[];
    for(let i=1;i<path.length;i++)for(let j=0;j<9;j++) {
      const [x,y]=path[i-1],p=path[i];
      groove.push(face(s*mix(x,p[0],j/9),mix(y,p[1],j/9)));
    }
    groove.push(face(0,-.736));
    tube(door,m.under,groove,.88);
    for(const t of [.44,.74,.93]) {
      const [x,y,z]=face(s*.273,t);
      rivet(door,m,[x,y,z],1.6,'z',m.edge);
    }
  }
  const edge=plating(door,dome);
  edge.tile(m.edge,.001,.999,0,.085,5,80,2,6);
  // The keystone panel is a separate thick plate inside the V joint.
  const half=y=>y>-.26?mix(.485,.655,(y+.26)/.3):mix(.263,.485,(y+.72)/.46);
  const keystone=plating(door,(u,v)=>{
    const y=mix(-.7,.02,v);return face((2*u-1)*half(y)*.95,y);
  });
  keystone.tile(m.skin,0,1,0,1,5,18,12);
  keystone.tile(m.edge,.36,.64,.1,.24,7.5,6,3);
  for(const s of [.12,.88])keystone.tile(m.edge,s-.035,s+.035,.55,.9,7,2,5);
  for(const y of [-98,-58,0,58,98]) {
    const width=2*(rx-14)*Math.sqrt(1-y*y/((ry-15)**2));
    box(door,m.bearing,[0,y,-14],[width,8,6],1.36);
    fasteners(door,m,[-width*.41,y,-18],[width*.41,y,-18],9,1.45,'z',m.black);
  }
}

// The lower door follows the missing arc of the ellipse. Its upper
// corners climb beside the dome, then swing down as a single loading lip.
function ramp(g,m,open) {
  const h=group(g,'Lower ramp',[0,sill,735],[rampAngle(open),0,0]);
  for(const s of sides){
    pivot(h,m,[s*45,0,0],8,36,m.edge,2);
    box(h,m.edge,[s*45,8,0],[25,14,9],1);
    for(const x of [21.5,68.5]){
      cylinder(g,m.bearing,[s*x,sill,735],8.41,8.5,'x',8.41,24);
      bar(g,m.edge,[s*x,47,714],[s*x,sill,735],8.5,12,1.31);
    }
  }
  const map=(u,v)=>{
    const a=(u*2-1)*(Math.PI/2-split);
    const x=(rx-1)*Math.sin(a);
    const y=(center-sill)/C-(ry+3.2)*Math.cos(a);
    return [x*mix(.894,1,v),mix(9,y,v),1+5*Math.sin(Math.PI*v)];
  };
  surface(h,m.skin,52,19,map);
  surface(h,m.bearing,52,19,(u,v)=>{
    const [x,y,z]=map(u,v);
    return [x,y,z-8];
  },{reverse:true});
  for(const i of [0,1]) {
    surface(h,m.edge,19,1,(u,v)=>{
      const [x,y,z]=map(i,u);
      return [x,y,z-8*v];
    },{reverse:!!i});
    surface(h,m.edge,52,1,(u,v)=>{
      const [x,y,z]=map(u,i);
      return [x,y,z-8*v];
    },{reverse:!i});
  }
  const plates=plating(h,map);
  plates.tile(m.edge,.426,.574,.011,.975,1.42,8,12);
  for(const u of [.458,.542])for(let j=0;j<5;j++) {
    const post=plates.at('Ramp lock',u,.11+j*.183,1.76);
    cylinder(post,m.under,[0,0,0],3.14,1,'z',3.14,16);
    cylinder(post,m.skin,[0,0,.75],2.46,1.48,'z',2.18,14);
  }
  for(const s of sides)for(let i=0;i<4;i++) {
    plates.line(m.bearing,.5+s*(.16+.049*i),.11,.5+s*(.16+.049*i),.9,-8,1.26,12);
  }
}

function aperture(v) {
  if(v<.3) {
    const a=v/.3;
    return [rx*Math.cos(split)*mix(.894,1,a),mix(sill,center-127*Math.sin(split),a)];
  }
  const t=mix(-split,Math.PI/2,(v-.3)/.7);
  return [rx*Math.cos(t),center+127*Math.sin(t)];
}
const shoulder=[
  [136,54,624],[152,93,608],[155,134,587],[157,183,549],
  [143,229,479],[123,269,454],[112,307,445],[103,349,450],
  [87,382,468],[46,395,492],[0,397,501]
];
export const bowEdge=v=>through(shoulder,v,.69);

function jamb(g,m) {
  const face=(u,v)=>{
    const [x,y]=aperture(v),z=lip(y);
    const [w,h,l]=bowEdge(v);
    const bulge=3+18*Math.sin(Math.PI*v)-34*Math.max(0,1-(v/.32)**2);
    return [mix(x,w,u),mix(y,h,u),mix(z,l,u)+Math.sin(Math.PI*u)*bulge];
  };
  surface(g,m.plate,23,60,face);
  const side=plating(g,face);
  const cuts=[.002,.288,.51,.73,.996];
  for(let i=1;i<cuts.length;i++)side.tile(i<2?m.plate:m.skin,.012,.999,cuts[i-1]+.006,cuts[i]-.003,i%2?3.4:5.6,16,16);
  side.tile(m.edge,0,.085,.004,.992,8,3,60);
  side.line(m.edge,.063,.32,.995,.485,2.1,1,13);
  // The bore is continuous past the aft end of the retracted rack.
  const bore=(u,v)=>{
    const [x,y]=aperture(v);
    const z=lip(y);
    return [x*(1-.08*u),y,mix(z,-185,u)];
  };
  surface(g,m.under,8,64,bore,{reverse:true});
  const inset=plating(g,(u,v)=>bore(1-u,v));
  for(const q of [.06,.263,.477,.695,.927]) {
    inset.tile(m.bearing,q,q+.018,.012,.997,2,2,56);
  }
  for(const q of [.169,.459,.871])inset.tile(m.black,.01,.933,q,q+.015,1.4,12,3);
}

function guns(g,m,raised) {
  const h=group(g,'Cheek housing');
  axial(h,m.edge,[[341,25,43,107,216],[411,41,53,118,198],[519,48,61,134,145],
    [618,51,54,142,102],[689,49,49,146.5,84],[705,47,47,146.5,84],
    [705,44.6,44.6,146.5,84],[667,44.6,44.6,146.5,84]],44);
  const rows=[[359,24,39,103,222],[417,45,52,119,205],[518,51,61,133,145],
    [634,51.6,55,143,99],[687,49.3,51,146.5,84],[702,49.4,50,146.5,84]];
  const cowling=(u,v)=>{
    const [z,w,h,x,y]=through(rows,v,.78);
    return [x+w*Math.cos(tau*u),y+h*Math.sin(tau*u),z];
  };
  surface(h,m.plate,52,35,cowling,{wrap:true});
  const armor=plating(h,cowling);
  for(const a of [0,.5])for(const [b,t] of [[0,.49],[.495,.837],[.842,.998]]) {
    armor.tile(t<.8?m.skin:t<.99?m.plate:m.edge,a+.003,a+.497,b+.004,t-.004,t<.99?2.4:1.85,26,14);
  }
  ring(h,m.bearing,[146.5,84,704],47.5,2.75,'z',48);
  const cradle=group(g,'Blaster cradle',[146.5,84,696],[blasterPitch(raised),0,0]);
  axial(cradle,m.bearing,[[-15,41],[0,43],[17,40],[28,32],[34,19]],44);
  box(cradle,m.edge,[0,0,31],[25,53,9],2);
  for(const side of sides) {
    const gun=group(cradle,'Repeating blaster',[0,side*10.4,0]);
    cylinder(gun,m.under,[0,0,36],9,10,'z',8,22);
    cylinder(gun,m.pin,[0,0,41],6.65,4,'z',6.3,22);
    // One turned tube connects the ferrule to the open muzzle.
    // Keep the full length even when the smaller bands are pruned.
    const tube=group(gun,'Barrel',[0,0,41]);
    axial(tube,m.bearing,[[-2,5.6],[1,5.6],[3,4.3],[14,4.3],[16,3.52],
      [91,3.18],[93,5.79],[105,6.68],[112.2,6.68],[113,5.9],
      [113,4.77],[112.2,4.44],[105,4.34]],24);
    ring(tube,m.metal,[0,0,90],3.32,.65,'z',20);
    cylinder(tube,m.recess,[0,0,106],4.36,1,'z',4.36,24);
  }
}

export function mttBay(h,m,c) {
  const bay=group(h,'Deployment bay'),open=c.load!=='closed';
  for(const s of sides) {
    const cheek=group(bay,'Prow');cheek.scale.x=s;
    jamb(cheek,m);
    guns(cheek,m,c.aim==='raise');
  }
  // Tracks set into the floor leave the center clear for the coupler.
  box(bay,m.bearing,[0,47,265],[161,14,914],1.86);
  for(const s of sides) {
    for(const x of [34,55])box(bay,m.black,[s*x,54,268],[8,4,897]);
    for(let i=0;i<10;i++)box(bay,m.under,[s*19,54,673-i*89],[31,3,83],1);
    // Follow the taper behind the service bulkhead. A rectangular
    // plate here would poke through the sloping command armor.
    box(bay,m.under,[s*73,177,-189],[53,267,8]);
    box(bay,m.under,[s*65,336,-189],[37,52,8]);
    box(bay,m.black,[0,204+s*103,-189],[94,113,8]);
  }
  cover(bay,m,open);
  ramp(bay,m,open);
  return bay;
}
