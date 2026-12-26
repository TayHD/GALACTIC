import {group,panel,ellipsoid,loft,box,cylinder,ring,tube,sides,surface,V,through,clamp,bell,tau,mix,hose} from '../model/geometry.js';
import {port,linkage,pivot,bar,strut,shaft,axial,vent,barrel,tooling,metal,mast} from './hardware.js';
import {facing} from './sheet.js';

function cannon(g,m,bottom,split) {
  const swivel=group(g,bottom?'Lower laser':'Upper laser',[0,bottom?-238:224,0],[0,split?(bottom?-.74:.68):0,0]);
  const reach=bottom?208:141;
  cylinder(swivel,m.under,[0,bottom?38:-23,0],bottom?48:35,76);
  for(let i=0;i<(bottom?6:3);i++)ring(swivel,m.edge,[0,bottom?66-i*10:-53+i*10,0],bottom?48:33,4.2);
  pivot(swivel,m,[0,0,0],37,103,m.edge,2);
  const mount=group(swivel,'Gimbal',[0,0,0],[bottom?.108:-.041,0,0]);
  box(mount,m.under,[0,0,24],[89,67,139],2.39);
  box(mount,m.skin,[0,0,38],[76,78,99],2.38);
  for(const s of sides) {
    box(mount,m.bearing,[s*39,0,61],[12,31,75],1.31);
    for(let j=0;j<3;j++)box(mount,m.black,[s*45,11-j*10,59],[4,5,33],.74);
    strut(mount,m,[s*43.5,-1,9],[s*33,-5,reach-27],7,.42,m.under);
  }
  barrel(mount,m,[0,0,76],reach+28,27,m.under,.723);
  const dish=group(mount,'Focusing dish',[0,0,reach]);
  const r=bottom?68:57;
  const shape=[[-16,r*.31],[-13,r*.62],[-6,r*.82],[7,r*.98],[11,r],[14,r],[13,r*.962],[0,r*.819],[-7,r*.607],[-9,r*.294]];
  axial(dish,m.alloy,shape,56,null,false);
  ring(dish,m.skin,[0,0,12],r,2.7,'z');
  ring(dish,m.under,[0,0,-5],r*.671,2.14,'z');
  for(let i=0;i<2;i++) {
    const cross=group(dish,'Brace',[0,0,0],[0,0,i*Math.PI/2]);
    for(const s of sides)bar(cross,m.bearing,[s*r*.54,0,-7],[s*r*.978,0,11],3.28,4,1.02);
  }
  for(const s of sides) {
    box(dish,m.skin,[s*r*.722,0,6],[15,32,13],1.6);
    for(const y of [-9,8])cylinder(dish,m.under,[s*r*.722,y,12],3.1,4,'z',3.1,10);
  }
  cylinder(dish,m.gun,[0,0,17],17,61,'z');
  cylinder(dish,m.brass,[0,0,60],15,25,'z',14);
  barrel(dish,m,[0,0,62],53,10,m.bearing,1.04);
  port(dish,m,[0,0,114],9.83,m.light,'z',m.brass);
  hose(mount,m.black,[[23,-22,32],[8,-57,21],[-5,-79,50],[8,-54,reach*.61],[12,-17,reach-35]],5,7.2);
  return swivel;
}

