import {V,group,cylinder,ellipsoid,surface,loft,through,tube,box,ring,sides,tau,mix,clamp} from '../model/geometry.js';
import {shaft,bar,strut,tooling,metal,axial,pivot,port} from '../machines/hardware.js';
import {flange,rivet} from './chassis.js';

// Follow the top and side elevations of the Geonosis cannon. Each shoe
// is broad and flared at the heel, narrowing almost to a point at the bow.
function raft(g,m,s) {
  const h=group(g,'Flared side shoe');
  h.scale.x=s;
  const stations=[[-387,429,19,81],[-355,434,89,148],[-239,452,167,246],[-84,469,203,312],[87,487,215,414],
    [238,491,216,436],[316,489,206,394],[404,484,192,282],[568,466,151,181],[713,427,107,134],[832,384,61,71],[883,371,12,39]];
  const cross=[[0,0],[-.69,.045],[-.932,.212],[-.852,.336],[-.618,.608],[-.504,.929],[-.29,1],[.407,.982],[.543,.682],[.721,.387],[1,.222],[.899,.131],[.63,.047],[0,0]];
  const point=(u,v,d=0)=>{
    const [z,x,w,t]=through(stations,v,.89);
    const [left,rise]=through(cross,u,.717);
    return [x+left*(w+d),rise*(t+d),z];
  };
  surface(h,m.skin,48,52,(u,v)=>point(u,v),{wrap:true,caps:true});
  for(const u of [.178,.481,.757,.87]){
    const edge=Array.from({length:22},(_,i)=>point(u,i/21,1));
    tube(h,u===.87?m.under:m.edge,edge,u===.87?4.33:5.17,false,8);
  }
  for(const [v,bend] of [[.283,-.017],[.532,-.093],[.674,.027]]){
    for(const sign of [-1,1]){
      const seam=Array.from({length:40},(_,i)=>{
        const u=i/39;
        return point(u,v+Math.abs(u-.51)*bend+sign*.0037,1.53);
      });
      tube(h,sign>0?m.oxide:m.edge,seam,2.46,false,7);
    }
  }
  const pipe=group(h,'Repulsor exhaust',[271,127,89],[0,-.147,.178]);
  axial(pipe,m.under,[[-491,57,74],[-416,78,86],[-165,68,96],[63,81,103],[212,76,91]],31);
  for(const z of [-491,-467,-306,-17,177,214]){
    cylinder(pipe,m.bearing,[0,0,z],z<0?89:99,24,'z',z<0?89:99,28).scale.y=1.1;
  }
  port(pipe,m,[0,0,-509],85,m.black,'-z',m.edge);
  port(pipe,m,[0,0,229],96,m.recess,'z',m.bearing);
}
function base(g,m) {
  const h=group(g,'Ribbed sled');
  const rail=group(h,'Horseshoe sill',[0,287,-41]);
  loft(rail,m.bronze,[[-39,382,498,0,44],[-24,406,510,0,44],[-6,424,531,0,44],[23,411,528,0,44],[31,391,523,0,44]],null,64);
  for(let j=-12;j<=12;j++){
    const x=j*31.8;
    const z=Math.sqrt(1-(x/409)**2)*479;
    cylinder(h,m.under,[x,314,3],14,2*z,'z',14,12);
    cylinder(h,m.bearing,[x,327,7],9,2*z-14,'z',9,12);
  }
  for(const s of sides) {
    raft(h,m,s);
    cylinder(h,m.bronze,[s*289,361,-123],47,279,'x');
    for(const [x,d,mat] of [[163,23,m.bearing],[188,16,m.edge],[237,45,m.under],[291,29,m.edge],[396,33,m.oxide]]){
      cylinder(h,mat,[s*x,361,-123],58,d,'x');
    }
  }
  axial(h,m.under,[[-441,73,74,0,148],[-389,99,94,0,171],[-272,111,108,0,183],[222,126,116,0,152],[341,69,67,0,156]],43);
  flange(h,m,[0,149,-441],85,27,'-z',m.bearing);
  port(h,m,[0,151,347],61,m.black,'z',m.bearing);
  cylinder(h,m.under,[0,344,0],218,137);
  pivot(h,m,[0,378,-39],71,487,m.bearing,2);
}

