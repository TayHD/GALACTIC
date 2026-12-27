import {group,loft,box,panel,cylinder,sides,ring,surface,tube,through,clamp} from '../model/geometry.js';
import {axial,metal,strut,bar,pivot,port,vent} from '../machines/hardware.js';
import {flange,rivet} from './chassis.js';

// The longer rear skirt curves around a raised central spine. The inner
// floor and the top of each outboard fairing remain separate surfaces.
function skirt(g,m) {
  const h=group(g,'Rear flotation deck');
  const contour=[
    [-902,227,143,184,195],[-886,286,140,195,206],[-847,331,138,211,232],
    [-752,382,134,234,249],[-591,452,127,250,256],[-378,536,116,262,258],
    [-203,611,111,275,256],[-98,662,111,280,251],[-31,679,109,284,247],
    [-16,679,110,284,247]
  ];
  const section=(u,t)=>{
    const [z,w,b,top,core]=through(contour,t,.79);
    const path=[[0,b+10],[w*.71,b+4],[w*.932,b],[w*.983,b+5],[w,b+20],
      [w*.985,b+(top-b)*.49],[w*.946,b+(top-b)*.71],[w*.867,b+(top-b)*.896],
      [w*.697,top],[w*.486,top-3],[w*.36,core],[0,core+4]];
    const [x,y]=through(path,u,.74);
    return [x,y,z];
  };
  surface(h,m.skin,88,56,(u,t)=>{
    const [x,y,z]=section(u<=.5?2*u:2-2*u,t);
    return [u<=.5?x:-x,y,z];
  },{wrap:true,caps:true});
  for(const s of sides) {
    const side=group(h,'Skirt extension');
    side.scale.x=s;
    const seam=(u,t)=>{
      const [x,y,z]=section(u,t);
      return [x+1.2*clamp((.57-u)/.16),y+1.2*clamp((u-.32)/.16),z];
    };
    for(const t of [.355,.597,.81])tube(side,m.edge,Array.from({length:31},(_,i)=>seam(.19+i*.022,t)),1.75);
    for(const u of [.473,.725])tube(side,m.edge,Array.from({length:39},(_,i)=>seam(u,i/38)),1.4);
    const duct=group(side,'Lift cell',[261,123,-459],[Math.PI/2,0,0]);
    flange(duct,m,[0,0,0],96,16,'z',m.edge);
    for(const r of [29,48,78])ring(duct,m.bearing,[0,0,10],r,3.4,'z');
  }
  box(h,m.under,[0,181,-866],[373,62,49],6);
  vent(h,m,[0,181,-891],303,39,5,[0,Math.PI,0]);
}

