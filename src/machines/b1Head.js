import {group,box,loft,ellipsoid,cylinder,tube,sides,through,surface,ring,tau,mix,clamp} from '../model/geometry.js';
import {mast,pivot,linkage,port,axial} from './hardware.js';
import {dressing} from '../model/plates.js';

// The eyebrow, the lip at the front of the skull and the two eye sockets
// all follow the same arched cross sections. [Z, radius, skirt Y, peak Y]
const rows=[
  [-38,26,18,49],[-26,41,8,59],[-9,49,1,65],[12,51,-2,66],
  [35,50,0,63],[60,47,3,59],[88,42,6,53],[113,36,6,46],
  [132,31.3,3,39],[148,27,0,33],[155,24,-2,28]
];
function arch(u,t,d=0,slim=false) {
  const [z,w,y,h]=through(rows,t,.98);
  const k=Math.cos(u);
  const inset=slim?clamp((t-.37)/.55):0;
  return [(w+d)*Math.sin(u),y+(h-y+d)*k+inset*(4-11*k),z];
}

// A compact version of the same arched shell for repeated passengers.
// The snout points down the chest when folded. Keep the split lenses on
// the actual brow surface even at the lower tessellation.
export function foldedHead(g,m,compact=false) {
  const head=group(g,'Folded head',[0,385,109],[1.463,0,0]);
  head.scale.set(.755,1,.88);
  const point=(u,v)=>arch((.5-u)*Math.PI,v);
  const segments=compact?8:14,rows=compact?8:12;
  surface(head,m.skin,segments,rows,point);
  surface(head,m.edge,2,rows,(u,v)=>{
    const [x,y,z]=point(0,v);
    return [x*(2*u-1),y-1,z];
  });
  surface(head,m.edge,segments,1,(u,v)=>{
    const [x,y,z]=point(u,1);
    return [x,mix(y,-3,v),z];
  });
  axial(head,m.under,[[10,24,12],[113,20,14],[159,13,11]],10);
  if(!compact)for(const t of [.352,.755]) {
    tube(head,m.under,Array.from({length:13},(_,i)=>point(i/12,t)),1.24,false,5);
  }
  ellipsoid(head,m.edge,[0,30,-16],[46.3,31,33],null,compact?8:12);
  axial(head,m.skin,[[-64,21,12,0,4],[-50,33,19,0,15],[-32,37,27,0,24],[-14,42,31,0,30]],12);
  for(const s of sides) {
    const lens=(x,y,d)=>arch(s*(.721+x*.116+y*.092),.549+y*.0195-x*.03,d);
    surface(head,m.black,compact?8:14,compact?1:2,(u,v)=>lens(Math.sin(u*tau)*(.03+.97*v),Math.cos(u*tau)*(.03+.97*v),1.6-v*.73),
      {wrap:true,caps:[true,false],reverse:s===-1});
    surface(head,m.skin,4,1,(u,v)=>lens(2.2*u-1.1,.46*v-.23,1.96),{reverse:s===1});
    cylinder(head,m.under,[s*49,15,2],11,9,'x',11,10);
    if(!compact)cylinder(head,m.edge,[s*54,15,2],8,2,'x',8,8);
  }
  return head;
}