function drum(g,m) {
  const h=group(g,'Resonator');
  axial(h,m.skin,[[-403,15],[-394,48],[-358,91],[-269,133],[-152,160],[-52,177],[62,182],[173,181],[199,159]],57);
  for(const z of [-245,121,146])ring(h,m.oxide,[0,0,z],z===-245?143:181,5.4,'z');
  for(const s of sides) {
    const cheek=group(h,'Side contact');
    cheek.scale.x=s;
    flange(cheek,m,[154,0,-109],87,26,'x',m.bearing,13);
    port(cheek,m,[173,0,-109],63,m.alloy,'x',m.under);
    const rod=group(cheek,'Receiver',[82,-1,-259]);
    ellipsoid(rod,m.bronze,[0,0,0],[49,39,72],[-.201,-.42,0]);
    shaft(rod,m.bronze,[0,0,0],[7,56,-66],22,14);
    shaft(rod,m.bronze,[7,56,-66],[7,278,-103],14,12);
    shaft(rod,m.rim,[7,276,-103],[9,333,-143],14,6);
    for(const y of [69,226])cylinder(rod,m.oxide,[7,y,-66-(y-56)*.177],15,13);
  }
  axial(h,m.bronze,[[142,304],[159,372],[181,401],[222,419],[236,423],[282,408],[308,366],[336,318],[357,297]],88);
  for(const [z,r,t,mat] of [[149,366,12,m.oxide],[173,399,16,m.rim],[213,419,11,m.under],[236,422,9,m.rim],[284,412,11,m.brown],[331,324,12,m.edge]]){
    ring(h,mat,[0,0,z],r,t,'z',92);
  }
  ring(h,m.bearing,[0,0,143],239,35,'z',71);
  ring(h,m.edge,[0,0,136],241,26,'z',71);
  ring(h,m.oxide,[0,0,143],329,5,'z',73);
  for(let i=0;i<5;i++) {
    const band=group(h,'Drum coupler',[0,0,0],[0,0,tau*i/5]);
    const face=(u,v,d)=>{
      const a=(u-.5)*.334;
      const [z,r]=through([[149,372],[169,401],[202,424],[241,429],[285,412],[326,346],[357,301]],v,.775);
      return [Math.sin(a)*(r+d),Math.cos(a)*(r+d),z];
    };
    surface(band,m.brown,9,14,(u,v)=>face(u,v,10));
    for(const u of [.1,.907])tube(band,m.oxide,Array.from({length:9},(_,i)=>face(u,i/8,12)),6.76);
    for(let j=0;j<7;j++) {
      const a=face(.176,j/8+.072,13),b=face(.824,j/8+.072,13);
      shaft(band,m.edge,a,b,9,9,14);
    }
    box(band,m.bearing,[0,305,357],[56,55,43],7.6,[-.412,0,0]);
    rivet(band,m,[0,302,382],8);
  }
}
function driver(g,m,c) {
  const h=group(g,'Sonic projector');
  axial(h,m.bronze,[[341,299],[364,276],[386,231],[402,191],[433,167],[469,155],[485,119],[704,119],[756,156],[792,145],[830,113],[904,102],[954,92],[966,62],[1075,61]],69);
  for(const [z,r,w,mat] of [[374,251,13,m.brown],[436,169,42,m.edge],[475,153,21,m.under],[671,173,62,m.oxide],[747,193,75,m.bronze],[813,146,16,m.bearing],[906,102,13,m.oxide],[1072,97,47,m.brown],[1111,91,27,m.under]]){
    cylinder(h,mat,[0,0,z],r,w,'z',r,54);
  }
  axial(h,m.bronze,[[608,264],[631,252],[667,218],[699,201]],71);
  ring(h,m.oxide,[0,0,615],263,8,'z',73);
  ring(h,m.rim,[0,0,678],218,7,'z',73);
  cylinder(h,m.bronze,[0,0,1163],103,134,'z',68,51);
  for(let j=0;j<5;j++){
    const vane=group(h,'Driver struts',[0,0,0],[0,0,(j+.5)*tau/5]);
    bar(vane,m.under,[0,286,353],[0,112,581],55,41,3.29,[0,1,0]);
    bar(vane,m.edge,[0,307,356],[0,111,617],44,32,3.42,[0,1,0]);
    strut(vane,m,[0,157,399],[0,216,631],11,.26,m.bearing);
    rivet(vane,m,[0,221,676],7.49,'z',m.bearing);
    shaft(vane,m.oxide,[0,98,1115],[0,65,1224],4.2,3);
  }
  ring(h,m.under,[0,0,1121],108,7.28,'z',64);
  flange(h,m,[0,0,1225],69,17,'z',m.bronze,14);
  port(h,m,[0,0,1237],47,c.power==='hot'?m.core:m.black,'z',m.brown);
  return h;
}
export function geoCannon(g,m,c) {
  tooling(m,0xae5f39,0x909494,0x464443,.491);
  m.bronze=metal('Geonosian bronze',0xc0803e,.404,.511,1.161);
  m.rim=metal('Worn brass',0xe0a658,.385,.578,1.243);
  m.oxide=metal('Dark copper',0x763b24,.401,.611,1.16);
  m.brown=metal('Grooves',0x4d3025,.439,.393,.719);
  m.core=metal('Resonant core',0x8ecf00,.251,.32,.044,0x97ff00);
  m.core.emissiveIntensity=1.841;
  const h=group(g,'Sonic artillery',[0,4,-328]);
  base(h,m);
  const axis=group(h,'Elevating mount',[0,561,0],[c.aim==='raise'?-.263:c.aim==='high'?-.536:0,c.aim==='cross'?.378:0,0]);
  const head=drum(axis,m);
  const weapon=driver(axis,m,c);
  return {head,weapon};
}
