import {box,cylinder,group,mix,ring,sides,surface,tau,through,tube} from '../model/geometry.js';
import {axial,bar,pivot} from '../machines/hardware.js';
import {fasteners,rivet} from './chassis.js';
import {plating} from './panels.js';
import {cowlDetail,hatchDetail,jambDetail} from './mttDetail.js';
import {rampWear} from './mttFit.js';
import {wideProw} from './mttWide.js';

const rake=.587,C=Math.cos(rake),S=Math.sin(rake);
const rx=111.8,ry=127/C,split=.592;
const sill=54,center=238,top=365;
export const lip=y=>735-(y-sill)*S/C;
export const lidAngle=open=>open?-1.564:-rake;
export const rampAngle=open=>open?1.605:-rake;
export const blasterPitch=raised=>raised?-.239:0;

function cover(g,m,open,fine,plain=false) {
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
  const deep=plain?78:46;
  const dome=(u,v)=>{
    // On the smooth hull the dome closes to a point, without a small flat cap.
    const a=-tau*u,b=v*(plain?Math.PI/2:1.565),rad=Math.cos(b);
    return [rx*Math.sin(a)*rad,ry*Math.cos(a)*rad,3+deep*Math.sin(b)];
  };
  surface(door,m.skin,plain?52:80,plain?14:27,dome,{wrap:true,caps:[false,!plain]});
  const face=(x,y,d=0)=>[x*rx,y*ry,3+d+deep*Math.sqrt(Math.max(0,1-x*x-y*y))];
  for(const s of sides) {
    const path=[[.965,.056],[.655,.047],[.485,-.26],[.263,-.722],[.093,-.736],[0,-.736]];
    const groove=[];
    for(let i=1;i<path.length;i++)for(let j=0;j<9;j++) {
      const [x,y]=path[i-1],p=path[i];
      groove.push(face(s*mix(x,p[0],j/9),mix(y,p[1],j/9)));
    }
    groove.push(face(0,-.736));
    if(!plain)tube(door,m.under,groove,.88);
    if(!plain)for(const t of [.44,.74,.93]) {
      const [x,y,z]=face(s*.273,t);
      rivet(door,m,[x,y,z],1.6,'z',m.edge);
    }
  }
  const edge=plating(door,dome);
  // A heavy rim, a dark joint, then three thick shell plates. The keystone
  // overlaps them below, so the door reads as forged armor and not a cap.
  edge.tile(m.edge,.001,.999,0,.085,6,60,2,11);
  edge.tile(m.black,.001,.999,.088,.13,1.2,60,1);
  if(!plain)for(const [a,b] of [[-.115,.115],[.135,.335],[.665,.865]])edge.tile(m.skin,a,b,.145,.62,7,12,6,8);
  // Seen from above, the smooth dome is the largest disc of the vehicle: five
  // shell plates round a hub leave joints as wide as those of the hull.
  if(plain) {
    for(let i=0;i<5;i++)edge.tile(i===2?m.facet:m.skin,i/5+.011,(i+1)/5-.011,.16,.63,3.2,fine?7:4,fine?4:2,3.6);
    edge.tile(m.black,.001,.999,.64,.675,.8,fine?36:20,1,0);
  }
  if(!plain)edge.tile(m.plate,-.06,.06,.66,.86,6,8,4,7);
  if(!plain)for(const a of [-.2,-.125,.125,.2,.31,-.31]){
    const lug=edge.at('Door dog',a,.055,5);
    box(lug,m.steel,[0,0,2],[13,17,7],2);
  }
  // The keystone panel is a separate thick plate inside the V joint.
  const half=y=>y>-.26?mix(.485,.655,(y+.26)/.3):mix(.263,.485,(y+.72)/.46);
  const keystone=plating(door,(u,v)=>{
    const y=mix(-.7,.02,v);return face((2*u-1)*half(y)*.95,y);
  });
  if(!plain)keystone.tile(m.plate,0,1,0,1,13,14,8,15);
  if(!plain)keystone.tile(m.edge,.36,.64,.1,.24,17,4,2,5);
  if(!plain)for(const s of [.12,.88])keystone.tile(m.edge,s-.035,s+.035,.55,.9,17,2,4,5);
  if(fine)hatchDetail(door,m,edge,keystone);
  for(const y of [-98,-58,0,58,98]) {
    const width=2*(rx-14)*Math.sqrt(1-y*y/((ry-15)**2));
    box(door,m.bearing,[0,y,-14],[width,8,6],1.36);
    fasteners(door,m,[-width*.41,y,-18],[width*.41,y,-18],9,1.45,'z',m.black);
  }
}

