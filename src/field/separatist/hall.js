import {ExtrudeGeometry,Path,Shape,Vector2} from 'three';
import {group,mesh,sides} from '../../model/geometry.js';
import {translate} from '../hardware.js';
import {M} from '../base/kit.js';
import {droidFinish,droidParts,weathered} from './kit.js';

// Front of a deployment hall, after the gate wall of the mobile command
// center in The Clone Wars: a leaning ribbed wall with round bolsters on top
// and a gate between two piers. The split round door slides into the wall.
// Droids march out toward +Z.
export const gate={half:2.7,high:5.7,travel:2.72},hallSize=[24,3.6];
export function sepHall(g,m,c) {
  droidFinish(m);
  const {lod,fine,n,S,box,cyl,plates,horn,line,beam}=droidParts(m,c),H=6.4,back=-2.7;
  // Wall on both sides of the gate: a leaning face in bays, then the ribs.
  for(const e of sides) {
    const w=group(g,'Ribbed wall',[e*8.1*M,0,0]);
    const lean=y=>.95-.8*y/H,x0=-3.45,x1=3.5,bays=n(6,6,3,1);
    for(let i=0;i<bays;i++){const a=x0+(x1-x0)*i/bays,b=x0+(x1-x0)*(i+1)/bays,ys=n([0,1.1,5.2,H],[0,1.1,5.2,H],[0,1.1,5.2,H],[0,H]);plates(w,m.plate,ys.slice(1).map((y,j)=>[[a,ys[j],lean(ys[j])],[b,ys[j],lean(ys[j])],[a,y,lean(y)],[b,y,lean(y)]]));}
    box(w,m.iron,[0,H/2,(back+.1)/2],[6.95,H-.04,-back+.1]);
    for(let i=0;i<6;i++) {
      const x=e*(-3.05+i*1.24);
      box(w,m.steel,[x,H/2,.68],[.44,H,.6],.07,[-.125,0,0]);
      box(w,m.brown,[x,.42,1.18],[.66,.84,.66],.06);
      fine(1,()=>{box(w,m.iron,[x,1.05,1.12],[.54,.12,.5],.02);box(w,m.iron,[x,5.7,.52],[.54,.3,.62],.03,[-.125,0,0]);});
    }
    fine(1,()=>{for(let i=0;i<5;i++){const x=e*(-2.43+i*1.24);box(w,i%2?m.iron:m.steel,[x,2.3,lean(2.3)+.02],[.62,1.5,.1],.02,[-.125,0,0]);box(w,i%2?m.iron:m.steel,[x,4.3,lean(4.3)+.02],[.62,1.3,.1],.02,[-.125,0,0]);if(i%2)for(let q=0;q<5;q++)box(w,m.steel,[x,1.8+q*.25,lean(1.8+q*.25)+.08],[.52,.07,.07],0,[.4,0,0]);}});
    fine(2,()=>{for(let i=0;i<5;i+=2)box(w,m.glow,[e*(-2.43+i*1.24),3.3,lean(3.3)+.03],[.42,.08,.06]);});
    // Top: a brown sill, four bolsters, and the roof of the hall behind.
    box(w,m.brown,[0,H+.1,-.35],[7.1,.4,2.0],.07);
    for(let i=0;i<4;i++) {
      const s=group(w,'Bolster',[(-2.52+i*1.68)*M,(H+.56)*M,-650]);
      cyl(s,m.steel,[0,0,0],.72,1.5,'x',.72,n(48,64,56,44));
      fine(1,()=>{for(const q of sides)cyl(s,m.brown,[q*.6,0,0],.75,.16,'x',.75,64);box(s,m.iron,[0,.7,0],[.7,.1,.5],.02);});
    }
    box(w,m.plate,[0,H-.06,-1.95],[6.95,.16,1.5]);
    fine(2,()=>{box(w,m.iron,[-1.6,H+.16,-2.0],[1.7,.34,1.0],.05);box(w,m.steel,[1.5,H+.12,-2.0],[2.4,.26,.9],.05);});
    fine(1,()=>{for(let q=0;q<6;q++)box(w,m.steel,[-2.25+q*.26,H+.35,-2.0],[.08,.05,.8]);line(w,m.iron,[[.2,H+.1,-1.55],[1.5,H+.1,-1.5],[3.2,H+.1,-1.55]],.08,6,2);});
    // Buttress at the outer end, flaring to the ground.
    const s=group(g,'End buttress',[e*11.6*M,0,-850],[0,e*Math.PI/2,0]);
    horn(s,m.brown,[[0,.4+1.0,3.7,1.5],[1.2,.75,3.5,.9],[3.5,.35,3.3,.6],[7.3,.12,2.9,.5]]);
    fine(2,()=>horn(s,m.steel,[[.5,1.24,2.3,.2],[1.3,.8,2.2,.12],[3.5,.42,2.1,.12],[6.6,.22,1.9,.12]]));
  }
  // Gate: two piers and a lintel with three lamps.
  const G=group(g,'Gate',[0,0,600]);
  for(const e of sides) {
    box(G,m.steel,[e*4.1,3.7,-.9],[1.6,7.4,3.2],.14,undefined,[.82,.86]);
    box(G,m.brown,[e*4.1,7.52,-.9],[1.6,.42,2.9],.1);
    fine(2,()=>{box(G,m.brown,[e*4.1,.5,.62],[1.8,1.0,.5],.08);box(G,m.iron,[e*4.1,3.6,.62],[.7,3.6,.14],.04,[-.03,0,0]);});
    box(G,m.glow,[e*4.1,3.6,.71],[.14,2.8,.06],0,[-.03,0,0]);
    fine(1,()=>{for(const y of [1.5,5.8])box(G,m.steel,[e*4.1,y,.66],[1.1,.2,.2],.03);box(G,m.iron,[e*4.1,7.78,-.9],[.8,.14,1.6],.03);});
  }
  box(G,m.steel,[0,6.62,-.95],[7.0,1.75,2.4],.16);
  box(G,m.brown,[0,7.62,-1.0],[5.2,.55,1.9],.12);
  for(const x of [-.75,0,.75])box(G,m.glow,[x,6.8,.27],[.44,.32,.06],.01);
  fine(2,()=>{box(G,m.iron,[0,6.8,.24],[2.6,.7,.06],.02);for(const e of sides)box(G,m.plate,[e*2.35,6.65,.26],[1.5,1.0,.1],.03);});
  fine(1,()=>{for(const x of [-1.6,0,1.6])box(G,m.iron,[x,7.93,-1.0],[.9,.12,1.1],.03);for(const e of sides)for(let q=0;q<4;q++)box(G,m.iron,[e*2.35,6.35+q*.2,.33],[1.2,.06,.05]);});
  // Hall behind the gate: dark walls, frames and strips of teal light.
  box(G,m.void,[0,2.85,-3.2],[6.9,5.7,.1]);
  box(G,m.iron,[0,5.74,-1.95],[6.9,.1,2.5]);
  for(const e of sides){box(G,m.iron,[e*3.36,2.85,-1.95],[.1,5.7,2.5]);box(G,m.glow,[e*2.95,2.85,-3.1],[.1,4.6,.08]);fine(2,()=>box(G,m.steel,[e*3.15,2.85,-2.6],[.34,5.7,.3],.04));}
  fine(2,()=>box(G,m.steel,[0,5.5,-2.6],[6.4,.34,.3],.04));
  box(G,m.glow,[0,5.62,-1.7],[4.2,.08,.12]);
  box(G,m.iron,[0,.09,-.2],[6.7,.18,6.0],.04);
  fine(1,()=>{for(let q=0;q<9;q++)box(G,m.steel,[0,.195,2.4-q*.55],[5.2,.03,.08]);for(const e of sides)box(G,m.brown,[e*2.95,.2,.6],[.24,.06,4.2],.01);});
  // The opening has a round head, so that the closed leaves fill it.
  const frame=new Shape([[-3.36,0],[3.36,0],[3.36,5.8],[-3.36,5.8]].map(([x,y])=>new Vector2(x*M,y*M))),hole=new Path(),r=gate.half;
  hole.moveTo(-r*M,.02*M);hole.lineTo(r*M,.02*M);hole.lineTo(r*M,2.88*M);hole.absarc(0,2.88*M,r*M,0,Math.PI,false);hole.lineTo(-r*M,.02*M);frame.holes.push(hole);
  mesh(G,new ExtrudeGeometry(frame,{depth:260,bevelEnabled:false,curveSegments:n(40,24,14,8)}),m.iron,[0,0,-240]);
  fine(2,()=>{const k=n(40,24,14,8);S(G,m.brown,k,3,(u,v,i,j)=>{const a=u*Math.PI,[q,h]=[[r+.02,.02],[r+.02,.1],[r+.24,.1],[r+.24,.02]][j];return [Math.cos(a)*q,2.88+Math.sin(a)*q,h];},{reverse:true});for(const e of sides)box(G,m.brown,[e*(r+.13),1.45,.06],[.22,2.86,.08]);});
  // Door leaves on joints. Closed, they make one round ribbed shield.
  const shut=c.doors==='closed',at=v=>[v*M,0,0];
  for(const e of sides) {
    const leaf=translate(G,e>0?'Left door':'Right door',[0,2880,-700],e>0?'door_l':'door_r',at(shut?0:e*gate.travel),{open:at(e*gate.travel),closed:at(0)});
    const D=new Shape();D.moveTo(0,-2.85*M);
    // Square below the middle line, so that a closed gate leaves no gaps.
    D.lineTo(2.9*M,-2.85*M);D.lineTo(2.9*M,0);D.absarc(0,0,2.9*M,0,Math.PI/2,false);D.lineTo(0,-2.85*M);
    const s=group(leaf,'Door leaf',[0,0,0],[0,e>0?0:Math.PI,0]),z=e>0?0:-300;
    mesh(s,new ExtrudeGeometry(D,{depth:300,bevelEnabled:false,curveSegments:n(28,18,10,6)}),m.steel,[0,0,z]);
    const f=group(leaf,'Door face',[0,0,300]),pt=(a,r)=>[e*Math.cos(a)*r,Math.sin(a)*r];
    const arcs=(mat,r,w,z0,k)=>S(f,mat,k,3,(u,v,i,j)=>{const a=-Math.PI/2+u*Math.PI,[q,h]=[[r-w,0],[r-w,z0],[r+w,z0],[r+w,0]][e>0?3-j:j],[x,y]=pt(a,q);return [x,y,h];});
    arcs(m.brown,2.62,.14,.12,n(36,24,14,8));
    fine(2,()=>{arcs(m.brown,1.5,.11,.1,n(36,22,12));for(const a of [-.85,0,.85]){const [x,y]=pt(a,2.05),k=group(f,'Door spoke',[x*M,y*M,0],[0,0,e*a]);box(k,m.iron,[0,0,.05],[.95,.34,.12],.03);}});
    fine(1,()=>{const [x]=pt(0,.55);S(f,m.iron,20,1,(u,v)=>{const a=-Math.PI/2+u*Math.PI,[px,py]=pt(a,(e>0?v:1-v)*.95);return [px,py,.05];},{reverse:true});box(f,m.glow,[x,0,.09],[.5,.16,.05]);for(const a of [-1.2,-.42,.42,1.2]){const [px,py]=pt(a,2.05);box(f,m.steel,[px,py,.04],[.3,.3,.1],.02,[0,0,a]);}});
  }
  weathered(g,[m.steel,m.plate,m.brown]);
}
