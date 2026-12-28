import {Shape,Path,Vector2,ExtrudeGeometry} from 'three';
import {group,mesh,box,panel,cylinder,sides,surface,tau} from '../model/geometry.js';
import {metal} from '../machines/hardware.js';

export function depotMaterials(m) {
  m.blue=metal('Freight enamel',0x425372,.45,.32,1.34);
  m.cap=metal('Reinforced enamel',0x56637a,.406,.42,1.21);
  m.trim=metal('Channel casting',0x2a3341,.425,.54,1.1);
  m.rim=metal('Exposed edge',0x616875,.318,.75,1.07);
  m.liner=metal('Liner',0x424958,.575,.22,.58);
  m.band=metal('Handling strip',0x9f6e48,.458,.3,1.18);
  m.ceramic=metal('Ceramic inlay',0xc3c7c6,.498,.15,.73);
  m.signal=metal('Blue indicator',0x339ecc,.25,.39,.12,0x1891d7);
  return m;
}

// Half extents. The clipped corners leave room for a continuous seam.
export const outline=(x,y,c)=>[
  [x-c,y],[x,y-c],[x,-y+c],[x-c,-y],[-x+c,-y],[-x,-y+c],[-x,y-c],[-x+c,y]
];
export const up=[-Math.PI/2,0,0];

// A turned section goes up the outer face and returns along the bore.
// Use separate rings at each shoulder for a sharp change in the normals.
export function turned(g,m,path,n=40) {
  for(let i=1;i<path.length;i++) {
    surface(g,m,n,1,(u,v)=>{
      const [r,y]=path[i-1+v];
      return [r*Math.sin(u*tau),y,r*Math.cos(u*tau)];
    },{wrap:true});
  }
}

// Roll a bevelled strip around local Y. Subdivide along the arc so the
// center follows the vessel. Transport the normals through the same bend.
export function curvedPlate(g,mat,r,y,angle,width,h,d,b=1) {
  const x=d/2-b,v=h/2-b;
  const shape=new Shape([[-x,-v],[x,-v],[x,v],[-x,v]].map(p=>new Vector2(...p)));
  const steps=Math.max(2,Math.ceil(18*width/r));
  const geo=new ExtrudeGeometry(shape,{steps,depth:width-2*b,bevelEnabled:true,
    bevelSegments:2,bevelThickness:b,bevelSize:b});
  const {position:p,normal:n}=geo.attributes;
  for(let i=0;i<p.count;i++) {
    const a=(width/2-b-p.getZ(i))/r,s=Math.sin(a),c=Math.cos(a);
    const radius=p.getX(i)+r;
    p.setXYZ(i,radius*s,p.getY(i),radius*c);
    const nx=n.getX(i),ny=n.getY(i),nz=n.getZ(i)*r/radius;
    const length=Math.hypot(nx,ny,nz);
    n.setXYZ(i,(nx*s-nz*c)/length,ny/length,(nx*c+nz*s)/length);
  }
  return mesh(g,geo,mat,[0,y,0],[0,angle,0]);
}

export function plate(g,m,x,z,cut,y,h,b=2) {
  return panel(g,m,outline(x-b,z-b,cut),h-b*2,b,[0,y,0],up);
}

// Hollow through the full section, including the lower lip. Insets and
// exterior edges have opposite winding so both sides light correctly.
export function rim(g,m,x,z,cut,y,h,w,b=1.5) {
  const loop=(u,v,c)=>outline(u,v,c).map(p=>new Vector2(...p));
  const shape=new Shape(loop(x-b,z-b,cut));
  shape.holes.push(new Path(loop(x-w+b,z-w+b,Math.max(2,cut-w*.57)).reverse()));
  const geo=new ExtrudeGeometry(shape,{depth:h-b*2,steps:1,bevelEnabled:true,
    bevelSize:b,bevelThickness:b,bevelSegments:2});
  return mesh(g,geo.translate(0,0,b-h*.5),m,[0,y,0],up);
}

// Plate with real rectangular openings, [x, y, width, height]. The bevel
// grows into a hole, so each opening is cut oversize by the same amount.
export function cutPlate(g,m,path,holes,h,b,p) {
  const shape=new Shape(path.map(q=>new Vector2(...q)));
  for(const [x,y,w,d] of holes) {
    const u=w/2+b,v=d/2+b;
    shape.holes.push(new Path([[-u,-v],[-u,v],[u,v],[u,-v]].map(([i,j])=>new Vector2(x+i,y+j))));
  }
  const geo=new ExtrudeGeometry(shape,{depth:h,steps:1,bevelEnabled:b>0,
    bevelSize:b,bevelThickness:b,bevelSegments:2});
  return mesh(g,geo.translate(0,0,-h/2),m,p);
}

// Flush captive fastener. The drive and collar share the parent frame.
export function fastener(g,m,x,y,z,r=6) {
  cylinder(g,m.black,[x,y,z],r,1.2,'z',r,12);
  cylinder(g,m.rim,[x,y,z+.7],r*.78,.78,'z',r*.73,12);
  cylinder(g,m.trim,[x,y,z+1.1],r*.357,.28,'z',r*.357,6);
}

export function indicator(g,m,p,h=1) {
  const unit=group(g,'Charge indicator',p);
  unit.scale.setScalar(h);
  panel(unit,m.rim,outline(18,77,6),3,1.8);
  panel(unit,m.black,outline(15,74,5),1,1,[0,0,4]);
  for(const sign of sides)fastener(unit,m,0,sign*64,5.55,4);
  box(unit,m.ceramic,[0,37,6],[15,26,3],1);
  for(const [x,y,mat] of [[-6,-6,m.signal],[6,-6,m.amber],[0,-45,m.ceramic]])
    cylinder(unit,mat,[x,y,6],5,3,'z',4.5,16);
  box(unit,m.signal,[0,-25,6],[9,14,3],1);
  return unit;
}