// The lower door follows the missing arc of the ellipse. Its upper
// corners climb beside the dome, then swing down as a single loading lip.
function ramp(g,m,open,plain=false,fine=true) {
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
  const nu=plain?30:52,nv=plain?10:19;
  surface(h,m.skin,nu,nv,map);
  surface(h,m.bearing,nu,nv,(u,v)=>{
    const [x,y,z]=map(u,v);
    return [x,y,z-8];
  },{reverse:true});
  for(const i of [0,1]) {
    surface(h,m.edge,nv,1,(u,v)=>{
      const [x,y,z]=map(i,u);
      return [x,y,z-8*v];
    },{reverse:!!i});
    surface(h,m.edge,nu,1,(u,v)=>{
      const [x,y,z]=map(u,i);
      return [x,y,z-8*v];
    },{reverse:!i});
  }
  if(plain&&fine)rampWear(h,m,map);
  const plates=plating(h,map);
  plates.tile(m.edge,.426,.574,.011,.975,1.42,8,12);
  for(const u of [.458,.542])for(let j=0;j<5;j++) {
    const post=plates.at('Ramp lock',u,.11+j*.183,1.76);
    cylinder(post,m.under,[0,0,0],3.14,1,'z',3.14,16);
    cylinder(post,m.skin,[0,0,.75],2.46,1.48,'z',2.18,14);
  }
  for(const s of sides)for(let i=0;i<4;i++) {
    plates.line(m.bearing,.5+s*(.16+.049*i),.11,.5+s*(.16+.049*i),.9,-8,1.26,plain?2:12);
  }
}

