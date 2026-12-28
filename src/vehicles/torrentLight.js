import {BufferGeometry,Float32BufferAttribute,ShapeUtils,Vector2,Vector3} from 'three';
import {group,mesh,sides} from '../model/geometry.js';
import {axial} from '../machines/hardware.js';

// The V-19 for a row of parked fighters, seen from far away. The same
// outline, joints and red fields as the full model in a few hundred
// triangles, because reduction alone tears its thin blades apart.
function plate(g,mat,outline,map,low,high,rim=true) {
  const flat=outline.map(p=>new Vector2(...p));
  if(ShapeUtils.isClockWise(flat)){flat.reverse();outline=[...outline].reverse();}
  const faces=ShapeUtils.triangulateShape(flat,[]),at=(i,h)=>new Vector3(...map(...outline[i],h)),out=[];
  for(const [a,b,c] of faces)out.push([at(a,high),at(b,high),at(c,high)],[at(a,low),at(c,low),at(b,low)]);
  if(rim)outline.forEach((_,i)=>{const j=(i+1)%outline.length;out.push([at(i,low),at(j,low),at(j,high)],[at(i,low),at(j,high),at(i,high)]);});
  // A map may mirror the outline. Turn the faces outward by the solid's volume.
  const volume=out.reduce((v,[a,b,c])=>v+a.dot(b.clone().cross(c)),0);
  if(volume<0)out.forEach(t=>t.reverse());
  const geo=new BufferGeometry();
  geo.setAttribute('position',new Float32BufferAttribute(out.flat().flatMap(p=>p.toArray()),3));
  geo.computeVertexNormals();
  return mesh(g,geo,mat);
}
const wing=(x,y,h)=>[x,h,-y],keel=(x,y,h)=>[h,-x,-y],deck=(x,y,h)=>[x,h,-y],flank=(x,y,h)=>[h,x,-y];

function engine(parent,m,small) {
  const g=group(parent,small?'Ventral drive':'Main drive',small?[0,-344,-69]:[0,0,0]);
  if(small)g.scale.setScalar(.809);
  const n=small?6:8;
  group(g,'Turbine',[0,0,-37]);
  axial(g,m.skin,small?[[-169,42],[0,43]]:[[-438,37],[-395,45],[0,44]],n,null,false);
  axial(g,m.black,[[-14,43],[-13,0]],n,null,false);
  axial(g,m.bearing,small?[[-353,18],[-342,33],[-240,37],[-169,42]]:[[-628,17],[-610,21],[-450,38],[-438,38]],n,null,false);
}

export function torrentLight(body,m,c) {
  const up=c.wings==='up',spine=group(body,'Torrent fuselage');
  plate(spine,m.skin,[[-175,68],[-122,53],[122,53],[175,68],[175,361],[122,402],[0,421],[-122,402],[-175,361]],deck,-28,20);
  for(const s of sides)plate(spine,m.panel,[[s*40,47],[s*122,49],[s*179,64],[s*179,150],[s*44,92]],deck,-31,24);
  plate(spine,m.under,[[-34,60],[34,60],[34,430],[-34,430]],deck,-72,-20);
  const cab=group(spine,'Torrent cockpit',[0,30,-235]),pin=group(cab,'Canopy hinge',[-65,2,-16.53]);
  const glass=group(pin,'Flight glass',[65,-2,16.53]);
  axial(glass,m.black,[[-85,51,70,0,-2],[4,54,70,0,-2],[65,37,42,0,-2],[120,12,2,0,-2]],8,null,false);
  axial(spine,m.trim,[[-149,31,36],[-82,9,16]],6);
  plate(spine,m.trim,[[28,337],[106,337],[84,439],[28,439]],flank,-62,62);
  for(const s of sides) {
    const side=group(body,'Torrent bank',[230*s,0,0]);side.scale.x=s;
    const h=group(side,'Swept wing',[0,0,0],[0,0,up?Math.PI/2:-.738]);
    engine(h,m);
    plate(h,m.skin,[[33,66],[423,75],[463,88],[605,98],[605,284],[521,312],[324,357],[135,371],[33,337]],wing,-8,8);
    plate(h,m.panel,[[36,93],[139,94],[149,221],[210,268],[232,357],[136,362],[36,340]],wing,-12,12,false);
    plate(h,m.panel,[[553,99],[599,103],[599,283],[556,293]],wing,-12,12,false);
    const foot=group(h,'Blaster shoe',[577,1,-201]);
    plate(foot,m.under,[[-20,-105],[20,-105],[20,105],[-20,105]],wing,0,24);
    axial(group(foot,'Tip blaster',[0,16,59]),m.bearing,[[-179,12],[45,14],[216,6]],5);
  }
  const pivot=group(body,'Fin axle',[0,-5,-360],[up?Math.PI:0,0,0]),fin=group(pivot,'Keel fin',[0,5,360]);
  plate(fin,m.trim,[[3,350],[92,382],[119,367],[131,421],[249,389],[397,297],[529,206],[529,88],[378,85],[371,113],[317,113],[310,84],[109,79],[88,307]],keel,-10,10);
  plate(fin,m.panel,[[135,411],[223,383],[399,292],[524,211],[525,96],[480,95],[476,215],[331,306],[132,370]],keel,-14,14,false);
  engine(fin,m,true);
  for(const side of [0,...sides]) {
    const y=side?-31:-51,a=group(body,'Lift socket',[side*116,y,side?-314:-84]);
    const leg=group(a,'Docking foot',[0,up?-90-y:side?-22:-21,0]);
    plate(leg,m.under,[[-16,-28],[16,-28],[16,28],[-16,28]],deck,0,up?60:16);
  }
  return cab;
}