export function defoliator(g,m,c,station) {
  // The Defoliator uses the AAT lower vehicle, but replaces its low
  // gun platform with a heavy, forked launcher and new recoil yoke.
  m.safety=metal('Ochre shell',0xc0984c,.496,.455,1.275);
  m.tan=metal('Device casing',0x9c783f,.443,.491,1.147);
  skirt(g,m);
  const h=group(g,'DDT turntable',[0,747,-552],[0,c.bearing==='slew'?.577:0,0]);
  loft(h,m.tan,[[0,163,168],[12,193,193],[44,189,189],[66,168,164],[74,149,151]],null,48);
  ring(h,m.under,[0,24,0],191,4.45);
  for(const s of sides){
    const p=group(h,'Launch yoke');
    p.scale.x=s;
    panel(p,m.under,[[-143,34],[-72,309],[34,318],[145,39]],59,5,[144,0,0],[0,Math.PI/2,0]);
    panel(p,m.safety,[[-123,58],[-59,306],[38,312],[122,53]],46,4,[161,0,0],[0,Math.PI/2,0]);
    panel(p,m.tan,[[-86,66],[-48,170],[40,174],[93,66]],9,2.13,[186,0,0],[0,Math.PI/2,0]);
    bar(p,m.under,[156,36,-137],[156,263,-29],18,24,3);
    strut(p,m,[164,58,134],[175,253,56],14,.53,m.edge);
    for(const z of [-73,-43,4])rivet(p,m,[193,75,z],4.16,'x');
  }
  const obs=group(h,'Commander hatch',[308,126,-112]);
  box(obs,m.tan,[-103,-84,34],[202,70,122],6.32);
  cylinder(obs,m.under,[0,-89,0],96,61,'y',106,48);
  loft(obs,m.tan,[[-62,103],[-51,111],[-25,115],[-10,108]],null,48,false);
  for(let j=0;j<6;j++)box(obs,m.edge,[99,-46,-32+j*13],[22,27,5],1.28);
  station(obs,{...m,skin:m.tan,edge:m.safety},c);
  const angle=c.bearing==='low'?-.144:c.bearing==='high'?-.728:-.44;
  const gun=group(h,'Defoliator weapon',[0,288,13],[angle,0,0]);
  pivot(gun,m,[0,0,0],60,377,m.under,2);
  for(const s of sides)flange(gun,m,[s*195,0,0],57,18,s>0?'x':'-x',m.tan,8);
  const tube=group(gun,'Launcher tube');
  axial(tube,m.under,[[-221,61],[-205,76],[-155,82],[106,81],[173,55],[396,52],[506,63],[548,63]],48);
  const receiver=group(tube,'Receiver');
  for(const [z,w,r,mat] of [[-157,90,87,m.safety],[-63,96,82,m.tan],
    [55,143,82,m.tan],[117,47,91,m.safety],[177,43,59,m.tan]]) {
    cylinder(receiver,mat,[0,0,z],r,w,'z',r,44);
  }
  for(const z of [-186,-103,32,92,142])ring(receiver,m.bearing,[0,0,z],z>80?91:85,3.72,'z',44);
  vent(tube,m,[0,0,-222],84,76,7,[0,Math.PI,0],m.bearing);
  const neck=group(tube,'Neck sleeve');
  cylinder(neck,m.tan,[0,0,298],54,211,'z',56,44);
  for(const z of [208,372])ring(neck,m.edge,[0,0,z],55,2.6,'z');
  const muzzle=group(tube,'Launch bell');
  axial(muzzle,m.safety,[[384,54],[398,68],[411,72],[529,72],[552,76],[579,76]],48);
  for(const z of [417,536,569])ring(muzzle,m.tan,[0,0,z],z>548?76:72,2.6,'z');
  port(muzzle,m,[0,0,571],67,m.black,'z',m.edge);
  for(const s of sides) {
    // The mouth extends farther to either side than over the bore.
    const lip=group(muzzle,'Split guide');
    lip.scale.x=s;
    const edge=angle=>[Math.cos(angle)*76,Math.sin(angle)*76];
    for(const [r,mat] of [[1,m.safety],[.871,m.under]]) {
      surface(lip,mat,32,7,(u,t)=>{
        const angle=(u-.5)*2.09;
        const [x,y]=edge(angle);
        return [x*r,y*r,577+t*(60-19*angle*angle)];
      },{reverse:r<1});
    }
    surface(lip,m.tan,32,3,(u,v)=>{
      const angle=(u-.5)*2.09,[x,y]=edge(angle);
      return [x*(1-.129*v),y*(1-.129*v),637-19*angle*angle];
    });
    for(const d of sides)surface(lip,m.edge,10,2,(u,v)=>{
      const angle=d*1.045,[x,y]=edge(angle);
      return [x*(1-.129*v),y*(1-.129*v),577+u*(60-19*angle*angle)];
    },{reverse:d<0});
    box(lip,m.tan,[69,-19,472],[13,16,73],2.25);
    box(receiver,m.tan,[s*79,-9,-104],[19,44,123],3.1);
  }
  return {head:h,weapon:gun};
}