function shell(head,m) {
  const brow=(u,t,d)=>arch(u,t,d,true);
  const limits=(u)=>[.293+.107*Math.cos(u*1.68),.785-.071*Math.cos(u*1.52)];
  const cut=(i,u)=>[0,...limits(u),1][i];
  for(let i=0;i<3;i++) {
    surface(head,m.skin,56,16,(u,v)=>{
      const a=(.5-u)*Math.PI;
      const t=mix(cut(i,a)+(i>0?.00182:0),cut(i+1,a)-(i<2?.00182:0),v);
      const d=(i===2?-.79:0)-((v===0||v===1)?.58:0);
      return brow(a,t,d);
    });
    if(i===2) continue;
    for(const start of [0,1]) {
      surface(head,m.edge,56,1,(u,v)=>{
        const a=(.5-u)*Math.PI;
        return brow(a,cut(i+1,a)+(start?1:-1)*.00182,-.55-v*2.5-(start&&i===1?.79:0));
      },{reverse:!!start});
    }
  }
  // The crown splits down the middle. A second joint runs above each eye
  // to the ear, and screws hold the brow and the snout.
  const {groove,studs}=dressing(m),plate=(u,t,d=0)=>brow(u,t,d);
  groove(head,m,plate,t=>[0,.42+.29*t],8,.7);
  for(const s of sides) {
    groove(head,m,plate,t=>[s*(1.18-.1*t),.3+.4*t],10,.7);
    groove(head,m,plate,t=>[s*(.62+.56*t),.405+.02*t],8,.7);
    studs(head,m,plate,[[s*1.3,.4],[s*1.3,.6],[s*.4,.36],[s*.9,.32],[s*.5,.82],[s*1.1,.8]],1.7,[.04,.012]);
  }
  // The keel and the protruding speaker remain visible under the snout.
  surface(head,m.under,48,36,(u,v)=>brow((.5-u)*Math.PI,v,-2.55));
  surface(head,m.edge,22,40,(u,v)=>{
    const [x,y,z]=brow(Math.PI*.5,v);
    return [x*(2*u-1),y-2-4*Math.sin(u*Math.PI),z];
  });
  for(const s of sides) surface(head,m.skin,36,2,(u,v)=>{
    const [x,y,z]=brow(s*Math.PI/2,u,u>.78?-.79:0);
    return [x*(1-v*.05),y-2.3*v,z];
  },{reverse:s===-1});
  for(const [end,mat] of [[1,m.under],[0,m.edge]]) {
    surface(head,mat,42,3,(u,v)=>{
      const [x,y,z]=brow((.5-u)*Math.PI,end,end===1?-1.9:-.72);
      return [x,mix(y,(end?0:16),v),z-.27*(end?1:-1)];
    },{reverse:end===0});
  }
  axial(head,m.under,[[27,26,14,0,-1,.6],[86,23,12,0,0,.57],[150,15,12,0,-4,.63],[157,13,12,0,-4,.7]],24);
  axial(head,m.edge,[[93,21,12,0,-2,.6],[144,16,11,0,-5,.58],[157,13.3,10.5,0,-5,.7],[160,11.9,9,0,-5,.79]],28);
  box(head,m.under,[0,-15,128],[19,2.25,41],.84);
  for(let i=0;i<5;i++) box(head,m.recess,[0,-16.25,113+6.25*i],[14,1.5,3],.34);
  for(const s of sides) {
    const optic=group(head,'Split photoreceptor');
    // Project the round socket onto the sloping brow, then separate the
    // upper and lower apertures with a slim, raised casting.
    const point=(x,y,d)=>{
      const a=.848*x+.53*y,b=.848*y-.53*x;
      return brow(s*(.721+a*.116+b*.092),.549+b*.0195-a*.03,d);
    };
    surface(optic,m.under,36,2,(u,v)=>point(Math.sin(u*tau)*(.87+.13*v),Math.cos(u*tau)*(.87+.13*v),1.15-.98*v),{wrap:true,reverse:s===1});
    surface(optic,m.lens,32,5,(u,v)=>point(Math.sin(u*tau)*(.01+.91*v),Math.cos(u*tau)*(.01+.91*v),.88+.5*(1-v*v)),{wrap:true,reverse:s===1,caps:[true,false]});
    surface(optic,m.skin,12,5,(u,v)=>point((u-.5)*2.2,(v-.5)*.584,(1-(2*u-1)**4)*(1.94+.4*Math.sin(v*Math.PI))),{reverse:s===1});
    for(const d of [-1,1]) tube(optic,m.edge,[0,.25,.5,.75,1].map(u=>point((2*u-1)*.94,d*.256,1.64)),.42);
  }
}
function rearCasing(head,m) {
  const bend=(t,a,d=0)=>{
    const [z,y,r,w,tilt]=through([[-9,30,31,45,0],[-35,26,28.3,40.5,.39],[-57,8,24,37,.83],[-69,-12,19,31,1.1],[-76,-31,15,27,1.21]],t);
    return [(w+d)*Math.sin(a),y+(r+d)*Math.cos(a)*Math.cos(tilt),z-(r+d)*Math.cos(a)*Math.sin(tilt)];
  };
  ellipsoid(head,m.edge,[0,31,-17],[41.1,28,30]);
  surface(head,m.under,40,22,(u,v)=>bend(v,tau*u,-2),{wrap:true,caps:true});
  for(let i=0;i<4;i++) {
    surface(head,m.skin,40,7,(u,v)=>bend((i+v*.965)/4,u*tau,(v===1||v===0)?-1.44:0),{wrap:true,caps:true});
  }
  for(const s of sides) {
    const a=group(head,'Receiver pod',[s*17,-28,-73],[-.34,0,0]);
    for(const [top,bottom,topR,r,mat] of [[6,-7,14,14,m.edge],[-7,-21,14.4,13,m.skin],[-21,-25,12,12,m.under],[-25,-36,12.9,11,m.skin],[-35,-64,10.8,6.4,m.edge],[-63,-71,4.1,3.1,m.under]]) {
      cylinder(a,mat,[0,(top+bottom)/2,0],r,top-bottom,'y',topR,24);
    }
    for(const y of [-10,-17])ring(a,m.under,[0,y,0],13.9,1.18,'y',22);
    ring(a,m.edge,[0,-25,0],12.8,1.42,'y',22);
    cylinder(head,m.under,[s*48,13,2],12,6,'x');
    cylinder(head,m.skin,[s*51,13,2],10.5,5,'x');
    box(head,m.under,[s*53.6,13,2],[1.25,17,1.3],.41,[.2,0,0]);
  }
}

