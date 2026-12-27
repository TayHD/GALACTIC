import {box,cylinder,group,ring,sides,surface,tau} from '../model/geometry.js';
import {metal} from '../machines/hardware.js';

// The map is made of separated three-dimensional scan lines. It survives
// export without relying on a screen-space effect or a custom game shader.
const peak=(x,r)=>Math.exp(-(x*x)/(r*r));
function terrain(x,z) {
  const u=x+17*Math.sin(.025*z+.45)+10*Math.sin(.056*x+.034*z);
  const v=z+18*Math.sin(.018*x-.016*z)+8*Math.cos(.077*z-.037*x);
  const range=260*peak(u+175,139)*peak(v+108,199)
    +125*peak(u+23,78)*peak(v+235,122)
    +157*peak(u+302,86)*peak(v-111,138)
    +189*peak(u-224,149)*peak(v+37,156)
    +113*peak(u-114,96)*peak(v-184,102);
  const channel=1-.83*peak(x-68*Math.sin(.011*z)-38,48);
  const detail=1+.056*Math.sin(x*.093+z*.036)+.037*Math.sin(z*.13-x*.054);
  return 7+range*channel*detail;
}

function indicator(g,m,x,z,h,color) {
  const p=group(g,'Waypoint',[x,terrain(x,z),z]);
  ring(p,color,[0,16,0],27,3.6,'y',22);
  cylinder(p,color,[0,h/2+16,0],2.24,h,'y',2.24,8);
  for(const side of sides)for(const j of sides){
    box(p,color,[side*17,h+16+j*17,0],[48,5,6],0,[0,0,-side*j*Math.PI/4]);
  }
  cylinder(p,m.white,[0,h+16,0],8,5,'z',8,10);
}

function border(g,m) {
  for(let i=0;i<4;i++){
    const face=group(g,'Map scale',undefined,[0,i*tau/4,0]);
    box(face,m.grid,[0,0,417],[704,3,4]);
    box(face,m.trace,[384,0,384],[95,4,6],0,[0,Math.PI/4,0]);
    for(let j=-8;j<=8;j++){
      const major=j%4===0;
      box(face,major?m.trace:m.grid,[j*40,0,433],[major?5:2.4,3,major?21:10]);
    }
    for(const x of [-256,0,256]){
      const k=group(face,'Projection ray',[x*.12,-197,53]);
      surface(k,m.grid,1,1,(u,v)=>[(u-.5)*1.7+x*.88*v,197*v,360*v]);
    }
  }
}

export function terrainMap(carrier,m) {
  const g=group(carrier,'Terrain projection',[0,240,0]);
  g.scale.set(1.1,1,1.1);
  const earth=metal('Hologram relief',0x07336b,.448,.017,0,0x0079ce);
  const crest=metal('Hologram ridges',0x0391d8,.417,.011,0,0x04b2fc);
  crest.emissiveIntensity=1.83;
  // Keep the optical effect out of the studio shadow map.
  for(const mat of [m.grid,m.trace,earth,crest]){
    mat.transparent=true;
    mat.opacity=.91;
    mat.depthWrite=false;
  }
  border(g,m);
  const limit=z=>Math.min(401,739-Math.abs(z));
  for(let j=-40;j<=40;j++){
    const z=j*10;
    surface(g,j%5===0?crest:earth,64,1,(u,v)=>{
      const d=z+(v-.5)*(j%5===0?6:4.8);
      const x=(u*2-1)*limit(d);
      return [x,terrain(x,d),d];
    },{reverse:true});
  }
  for(let i=-8;i<=8;i++){
    const x=i*46;
    surface(g,m.grid,64,1,(u,v)=>{
      const q=x+(v-.5)*1.8;
      const z=(u*2-1)*limit(q);
      return [q,terrain(q,z)+1.7,z];
    });
  }
  indicator(g,m,-219,83,156,m.trace);
  indicator(g,m,182,-142,182,m.accent);
  indicator(g,m,71,231,116,m.trace);
}
