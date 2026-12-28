import {V,group,mesh,loft,box,cylinder,tube,ring,panel,surface,sides,tau,through,mix} from '../model/geometry.js';
import {metal,pivot,port,bar,shaft,vent} from '../machines/hardware.js';

// Align a fixture to a body normal. Local +Z points out of the panel.
export function fixture(g,name,point,normal) {
  const item=group(g,name,point);
  item.quaternion.setFromUnitVectors(V(0,0,1),V(...normal).normalize());
  return item;
}
export function rivet(g,m,p,r=3,axis='z',finish=m.bolt??m.under) {
  return cylinder(g,finish,p,r,1.6*r,axis,.9*r,8);
}
export function fasteners(g,m,a,b,n,r=3,axis='z',mat=m.bolt??m.under) {
  for(let i=0;i<n;i++)rivet(g,m,a.map((x,j)=>mix(x,b[j],i/(n-1))),r,axis,mat);
}
export function flange(g,m,p,r,t,axis='z',mat=m.edge,n=10) {
  const rot=axis==='-z'?[0,Math.PI,0]:axis==='x'?[0,Math.PI/2,0]:axis==='-x'?[0,-Math.PI/2,0]:axis==='y'?[-Math.PI/2,0,0]:axis==='-y'?[Math.PI/2,0,0]:[0,0,0];
  const h=group(g,'Service flange',p,rot);
  cylinder(h,m.under,[0,0,0],r,t,'z',r,36);
  cylinder(h,mat,[0,0,t*.43],r*.954,t*.5,'z',r*.943,36);
  ring(h,m.bearing,[0,0,t*.72],r*.646,r*.033,'z',36);
  for(let i=0;i<n;i++) {
    const a=i*tau/n;
    rivet(h,m,[Math.sin(a)*r*.806,Math.cos(a)*r*.806,t*.715],r*.052,'z',m.bearing);
  }
  return h;
}

// Rectangular region of a parametric surface with a genuine opening.
// Corner samples hit the four corners exactly, leaving no slivers outside
// the rim. The caller uses the same functions for the bore and its lining.
export function opening(g,mat,point,u0,u1,v0,v1,ru,rv,n=48,reverse=false) {
  const uc=(u0+u1)*.5,vc=(v0+v1)*.5;
  function evalPoint(t,f) {
    const a=t*tau,du=Math.sin(a),dv=Math.cos(a),r=1/Math.max(Math.abs(du),Math.abs(dv));
    return point(uc+du*mix(ru,(u1-u0)*.5*r,f),vc+dv*mix(rv,(v1-v0)*.5*r,f));
  }
  surface(g,mat,n,8,evalPoint,{wrap:true,reverse});
  return t=>evalPoint(t,0);
}

export function hatch(g,m,r,open) {
  const h=group(g,'Cupola');
  cylinder(h,m.under,[0,-4,0],r*1.13,23);
  cylinder(h,m.black,[0,7,0],r,4);
  ring(h,m.edge,[0,12,0],r*1.015,r*.091);
  ring(h,m.bearing,[0,9,0],r*.94,r*.035);
  for(let j=0;j<12;j++)rivet(h,m,[Math.sin(j*tau/12)*r*1.07,16,Math.cos(j*tau/12)*r*1.07],r*.029,'y');
  domeLid(h,m,r,open);
  return h;
}

export function domeLid(h,m,r,open,n=64) {
  const hinge=group(h,'Lid hinge',[0,14,-r],[open?-1.93:0,0,0]);
  pivot(hinge,m,[0,0,0],r*.107,r*.72,m.edge,1);
  const lid=group(hinge,'Dome lid',[0,0,r]);
  loft(lid,m.skin,[[0,r],[5,r*1.02],[r*.16,r*.93],[r*.29,r*.74],[r*.38,r*.52],[r*.42,r*.18]],null,n);
  ring(lid,m.under,[0,3,0],r,1.9,'y',Math.min(n,52));
  cylinder(lid,m.edge,[0,-2,0],r*.89,8,'y',r*.89,Math.min(n,40));
  ring(lid,m.under,[0,-5,0],r*.73,r*.045,'y',Math.min(n,52));
  box(lid,m.bearing,[0,-7,0],[r*.94,9,r*.12],1.55);
  for(const d of sides) {
    bar(lid,m.edge,[d*r*.22,5,-r],[d*r*.22,r*.32,-r*.54],r*.111,r*.126,1.88);
    box(lid,m.under,[d*r*.17,r*.427,0],[r*.07,r*.14,r*.12],1.57);
  }
  box(lid,m.edge,[0,r*.51,0],[r*.42,r*.063,r*.116],1.47);
  return hinge;
}

// Polygonal hull stations are [z, x, bottom, top, halfWidth, upper bevel,
// lower bevel]. Interpolating corresponding corners preserves the armour
// breaks even when the side taper and deck slopes differ between stations.
export function chine(g,m,rows,transform) {
  const geometry=surface(g,m,8,rows.length-1,(u,v,i,j)=>{
    const [z,x,b,t,w,h=12,l=9]=rows[j];
    const q=[[x+w-h,t,z],[x+w,t-h,z],[x+w,b+l,z],[x+w-l,b,z],
      [x-w+l,b,z],[x-w,b+l,z],[x-w,t-h,z],[x-w+h,t,z]][i];
    return transform?transform(q,i,j):q;
  },{wrap:true,caps:true,reverse:true});
  geometry.geometry=geometry.geometry.toNonIndexed();
  geometry.geometry.computeVertexNormals();
  return geometry;
}

export function republicFinish(m) {
  m.panel=metal('Red oxide',0x893936,.432,.356,1.19);
  m.trim=metal('Ceramic edges',0xdbd8cc,.409,.327,.967);
  m.oxide=metal('Red shell edge',0x5c2a29,.384,.47,1.08);
  m.window=metal('Tabard optics',0x131e26,.196,.46,.08);
  m.warning=metal('Caution enamel',0xe6a84d,.452,.32,1.184);
  return m;
}

// Thin dark tubes and small dark cylinders count as seams and studs, which
// a game may shade into the plate or leave out. Handles, hoses, bores and
// lines look the same by size but do a job. Name their groups to keep them.
export function working(root,...names) {
  root.traverse(o=>{
    if(o.isMesh&&names.includes(o.parent.name))o.userData.relief=null;
  });
}