function hull(g,m) {
  const root=group(g,'Spherical reactor');
  const sphere=(u,v,dr=0)=>{
    const a=u*tau,p=(v-.5)*Math.PI*.985;
    return [Math.sin(a)*(168+dr)*Math.cos(p),Math.sin(p)*(168+dr),Math.cos(a)*(168+dr)*Math.cos(p)];
  };
  surface(root,m.skin,96,56,(u,v)=>sphere(u,v),{wrap:true,caps:true});
  // Fitted patch system on the pressure sphere. The fine divisions are
  // geometry so they remain readable at oblique angles in exported meshes.
  function patch(start,end,v0,v1,mat,depth) {
    surface(root,mat,Math.max(2,Math.ceil((end-start)*144)),Math.max(2,Math.ceil((v1-v0)*92)),
      (u,v)=>sphere(mix(start,end,u),mix(v0,v1,v),depth));
  }
  for(let k=0;k<12;k++) {
    const center=k/12;
    const side=k%3!==0;
    const width=side?.04055:.0375;
    for(const f of [-1,1]) {
      for(let j=0;j<4;j++) {
        const v=.5+f*(.032+j*.094);
        const u=center+(j%2&&side?.0033:0);
        const [lo,hi]=[v,v+f*.09].sort((a,b)=>a-b);
        patch(u-width,u+width,lo,hi,m.skin,1.215);
        patch(u-width,u+width,lo,lo+.0015,m.edge,1.78);
        patch(u-width,u-width+.0014,lo,hi,m.under,1.63);
        if(!side && j<3) {
          patch(center-.025,center+.025,lo+.009,hi-.012,m.edge,2.1);
          for(const d of sides) {
            patch(center+.023*d-.00079,center+.023*d+.00079,lo+.012,hi-.014,m.under,2.57);
            patch(center+.013*d-.00816,center+.013*d+.00816,lo+.013,hi-.016,m.skin,2.4);
          }
          for(let j=0;j<3;j++)patch(center-.017,center+.017,lo+.022+j*.019,lo+.026+j*.019,m.under,3.1);
        }
      }
    }
  }
  cylinder(root,m.under,[0,0,0],172,16);
  for(const y of [-9,9])ring(root,m.edge,[0,y,0],170,3.31);
  for(let i=0;i<136;i++) {
    const tooth=group(root,'Rotary rack',[0,0,0],[0,i*tau/136,0]);
    box(tooth,m.bearing,[0,0,172],[4,14,4]);
  }
  for(const s of sides) {
    mast(root,m,[s*71,133,51],89,2.7,m.brass,[-.079,0,-s*.062]);
    port(root,m,[s*73,-69,135],12,m.under,'z',m.edge);
  }
  const eye=group(root,'Range sensor',[0,140,86],[-.768,0,0]);
  box(eye,m.edge,[0,0,2],[71,58,27],6.64);
  box(eye,m.black,[0,0,15],[56,47,8],3.28);
  port(eye,m,[0,-7,17],12,m.hot,'z',m.under);
  for(const s of sides)port(eye,m,[s*13,9,17],7,m.light,'z',m.bearing);
  return root;
}

function rail(h,m,a,b,heavy) {
  const [beam,L]=linkage(h,heavy?'Load arm':'Parallel arm',a,b);
  const poly=[[-14,10],[-22,26],[-21,L-40],[-15,L-12],[-5,L+6],[13,L+8],[19,L-16],[20,20],[11,-8],[-6,-9]];
  if(heavy) {
    box(beam,m.edge,[0,L/2,0],[42,L,47],2.34);
    for(const s of sides){
      panel(beam,m.skin,poly.map(([x,y])=>[x*1.4,y]),10,2,[s*23,0,0],[0,-Math.PI/2,0]);
      panel(beam,m.edge,[[-19,39],[-20,L-42],[16,L-38],[15,39]],3,1.57,[s*30,0,0],[0,-Math.PI/2,0]);
      box(beam,m.under,[s*32,L*.5,-16],[4,L-102,4],.96);
    }
    for(const t of [.29,.72])pivot(beam,m,[0,t*L,0],10,67,m.skin,1);
  } else {
    for(const s of sides) {
      panel(beam,m.edge,poly,11,1.45,[s*18,0,0],[0,-Math.PI/2,0]);
      bar(beam,m.bearing,[s*24,23,-10],[s*24,L-21,-10],5,5,1);
      bar(beam,m.skin,[s*22,43,9],[s*22,L-31,9],6,6,1);
    }
    strut(beam,m,[0,0,0],[0,L,0],11,.49,m.bearing);
  }
  for(const pos of [a,b])pivot(h,m,pos,heavy?21:17,heavy?74:57,m.bearing,2);
}