export function b1Head(g,m,config,origin=[0,1034,12],yaw=.15,pitch=.362) {
  const standing=config.machine==='b1';
  const base=standing?896:842;
  const neck=group(g,'Cervical actuator',[0,base,-5]);
  const [link,len]=linkage(neck,'Neck beam',[0,0,0],[origin[0],origin[1]-base,origin[2]+5]);
  ellipsoid(link,m.under,[0,10,0],[22,23,22]);
  loft(link,m.skin,[[4,25,21],[17,24,20],[27,19,16],[43,13,12,0,0,.52],[len-41,12,12,0,0,.46],[len-18,16,18],[len-5,17,18]],null,24);
  for(const s of sides) {
    tube(link,m.under,[[10*s,20,-2],[10*s,49,2],[10*s,len-35,2],[12*s,len-17,0]],1.63);
    tube(link,m.edge,[[s*11,14,-12],[s*13,28,-25],[s*13,len-18,-34],[s*13,len,-19]],3.9);
    cylinder(link,m.bearing,[s*13,len-28,-34],4.69,27,'y');
  }
  box(link,m.edge,[0,len*.5,11.95],[9,len*.68,2.5],.83);
  pivot(link,m,[0,len,0],23.5,49,m.skin,0);
  for(const s of sides) box(link,m.under,[s*26.6,len,0],[1.5,28,2.36],.4,[.34,0,0]);
  const yawJoint=group(g,'B1 head',origin,[0,yaw,0]);
  const head=group(yawJoint,'Sensor housing',[0,9,1],[pitch,0,0]);
  const casting=group(head,'Cranial casting');
  if(standing)casting.scale.set(.755,1,.88);
  rearCasing(casting,m);
  shell(casting,m);
  if(config.optic==='aerial') mast(head,m,[0,61,0],62,2.7,m.skin,[-pitch,0,0]);
  if(config.optic==='lamp') {
    const lamp=group(head,'Forward illuminator',[0,62,6],[-pitch*.42,0,0]);
    box(lamp,m.edge,[0,2,0],[28,9,39],1.7);
    cylinder(lamp,m.skin,[0,13,2],13.75,36,'z');
    port(lamp,m,[0,13,21.75],13,m.opticGlow);
  }
  return yawJoint;
}