export function aperture(v) {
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

function jamb(g,m,fine) {
  const face=(u,v)=>{
    const [x,y]=aperture(v),z=lip(y);
    const [w,h,l]=bowEdge(v);
    const bulge=3+18*Math.sin(Math.PI*v)-34*Math.max(0,1-(v/.32)**2);
    return [mix(x,w,u),mix(y,h,u),mix(z,l,u)+Math.sin(Math.PI*u)*bulge];
  };
  surface(g,m.plate,23,60,face);
  const side=plating(g,face);
  const cuts=[.002,.17,.325,.51,.73,.996];
  for(let i=1;i<cuts.length;i++)side.tile(i<3?m.plate:m.skin,.17,.985,cuts[i-1]+.01,cuts[i]-.008,i%2?5:9,12,12,11);
  // Shoulder guards: a second thick layer with its own ledge, a vent bank
  // and lifting lugs. These faces are the ones seen from above.
  for(const [a,b] of [[.35,.5],[.535,.71],[.755,.875]]) {
    side.tile(m.skin,.3,.88,a,b,19,8,7,13);
    side.tile(m.plate,.36,.5,a+.02,b-.02,23,3,5,5);
    side.tile(m.steel,.82,.86,(a+b)/2-.02,(a+b)/2+.02,26,1,1,9);
  }
  side.tile(m.black,.57,.79,.57,.675,20,4,3,2);
  for(let i=0;i<5;i++)side.tile(m.edge,.575,.785,.574+i*.021,.584+i*.021,25,4,1,6);
  // The door sits down inside this raised collar, across a dark channel.
  side.tile(m.edge,.01,.1,.004,.992,17,2,56,19);
  side.tile(m.black,.103,.162,.004,.992,1.5,1,56);
  for(const v of [.24,.4,.56,.72,.88])side.tile(m.steel,.02,.09,v-.012,v+.012,21,1,2,6);
  side.line(m.edge,.063,.32,.995,.485,2.1,1,13);
  if(fine)jambDetail(g,m,side);
  bore(g,m);
}

export function bore(g,m,plain=false) {
  const n=plain?20:56;
  // The bore is continuous past the aft end of the retracted rack.
  const tunnel=(u,v)=>{
    const [x,y]=aperture(v);
    const z=lip(y);
    return [x*(1-.08*u),y,mix(z,-185,u)];
  };
  surface(g,m.under,8,64,tunnel,{reverse:true});
  const inset=plating(g,(u,v)=>tunnel(1-u,v));
  for(const q of [.06,.263,.477,.695,.927]) {
    inset.tile(m.bearing,q,q+.018,.012,.997,2,plain?1:2,n);
  }
  for(const q of [.169,.459,.871])inset.tile(m.black,.01,.933,q,q+.015,1.4,12,3);
}

function guns(g,m,raised,fine) {
  const h=group(g,'Cheek housing');
  axial(h,m.edge,[[341,20,38,107,216],[411,35,47,118,198],[519,42,55,134,145],
    [618,45,48,142,102],[689,49,49,146.5,84],[705,47,47,146.5,84],
    [705,44.6,44.6,146.5,84],[667,44.6,44.6,146.5,84]],44);
  const rows=[[359,24,39,103,222],[417,45,52,119,205],[518,51,61,133,145],
    [634,51.6,55,143,99],[687,49.3,51,146.5,84],[702,49.4,50,146.5,84]];
  const cowling=(u,v)=>{
    const [z,w,h,x,y]=through(rows,v,.78);
    // The liner is drawn in, which leaves room for thick plates outside.
    return [x+(w-4)*Math.cos(tau*u),y+(h-4)*Math.sin(tau*u),z];
  };
  surface(h,m.plate,52,35,cowling,{wrap:true});
  const armor=plating(h,cowling);
  // Four staves around each housing, broken into three lengths. The breaks
  // step between neighbours so no seam runs straight around the barrel.
  for(let k=0;k<4;k++) {
    const a=k/4+.028,b=(k+1)/4-.028,shift=k%2?.05:0;
    armor.tile(m.skin,a,b,.01,.29+shift,3.5,8,6,6);
    armor.tile(k%2?m.plate:m.skin,a,b,.335+shift,.59+shift,6.3,8,6,9);
    armor.tile(m.plate,a,b,.645+shift,.835,4.5,8,4,7);
  }
  armor.tile(m.edge,.001,.999,.865,.93,6.3,40,1,9);
  // Dorsal guards protect the feed run on top of each housing.
  for(const [b,t] of [[.06,.3],[.33,.57],[.6,.83]]) {
    armor.tile(m.plate,.17,.33,b,t,13,5,5,9);
    armor.tile(m.edge,.215,.285,b+.05,t-.05,17,2,3,5);
  }
  if(fine)cowlDetail(h,m,armor);
  // Gun collar: a forged ring with eight dogs in front of a dark joint.
  axial(h,m.black,[[684,47.5,47.5,146.5,84],[692,47.5,47.5,146.5,84]],36);
  axial(h,m.steel,[[691,46],[693,51.5],[703,51.5],[707,47],[707,44],[700,43]].map(([z,r])=>[z,r,r,146.5,84]),40,null,false);
  for(let i=0;i<8;i++){
    const t=(i+.5)*tau/8;
    const dog=group(h,'Collar dog',[146.5+48*Math.cos(t),84+48*Math.sin(t),704],[0,0,t]);
    box(dog,m.edge,[0,0,0],[6,13,8],1);
  }
  ring(h,m.bearing,[146.5,84,704],47.5,2.75,'z',48);
  blasters(g,m,raised);
}

export function blasters(g,m,raised) {
  const cradle=group(g,'Blaster cradle',[146.5,84,696],[blasterPitch(raised),0,0]);
  axial(cradle,m.bearing,[[-15,41],[0,43],[17,40],[28,32],[34,19]],44);
  box(cradle,m.edge,[0,0,31],[25,53,9],2);
  for(const side of sides) {
    const gun=group(cradle,'Repeating blaster',[0,side*10.4,0]);
    cylinder(gun,m.under,[0,0,36],9,10,'z',8,22);
    cylinder(gun,m.pin,[0,0,41],6.65,4,'z',6.3,22);
    axial(gun,m.steel,[[42,9.4],[44,10.2],[52,10.2],[55,6.4]],18);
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

export function mttBay(h,m,c,fine=true) {
  const bay=group(h,'Deployment bay'),open=c.load!=='closed';
  for(const s of sides) {
    const cheek=group(bay,'Prow');cheek.scale.x=s;
    if(c.hull==='wide')wideProw(cheek,m,c.aim==='raise',fine,s);
    else {
      jamb(cheek,m,fine);
      guns(cheek,m,c.aim==='raise',fine);
    }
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
  cover(bay,m,open,fine&&c.hull!=='wide',c.hull==='wide');
  ramp(bay,m,open,c.hull==='wide',fine);
  return bay;
}