function leg(g,m,s,d,wide) {
  const h=group(g,(d>0?'Fore':'Hind')+(s<0?' right':' left')+' leg');
  const x=wide?708:602;
  const foot=[s*x,0,d*432];
  const top=[s*542,792,d*282];
  const root=[s*222,569,d*66];
  const collar=group(h,'Side linkage',[s*164,579,d*48],[0,s*Math.PI/2,0]);
  cylinder(collar,m.under,[0,0,0],64,68,'z');
  box(collar,m.edge,[-d*s*25,8,37],[85,61,73],2.42);
  cylinder(h,m.edge,root,43,154);
  for(const y of [-68,-42,22,57])cylinder(h,m.bearing,[root[0],root[1]+y,root[2]],47,12);
  const [p,L]=linkage(h,'Telescoping stilt',foot,top);
  // Cylindrical strides, compact sleeves and a fluted top mast.
  cylinder(p,m.under,[0,L*.46,0],20,L*.9);
  cylinder(p,m.skin,[0,L*.433,0],22.5,L*.742);
  for(const t of [.126,.153,.196,.31,.32,.767,.796,.821])ring(p,m.edge,[0,L*t,0],22.2,1.95);
  for(const [y,r,dy,finish] of [[57,25,38,m.edge],[126,24,27,m.skin],[L-35,33,199,m.skin],
    [L+61,27,27,m.under],[L+92,18,41,m.pin],[L+165,19,115,m.black],[L+226,15,17,m.bearing],[L+244,12,22,m.edge],[L+258,8,12,m.brass]]) {
    cylinder(p,finish,[0,y,0],r,dy,'y',r,28);
  }
  for(let j=0;j<14;j++)ring(p,m.bearing,[0,L+110+8*j,0],18.8,2.13,'y',22);
  for(let j=0;j<6;j++)ring(p,m.edge,[0,L-123+j*33,0],33,1.6,'y',22);
  const base=group(h,'Spreader pad',foot,[0,s*.16,0]);
  loft(base,m.edge,[[0,64],[5,66],[12,66],[24,58],[28,39],[31,32],[35,22]],null,28);
  ring(base,m.bearing,[0,11,0],63,3,'y',32);
  pivot(base,m,[0,44,0],20,57,m.under,1);
  for(let i=0;i<4;i++){
    const toe=group(base,'Outrigger',[0,0,0],[0,i*Math.PI*.5,0]);
    panel(toe,m.skin,[[21,5],[88,5],[87,10],[56,16],[31,42],[21,45]],23,1.58,[0,0,0],[0,-Math.PI/2,0]);
    box(toe,m.bearing,[0,3,73],[27,6,36],1);
  }
  const out=t=>V(0,t,0).applyQuaternion(p.quaternion).add(p.position).toArray();
  for(const high of [false,true]) {
    const start=[root[0]+s*16,root[1]+(high?56:-46),root[2]+d*19];
    const end=out(high?L+27:L-85);
    const bracket=group(h,'Radial arm',start,[0,Math.atan2(end[0]-start[0],end[2]-start[2]),0]);
    const b=[0,end[1]-start[1],Math.hypot(end[0]-start[0],end[2]-start[2])];
    rail(bracket,m,[0,0,0],b,!high);
  }
}

export function homing(g,m,c) {
  tooling(m,0x979a9a,0x717372,0x474b51,.56);
  const core=group(g,'Ball hull',[0,570,0]);
  const head=hull(core,m);
  const weapon=cannon(core,m,false,c.direction==='split');
  cannon(core,m,true,c.direction==='split');
  for(const s of sides)for(const d of sides)leg(g,m,s,d,c.posture==='wide');
  return {head,weapon};
}
