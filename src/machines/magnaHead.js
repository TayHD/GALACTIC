import {group,box,cylinder,ring,ellipsoid,tube,loft,sides,panel,through,surface,tau,mix} from '../model/geometry.js';
import {pivot,bar,port} from './hardware.js';

export function magnaHead(g,m,config) {
  const neck=group(g,'IG-100 neck',[0,916,-7]);
  cylinder(neck,m.under,[0,40,4],15,92);
  cylinder(neck,m.bearing,[0,55,4],19,51);
  for(const s of sides) {
    bar(neck,m.edge,[s*35,7,-18],[s*18,78,-5],8,9,1.2);
    bar(neck,m.under,[s*27,-8,33],[s*17,74,19],8,8,1.5);
    tube(neck,m.pin,[[s*16,-9,57],[s*22,3,48],[s*21,34,43],[s*14,70,13]],3.2);
    cylinder(neck,m.bearing,[s*17,60,5],12,9,'x');
  }
  pivot(neck,m,[0,80,5],23,33,m.bearing,1);
  const joint=group(g,'MagnaGuard head',[0,996,-2],[.018,-.112,0]);
  const h=group(joint,'Cranial mask',[0,46,5]);
  h.scale.set(.695,.794,.72);
  const shrouded=config.mantle!=='bare';
  loft(h,m.under,[[-83,18,18,0,21],[-71,31,35,0,21],[-46,43,53,0,10],[-24,55,60,0,4],[7,58,60],[38,58,60],[66,48,53],[81,35,46],[90,12,27]],null,42);
  loft(h,m.edge,[[17,61,66,0,-2],[27,63,67,0,-1],[48,61,64,0,-1],[68,52,57,0,-2],[80,44,50],[89,32,41],[95,18,28],[96,11,16]],null,56);
  // Central polished strip and closely spaced cuts across the crown.
  const cap=[[0,37,65],[0,59,61],[0,79,51],[0,92,35],[0,96,15],[0,96,-12],[0,84,-47],[0,61,-61]];
  surface(h,m.skin,12,29,(u,v)=>{
    const [x,y,z]=through(cap,v);
    return [x+(u-.5)*29,y+2-(u-.5)**2*6,z+(v<.48?2:-2)];
  });
  for(let i=0;i<6;i++) {
    const p=through(cap,.047+i*.036);
    box(h,m.under,[0,p[1],p[2]+1.81],[19,6,5],1.24,[-.25,0,0]);
  }
  cylinder(h,m.under,[0,10,-2],27.5,128,'x');
  for(const s of sides) {
    cylinder(h,m.bearing,[s*63,10,-2],23,8,'x');
    cylinder(h,m.skin,[s*67,10,-2],18,4,'x');
    const eye=group(h,'Retinal assembly',[s*24,5,57],[0,s*.217,s*.12]);
    cylinder(eye,m.black,[0,0,0],22.1,20,'z');
    cylinder(eye,m.edge,[0,0,9],20,9,'z',19,10);
    cylinder(eye,m.black,[0,0,14],16.7,3.2,'z',16.7,28);
    cylinder(eye,m.bearing,[0,0,16],15.3,2.7,'z',14.4,14);
    cylinder(eye,m.under,[0,0,18],12.3,3.5,'z');
    ring(eye,m.bearing,[0,0,20],11.17,1.53,'z',22);
    ellipsoid(eye,m.redGlass,[0,0,20],[9.94,9.94,3.8],null,26);
    ellipsoid(eye,m.hot,[0,0,23],[6.1,6.1,1.24],null,22);
    for(let i=0;i<6;i++) {
      const a=i*tau/6;
      box(eye,m.bearing,[17*Math.cos(a),17*Math.sin(a),15],[5,3.27,3.8],.42,[0,0,a]);
    }
    const jaw=group(h,'Exposed jaw');jaw.scale.x=s;
    tube(jaw,m.edge,[[8,23,66],[38,22,61],[48,13,46],[44,-16,49],[30,-51,53],[13,-61,58]],4.64,false,10);
    tube(jaw,m.bearing,[[9,-4,66],[15,-19,69],[34,-21,59],[44,-5,51]],2.61);
    tube(jaw,m.black,[[17,-51,60],[36,-44,58],[48,-20,38]],3.78);
    for(let i=0;i<3;i++) {
      bar(jaw,m.edge,[13,-23-i*10,65],[38-i*4,-17-i*12,51],4,5.2,.78);
      cylinder(jaw,m.bearing,[33-i*4,-25-i*10,57],3.82,5,'z',4,8);
    }
  }
  const mouth=group(h,'Vocoder',[0,-40,65],[.071,0,0]);
  const grille=[[-9,-41],[8,-41],[13,-36],[17,27],[9,34],[0,36],[-13,31],[-17,27],[-13,-35]];
  panel(mouth,m.edge,grille,16,2.21);
  panel(mouth,m.black,grille.map(([x,y])=>[x*.784,y*.902]),4,1.82,[0,0,10]);
  for(let i=-2;i<=2;i++) box(mouth,m.under,[i*4.55,7,14],[2.55,42-Math.abs(i)*2,2.34],.53,[0,0,-i*.025]);
  port(mouth,m,[0,-24,13],7,m.bearing,'z',m.edge);
  if(shrouded) {
    const fabric=group(h,'Head wrapping');
    surface(fabric,m.cloak,78,34,(u,v)=>{
      const a=u*tau;
      const open=mix(.46,1.27,v);
      const theta=open+(tau-2*open)*u;
      const y=mix(-108,21,v);
      const width=through([[108],[92],[68],[64],[68]],v)[0];
      const d=through([[99],[81],[72],[69]],v)[0];
      const fold=2.6*Math.cos(a*7+1.5*v)*(1-v);
      return [(width+fold)*Math.sin(theta),y+6*Math.sin(2*a)*v,(d+fold)*Math.cos(theta)-3];
    });
    const band=(u,v)=>{
      const a=u*tau,s=Math.sin(a),c=Math.cos(a);
      const rise=2.1*Math.cos(v*8+Math.sin(u*tau));
      return [(64+rise)*s,24+27*v-s*6-9*(1-c),c*(76+rise)+4.3];
    };
    surface(fabric,m.cloak,72,12,band,{wrap:true});
    for(const t of [0,1]) tube(fabric,m.hem,Array.from({length:73},(_,i)=>band(i/72,t)),1.68);
  }
  return joint;
}
